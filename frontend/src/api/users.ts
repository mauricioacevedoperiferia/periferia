import client from './client';
import type { User } from '../types';

export const getProfile = async (): Promise<User> => {
  const { data } = await client.get<User>('/users/profile');
  return data;
};
