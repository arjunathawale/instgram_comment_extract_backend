const { request } = require("./meta.client");

const getInstagramPosts = async ({
  accessToken,
  instagramBusinessAccountId,
  after,
  limit = 100,
}) => {
  const fields = [
    "id",
    "caption",
    "media_type",
    "media_product_type",
    "media_url",
    "thumbnail_url",
    "permalink",
    "timestamp",
    "like_count",
    "comments_count",
  ].join(",");

  const params = {
    fields,
    limit,
  };

  if (after) {
    params.after = after;
  }

  return request({
    path: `/${instagramBusinessAccountId}/media`,
    accessToken,
    params,
  });
};

module.exports = {
  getInstagramPosts,
};
