import { MeiliSearch } from 'meilisearch';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

const MEILI_HOST = process.env.MEILI_HOST || 'http://localhost:7700';
const MEILI_MASTER_KEY = process.env.MEILI_MASTER_KEY || 'masterKey';

export const meiliClient = new MeiliSearch({
  host: MEILI_HOST,
  apiKey: MEILI_MASTER_KEY,
});

export const MESSAGES_INDEX = 'messages';

/**
 * Initialize Meilisearch indexes and settings
 */
export const initializeMeilisearch = async () => {
  try {
    // Create messages index
    await meiliClient.createIndex(MESSAGES_INDEX, { primaryKey: 'id' });
    logger.info('Meilisearch: Messages index created');
  } catch (error: any) {
    if (error.code === 'index_already_exists') {
      logger.info('Meilisearch: Messages index already exists');
    } else {
      logger.error('Failed to create Meilisearch index', { error });
      throw error;
    }
  }

  try {
    const index = meiliClient.index(MESSAGES_INDEX);

    // Configure searchable attributes
    await index.updateSearchableAttributes([
      'content',
      'username',
    ]);

    // Configure filterable attributes
    await index.updateFilterableAttributes([
      'channelId',
      'serverId',
      'userId',
      'createdAt',
      'hasLink',
      'hasFile',
    ]);

    // Configure sortable attributes
    await index.updateSortableAttributes([
      'createdAt',
    ]);

    // Configure ranking rules
    await index.updateRankingRules([
      'words',
      'typo',
      'proximity',
      'attribute',
      'sort',
      'exactness',
    ]);

    logger.info('Meilisearch: Index settings configured');
  } catch (error) {
    logger.error('Failed to configure Meilisearch settings', { error });
    throw error;
  }
};
