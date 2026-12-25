const InstagramAccount = require("../models/InstagramAccount");
const Tenant = require("../models/Tenant");

const { getInstagramAccount, getInstagramPosts } = require("../services/meta/instagram.service");

const { encrypt, decrypt } = require("../utils/crypto");

const { createId } = require("../utils/customId");

const connectInstagramAccount = async (req, res) => {
  try {
    const {
      tenantId,
      accessToken,
      instagramBusinessAccountId,
      username,
      account_type,
      profile_picture_url,
      name,
    } = req.body;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: "tenantId is required",
      });
    }

    if (!accessToken) {
      return res.status(400).json({
        success: false,
        message: "accessToken is required",
      });
    }

    if (!instagramBusinessAccountId) {
      return res.status(400).json({
        success: false,
        message: "instagramBusinessAccountId is required",
      });
    }

    const tenant = await Tenant.findOne({
      tenantId,
      status: "active",
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    /*
     * Validate the token by actually
     * requesting the Instagram account.
     */
    const instagram = await getInstagramAccount({
      accessToken,
      instagramBusinessAccountId,
    });

    if (!instagram || !instagram.id) {
      return res.status(400).json({
        success: false,
        message: "Meta did not return a valid Instagram account",
      });
    }

    /*
     * Check if this Instagram account
     * is already connected to this tenant.
     */
    let account = await InstagramAccount.findOne({
      tenantId,
      instagramBusinessAccountId,
    });

    // const encryptedToken = encrypt(accessToken);

    if (account) {
      account.username = username || account.username;

      account.name = name || null;

      account.profilePictureUrl = instagram?.profile_picture_url || null;

      account.accountType = instagram?.account_type || "UNKNOWN";

      account.accessToken = accessToken;

      account.tokenStatus = "active";

      account.isActive = true;

      account.lastSyncError = null;

      await account.save();

      return res.status(200).json({
        success: true,
        message: "Instagram account reconnected successfully",
        data: {
          instagramAccountId: account.instagramAccountId,

          instagramBusinessAccountId: account.instagramBusinessAccountId,

          username: account.username,

          accountType: account.accountType,

          tokenStatus: account.tokenStatus,
        },
      });
    }

    /*
     * Create our internal ID.
     */
    const instagramAccountId = createId("ig");

    account = await InstagramAccount.create({
      instagramAccountId,

      tenantId,

      instagramBusinessAccountId,

      username: username || "unknown",

      name: name || null,

      profilePictureUrl: instagram?.profile_picture_url || null,

      accountType: account_type || "UNKNOWN",

      accessToken: accessToken,

      tokenType: "USER",

      tokenStatus: "active",

      webhookSubscribed: false,

      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Instagram account connected successfully",

      data: {
        instagramAccountId: account.instagramAccountId,

        instagramBusinessAccountId: account.instagramBusinessAccountId,

        username: account.username,

        name: account.name,

        accountType: account.accountType,

        tokenStatus: account.tokenStatus,
      },
    });
  } catch (error) {
    console.error("Instagram connection failed:", error);

    /*
     * Meta invalid token.
     */
    if (error.code === 190 || error.httpStatus === 401) {
      return res.status(401).json({
        success: false,
        message: "Instagram access token is invalid or expired",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to connect Instagram account",
    });
  }
};

module.exports = {
  connectInstagramAccount,
};
