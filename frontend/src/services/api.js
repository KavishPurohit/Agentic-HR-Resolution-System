import axios from 'axios';

// FastAPI backend base address
const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject JWT Access Token in every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth endpoints service layer
export const authService = {
  async register(username, email, password) {
    const response = await api.post('/auth/register', { username, email, password });
    return response.data;
  },
  
  async login(username, password) {
    const response = await api.post('/auth/login', { username, password });
    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('username', username);
    }
    return response.data;
  },
  
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
  },
  
  async getCurrentUser() {
    const response = await api.get('/auth/me');
    return response.data;
  }
};

// RAG Agent Q&A & Audit endpoints service layer
export const agentService = {
  async uploadDocument(file, onProgress) {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/agent/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      }
    });
    return response.data;
  },
  
  async queryAgent(question) {
    const response = await api.post('/agent/query', { question });
    return response.data;
  },
  
  async getAuditLogs() {
    const response = await api.get('/agent/audit-logs');
    return response.data;
  }
};

export default api;
