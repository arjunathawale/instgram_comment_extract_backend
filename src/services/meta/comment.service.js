const { request } = require("./meta.client");

const getInstagramComments = async ({
  accessToken,
  mediaId,
  after = null,
  limit = 2,
}) => {
  const fields = [
    "id",
    "text",
    "username",
    "timestamp",
    "hidden",
    "like_count",
    "replies",
  ].join(",");

  const params = {
    fields,
    limit,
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

const getInstagramReplies = async ({
  accessToken,
  commentId,
  after = null,
  limit = 2,
}) => {
  const fields = [
    "id",
    "text",
    "username",
    "timestamp",
    "hidden",
    "like_count",
  ].join(",");

  const params = {
    fields,
    limit,
  };

  if (after) {
    params.after = after;
  }

  return request({
    path: `/${commentId}/replies`,
    accessToken,
    params,
  });
};

module.exports = {
  getInstagramComments,
  getInstagramReplies,
};
