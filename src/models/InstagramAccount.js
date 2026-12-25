const mongoose = require("mongoose");

const instagramAccountSchema = new mongoose.Schema(
  {
    instagramAccountId: {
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

    // Instagram's actual ID
    instagramBusinessAccountId: {
      type: String,
      required: true,
      index: true,
    },

    username: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    name: {
      type: String,
      default: null,
    },

    profilePictureUrl: {
      type: String,
      default: null,
    },

    accountType: {
      type: String,
      enum: ["BUSINESS", "CREATOR", "UNKNOWN"],
      default: "UNKNOWN",
    },

    // Encrypted Meta access token will be stored here later.
    accessToken: {
      type: String,
      required: true,
    },

    tokenType: {
      type: String,
      default: "USER",
    },

    tokenExpiresAt: {
      type: Date,
      default: null,
    },

    dataAccessExpiresAt: {
      type: Date,
      default: null,
    },

    tokenStatus: {
      type: String,
      enum: [
        "active",
        "expired",
        "invalid",
        "revoked",
      ],
      default: "active",
      index: true,
    },

    webhookSubscribed: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    lastPostSyncAt: {
      type: Date,
      default: null,
    },

    lastSuccessfulSyncAt: {
      type: Date,
      default: null,
    },

    lastSyncError: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

instagramAccountSchema.index({
  tenantId: 1,
  instagramBusinessAccountId: 1,
});

instagramAccountSchema.index({
  tenantId: 1,
  username: 1,
});

module.exports = mongoose.model(
  "InstagramAccount",
  instagramAccountSchema
);