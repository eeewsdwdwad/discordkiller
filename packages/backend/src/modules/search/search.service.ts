import { meiliClient, MESSAGES_INDEX } from '../../config/meilisearch.js';
import prisma from '../../config/database.js';
import { logger } from '../../utils/logger.js';

export interface MessageDocument {
  id: string;
  content: string;
  channelId: string;
  serverId: string;
  userId: string;
  username: string;
  avatar: string | null;
  createdAt: number;
  editedAt: number | null;
  hasLink: boolean;
  hasFile: boolean;
}

export interface SearchFilters {
  from?: string;
  in?: string;
  has?: 'link' | 'file';
  before?: string;
  after?: string;
}

export interface SearchOptions {
  query: string;
  filters?: SearchFilters;
  limit?: number;
  offset?: number;
  serverId?: string;
  channelId?: string;
}

/**
 * Index a message in Meilisearch
 */
export const indexMessage = async (messageId: string): Promise<void> => {
  try {
    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: {
        user: {
          select: {
            username: true,
            avatar: true,
          },
        },
        channel: {
          select: {
            serverId: true,
          },
        },
        files: true,
      },
    });

    if (!message) {
      logger.warn('Message not found for indexing', { messageId });
      return;
    }

    const hasLink = /https?:\/\/[^\s]+/.test(message.content);
    const hasFile = message.files.length > 0;

    const document: MessageDocument = {
      id: message.id,
      content: message.content,
      channelId: message.channelId,
      serverId: message.channel.serverId,
      userId: message.userId,
      username: message.user.username,
      avatar: message.user.avatar,
      createdAt: message.createdAt.getTime(),
      editedAt: message.editedAt?.getTime() || null,
      hasLink,
      hasFile,
    };

    const index = meiliClient.index(MESSAGES_INDEX);
    await index.addDocuments([document]);

    logger.debug('Message indexed', { messageId });
  } catch (error) {
    logger.error('Failed to index message', { error, messageId });
  }
};

/**
 * Update a message in the search index
 */
export const updateMessage = async (messageId: string): Promise<void> => {
  await indexMessage(messageId);
};

/**
 * Delete a message from the search index
 */
export const deleteMessage = async (messageId: string): Promise<void> => {
  try {
    const index = meiliClient.index(MESSAGES_INDEX);
    await index.deleteDocument(messageId);
    logger.debug('Message deleted from index', { messageId });
  } catch (error) {
    logger.error('Failed to delete message from index', { error, messageId });
  }
};

/**
 * Parse search filters from query string
 */
const parseSearchFilters = (query: string): { cleanQuery: string; filters: SearchFilters } => {
  const filters: SearchFilters = {};
  let cleanQuery = query;

  // Extract from: filter
  const fromMatch = query.match(/from:(\S+)/);
  if (fromMatch) {
    filters.from = fromMatch[1];
    cleanQuery = cleanQuery.replace(/from:\S+/g, '').trim();
  }

  // Extract in: filter
  const inMatch = query.match(/in:(\S+)/);
  if (inMatch) {
    filters.in = inMatch[1];
    cleanQuery = cleanQuery.replace(/in:\S+/g, '').trim();
  }

  // Extract has: filter
  const hasMatch = query.match(/has:(link|file)/);
  if (hasMatch) {
    filters.has = hasMatch[1] as 'link' | 'file';
    cleanQuery = cleanQuery.replace(/has:(link|file)/g, '').trim();
  }

  // Extract before: filter
  const beforeMatch = query.match(/before:(\S+)/);
  if (beforeMatch) {
    filters.before = beforeMatch[1];
    cleanQuery = cleanQuery.replace(/before:\S+/g, '').trim();
  }

  // Extract after: filter
  const afterMatch = query.match(/after:(\S+)/);
  if (afterMatch) {
    filters.after = afterMatch[1];
    cleanQuery = cleanQuery.replace(/after:\S+/g, '').trim();
  }

  return { cleanQuery, filters };
};

/**
 * Build Meilisearch filter string from parsed filters
 */
const buildFilterString = async (
  filters: SearchFilters,
  serverId?: string,
  channelId?: string
): Promise<string> => {
  const filterParts: string[] = [];

  // Server filter (required for security)
  if (serverId) {
    filterParts.push(`serverId = "${serverId}"`);
  }

  // Channel filter
  if (channelId) {
    filterParts.push(`channelId = "${channelId}"`);
  }

  // From filter (username)
  if (filters.from) {
    filterParts.push(`username = "${filters.from}"`);
  }

  // In filter (channel name)
  if (filters.in) {
    const channel = await prisma.channel.findFirst({
      where: {
        name: filters.in,
        ...(serverId && { serverId }),
      },
    });
    if (channel) {
      filterParts.push(`channelId = "${channel.id}"`);
    }
  }

  // Has filter
  if (filters.has === 'link') {
    filterParts.push('hasLink = true');
  } else if (filters.has === 'file') {
    filterParts.push('hasFile = true');
  }

  // Date filters
  if (filters.before) {
    const beforeDate = new Date(filters.before);
    if (!isNaN(beforeDate.getTime())) {
      filterParts.push(`createdAt < ${beforeDate.getTime()}`);
    }
  }

  if (filters.after) {
    const afterDate = new Date(filters.after);
    if (!isNaN(afterDate.getTime())) {
      filterParts.push(`createdAt > ${afterDate.getTime()}`);
    }
  }

  return filterParts.join(' AND ');
};

/**
 * Search messages with filters
 */
export const searchMessages = async (options: SearchOptions) => {
  try {
    const { query, limit = 50, offset = 0, serverId, channelId } = options;

    const { cleanQuery, filters } = parseSearchFilters(query);
    const filterString = await buildFilterString(filters, serverId, channelId);

    const index = meiliClient.index(MESSAGES_INDEX);
    const searchResults = await index.search<MessageDocument>(cleanQuery, {
      filter: filterString || undefined,
      limit,
      offset,
      sort: ['createdAt:desc'],
    });

    return {
      hits: searchResults.hits,
      total: searchResults.estimatedTotalHits || 0,
      offset,
      limit,
      processingTimeMs: searchResults.processingTimeMs,
    };
  } catch (error) {
    logger.error('Failed to search messages', { error, options });
    throw error;
  }
};

/**
 * Batch index existing messages (for initial setup or re-indexing)
 */
export const batchIndexMessages = async (serverId?: string): Promise<void> => {
  try {
    logger.info('Starting batch message indexing', { serverId });

    const messages = await prisma.message.findMany({
      where: serverId
        ? {
            channel: {
              serverId,
            },
          }
        : undefined,
      include: {
        user: {
          select: {
            username: true,
            avatar: true,
          },
        },
        channel: {
          select: {
            serverId: true,
          },
        },
        files: true,
      },
      take: 10000, // Batch size
    });

    const documents: MessageDocument[] = messages.map((message) => {
      const hasLink = /https?:\/\/[^\s]+/.test(message.content);
      const hasFile = message.files.length > 0;

      return {
        id: message.id,
        content: message.content,
        channelId: message.channelId,
        serverId: message.channel.serverId,
        userId: message.userId,
        username: message.user.username,
        avatar: message.user.avatar,
        createdAt: message.createdAt.getTime(),
        editedAt: message.editedAt?.getTime() || null,
        hasLink,
        hasFile,
      };
    });

    if (documents.length > 0) {
      const index = meiliClient.index(MESSAGES_INDEX);
      await index.addDocuments(documents);
      logger.info('Batch indexing completed', { count: documents.length });
    } else {
      logger.info('No messages to index');
    }
  } catch (error) {
    logger.error('Failed to batch index messages', { error });
    throw error;
  }
};
