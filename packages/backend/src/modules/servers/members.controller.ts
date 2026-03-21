import { Response } from 'express';
import {
  joinServerSchema,
  createInviteSchema,
  updateMemberRoleSchema,
} from '@nexus/shared';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { randomBytes } from 'crypto';
import { logger } from '../../utils/logger.js';

// Generate random invite code
const generateInviteCode = (): string => {
  return randomBytes(4).toString('hex').toUpperCase();
};

export const createInvite = async (req: AuthRequest, res: Response) => {
  try {
    const { id: serverId } = req.params;
    const data = createInviteSchema.parse(req.body);

    // Check if user is member of the server
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId: req.user!.userId,
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'You are not a member of this server' });
    }

    // Generate unique invite code
    let inviteCode = generateInviteCode();
    let existingInvite = await prisma.invite.findUnique({
      where: { code: inviteCode },
    });

    while (existingInvite) {
      inviteCode = generateInviteCode();
      existingInvite = await prisma.invite.findUnique({
        where: { code: inviteCode },
      });
    }

    const invite = await prisma.invite.create({
      data: {
        code: inviteCode,
        serverId,
        creatorId: req.user!.userId,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
        maxUses: data.maxUses,
      },
    });

    res.status(201).json(invite);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to create invite', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      serverId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to create invite' });
  }
};

export const joinServer = async (req: AuthRequest, res: Response) => {
  try {
    const data = joinServerSchema.parse(req.body);

    // Find invite
    const invite = await prisma.invite.findUnique({
      where: { code: data.inviteCode },
      include: {
        server: {
          include: {
            channels: {
              orderBy: {
                position: 'asc',
              },
            },
          },
        },
      },
    });

    if (!invite) {
      return res.status(404).json({ error: 'Invalid invite code' });
    }

    // Check if invite is expired
    if (invite.expiresAt && invite.expiresAt < new Date()) {
      return res.status(400).json({ error: 'Invite has expired' });
    }

    // Check if invite has reached max uses
    if (invite.maxUses && invite.uses >= invite.maxUses) {
      return res.status(400).json({ error: 'Invite has reached maximum uses' });
    }

    // Check if user is already a member
    const existingMember = await prisma.serverMember.findFirst({
      where: {
        serverId: invite.serverId,
        userId: req.user!.userId,
      },
    });

    if (existingMember) {
      return res.status(400).json({ error: 'You are already a member of this server' });
    }

    // Add user as member and increment invite uses
    await prisma.$transaction([
      prisma.serverMember.create({
        data: {
          serverId: invite.serverId,
          userId: req.user!.userId,
          role: 'MEMBER',
        },
      }),
      prisma.invite.update({
        where: { id: invite.id },
        data: {
          uses: {
            increment: 1,
          },
        },
      }),
    ]);

    res.json(invite.server);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to join server', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      inviteCode: req.body.inviteCode,
    });
    res.status(500).json({ error: 'Failed to join server' });
  }
};

export const getServerMembers = async (req: AuthRequest, res: Response) => {
  try {
    const { id: serverId } = req.params;

    // Check if user is a member
    const userMember = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId: req.user!.userId,
      },
    });

    if (!userMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const members = await prisma.serverMember.findMany({
      where: { serverId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
          },
        },
      },
      orderBy: [
        { role: 'asc' },
        { joinedAt: 'asc' },
      ],
    });

    res.json(members);
  } catch (error) {
    logger.error('Failed to get server members', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      serverId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get server members' });
  }
};

export const removeMember = async (req: AuthRequest, res: Response) => {
  try {
    const { id: serverId, userId } = req.params;

    // Check if requester is admin or owner
    const requesterMember = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId: req.user!.userId,
        role: {
          in: ['OWNER', 'ADMIN'],
        },
      },
    });

    if (!requesterMember) {
      return res.status(403).json({ error: 'Only admins and owners can remove members' });
    }

    // Check if target member exists
    const targetMember = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId,
      },
    });

    if (!targetMember) {
      return res.status(404).json({ error: 'Member not found' });
    }

    // Cannot remove owner
    if (targetMember.role === 'OWNER') {
      return res.status(400).json({ error: 'Cannot remove server owner' });
    }

    // Admins cannot remove other admins
    if (requesterMember.role === 'ADMIN' && targetMember.role === 'ADMIN') {
      return res.status(403).json({ error: 'Admins cannot remove other admins' });
    }

    await prisma.serverMember.delete({
      where: { id: targetMember.id },
    });

    res.json({ message: 'Member removed successfully' });
  } catch (error) {
    logger.error('Failed to remove member', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      serverId: req.params.id,
      targetUserId: req.params.userId,
    });
    res.status(500).json({ error: 'Failed to remove member' });
  }
};

export const leaveServer = async (req: AuthRequest, res: Response) => {
  try {
    const { id: serverId } = req.params;

    const member = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId: req.user!.userId,
      },
    });

    if (!member) {
      return res.status(404).json({ error: 'You are not a member of this server' });
    }

    // Owner cannot leave without transferring ownership
    if (member.role === 'OWNER') {
      return res.status(400).json({ error: 'Owner cannot leave server. Transfer ownership first or delete the server.' });
    }

    await prisma.serverMember.delete({
      where: { id: member.id },
    });

    res.json({ message: 'Left server successfully' });
  } catch (error) {
    logger.error('Failed to leave server', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      serverId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to leave server' });
  }
};

export const updateMemberRole = async (req: AuthRequest, res: Response) => {
  try {
    const { id: serverId, userId } = req.params;
    const data = updateMemberRoleSchema.parse(req.body);

    // Check if requester is owner
    const requesterMember = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId: req.user!.userId,
        role: 'OWNER',
      },
    });

    if (!requesterMember) {
      return res.status(403).json({ error: 'Only server owner can change member roles' });
    }

    // Check if target member exists
    const targetMember = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId,
      },
    });

    if (!targetMember) {
      return res.status(404).json({ error: 'Member not found' });
    }

    // Cannot change owner role
    if (targetMember.role === 'OWNER') {
      return res.status(400).json({ error: 'Cannot change owner role' });
    }

    const updatedMember = await prisma.serverMember.update({
      where: { id: targetMember.id },
      data: { role: data.role },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
          },
        },
      },
    });

    res.json(updatedMember);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to update member role', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      serverId: req.params.id,
      targetUserId: req.params.userId,
    });
    res.status(500).json({ error: 'Failed to update member role' });
  }
};
