import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// Create Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT interceptor to automatically attach token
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

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = `${error.config?.baseURL ?? ''}${error.config?.url ?? ''}`;
      const isAuthRequest =
        url.includes('/auth/login') || url.includes('/auth/register');
      if (!isAuthRequest) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: 'USER' | 'COMPANION';
  phoneNumber?: string;
  createdAt: string;
}

export interface Wallet {
  id: number;
  userId: number;
  balance: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Session {
  id: number;
  userId: number;
  companionId: number;
  companionName: string;
  startTime: string;
  endTime: string;
  status: 'BOOKED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  totalCost: number;
  venueName?: string;
  venueAddress?: string;
  createdAt: string;
}

export interface Message {
  id: number;
  sessionId: number;
  senderId: number;
  senderName?: string;
  content: string;
  timestamp: string;
  createdAt?: string;
}

export interface Companion {
  id: number;
  name: string;
  age: number;
  initials: string;
  tags: string[];
  bio: string;
  rating: number;
  sessions: number;
  rate: number;
  avatarGradient: string;
  isAvailable: boolean;
}

class ApiService {
  // Authentication
  async login(email: string, password: string) {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  }

  async register(fullName: string, email: string, password: string, phoneNumber: string) {
    const response = await api.post('/auth/register', { fullName, email, password, phoneNumber, role: 'USER' });
    return response.data;
  }

  // Wallet
  async getWallet(): Promise<Wallet> {
    const response = await api.get('/wallet');
    return response.data;
  }

  async addBalance(amount: number): Promise<Wallet> {
    const response = await api.post('/wallet/add', { amount });
    return response.data;
  }

  async payAmount(amount: number): Promise<Wallet> {
    const response = await api.post('/wallet/pay', { amount });
    return response.data;
  }

  // Companions
  async getCompanions(): Promise<Companion[]> {
    const response = await api.get('/companions');
    return response.data;
  }

  async getCompanionById(id: number): Promise<Companion> {
    const response = await api.get(`/companions/${id}`);
    return response.data;
  }

  // Sessions
  async createSession(companionId: number, startTime: string, endTime: string, venueName: string, venueAddress?: string): Promise<Session> {
    const response = await api.post('/sessions', { companionId, startTime, endTime, venueName, venueAddress });
    return response.data;
  }

  async getUserSessions(): Promise<Session[]> {
    const response = await api.get('/sessions/user');
    return response.data;
  }

  async getSessionById(id: number): Promise<Session> {
    const response = await api.get(`/sessions/${id}`);
    return response.data;
  }

  async updateSessionStatus(id: number, status: Session['status']): Promise<Session> {
    const response = await api.put(`/sessions/${id}/status?status=${status}`);
    return response.data;
  }

  // Messages
  async sendMessage(sessionId: number, content: string): Promise<Message> {
    const response = await api.post('/messages', { sessionId, content });
    return response.data;
  }

  async getSessionMessages(sessionId: number): Promise<Message[]> {
    const response = await api.get(`/messages/session/${sessionId}`);
    return response.data;
  }
}

export const apiService = new ApiService();
