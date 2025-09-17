import axios, { AxiosError, AxiosResponse } from 'axios';
import type { ApiError } from '@/types/product';

// Create axios instance with base configuration
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://13.200.36.53:8001',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: false,
});

// Request interceptor for adding auth tokens
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    
    const apiError: ApiError = {
      message: 'An unexpected error occurred',
      status: error.response?.status,
      code: error.code,
    };

    // Handle network errors
    if (error.code === 'NETWORK_ERR' || error.code === 'ERR_NETWORK') {
      apiError.message = 'Network error. Please check your connection and try again.';
      return Promise.reject(apiError);
    }

    // Handle CORS errors
    if (error.message.includes('CORS') || error.code === 'ERR_BLOCKED_BY_CLIENT') {
      apiError.message = 'CORS error. Please check server configuration.';
      return Promise.reject(apiError);
    }

    // Handle timeout errors
    if (error.code === 'ECONNABORTED' || error.code === 'ERR_CANCELED') {
      apiError.message = 'Request timeout. Please try again.';
      return Promise.reject(apiError);
    }

    if (error.response?.data && typeof error.response.data === 'object') {
      const responseData = error.response.data as { message?: string; error?: string };
      apiError.message = responseData.message || responseData.error || apiError.message;
    } else if (error.message) {
      apiError.message = error.message;
    }

    // Handle specific error cases
    switch (error.response?.status) {
      case 401:
        apiError.message = 'Unauthorized access. Please log in.';
        // Could redirect to login here
        break;
      case 403:
        apiError.message = 'Access forbidden. Insufficient permissions.';
        break;
      case 404:
        apiError.message = 'Resource not found.';
        break;
      case 500:
        apiError.message = 'Internal server error. Please try again later.';
        break;
    }

    return Promise.reject(apiError);
  }
);

export default apiClient;