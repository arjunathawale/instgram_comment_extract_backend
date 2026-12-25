const crypto = require("crypto");

const WebhookEvent = require("../models/WebhookEvent");

const InstagramAccount = require("../models/InstagramAccount");

const InstagramPost = require("../models/InstagramPost");

const InstagramComment = require("../models/InstagramComment");

const { customId } = require("../utils/customId");

const { analysisQueue } = require("../queues/analysisQueue");

function verifySignature(rawBody, signature) {
  if (!signature) {
    return false;
  }

  const expected =
    "sha256=" +
    crypto
      .createHmac("sha256", process.env.META_APP_SECRET)
      .update(rawBody)
      .digest("hex");

  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

async function verifyWebhook(req, res) {
  const mode = req.query["hub.mode"];

  const token = req.query["hub.verify_token"];

  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === process.env.META_WEBHOOK_VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }

  return res.status(403).send("Forbidden");
}

async function receiveWebhook(req, res) {
  const signature = req.headers["x-hub-signature-256"];

  if (!verifySignature(req.rawBody, signature)) {
    return res.status(403).send("Invalid signature");
  }

  /*
   * Respond immediately.
   * Do not perform heavy processing
   * before responding to Meta.
   */
  res.sendStatus(200);

  setImmediate(async () => {
    try {
      const body = req.body;

      if (body.object !== "instagram") {
        return;
      }

      for (const entry of body.entry || []) {
        const instagramUserId = entry.id;

        if (entry.field !== "comments") {
          continue;
        }

        const value = entry.value;

        const commentId = value.id;

        const mediaId = value.media?.id;

        if (!commentId || !mediaId) {
          continue;
        }

        /*
         * Find tenant from the
         * Instagram account ID.
         */
        const account = await InstagramAccount.findOne({
          instagramUserId,
          status: "active",
        });

        if (!account) {
          continue;
        }

        /*
         * Make webhook idempotent.
         */
        const eventKey = `${instagramUserId}:${commentId}`;

        try {
          await WebhookEvent.create({
            customId: customId("webhook"),

            eventKey,

            instagramUserId,

            field: entry.field,

            payload: body,

            status: "received",
          });
        } catch (error) {
          /*
           * Duplicate webhook.
           */
          if (error.code === 11000) {
            continue;
          }

          throw error;
        }

        /*
         * Find our post.
         */
        const post = await InstagramPost.findOne({
          tenantId: account.tenantId,

          mediaId,
        });

        if (!post) {
          /*
           * The post might not have
           * been synced yet.
           */
          continue;
        }

        /*
         * Save comment.
         */
        await InstagramComment.updateOne(
          {
            tenantId: account.tenantId,

            commentId,
          },

          {
            $set: {
              username: value.from?.username || null,

              instagramUserId: value.from?.id || null,

              text: value.text || "",

              source: "webhook",
            },

            $setOnInsert: {
              customId: customId("igcomment"),

              tenantId: account.tenantId,

              instagramAccountId: account.customId,

              postId: post.customId,

              mediaId,

              commentId,

              parentCommentId: null,

              isReply: false,

              analysisStatus: "pending",
            },
          },

          {
            upsert: true,
          },
        );

        /*
         * Queue AI analysis.
         */
        await analysisQueue.add(
          "analyze-comment",
          {
            tenantId: account.tenantId,

            commentId,
          },
          {
            jobId: `analysis_${account.tenantId}_${commentId}`,

            attempts: 5,

            backoff: {
              type: "exponential",
              delay: 5000,
            },

            removeOnComplete: true,
            removeOnFail: false,
          },
        );

        await WebhookEvent.updateOne(
          {
            eventKey,
          },
          {
            $set: {
              status: "processed",
            },
          },
        );
      }
    } catch (error) {
      console.error("Instagram webhook processing error:", error);
    }
  });
}

module.exports = {
  verifyWebhook,
  receiveWebhook,
};
