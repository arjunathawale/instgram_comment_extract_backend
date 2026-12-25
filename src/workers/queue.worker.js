const { Worker } = require("bullmq");

const redis = require("../config/redis");

const { syncInstagramPosts } = require("../services/sync/post.sync");

const { syncInstagramComments } = require("../services/sync/comment.sync");

const commentWorker = new Worker(
  "instagram-comment-syncs",

  async (job) => {
    console.log("Processing comment sync:", job.id);

    return syncInstagramComments({
      tenantId: job.data.tenantId,

      instagramAccountId: job.data.instagramAccountId,

      postId: job.data.postId,

      after: job.data.after || null,
    });
  },

  {
    connection: redis,

    concurrency: 10,
  },
);

commentWorker.on(
  "completed",
  (job, result) => {
    console.log(
      "Comment sync completed:",
      job.id,
      result
    );
  }
);

commentWorker.on(
  "failed",
  (job, error) => {
    console.error(
      "Comment sync failed:",
      job?.id,
      error.message
    );
  }
);


module.exports = {
  commentWorker,
};
