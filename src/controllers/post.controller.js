const InstagramAccount = require("../models/InstagramAccount");

const postQueue = require("../queues/post.queue");

const syncPosts = async (req, res) => {
  try {
    const { tenantId, instagramAccountId } = req.body;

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

    const account = await InstagramAccount.findOne({
      tenantId,
      instagramAccountId,
      isActive: true,
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Instagram account not found",
      });
    }

    if (account.tokenStatus !== "active") {
      return res.status(401).json({
        success: false,
        message: "Instagram access token is not active",
      });
    }

    /*
     * Add background job.
     */
    const job = await postQueue.add(
      "instagram-post-sync",
      {
        tenantId,
        instagramAccountId,
        after: null,
      },
      {
        // jobId: `post-sync-${tenantId}-${instagramAccountId}`,
      },
    );

    return res.status(202).json({
      success: true,

      message: "Instagram post synchronization queued",

      data: {
        jobId: job.id,

        tenantId,

        instagramAccountId,
      },
    });
  } catch (error) {
    console.error("Post sync queue error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to queue post synchronization",
    });
  }
};

module.exports = {
  syncPosts,
};
