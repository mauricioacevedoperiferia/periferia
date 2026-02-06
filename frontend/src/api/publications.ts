import client from './client';
import type { Publication, LikeResponse } from '../types';

export const getPublications = async (): Promise<Publication[]> => {
  const { data } = await client.get<Publication[]>('/publications');
  return data;
};

export const createPublication = async (message: string): Promise<Publication> => {
  const { data } = await client.post<Publication>('/publications', { message });
  return data;
};

export const toggleLike = async (publicationId: string): Promise<LikeResponse> => {
  const { data } = await client.post<LikeResponse>(`/likes/${publicationId}`);
  return data;
};
