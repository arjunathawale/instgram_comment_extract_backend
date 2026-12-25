const { Worker } = require("bullmq");

const redis = require("../config/redis");

const { syncInstagramPosts } = require("../services/sync/post.sync");

const postWorker = new Worker(
  "instagram-post-sync",

  async (job) => {
    console.log("Processing post sync:", job.id);

    const { tenantId, instagramAccountId, after } = job.data;

    return syncInstagramPosts({
      tenantId,

      instagramAccountId,

      after: after || null,
    });
  },

  {
    connection: redis,

    concurrency: 2,
  },
);

postWorker.on("completed", (job, result) => {
  console.log("Post sync completed:", job.id, result);
});

postWorker.on("failed", (job, error) => {
  console.error("Post sync failed:", job?.id, error.message);
});

module.exports = {
  postWorker,
};
