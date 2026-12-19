// authService.ts — Axios calls for authentication endpoints.
//
// All requests go to /api/auth/* which Vite proxies to the Express server
// in development. The withCredentials flag ensures the HTTP-only cookie
// is sent and received on every request.

import axios from 'axios';
import type { AuthResponse, LoginInput, RegisterInput, User } from '../types/auth';

// Shared Axios instance used across all services.
// withCredentials: true is required for HTTP-only cookies to work.
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// ── Response interceptor ──────────────────────────────────────────────────────
// Extracts the error message from the backend response so callers receive
// a plain string instead of an Axios error object.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.errors?.[0]?.message ||
      'Something went wrong. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export const registerUser = async (data: RegisterInput): Promise<AuthResponse> => {
  const res = await api.post<AuthResponse>('/auth/register', data);
  return res.data;
};

export const loginUser = async (data: LoginInput): Promise<AuthResponse> => {
  const res = await api.post<AuthResponse>('/auth/login', data);
  return res.data;
};

export const logoutUser = async (): Promise<void> => {
  await api.post('/auth/logout');
};

export const getMe = async (): Promise<User> => {
  const res = await api.get<{ success: boolean; data: { user: User } }>('/auth/me');
  return res.data.data.user;
};

export default api;
