import client from './client';
import type { LoginResponse } from '../types';

export const login = async (username: string, password: string): Promise<LoginResponse> => {
  const { data } = await client.post<LoginResponse>('/auth/login', { username, password });
  return data;
};
