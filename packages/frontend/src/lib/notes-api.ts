import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export interface UserNote {
  id: string;
  userId: string;
  targetId: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export const notesApi = {
  // Get note for a specific user
  getUserNote: async (targetId: string): Promise<UserNote | null> => {
    try {
      const response = await axios.get(`${API_URL}/users/${targetId}/note`, {
        withCredentials: true,
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  // Add or update note for a user
  upsertUserNote: async (targetId: string, note: string): Promise<UserNote> => {
    const response = await axios.post(
      `${API_URL}/users/${targetId}/note`,
      { note },
      { withCredentials: true }
    );
    return response.data;
  },

  // Delete note for a user
  deleteUserNote: async (targetId: string): Promise<void> => {
    await axios.delete(`${API_URL}/users/${targetId}/note`, {
      withCredentials: true,
    });
  },

  // Get all notes created by current user
  getAllUserNotes: async (): Promise<UserNote[]> => {
    const response = await axios.get(`${API_URL}/notes`, {
      withCredentials: true,
    });
    return response.data;
  },
};
