const express = require("express");

const webhookRoutes = require("./routes/webhookRoutes");

const instagramRoutes = require("./routes/instagram.routes");
const postRoutes = require("./routes/post.routes");
const commentRoutes = require("./routes/comment.routes");
const app = express();

app.use(
  express.json({
    verify: (req, res, buf) => {
      if (req.originalUrl.startsWith("/webhooks/instagram")) {
        req.rawBody = Buffer.from(buf);
      }
    },
  }),
);

app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "API running",
  });
});

// app.use("/webhooks", webhookRoutes);

app.use("/api/instagram", instagramRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);

module.exports = app;
