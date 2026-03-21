import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

// Create a new forum post
export const createPost = async (req: AuthRequest, res: Response) => {
  try {
    const { channelId } = req.params;
    const { title, content, tags } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    // Check if user is a member of the server
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: { server: true },
    });

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    const member = await prisma.serverMember.findFirst({
      where: {
        serverId: channel.serverId,
        userId: req.user!.userId,
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const post = await prisma.forumPost.create({
      data: {
        channelId,
        authorId: req.user!.userId,
        title,
        content,
        tags: tags || [],
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            replies: true,
            votes: true,
          },
        },
      },
    });

    res.status(201).json(post);
  } catch (error) {
    logger.error('Failed to create forum post', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to create post' });
  }
};

// Get posts in a channel with sorting
export const getPosts = async (req: AuthRequest, res: Response) => {
  try {
    const { channelId } = req.params;
    const { sort = 'new', limit = 50, offset = 0 } = req.query;

    // Check if user is a member
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: { server: true },
    });

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    const member = await prisma.serverMember.findFirst({
      where: {
        serverId: channel.serverId,
        userId: req.user!.userId,
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Access denied' });
    }

    let orderBy: any = { createdAt: 'desc' };

    if (sort === 'top') {
      // Sort by vote count
      const posts = await prisma.forumPost.findMany({
        where: { channelId },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
          votes: true,
          _count: {
            select: {
              replies: true,
            },
          },
        },
        take: Number(limit),
        skip: Number(offset),
      });

      // Calculate vote scores and sort
      const postsWithScores = posts.map(post => ({
        ...post,
        voteScore: post.votes.reduce((sum, vote) => sum + vote.value, 0),
      }));

      postsWithScores.sort((a, b) => b.voteScore - a.voteScore);
      return res.json(postsWithScores);
    } else if (sort === 'hot') {
      // Hot algorithm: recent activity + votes
      const posts = await prisma.forumPost.findMany({
        where: { channelId },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
          votes: true,
          replies: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
          _count: {
            select: {
              replies: true,
            },
          },
        },
        take: Number(limit),
        skip: Number(offset),
      });

      // Calculate hot score
      const postsWithScores = posts.map(post => {
        const voteScore = post.votes.reduce((sum, vote) => sum + vote.value, 0);
        const hoursSinceCreation = (Date.now() - post.createdAt.getTime()) / (1000 * 60 * 60);
        const lastReplyTime = post.replies[0]?.createdAt.getTime() || post.createdAt.getTime();
        const hoursSinceActivity = (Date.now() - lastReplyTime) / (1000 * 60 * 60);

        // Hot score formula: (votes + replies) / (time_decay)
        const hotScore = (voteScore + post._count.replies) / Math.pow(hoursSinceActivity + 2, 1.5);

        return { ...post, hotScore };
      });

      postsWithScores.sort((a, b) => b.hotScore - a.hotScore);
      return res.json(postsWithScores);
    }

    // Default: sort by new
    const posts = await prisma.forumPost.findMany({
      where: { channelId },
      orderBy,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        votes: true,
        _count: {
          select: {
            replies: true,
          },
        },
      },
      take: Number(limit),
      skip: Number(offset),
    });

    const postsWithScores = posts.map(post => ({
      ...post,
      voteScore: post.votes.reduce((sum, vote) => sum + vote.value, 0),
    }));

    res.json(postsWithScores);
  } catch (error) {
    logger.error('Failed to get forum posts', {
      error,
      correlationId: req.correlationId,
    });
    res.status(500).json({ error: 'Failed to get posts' });
  }
};

// Get a single post with details
export const getPost = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const post = await prisma.forumPost.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        channel: {
          include: {
            server: true,
          },
        },
        votes: true,
        _count: {
          select: {
            replies: true,
          },
        },
      },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Check if user is a member
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId: post.channel.serverId,
        userId: req.user!.userId,
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Increment view count
    await prisma.forumPost.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    const voteScore = post.votes.reduce((sum, vote) => sum + vote.value, 0);
    const userVote = post.votes.find(v => v.userId === req.user!.userId);

    res.json({
      ...post,
      voteScore,
      userVote: userVote?.value || 0,
    });
  } catch (error) {
    logger.error('Failed to get forum post', {
      error,
      correlationId: req.correlationId,
    });
    res.status(500).json({ error: 'Failed to get post' });
  }
};

// Update a post
export const updatePost = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, content, tags } = req.body;

    const post = await prisma.forumPost.findUnique({
      where: { id },
      include: { channel: { include: { server: true } } },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Check if user is author or admin
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId: post.channel.serverId,
        userId: req.user!.userId,
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const isAuthor = post.authorId === req.user!.userId;
    const isAdmin = member.role === 'ADMIN' || member.role === 'OWNER';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({ error: 'Only the author or admins can edit this post' });
    }

    const updatedPost = await prisma.forumPost.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(content && { content }),
        ...(tags && { tags }),
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    res.json(updatedPost);
  } catch (error) {
    logger.error('Failed to update forum post', {
      error,
      correlationId: req.correlationId,
    });
    res.status(500).json({ error: 'Failed to update post' });
  }
};

// Delete a post
export const deletePost = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const post = await prisma.forumPost.findUnique({
      where: { id },
      include: { channel: { include: { server: true } } },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const member = await prisma.serverMember.findFirst({
      where: {
        serverId: post.channel.serverId,
        userId: req.user!.userId,
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const isAuthor = post.authorId === req.user!.userId;
    const isAdmin = member.role === 'ADMIN' || member.role === 'OWNER';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({ error: 'Only the author or admins can delete this post' });
    }

    await prisma.forumPost.delete({
      where: { id },
    });

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete forum post', {
      error,
      correlationId: req.correlationId,
    });
    res.status(500).json({ error: 'Failed to delete post' });
  }
};

// Add a reply to a post
export const addReply = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const post = await prisma.forumPost.findUnique({
      where: { id },
      include: { channel: { include: { server: true } } },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (post.locked) {
      return res.status(403).json({ error: 'This post is locked' });
    }

    const member = await prisma.serverMember.findFirst({
      where: {
        serverId: post.channel.serverId,
        userId: req.user!.userId,
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const reply = await prisma.forumReply.create({
      data: {
        postId: id,
        authorId: req.user!.userId,
        content,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    res.status(201).json(reply);
  } catch (error) {
    logger.error('Failed to add reply', {
      error,
      correlationId: req.correlationId,
    });
    res.status(500).json({ error: 'Failed to add reply' });
  }
};

// Get replies for a post
export const getReplies = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const post = await prisma.forumPost.findUnique({
      where: { id },
      include: { channel: { include: { server: true } } },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const member = await prisma.serverMember.findFirst({
      where: {
        serverId: post.channel.serverId,
        userId: req.user!.userId,
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const replies = await prisma.forumReply.findMany({
      where: { postId: id },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
      take: Number(limit),
      skip: Number(offset),
    });

    res.json(replies);
  } catch (error) {
    logger.error('Failed to get replies', {
      error,
      correlationId: req.correlationId,
    });
    res.status(500).json({ error: 'Failed to get replies' });
  }
};

// Vote on a post
export const votePost = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { value } = req.body;

    if (value !== 1 && value !== -1 && value !== 0) {
      return res.status(400).json({ error: 'Vote value must be 1 (upvote), -1 (downvote), or 0 (remove vote)' });
    }

    const post = await prisma.forumPost.findUnique({
      where: { id },
      include: { channel: { include: { server: true } } },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const member = await prisma.serverMember.findFirst({
      where: {
        serverId: post.channel.serverId,
        userId: req.user!.userId,
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Check if user already voted
    const existingVote = await prisma.forumVote.findUnique({
      where: {
        postId_userId: {
          postId: id,
          userId: req.user!.userId,
        },
      },
    });

    if (value === 0) {
      // Remove vote
      if (existingVote) {
        await prisma.forumVote.delete({
          where: { id: existingVote.id },
        });
      }
      return res.json({ message: 'Vote removed' });
    }

    if (existingVote) {
      // Update existing vote
      await prisma.forumVote.update({
        where: { id: existingVote.id },
        data: { value },
      });
    } else {
      // Create new vote
      await prisma.forumVote.create({
        data: {
          postId: id,
          userId: req.user!.userId,
          value,
        },
      });
    }

    // Get updated vote count
    const votes = await prisma.forumVote.findMany({
      where: { postId: id },
    });

    const voteScore = votes.reduce((sum, vote) => sum + vote.value, 0);

    res.json({ voteScore, userVote: value });
  } catch (error) {
    logger.error('Failed to vote on post', {
      error,
      correlationId: req.correlationId,
    });
    res.status(500).json({ error: 'Failed to vote' });
  }
};

// Pin a post
export const pinPost = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { pinned } = req.body;

    const post = await prisma.forumPost.findUnique({
      where: { id },
      include: { channel: { include: { server: true } } },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Check if user is admin or owner
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId: post.channel.serverId,
        userId: req.user!.userId,
        role: {
          in: ['OWNER', 'ADMIN'],
        },
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Only admins and owners can pin posts' });
    }

    const updatedPost = await prisma.forumPost.update({
      where: { id },
      data: { pinned: pinned !== undefined ? pinned : !post.pinned },
    });

    res.json(updatedPost);
  } catch (error) {
    logger.error('Failed to pin post', {
      error,
      correlationId: req.correlationId,
    });
    res.status(500).json({ error: 'Failed to pin post' });
  }
};

// Lock a post
export const lockPost = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { locked } = req.body;

    const post = await prisma.forumPost.findUnique({
      where: { id },
      include: { channel: { include: { server: true } } },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Check if user is admin or owner
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId: post.channel.serverId,
        userId: req.user!.userId,
        role: {
          in: ['OWNER', 'ADMIN'],
        },
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Only admins and owners can lock posts' });
    }

    const updatedPost = await prisma.forumPost.update({
      where: { id },
      data: { locked: locked !== undefined ? locked : !post.locked },
    });

    res.json(updatedPost);
  } catch (error) {
    logger.error('Failed to lock post', {
      error,
      correlationId: req.correlationId,
    });
    res.status(500).json({ error: 'Failed to lock post' });
  }
};
