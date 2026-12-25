const mongoose = require("mongoose");

const syncJobSchema = new mongoose.Schema(
  {
    syncJobId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    tenantId: {
      type: String,
      required: true,
      index: true,
    },

    instagramAccountId: {
      type: String,
      required: true,
      index: true,
    },

    postId: {
      type: String,
      default: null,
      index: true,
    },

    jobType: {
      type: String,
      enum: [
        "post_sync",
        "comment_sync",
        "comment_reconciliation",
        "webhook_comment",
      ],
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["queued", "processing", "completed", "failed", "retrying"],
      default: "queued",
      index: true,
    },

    attempts: {
      type: Number,
      default: 0,
    },

    maxAttempts: {
      type: Number,
      default: 5,
    },

    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    failedAt: {
      type: Date,
      default: null,
    },

    errorMessage: {
      type: String,
      default: null,
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

syncJobSchema.index({
  tenantId: 1,
  jobType: 1,
  status: 1,
});

syncJobSchema.index({
  tenantId: 1,
  postId: 1,
  jobType: 1,
});

module.exports = mongoose.model("SyncJob", syncJobSchema);
