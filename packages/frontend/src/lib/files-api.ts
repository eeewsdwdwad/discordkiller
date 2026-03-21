import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create separate axios instance for file uploads without default Content-Type
const fileApi = axios.create({
  baseURL: API_URL,
});

// Add auth token to requests
fileApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Regular API instance for non-file requests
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

  // Use fileApi instance which doesn't have default Content-Type
  const response = await fileApi.post('/files/upload', formData);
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
