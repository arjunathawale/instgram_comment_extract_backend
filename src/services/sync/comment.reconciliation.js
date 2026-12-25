const InstagramAccount = require("../../models/InstagramAccount");

const InstagramPost = require("../../models/InstagramPost");

const { decrypt } = require("../../utils/crypto");

const { getInstagramCommentCount } = require("../meta/comment-count.service");

const commentQueue = require("../../queues/comment.queue");

const reconcilePostComments = async ({ post }) => {
  const account = await InstagramAccount.findOne({
    tenantId: post.tenantId,

    instagramAccountId: post.instagramAccountId,

    isActive: true,
  });

  if (!account) {
    return {
      skipped: true,

      reason: "Instagram account not found",
    };
  }

  if (account.tokenStatus !== "active") {
    return {
      skipped: true,

      reason: "Instagram token inactive",
    };
  }

  const accessToken = decrypt(account.accessToken);

  /*
   * Ask Meta only for count.
   */
  const metaCount = await getInstagramCommentCount({
    accessToken,

    mediaId: post.instagramMediaId,
  });

  /*
   * Save the latest Meta count.
   */
  await InstagramPost.updateOne(
    {
      tenantId: post.tenantId,

      postId: post.postId,
    },

    {
      $set: {
        commentCount: metaCount,

        lastMetaCommentCount: metaCount,

        lastCommentCheckAt: new Date(),
      },
    },
  );

  /*
   * IMPORTANT:
   *
   * We compare Meta count against
   * our top-level comment count.
   */
  const localCount = Number(post.commentTopLevelCount || 0);

  /*
   * Nothing changed.
   */
  if (metaCount <= localCount) {
    return {
      synced: false,

      required: false,

      metaCount,

      localCount,
    };
  }

  /*
   * New comments detected.
   */
  const job = await queueCommentSync({
    post,
  });

  return {
    synced: false,

    required: true,

    metaCount,

    localCount,

    jobId: job.id,
  };
};

const queueCommentSync = async ({ post }) => {
  /*
   * Don't create another sync job if
   * this post is already syncing.
   */
  const locked = await InstagramPost.findOneAndUpdate(
    {
      tenantId: post.tenantId,

      postId: post.postId,

      commentSyncStatus: {
        $nin: ["syncing"],
      },
    },

    {
      $set: {
        commentSyncStatus: "syncing",

        lastCommentSyncStartedAt: new Date(),

        commentSyncError: null,
      },
    },

    {
      new: true,
    },
  );

  if (!locked) {
    return {
      id: null,

      alreadyRunning: true,
    };
  }

  const job = await commentQueue.add(
    "instagram-comment-syncs",
    {
      tenantId: post.tenantId,

      instagramAccountId: post.instagramAccountId,

      postId: post.postId,

      after: post.commentNextCursor || null,
    },

    {
      jobId: `comment-${post.tenantId}-${post.postId}`,
    },
  );

  return job;
};

module.exports = {
  reconcilePostComments,

  queueCommentSync,
};