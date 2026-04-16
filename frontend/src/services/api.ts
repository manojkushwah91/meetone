const API_BASE_URL = 'http://localhost:8081/api';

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
  createdAt: string;
  updatedAt: string;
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
  content: string;
  timestamp: string;
  createdAt: string;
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
  private getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || `HTTP error! status: ${response.status}`);
    }
    return response.json();
  }

  // Authentication
  async login(email: string, password: string) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return this.handleResponse<{ token: string; user: User }>(response);
  }

  async register(fullName: string, email: string, password: string, phoneNumber: string) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password, phoneNumber, role: 'USER' })
    });
    return this.handleResponse<{ token: string; user: User }>(response);
  }

  // Wallet
  async getWallet(): Promise<Wallet> {
    const response = await fetch(`${API_BASE_URL}/wallet`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<Wallet>(response);
  }

  async addBalance(amount: number): Promise<Wallet> {
    const response = await fetch(`${API_BASE_URL}/wallet/add`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ amount })
    });
    return this.handleResponse<Wallet>(response);
  }

  async payAmount(amount: number): Promise<Wallet> {
    const response = await fetch(`${API_BASE_URL}/wallet/pay`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ amount })
    });
    return this.handleResponse<Wallet>(response);
  }

  // Companions
  async getCompanions(): Promise<Companion[]> {
    const response = await fetch(`${API_BASE_URL}/companions`);
    return this.handleResponse<Companion[]>(response);
  }

  // Sessions
  async createSession(companionId: number, startTime: string, endTime: string, location: string, venueName: string, venueAddress?: string): Promise<Session> {
    const response = await fetch(`${API_BASE_URL}/sessions`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ companionId, startTime, endTime, location, venueName, venueAddress })
    });
    return this.handleResponse<Session>(response);
  }

  async getUserSessions(): Promise<Session[]> {
    const response = await fetch(`${API_BASE_URL}/sessions/user`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<Session[]>(response);
  }

  async getSessionById(id: number): Promise<Session> {
    const response = await fetch(`${API_BASE_URL}/sessions/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<Session>(response);
  }

  async updateSessionStatus(id: number, status: Session['status']): Promise<Session> {
    const response = await fetch(`${API_BASE_URL}/sessions/${id}/status?status=${status}`, {
      method: 'PUT',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<Session>(response);
  }

  // Messages
  async sendMessage(sessionId: number, content: string): Promise<Message> {
    const response = await fetch(`${API_BASE_URL}/messages`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ sessionId, content })
    });
    return this.handleResponse<Message>(response);
  }

  async getSessionMessages(sessionId: number): Promise<Message[]> {
    const response = await fetch(`${API_BASE_URL}/messages/session/${sessionId}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<Message[]>(response);
  }
}

export const apiService = new ApiService();
