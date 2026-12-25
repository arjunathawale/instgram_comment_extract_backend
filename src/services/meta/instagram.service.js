const { request } = require("./meta.client");

const getInstagramAccount = async ({
  accessToken,
  instagramBusinessAccountId,
}) => {
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  if (!instagramBusinessAccountId) {
    throw new Error("Instagram Business Account ID is required");
  }

  const fields = ["id", "username", "name", "profile_picture_url"].join(",");

  return request({
    path: `/${instagramBusinessAccountId}`,
    accessToken,
    params: {
      fields,
    },
  });
};

const getInstagramPosts = async ({
  accessToken,
  instagramBusinessAccountId,
}) => {
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  if (!instagramBusinessAccountId) {
    throw new Error("Instagram Business Account ID is required");
  }

  const fields = [
    "id",
    "caption",
    "media_type",
    "media_url",
    "permalink",
    "thumbnail_url",
    "timestamp",
    "username",
    "like_count",
    "comments_count",
  ].join(",");

  return request({
    path: `/${instagramBusinessAccountId}/media`,
    accessToken,
    params: {
      fields,
    },
  });
};

const getInstagramComments = async ({
  accessToken,
  mediaId,
}) => {
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  if (!mediaId) {
    throw new Error("Instagram Business Account ID is required");
  }

  const params = {
    fields: "id,text,username,timestamp,hidden,replies.limit(100){id,text,username,timestamp,hidden}",
    limit: 100,
  };

  if (after) {
    params.after = after;
  }

  return request({
    path: `/${mediaId}/comments`,
    accessToken,
    params,
  });
};

module.exports = {
  getInstagramAccount,
  getInstagramPosts,
};
