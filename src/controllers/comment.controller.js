const InstagramPost = require("../models/InstagramPost");

const commentQueue = require("../queues/comment.queue");

const syncComments = async (req, res) => {
  try {
    const {
      tenantId,

      instagramAccountId,

      postId,
    } = req.body;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: "tenantId is required",
      });
    }

    if (!instagramAccountId) {
      return res.status(400).json({
        success: false,
        message: "instagramAccountId is required",
      });
    }

    if (!postId) {
      return res.status(400).json({
        success: false,
        message: "postId is required",
      });
    }

    const post = await InstagramPost.findOne({
      tenantId,
      instagramAccountId,
      postId,
      isActive: true,
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Instagram post not found",
      });
    }

    const job = await commentQueue.add(
      "instagram-comment-syncs",
      {
        tenantId,

        instagramAccountId,

        postId,

        after: post.commentNextCursor || null,
      },
      {
        jobId: `comment-sync-${tenantId}-${postId}`,
      },
    );

    return res.status(202).json({
      success: true,

      message: "Comment synchronization queued",

      data: {
        jobId: job.id,

        tenantId,

        postId,
      },
    });
  } catch (error) {
    console.error("Comment sync queue error:", error);

    return res.status(500).json({
      success: false,

      message: "Failed to queue comment synchronization",
    });
  }
};

module.exports = {
  syncComments,
};
