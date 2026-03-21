import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// File upload API
export const uploadFile = async (channelId: string, file: File, messageId?: string) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('channelId', channelId);
  if (messageId) {
    formData.append('messageId', messageId);
  }

  // Don't set Content-Type - let browser set it with correct boundary
  const response = await api.post('/files/upload', formData, {
    headers: {
      'Content-Type': undefined, // Remove default Content-Type to let browser set multipart boundary
    },
  });
  return response.data;
};

// Download file
export const downloadFile = async (fileId: string) => {
  const response = await api.get(`/files/${fileId}`, {
    responseType: 'blob',
  });
  return response.data;
};

// Get file metadata
export const getFileMetadata = async (fileId: string) => {
  const response = await api.get(`/files/${fileId}/metadata`);
  return response.data;
};

// Delete file
export const deleteFile = async (fileId: string) => {
  const response = await api.delete(`/files/${fileId}`);
  return response.data;
};

// Get channel files
export const getChannelFiles = async (channelId: string, limit = 50, offset = 0) => {
  const response = await api.get(`/files/channel/${channelId}`, {
    params: { limit, offset },
  });
  return response.data;
};

// Get file download URL
export const getFileDownloadUrl = (fileId: string) => {
  const token = localStorage.getItem('accessToken');
  return `${API_URL}/files/${fileId}?token=${token}`;
};

export default api;
