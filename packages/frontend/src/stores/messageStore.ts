import { create } from 'zustand';
import api from '../lib/api';

interface Message {
  id: string;
  content: string;
  channelId: string;
  userId: string;
  editedAt?: Date;
  createdAt: Date;
  user: {
    id: string;
    username: string;
    avatar?: string;
    status: string;
  };
}

interface MessageState {
  messages: Record<string, Message[]>;
  isLoading: boolean;
  fetchMessages: (channelId: string) => Promise<void>;
  sendMessage: (channelId: string, content: string) => Promise<Message>;
  updateMessage: (messageId: string, content: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  addMessage: (message: Message) => void;
  updateMessageInStore: (message: Message) => void;
  removeMessage: (messageId: string, channelId: string) => void;
}

export const useMessageStore = create<MessageState>((set, _get) => ({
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

  sendMessage: async (channelId, content) => {
    const response = await api.post('/messages', { channelId, content });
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
}));
