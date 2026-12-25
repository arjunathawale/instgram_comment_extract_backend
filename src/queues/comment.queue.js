const { Queue } = require("bullmq");

const redis = require("../config/redis");

const commentQueue = new Queue("instagram-comment-syncs", {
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

module.exports = commentQueue;
