import axios from 'axios';
import { appConfig } from '../config/env';
import { ApiError, parseFrappeError } from './errors';

export { parseFrappeError } from './errors';

export const apiClient = axios.create({
  baseURL: appConfig.apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor to attach CSRF token if present
apiClient.interceptors.request.use((config) => {
  if (typeof document !== 'undefined') {
    const csrfMatch = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/);
    if (csrfMatch && csrfMatch[1]) {
      config.headers['X-Frappe-CSRF-Token'] = decodeURIComponent(csrfMatch[1]);
    }
  }
  return config;
});

// Response interceptor with enriched error message
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;

    if (status === 401) {
      console.warn('Session expired or unauthorized');
    }
    return Promise.reject(new ApiError(parseFrappeError(error), status));
  }
);
