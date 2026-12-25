const InstagramAccount = require("../../models/InstagramAccount");

const InstagramPost = require("../../models/InstagramPost");

const InstagramComment = require("../../models/InstagramComment");

const {
  getInstagramComments,
  getInstagramReplies,
} = require("../meta/comment.service");

const { decrypt } = require("../../utils/crypto");

const { createId } = require("../../utils/customId");

const commentQueue = require("../../queues/comment.queue");

const buildCommentOperation = ({
  tenantId,
  instagramAccountId,
  postId,
  mediaId,
  comment,
  isReply = false,
  parentCommentId = null,
}) => {
  if (!comment?.id) {
    return null;
  }

  return {
    updateOne: {
      filter: {
        tenantId,

        instagramCommentId: comment.id,
      },

      update: {
        /*
         * Only update fields which can
         * legitimately change.
         */
        $set: {
          username: comment.username || null,

          text: comment.text || "",

          hidden: Boolean(comment.hidden),

          likeCount: Number(comment.like_count || 0),

          lastSyncedAt: new Date(),

          source: "api",
        },

        /*
         * Only set these when the document
         * is created for the first time.
         */
        $setOnInsert: {
          commentId: createId("comment"),

          tenantId,

          instagramAccountId,

          postId,

          mediaId,

          instagramCommentId: comment.id,

          parentCommentId,

          timestamp: comment.timestamp ? new Date(comment.timestamp) : null,

          isReply,

          analysisStatus: "pending",
        },
      },

      upsert: true,
    },
  };
};

const saveParentComments = async ({
  tenantId,
  instagramAccountId,
  postId,
  mediaId,
  comments,
}) => {
  const operations = [];

  for (const comment of comments) {
    const operation = buildCommentOperation({
      tenantId,

      instagramAccountId,

      postId,

      mediaId,

      comment,

      isReply: false,

      parentCommentId: null,
    });

    if (operation) {
      operations.push(operation);
    }
  }

  if (!operations.length) {
    return {
      inserted: 0,
      matched: 0,
      modified: 0,
    };
  }

  return InstagramComment.bulkWrite(operations, {
    ordered: false,
  });
};

const saveReplies = async ({
  tenantId,
  instagramAccountId,
  postId,
  mediaId,
  parentCommentId,
  replies,
}) => {
  const operations = [];

  for (const reply of replies) {
    const operation = buildCommentOperation({
      tenantId,

      instagramAccountId,

      postId,

      mediaId,

      comment: reply,

      isReply: true,

      parentCommentId,
    });

    if (operation) {
      operations.push(operation);
    }
  }

  if (!operations.length) {
    return {
      inserted: 0,
      matched: 0,
      modified: 0,
    };
  }

  return InstagramComment.bulkWrite(operations, {
    ordered: false,
  });
};

const syncRepliesForComment = async ({
  accessToken,
  tenantId,
  instagramAccountId,
  postId,
  mediaId,
  parentComment,
}) => {
  const parent = await InstagramComment.findOne({
    tenantId,

    instagramCommentId: parentComment.id,
  });

  if (!parent) {
    throw new Error(`Parent comment not found: ${parentComment.id}`);
  }

  let after = null;

  let hasNextPage = true;

  while (hasNextPage) {
    const response = await getInstagramReplies({
      accessToken,

      commentId: parentComment.id,

      after,

      limit: 100,
    });

    const replies = response?.data || [];

    if (replies.length) {
      await saveReplies({
        tenantId,

        instagramAccountId,

        postId,

        mediaId,

        parentCommentId: parent.commentId,

        replies,
      });
    }

    const nextCursor = response?.paging?.cursors?.after;

    hasNextPage = Boolean(response?.paging?.next && nextCursor);

    after = nextCursor || null;
  }
};

const syncInstagramComments = async ({
  tenantId,
  instagramAccountId,
  postId,
  after = null,
}) => {
  /*
   * Find post belonging to this tenant
   */
  const post = await InstagramPost.findOne({
    tenantId,
    postId,
    isActive: true,
  });

  if (!post) {
    throw new Error("Instagram post not found");
  }

  /*
   * Find Instagram account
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
   * Decrypt token
   */
  //   const accessToken = decrypt(account.accessToken);
  const accessToken = account.accessToken;

  /*
   * Mark syncing
   */
  await InstagramPost.updateOne(
    {
      tenantId,

      postId,
    },
    {
      $set: {
        commentSyncStatus: "syncing",

        lastCommentSyncStartedAt: new Date(),

        lastSyncError: null,
      },
    },
  );

  /*
   * Fetch one page
   */
  const response = await getInstagramComments({
    accessToken,

    mediaId: post.instagramMediaId,

    after,

    limit: 100,
  });

  const comments = response?.data || [];

  /*
   * Save parent comments
   */
  await saveParentComments({
    tenantId,

    instagramAccountId,

    postId,

    mediaId: post.instagramMediaId,

    comments,
  });

  /*
   * Save replies for each parent
   */
  for (const comment of comments) {
    if (comment?.replies?.data?.length) {
      await syncRepliesForComment({
        accessToken,

        tenantId,

        instagramAccountId,

        postId,

        mediaId: post.instagramMediaId,

        parentComment: comment,
      });
    }
  }

  /*
   * Determine next page
   */
  const nextCursor = response?.paging?.cursors?.after;

  const hasNextPage = Boolean(response?.paging?.next && nextCursor);

  /*
   * Save pagination state
   */
  await InstagramPost.updateOne(
    {
      tenantId,

      postId,
    },
    {
      $set: {
        commentNextCursor: nextCursor || null,

        hasMoreComments: hasNextPage,

        lastCommentSyncAt: new Date(),
      },
    },
  );

  /*
   * Queue next page
   */
  if (hasNextPage) {
    await InstagramPost.updateOne(
      {
        tenantId,

        postId,
      },

      {
        $set: {
          commentNextCursor: nextCursor,

          hasMoreComments: true,

          commentSyncStatus: "syncing",

          lastCommentSyncAt: new Date(),
        },
      },
    );

    await commentQueue.add(
      "instagram-comment-syncs",
      {
        tenantId,

        instagramAccountId,

        postId,

        after: nextCursor,
      },

      {
        jobId: `comment-${tenantId}-${postId}-${nextCursor}`,
      },
    );

    return {
      fetchedComments: comments.length,

      hasNextPage: true,

      nextCursor,
    };
  }

  return {
    fetchedComments: comments.length,

    hasNextPage,

    nextCursor: nextCursor || null,
  };
};

module.exports = {
  syncInstagramComments,

  saveParentComments,

  saveReplies,

  syncRepliesForComment,

  buildCommentOperation,
};
