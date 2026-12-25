require("dotenv").config();

const env = {
  PORT: Number(process.env.PORT || 5000),

  MONGO_URI: process.env.MONGO_URI,

  REDIS_HOST: process.env.REDIS_HOST || "127.0.0.1",

  REDIS_PORT: Number(process.env.REDIS_PORT || 6379),

  REDIS_PASSWORD: process.env.REDIS_PASSWORD || undefined,

  META_GRAPH_URL: process.env.META_GRAPH_URL || "https://graph.facebook.com",

  META_API_VERSION: process.env.META_API_VERSION || "v23.0",

  META_APP_ID: process.env.META_APP_ID,

  META_APP_SECRET: process.env.META_APP_SECRET,

  META_WEBHOOK_VERIFY_TOKEN: process.env.META_WEBHOOK_VERIFY_TOKEN,

  TOKEN_ENCRYPTION_KEY: process.env.TOKEN_ENCRYPTION_KEY,
};

module.exports = env;
