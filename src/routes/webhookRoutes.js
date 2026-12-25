const express = require("express");

const {
  verifyWebhook,
  receiveWebhook,
} = require("../controllers/webhookController");

const router = express.Router();

router.get("/instagram", verifyWebhook);

router.post("/instagram", receiveWebhook);

module.exports = router;
