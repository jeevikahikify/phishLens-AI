import axios from 'axios';

// Read the API base URL from Vite environment variables, with a safe local dev fallback
const rawBaseUrl =
  import.meta.env.VITE_API_URL?.trim() ||
  import.meta.env.VITE_API_BASE_URL?.trim() ||
  'http://localhost:5000/api';

const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Normalize API and network errors into consistent Error objects for UI components
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const serverMessage =
        error.response.data?.message ||
        `Request failed with status ${error.response.status}.`;
      const normalized = new Error(serverMessage);
      normalized.statusCode = error.response.status;
      normalized.isApiError = true;
      return Promise.reject(normalized);
    }

    if (error.code === 'ECONNABORTED') {
      const timeoutError = new Error(
        'The request timed out. Please verify the backend server is running.'
      );
      timeoutError.statusCode = 408;
      return Promise.reject(timeoutError);
    }

    const networkError = new Error(
      'Unable to reach the PhishLens AI API server. Check that the backend is running.'
    );
    networkError.isNetworkError = true;
    return Promise.reject(networkError);
  }
);

export default api;
