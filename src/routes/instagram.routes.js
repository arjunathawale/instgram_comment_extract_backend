const express = require("express");

const {
  connectInstagramAccount,
} = require("../controllers/instagram.controller");

const router = express.Router();

router.post("/connect", connectInstagramAccount);

module.exports = router;
