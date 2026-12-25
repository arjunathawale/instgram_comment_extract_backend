const InstagramAccount = require("../../models/InstagramAccount");
const InstagramPost = require("../../models/InstagramPost");

const { getInstagramPosts } = require("../meta/post.service");

const { decrypt } = require("../../utils/crypto");

const { createId } = require("../../utils/customId");

const postQueue = require("../../queues/post.queue");

const syncInstagramPosts = async ({
  tenantId,
  instagramAccountId,
  after = null,
}) => {
  /*
   * 1. Find the connected Instagram account
   */
  const account = await InstagramAccount.findOne({
    tenantId,
    instagramAccountId,
    isActive: true,
  });

  if (!account) {
    throw new Error("Instagram account not found");
  }

  if (account.tokenStatus !== "active") {
    throw new Error("Instagram access token is not active");
  }

  /*
   * 2. Decrypt token
   */
//   const accessToken = decrypt(account.accessToken);
  const accessToken = account.accessToken;

  /*
   * 3. Request one page from Meta
   */
  const response = await getInstagramPosts({
    accessToken,
    instagramBusinessAccountId: account.instagramBusinessAccountId,
    after,
    limit: 100,
  });

  const posts = response?.data || [];

  /*
   * 4. Save every post
   */
  for (const post of posts) {
    await savePost({
      tenantId,
      instagramAccountId,
      post,
    });
  }

  /*
   * 5. Queue next page
   */
  const nextCursor = response?.paging?.cursors?.after;

  const hasNextPage = Boolean(response?.paging?.next);

  if (hasNextPage && nextCursor) {
    await postQueue.add("sync-post-page", {
      tenantId,
      instagramAccountId,
      after: nextCursor,
    });
  }

  /*
   * 6. Update account sync information
   */
  await InstagramAccount.updateOne(
    {
      tenantId,
      instagramAccountId,
    },
    {
      $set: {
        lastPostSyncAt: new Date(),
        lastSuccessfulSyncAt: new Date(),
        lastSyncError: null,
      },
    },
  );

  return {
    fetched: posts.length,

    hasNextPage,

    nextCursor: nextCursor || null,
  };
};

const savePost = async ({ tenantId, instagramAccountId, post }) => {
  if (!post?.id) {
    return null;
  }

  const existingPost = await InstagramPost.findOne({
    tenantId,
    instagramMediaId: post.id,
  });

  /*
   * New post
   */
  if (!existingPost) {
    const postId = createId("post");

    const newPost = await InstagramPost.create({
      postId,

      tenantId,

      instagramAccountId,

      instagramMediaId: post.id,

      mediaType: post.media_type || null,

      mediaProductType: post.media_product_type || null,

      caption: post.caption || null,

      permalink: post.permalink || null,

      mediaUrl: post.media_url || null,

      thumbnailUrl: post.thumbnail_url || null,

      timestamp: post.timestamp ? new Date(post.timestamp) : null,

      likeCount: Number(post.like_count || 0),

      commentCount: Number(post.comments_count || 0),

      storedCommentCount: 0,

      lastMetaCommentCount: Number(post.comments_count || 0),

      commentsSynced: false,

      commentSyncStatus: "pending",

      hasMoreComments: true,

      commentNextCursor: null,

      isActive: true,
    });

    return newPost;
  }

  /*
   * Existing post
   *
   * We update information that can
   * change on Instagram.
   */
  await InstagramPost.updateOne(
    {
      tenantId,

      instagramMediaId: post.id,
    },
    {
      $set: {
        caption: post.caption || null,

        mediaType: post.media_type || null,

        mediaProductType: post.media_product_type || null,

        mediaUrl: post.media_url || null,

        thumbnailUrl: post.thumbnail_url || null,

        permalink: post.permalink || null,

        likeCount: Number(post.like_count || 0),

        commentCount: Number(post.comments_count || 0),

        lastMetaCommentCount: Number(post.comments_count || 0),
      },
    },
  );

  return existingPost;
};

module.exports = {
  syncInstagramPosts,
  savePost,
};
