import axios, { AxiosError, AxiosResponse } from 'axios';
import { performanceMonitor } from './performance';
import { errorTracker } from './error-tracking';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token and track performance
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Store request start time
    (config as any).metadata = { startTime: Date.now() };
    return config;
  },
  (error) => {
    errorTracker.captureException(error, { type: 'api_request_error' });
    return Promise.reject(error);
  }
);

// Response interceptor for error handling and performance tracking
api.interceptors.response.use(
  (response: AxiosResponse) => {
    const config = response.config as any;
    if (config.metadata?.startTime) {
      const duration = Date.now() - config.metadata.startTime;
      const endpoint = config.url || 'unknown';
      performanceMonitor.trackApiCall(endpoint, duration, response.status);
    }
    return response;
  },
  async (error: AxiosError) => {
    const config = error.config as any;
    if (config?.metadata?.startTime) {
      const duration = Date.now() - config.metadata.startTime;
      const endpoint = config.url || 'unknown';
      const status = error.response?.status || 0;
      performanceMonitor.trackApiCall(endpoint, duration, status);
    }

    // Track API errors
    errorTracker.captureException(error as Error, {
      type: 'api_error',
      endpoint: config?.url,
      status: error.response?.status,
      method: config?.method,
    });

    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
