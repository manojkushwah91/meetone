import axios from "axios";

/** Normalized API root (no trailing slash). Uses `VITE_API_BASE_URL` in all environments. */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

let onUnauthorized: (() => void) | null = null;
let onForbidden: ((message: string) => void) | null = null;

export function setUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorized = fn;
}

export function setForbiddenHandler(fn: ((message: string) => void) | null) {
  onForbidden = fn;
}

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = `${error.config?.baseURL ?? ""}${error.config?.url ?? ""}`;
    const isAuthRequest =
      url.includes("/auth/login") || url.includes("/auth/register");

    if (status === 401 && !isAuthRequest) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      onUnauthorized?.();
    }

    if (status === 403) {
      const raw = error.response?.data?.message;
      const msg =
        typeof raw === "string" && raw.length > 0
          ? raw
          : "You do not have permission for this action.";
      onForbidden?.(msg);
    }

    return Promise.reject(error);
  }
);

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  role: string;
  phoneNumber?: string | null;
  imageUrl?: string | null;
  createdAt?: string;
}

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: "USER" | "COMPANION";
  phoneNumber?: string;
  imageUrl?: string | null;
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
  status: "BOOKED" | "ACTIVE" | "COMPLETED" | "CANCELLED";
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
  imageUrl?: string | null;
}

export interface AuthPayload {
  token: string;
  userId: number;
  email: string;
  fullName: string;
  role: string;
  imageUrl?: string | null;
}

class ApiService {
  async login(email: string, password: string): Promise<AuthPayload> {
    const response = await api.post("/auth/login", { email, password });
    return response.data;
  }

  async register(
    fullName: string,
    email: string,
    password: string,
    phoneNumber: string
  ): Promise<AuthPayload> {
    const response = await api.post("/auth/register", {
      fullName,
      email,
      password,
      phoneNumber,
      role: "USER",
    });
    return response.data;
  }

  async getMe(): Promise<UserProfile> {
    const response = await api.get("/auth/me");
    return response.data;
  }

  async getWallet(): Promise<Wallet> {
    const response = await api.get("/wallet");
    return response.data;
  }

  async addBalance(amount: number): Promise<Wallet> {
    const response = await api.post("/wallet/add", { amount });
    return response.data;
  }

  async payAmount(amount: number): Promise<Wallet> {
    const response = await api.post("/wallet/pay", { amount });
    return response.data;
  }

  async getCompanions(): Promise<Companion[]> {
    const response = await api.get("/companions");
    return response.data;
  }

  async getCompanionById(id: number): Promise<Companion> {
    const response = await api.get(`/companions/${id}`);
    return response.data;
  }

  async createSession(
    companionId: number,
    startTime: string,
    endTime: string,
    venueName: string,
    venueAddress?: string
  ): Promise<Session> {
    const response = await api.post("/sessions", {
      companionId,
      startTime,
      endTime,
      venueName,
      venueAddress,
    });
    return response.data;
  }

  async getUserSessions(): Promise<Session[]> {
    const response = await api.get("/sessions/user");
    return response.data;
  }

  async getSessionById(id: number): Promise<Session> {
    const response = await api.get(`/sessions/${id}`);
    return response.data;
  }

  async updateSessionStatus(
    id: number,
    status: Session["status"]
  ): Promise<Session> {
    const response = await api.put(`/sessions/${id}/status?status=${status}`);
    return response.data;
  }

  async sendMessage(sessionId: number, content: string): Promise<Message> {
    const response = await api.post("/messages", { sessionId, content });
    return response.data;
  }

  async getSessionMessages(sessionId: number): Promise<Message[]> {
    const response = await api.get(`/messages/session/${sessionId}`);
    return response.data;
  }
}

export const apiService = new ApiService();
