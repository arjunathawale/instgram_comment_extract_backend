const mongoose = require("mongoose");

const webhookEventSchema = new mongoose.Schema(
  {
    // _id: false,

    eventId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    eventKey: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    instagramUserId: {
      type: String,
      required: true,
      index: true,
    },

    field: {
      type: String,
      default: null,
    },

    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    status: {
      type: String,
      enum: ["received", "processed", "failed"],
      default: "received",
    },

    error: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("WebhookEvent", webhookEventSchema);
