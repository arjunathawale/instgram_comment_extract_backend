const { Queue } = require("bullmq");

const { connection } = require("./connection");

const commentQueue = new Queue("instagram-comments", {
  connection,
});

module.exports = {
  commentQueue,
};
