const express = require("express");

const { syncComments } = require("../controllers/comment.controller");

const router = express.Router();

router.post("/sync", syncComments);

module.exports = router;
