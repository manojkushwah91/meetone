import axios, { isAxiosError } from "axios";
import { normalizeApiBaseUrl } from "@/lib/apiBaseUrl";

/** Normalized API root (no trailing slash). Set `VITE_API_BASE_URL` in production (Render URL + `/api`). */
export const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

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
      const cleanToken = token.replace(/"/g, "");
      config.headers.Authorization = `Bearer ${cleanToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const cfg = error.config;
    const pathPart = cfg?.url ?? "";
    const basePart = cfg?.baseURL ?? "";
    const url = `${basePart}${pathPart}`;
    const isAuthRequest =
      pathPart.includes("/auth/login") ||
      pathPart.includes("/auth/register") ||
      url.includes("/auth/login") ||
      url.includes("/auth/register");

    if (status === 401 && !isAuthRequest) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      const pathname =
        typeof window !== "undefined" ? window.location.pathname : "";
      if (pathname !== "/login" && pathname !== "/register") {
        onUnauthorized?.();
      }
    }

    if (status === 403) {
      const raw = error.response?.data as { message?: string } | undefined;
      const msg =
        typeof raw?.message === "string" && raw.message.length > 0
          ? raw.message
          : "You do not have permission for this action.";
      onForbidden?.(msg);
    }

    return Promise.reject(error);
  }
);

/** Extracts a user-visible message from an API or network error (never silent). */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    if (typeof data?.message === "string" && data.message.trim().length > 0) {
      return data.message.trim();
    }
    if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
      return "Cannot reach the API. Check VITE_API_BASE_URL (must be your Render URL ending in /api), CORS, and that the backend is running.";
    }
    if (error.response?.status) {
      return `${fallback} (HTTP ${error.response.status})`;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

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
  /** Hourly rate in INR (integer); backend may also send `hourlyRate`. */
  rate: number;
  hourlyRate?: number;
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

  async getWallet(userId: number): Promise<Wallet> {
    const response = await api.get(`/wallet?userId=${userId}`);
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

  async getUserSessions(userId: number): Promise<Session[]> {
    const response = await api.get(`/sessions/user?userId=${userId}`);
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
