const { request } = require("./meta.client");

const getInstagramCommentCount = async ({ accessToken, mediaId }) => {
  const response = await request({
    path: `/${mediaId}`,
    accessToken,
    params: {
      fields: "comments_count",
    },
  });

  return Number(response?.comments_count || 0);
};

module.exports = {
  getInstagramCommentCount,
};
