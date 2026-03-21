import axios from 'axios';
import {
  TenorSearchResponse,
  TenorFeaturedResponse,
  TenorAutocompleteResponse,
  TenorCategoriesResponse,
} from '../../types/tenor';

const TENOR_API_BASE = 'https://tenor.googleapis.com/v2';
const API_KEY = import.meta.env.VITE_TENOR_API_KEY;
const CLIENT_KEY = 'nexus-chat';

class TenorAPI {
  private apiKey: string | undefined;

  constructor() {
    this.apiKey = API_KEY;
  }

  isConfigured(): boolean {
    return !!this.apiKey;
  }

  async search(query: string, limit = 20, pos?: string): Promise<TenorSearchResponse> {
    if (!this.apiKey) {
      throw new Error('Tenor API key not configured');
    }

    const response = await axios.get<TenorSearchResponse>(`${TENOR_API_BASE}/search`, {
      params: {
        q: query,
        key: this.apiKey,
        client_key: CLIENT_KEY,
        limit,
        pos,
        media_filter: 'gif,tinygif',
      },
    });

    return response.data;
  }

  async featured(limit = 20, pos?: string): Promise<TenorFeaturedResponse> {
    if (!this.apiKey) {
      throw new Error('Tenor API key not configured');
    }

    const response = await axios.get<TenorFeaturedResponse>(`${TENOR_API_BASE}/featured`, {
      params: {
        key: this.apiKey,
        client_key: CLIENT_KEY,
        limit,
        pos,
        media_filter: 'gif,tinygif',
      },
    });

    return response.data;
  }

  async autocomplete(query: string, limit = 10): Promise<TenorAutocompleteResponse> {
    if (!this.apiKey) {
      throw new Error('Tenor API key not configured');
    }

    const response = await axios.get<TenorAutocompleteResponse>(
      `${TENOR_API_BASE}/autocomplete`,
      {
        params: {
          q: query,
          key: this.apiKey,
          client_key: CLIENT_KEY,
          limit,
        },
      }
    );

    return response.data;
  }

  async categories(): Promise<TenorCategoriesResponse> {
    if (!this.apiKey) {
      throw new Error('Tenor API key not configured');
    }

    const response = await axios.get<TenorCategoriesResponse>(`${TENOR_API_BASE}/categories`, {
      params: {
        key: this.apiKey,
        client_key: CLIENT_KEY,
      },
    });

    return response.data;
  }
}

export const tenorAPI = new TenorAPI();
