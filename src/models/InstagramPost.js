const mongoose = require("mongoose");

const instagramPostSchema = new mongoose.Schema(
  {
    postId: {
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

    // Meta's media ID
    instagramMediaId: {
      type: String,
      required: true,
      index: true,
    },

    mediaType: {
      type: String,
      default: null,
    },

    mediaProductType: {
      type: String,
      default: null,
    },

    caption: {
      type: String,
      default: null,
    },

    permalink: {
      type: String,
      default: null,
    },

    mediaUrl: {
      type: String,
      default: null,
    },

    thumbnailUrl: {
      type: String,
      default: null,
    },

    timestamp: {
      type: Date,
      default: null,
    },

    likeCount: {
      type: Number,
      default: 0,
    },

    commentCount: {
      type: Number,
      default: 0,
    },

    // Number of comments actually stored in our DB
    storedCommentCount: {
      type: Number,
      default: 0,
    },

    commentTopLevelCount: {
      type: Number,
      default: 0,
    },

    lastMetaCommentCount: {
      type: Number,
      default: 0,
    },

    commentsSynced: {
      type: Boolean,
      default: false,
    },

    commentSyncStatus: {
      type: String,
      enum: ["pending", "syncing", "completed", "partial", "failed"],
      default: "pending",
      index: true,
    },

    // Pagination state
    commentNextCursor: {
      type: String,
      default: null,
    },

    hasMoreComments: {
      type: Boolean,
      default: true,
    },

    lastCommentSyncAt: {
      type: Date,
      default: null,
    },

    lastCommentSyncStartedAt: {
      type: Date,
      default: null,
    },

    lastCommentSyncCompletedAt: {
      type: Date,
      default: null,
    },

    lastSyncError: {
      type: String,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

instagramPostSchema.index({
  tenantId: 1,
  instagramAccountId: 1,
});

instagramPostSchema.index({
  tenantId: 1,
  instagramMediaId: 1,
});

instagramPostSchema.index({
  tenantId: 1,
  instagramAccountId: 1,
  timestamp: -1,
});

module.exports = mongoose.model("InstagramPost", instagramPostSchema);
