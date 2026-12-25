const express = require("express");

const { syncPosts } = require("../controllers/post.controller");


const router = express.Router();

router.post("/sync", syncPosts);

module.exports = router;
