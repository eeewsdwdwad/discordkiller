import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';
import { getIO } from '../../config/socket.js';

// Send friend request
export const sendFriendRequest = async (req: AuthRequest, res: Response) => {
  try {
    const { friendId } = req.body;
    const userId = req.user!.userId;

    if (userId === friendId) {
      return res.status(400).json({ error: 'Cannot send friend request to yourself' });
    }

    // Check if user is blocked
    const isBlocked = await prisma.block.findFirst({
      where: {
        OR: [
          { blockerId: friendId, blockedId: userId },
          { blockerId: userId, blockedId: friendId },
        ],
      },
    });

    if (isBlocked) {
      return res.status(403).json({ error: 'Cannot send friend request' });
    }

    // Check if friendship already exists
    const existingFriendship = await prisma.friendship.findFirst({
      where: {
        OR: [
          { senderId: userId, receiverId: friendId },
          { senderId: friendId, receiverId: userId },
        ],
      },
    });

    if (existingFriendship) {
      if (existingFriendship.status === 'ACCEPTED') {
        return res.status(400).json({ error: 'Already friends' });
      }
      if (existingFriendship.status === 'PENDING') {
        return res.status(400).json({ error: 'Friend request already sent' });
      }
    }

    // Create friend request
    const friendship = await prisma.friendship.create({
      data: {
        senderId: userId,
        receiverId: friendId,
        status: 'PENDING',
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
          },
        },
      },
    });

    // Emit socket event to recipient
    const io = getIO();
    io.to(`user:${friendId}`).emit('friend:request', {
      id: friendship.id,
      user: friendship.sender,
      createdAt: friendship.createdAt,
    });

    res.status(201).json(friendship);
  } catch (error) {
    logger.error('Failed to send friend request', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to send friend request' });
  }
};

// Get pending friend requests
export const getPendingRequests = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const requests = await prisma.friendship.findMany({
      where: {
        receiverId: userId,
        status: 'PENDING',
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
            bio: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(requests);
  } catch (error) {
    logger.error('Failed to get pending requests', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get pending requests' });
  }
};

// Accept friend request
export const acceptFriendRequest = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const friendship = await prisma.friendship.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
          },
        },
        friend: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
          },
        },
      },
    });

    if (!friendship) {
      return res.status(404).json({ error: 'Friend request not found' });
    }

    if (friendship.receiverId !== userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (friendship.status !== 'PENDING') {
      return res.status(400).json({ error: 'Request already processed' });
    }

    // Update friendship status
    const updatedFriendship = await prisma.friendship.update({
      where: { id },
      data: { status: 'ACCEPTED' },
    });

    // Emit socket event to both users
    const io = getIO();
    io.to(`user:${friendship.senderId}`).emit('friend:accepted', {
      id: friendship.id,
      friend: friendship.receiver,
    });
    io.to(`user:${friendship.receiverId}`).emit('friend:accepted', {
      id: friendship.id,
      friend: friendship.sender,
    });

    res.json(updatedFriendship);
  } catch (error) {
    logger.error('Failed to accept friend request', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to accept friend request' });
  }
};

// Decline friend request
export const declineFriendRequest = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const friendship = await prisma.friendship.findUnique({
      where: { id },
    });

    if (!friendship) {
      return res.status(404).json({ error: 'Friend request not found' });
    }

    if (friendship.receiverId !== userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (friendship.status !== 'PENDING') {
      return res.status(400).json({ error: 'Request already processed' });
    }

    await prisma.friendship.delete({
      where: { id },
    });

    res.json({ message: 'Friend request declined' });
  } catch (error) {
    logger.error('Failed to decline friend request', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to decline friend request' });
  }
};

// Remove friend
export const removeFriend = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const friendship = await prisma.friendship.findFirst({
      where: {
        OR: [
          { id, senderId: userId },
          { id, receiverId: userId },
        ],
      },
    });

    if (!friendship) {
      return res.status(404).json({ error: 'Friendship not found' });
    }

    await prisma.friendship.delete({
      where: { id },
    });

    // Emit socket event
    const io = getIO();
    const otherUserId = friendship.senderId === userId ? friendship.receiverId : friendship.senderId;
    io.to(`user:${otherUserId}`).emit('friend:removed', { friendshipId: id });

    res.json({ message: 'Friend removed' });
  } catch (error) {
    logger.error('Failed to remove friend', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to remove friend' });
  }
};

// Get friends list
export const getFriends = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [
          { senderId: userId, status: 'ACCEPTED' },
          { receiverId: userId, status: 'ACCEPTED' },
        ],
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
            customStatus: true,
            bio: true,
          },
        },
        receiver: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
            customStatus: true,
            bio: true,
          },
        },
      },
    });

    // Map to return the friend (not the current user)
    const friends = friendships.map((f) => ({
      friendshipId: f.id,
      friend: f.senderId === userId ? f.receiver : f.sender,
      since: f.createdAt,
    }));

    res.json(friends);
  } catch (error) {
    logger.error('Failed to get friends', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get friends' });
  }
};

// Get online friends
export const getOnlineFriends = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [
          { senderId: userId, status: 'ACCEPTED' },
          { receiverId: userId, status: 'ACCEPTED' },
        ],
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
            customStatus: true,
          },
        },
        receiver: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
            customStatus: true,
          },
        },
      },
    });

    // Filter online friends
    const onlineFriends = friendships
      .map((f) => ({
        friendshipId: f.id,
        friend: f.senderId === userId ? f.receiver : f.sender,
      }))
      .filter((f) => f.friend.status !== 'OFFLINE');

    res.json(onlineFriends);
  } catch (error) {
    logger.error('Failed to get online friends', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get online friends' });
  }
};

// Block user
export const blockUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    if (userId === id) {
      return res.status(400).json({ error: 'Cannot block yourself' });
    }

    // Check if already blocked
    const existingBlock = await prisma.block.findUnique({
      where: {
        blockerId_blockedId: {
          blockerId: userId,
          blockedId: id,
        },
      },
    });

    if (existingBlock) {
      return res.status(400).json({ error: 'User already blocked' });
    }

    // Remove friendship if exists
    await prisma.friendship.deleteMany({
      where: {
        OR: [
          { senderId: userId, receiverId: id },
          { senderId: id, receiverId: userId },
        ],
      },
    });

    // Create block
    const block = await prisma.block.create({
      data: {
        blockerId: userId,
        blockedId: id,
      },
      include: {
        blocked: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    res.status(201).json(block);
  } catch (error) {
    logger.error('Failed to block user', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to block user' });
  }
};

// Unblock user
export const unblockUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const block = await prisma.block.findUnique({
      where: {
        blockerId_blockedId: {
          blockerId: userId,
          blockedId: id,
        },
      },
    });

    if (!block) {
      return res.status(404).json({ error: 'Block not found' });
    }

    await prisma.block.delete({
      where: {
        blockerId_blockedId: {
          blockerId: userId,
          blockedId: id,
        },
      },
    });

    res.json({ message: 'User unblocked' });
  } catch (error) {
    logger.error('Failed to unblock user', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to unblock user' });
  }
};

// Get blocked users
export const getBlockedUsers = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const blocks = await prisma.block.findMany({
      where: { blockerId: userId },
      include: {
        blocked: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(blocks);
  } catch (error) {
    logger.error('Failed to get blocked users', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get blocked users' });
  }
};

// Get friend suggestions based on mutual servers
export const getFriendSuggestions = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Get user's servers
    const userServers = await prisma.serverMember.findMany({
      where: { userId },
      select: { serverId: true },
    });

    const serverIds = userServers.map((s) => s.serverId);

    // Get users from same servers
    const potentialFriends = await prisma.serverMember.findMany({
      where: {
        serverId: { in: serverIds },
        userId: { not: userId },
      },
      select: {
        userId: true,
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            bio: true,
          },
        },
        serverId: true,
      },
    });

    // Get existing friendships and blocks
    const [friendships, blocks] = await Promise.all([
      prisma.friendship.findMany({
        where: {
          OR: [
            { userId },
            { friendId: userId },
          ],
        },
        select: {
          userId: true,
          friendId: true,
        },
      }),
      prisma.block.findMany({
        where: {
          OR: [
            { userId },
            { blockedId: userId },
          ],
        },
        select: {
          userId: true,
          blockedId: true,
        },
      }),
    ]);

    const friendIds = new Set(
      friendships.flatMap((f) => [f.userId, f.friendId])
    );
    const blockedIds = new Set(
      blocks.flatMap((b) => [b.userId, b.blockedId])
    );

    // Count mutual servers and filter
    const userMap = new Map<string, { user: any; mutualServers: number }>();

    potentialFriends.forEach((pf) => {
      if (friendIds.has(pf.userId) || blockedIds.has(pf.userId)) {
        return;
      }

      if (userMap.has(pf.userId)) {
        userMap.get(pf.userId)!.mutualServers++;
      } else {
        userMap.set(pf.userId, {
          user: pf.user,
          mutualServers: 1,
        });
      }
    });

    // Convert to array and sort by mutual servers
    const suggestions = Array.from(userMap.values())
      .sort((a, b) => b.mutualServers - a.mutualServers)
      .slice(0, 10);

    res.json(suggestions);
  } catch (error) {
    logger.error('Failed to get friend suggestions', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get friend suggestions' });
  }
};
