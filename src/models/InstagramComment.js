const mongoose = require("mongoose");

const instagramCommentSchema = new mongoose.Schema(
  {
    commentId: {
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
      required: true,
      index: true,
    },

    mediaId: {
      type: String,
      required: true,
      index: true,
    },

    // Actual Meta comment ID
    instagramCommentId: {
      type: String,
      required: true,
      index: true,
    },

    parentCommentId: {
      type: String,
      default: null,
      index: true,
    },

    username: {
      type: String,
      default: null,
    },

    text: {
      type: String,
      default: "",
    },

    timestamp: {
      type: Date,
      default: null,
    },

    hidden: {
      type: Boolean,
      default: false,
    },

    isReply: {
      type: Boolean,
      default: false,
      index: true,
    },

    likeCount: {
      type: Number,
      default: 0,
    },

    analysisStatus: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
      index: true,
    },

    analysis: {
      sentiment: {
        type: String,
        default: null,
      },

      category: {
        type: String,
        default: null,
      },

      language: {
        type: String,
        default: null,
      },

      intent: {
        type: String,
        default: null,
      },

      confidence: {
        type: Number,
        default: null,
      },

      analyzedAt: {
        type: Date,
        default: null,
      },
    },

    lastSyncedAt: {
      type: Date,
      default: null,
    },

    source: {
      type: String,
      enum: ["api", "webhook"],
      default: "api",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

instagramCommentSchema.index(
  {
    tenantId: 1,
    instagramCommentId: 1,
  },
  {
    unique: true,
  },
);

instagramCommentSchema.index({
  tenantId: 1,
  postId: 1,
  timestamp: -1,
});

instagramCommentSchema.index({
  tenantId: 1,
  postId: 1,
  isReply: 1,
});

instagramCommentSchema.index({
  tenantId: 1,
  analysisStatus: 1,
});

module.exports = mongoose.model("InstagramComment", instagramCommentSchema);
