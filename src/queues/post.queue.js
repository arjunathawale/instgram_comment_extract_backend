const { Queue } = require("bullmq");

const redis = require("../config/redis");

const postQueue = new Queue("instagram-post-sync", {
  connection: redis,

  defaultJobOptions: {
    attempts: 5,

    backoff: {
      type: "exponential",
      delay: 5000,
    },

    removeOnComplete: {
      age: 3600,
      count: 1000,
    },

    removeOnFail: {
      age: 86400,
    },
  },
});

module.exports = postQueue;
