import { create } from 'zustand';
import type { Publication } from '../types';
import { getPublications, createPublication as createPubApi, toggleLike as toggleLikeApi } from '../api/publications';

interface PublicationsState {
  publications: Publication[];
  isLoading: boolean;
  error: string | null;
  fetchPublications: () => Promise<void>;
  createPublication: (message: string) => Promise<void>;
  toggleLike: (publicationId: string) => Promise<void>;
  updateLikeCount: (publicationId: string, totalLikes: number, action: string, userId: string) => void;
}

export const usePublicationsStore = create<PublicationsState>((set, get) => ({
  publications: [],
  isLoading: false,
  error: null,

  fetchPublications: async () => {
    set({ isLoading: true, error: null });
    try {
      const publications = await getPublications();
      set({ publications, isLoading: false });
    } catch (err: any) {
      set({ error: 'Failed to fetch publications', isLoading: false });
    }
  },

  createPublication: async (message: string) => {
    try {
      const publication = await createPubApi(message);
      set((state) => ({ publications: [publication, ...state.publications] }));
    } catch (err: any) {
      set({ error: 'Failed to create publication' });
      throw err;
    }
  },

  toggleLike: async (publicationId: string) => {
    try {
      await toggleLikeApi(publicationId);
    } catch (err: any) {
      set({ error: 'Failed to toggle like' });
    }
  },

  updateLikeCount: (publicationId: string, totalLikes: number, action: string, userId: string) => {
    set((state) => ({
      publications: state.publications.map((pub) => {
        if (pub.id === publicationId) {
          const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
          const isCurrentUser = currentUser.id === userId;
          return {
            ...pub,
            likesCount: totalLikes,
            userHasLiked: isCurrentUser
              ? action === 'added'
              : pub.userHasLiked,
          };
        }
        return pub;
      }),
    }));
  },
}));
