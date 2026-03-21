import { api } from './api';

export interface DMConversation {
  id: string;
  otherUser: {
    id: string;
    username: string;
    avatar: string | null;
    status: string;
  };
  lastMessageAt: string | null;
  unreadCount: number;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  read: boolean;
  editedAt: string | null;
  createdAt: string;
  sender: {
    id: string;
    username: string;
    avatar: string | null;
    status: string;
  };
}

export const dmsApi = {
  sendDM: (receiverId: string, content: string) =>
    api.post('/dms', { receiverId, content }),

  getConversations: () =>
    api.get<DMConversation[]>('/dms/conversations'),

  getDMHistory: (userId: string, limit?: number, before?: string) =>
    api.get<DirectMessage[]>(`/dms/${userId}`, {
      params: { limit, before },
    }),

  editDM: (id: string, content: string) =>
    api.patch(`/dms/${id}`, { content }),

  deleteDM: (id: string) =>
    api.delete(`/dms/${id}`),

  markAsRead: (id: string) =>
    api.post(`/dms/${id}/read`),

  markAllAsRead: (userId: string) =>
    api.post(`/dms/read-all/${userId}`),
};
