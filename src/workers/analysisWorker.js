const { Worker } = require("bullmq");

const { connection } = require("../queues/connection");

const InstagramComment = require("../models/InstagramComment");

const worker = new Worker(
  "instagram-analysis",

  async (job) => {
    const { tenantId, commentId } = job.data;

    const comment = await InstagramComment.findOne({
      tenantId,
      commentId,
    });

    if (!comment) {
      return;
    }

    if (comment.analysisStatus === "completed") {
      return;
    }

    await InstagramComment.updateOne(
      {
        tenantId,
        commentId,
      },
      {
        $set: {
          analysisStatus: "processing",
        },
      },
    );

    /*
     * Replace this with your
     * Gemini/OpenAI service.
     */
    const analysis = {
      sentiment: "positive",
      category: "general",
      language: "mr",
      score: 0.95,
      summary: "Positive comment",
    };

    await InstagramComment.updateOne(
      {
        tenantId,
        commentId,
      },
      {
        $set: {
          analysis,
          analysisStatus: "completed",
          analyzedAt: new Date(),
        },
      },
    );
  },

  {
    connection,

    concurrency: 10,
  },
);

module.exports = worker;
