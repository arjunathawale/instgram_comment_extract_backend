const axios = require("axios");
const env = require("../../config/env");
const { decrypt } = require("../../utils/crypto");

const GRAPH_URL = `https://graph.facebook.com/${env.META_API_VERSION}`;

const request = async ({
  path,
  accessToken,
  params = {},
  data = {},
}) => {

  if (!accessToken) {
    throw new Error("Instagram access token is required");
  }

  try {
    const response = await axios.get(`${GRAPH_URL}${path}`, {
      params: {
        ...params,
        access_token: accessToken
      },
      timeout: 30000
    })

    return response.data;
  } catch (error) {
    console.log("Meta API request error:", error.response);
    const metaError = error?.response?.data?.error;

    const normalizedError = new Error(
      metaError?.message || error.message || "Meta API request failed",
    );

    normalizedError.code = metaError?.code || null;

    normalizedError.errorSubcode = metaError?.error_subcode || null;

    normalizedError.type = metaError?.type || null;

    normalizedError.httpStatus = error?.response?.status || 500;

    normalizedError.metaError = metaError || null;

    throw normalizedError;
  }
};

module.exports = {
  request,
};
