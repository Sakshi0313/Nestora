// userService.ts — Axios calls for user/profile endpoints

import api from './authService';
import type { User } from '../types/auth';
import type { PublicUser, UpdateProfileInput } from '../types/user';

export const getMyProfile = async (): Promise<User> => {
  const res = await api.get<{ success: boolean; data: { user: User } }>('/users/me');
  return res.data.data.user;
};

export const updateProfile = async (data: UpdateProfileInput): Promise<User> => {
  const res = await api.put<{ success: boolean; data: { user: User } }>('/users/profile', data);
  return res.data.data.user;
};

export const getPublicProfile = async (userId: string): Promise<PublicUser> => {
  const res = await api.get<{ success: boolean; data: { user: PublicUser } }>(`/users/${userId}`);
  return res.data.data.user;
};

export const uploadAvatar = async (file: File): Promise<{ avatarUrl: string; user: User }> => {
  const formData = new FormData();
  formData.append('avatar', file);
  const res = await api.post<{ success: boolean; data: { avatarUrl: string; user: User } }>(
    '/users/avatar',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return res.data.data;
};
