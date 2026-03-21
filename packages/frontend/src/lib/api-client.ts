import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { performanceMonitor } from './performance';
import { errorTracker } from './error-tracking';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to track performance
api.interceptors.request.use(
  (config) => {
    // Store request start time
    (config as any).metadata = { startTime: Date.now() };
    return config;
  },
  (error) => {
    errorTracker.captureException(error, { type: 'api_request_error' });
    return Promise.reject(error);
  }
);

// Response interceptor to track performance and errors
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
  (error: AxiosError) => {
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

    return Promise.reject(error);
  }
);

export default api;
