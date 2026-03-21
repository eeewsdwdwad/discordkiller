import { create } from 'zustand';
import api from '../lib/api';

interface Reaction {
  emoji: string;
  count: number;
  users: Array<{ id: string; username: string; avatar?: string }>;
  hasReacted: boolean;
}

interface Embed {
  type: 'link' | 'image' | 'video';
  url: string;
  title?: string;
  description?: string;
  image?: string;
  siteName?: string;
  favicon?: string;
}

interface Message {
  id: string;
  content: string;
  channelId: string;
  userId: string;
  editedAt?: Date;
  createdAt: Date;
  embeds?: Embed[];
  encrypted?: boolean;
  senderKeyId?: string;
  user: {
    id: string;
    username: string;
    avatar?: string;
    status: string;
  };
  reactions?: Reaction[];
}

interface MessageState {
  messages: Record<string, Message[]>;
  isLoading: boolean;
  fetchMessages: (channelId: string) => Promise<void>;
  sendMessage: (channelId: string, content: string, encrypted?: boolean, senderKeyId?: string) => Promise<Message>;
  updateMessage: (messageId: string, content: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  addMessage: (message: Message) => void;
  updateMessageInStore: (message: Message) => void;
  removeMessage: (messageId: string, channelId: string) => void;
  addReaction: (messageId: string, emoji: string) => Promise<void>;
  removeReaction: (messageId: string, emoji: string) => Promise<void>;
  updateReactions: (messageId: string, channelId: string, reactions: Reaction[]) => void;
}

export const useMessageStore = create<MessageState>((set, get) => ({
  messages: {},
  isLoading: false,

  fetchMessages: async (channelId) => {
    set({ isLoading: true });
    try {
      const response = await api.get(`/messages/channels/${channelId}`);
      set((state) => ({
        messages: {
          ...state.messages,
          [channelId]: response.data,
        },
        isLoading: false,
      }));
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  sendMessage: async (channelId, content, encrypted = false, senderKeyId) => {
    const response = await api.post('/messages', {
      channelId,
      content,
      encrypted,
      senderKeyId,
    });
    return response.data;
  },

  updateMessage: async (messageId, content) => {
    const response = await api.patch(`/messages/${messageId}`, { content });
    return response.data;
  },

  deleteMessage: async (messageId) => {
    await api.delete(`/messages/${messageId}`);
  },

  addMessage: (message) => {
    set((state) => {
      const channelMessages = state.messages[message.channelId] || [];
      return {
        messages: {
          ...state.messages,
          [message.channelId]: [...channelMessages, message],
        },
      };
    });
  },

  updateMessageInStore: (message) => {
    set((state) => {
      const channelMessages = state.messages[message.channelId] || [];
      return {
        messages: {
          ...state.messages,
          [message.channelId]: channelMessages.map((m) =>
            m.id === message.id ? message : m
          ),
        },
      };
    });
  },

  removeMessage: (messageId, channelId) => {
    set((state) => {
      const channelMessages = state.messages[channelId] || [];
      return {
        messages: {
          ...state.messages,
          [channelId]: channelMessages.filter((m) => m.id !== messageId),
        },
      };
    });
  },

  addReaction: async (messageId, emoji) => {
    await api.post(`/messages/${messageId}/reactions`, { emoji });
  },

  removeReaction: async (messageId, emoji) => {
    await api.delete(`/messages/${messageId}/reactions/${encodeURIComponent(emoji)}`);
  },

  updateReactions: (messageId, channelId, reactions) => {
    set((state) => {
      const channelMessages = state.messages[channelId] || [];
      return {
        messages: {
          ...state.messages,
          [channelId]: channelMessages.map((m) =>
            m.id === messageId ? { ...m, reactions } : m
          ),
        },
      };
    });
  },
}));
