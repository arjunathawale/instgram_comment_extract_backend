const app = require("./app");
const env = require("./config/env");
const connectDB = require("./config/db");
require("./workers/postWorker");
require("./workers/queue.worker");

const startServer = async () => {
  try {
    await connectDB();
    app.listen(env.PORT, () => {
      console.log(
        `Server running on http://localhost:${env.PORT}`
      );
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();