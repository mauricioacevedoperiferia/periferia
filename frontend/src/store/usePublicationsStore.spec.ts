import { describe, it, expect, beforeEach, vi } from 'vitest';
import { usePublicationsStore } from './usePublicationsStore';

vi.mock('../api/publications', () => ({
  getPublications: vi.fn().mockResolvedValue([
    {
      id: 'pub-1',
      message: 'Test publication',
      publicationDate: new Date().toISOString(),
      userId: 'user-1',
      user: { id: 'user-1', username: 'johndoe', firstName: 'John', lastName: 'Doe' },
      likesCount: 3,
      userHasLiked: false,
    },
  ]),
  createPublication: vi.fn().mockResolvedValue({
    id: 'pub-2',
    message: 'New publication',
    publicationDate: new Date().toISOString(),
    userId: 'user-1',
    user: { id: 'user-1', username: 'johndoe', firstName: 'John', lastName: 'Doe' },
    likesCount: 0,
    userHasLiked: false,
  }),
  toggleLike: vi.fn().mockResolvedValue({ action: 'added', totalLikes: 1 }),
}));

describe('usePublicationsStore', () => {
  beforeEach(() => {
    usePublicationsStore.setState({ publications: [], isLoading: false, error: null });
  });

  it('should start with empty publications', () => {
    const state = usePublicationsStore.getState();
    expect(state.publications).toEqual([]);
    expect(state.isLoading).toBe(false);
  });

  it('should fetch publications', async () => {
    await usePublicationsStore.getState().fetchPublications();
    const state = usePublicationsStore.getState();
    expect(state.publications).toHaveLength(1);
    expect(state.publications[0].message).toBe('Test publication');
  });

  it('should create a publication', async () => {
    await usePublicationsStore.getState().createPublication('New publication');
    const state = usePublicationsStore.getState();
    expect(state.publications).toHaveLength(1);
    expect(state.publications[0].message).toBe('New publication');
  });

  it('should update like count', () => {
    usePublicationsStore.setState({
      publications: [
        {
          id: 'pub-1',
          message: 'Test',
          publicationDate: new Date().toISOString(),
          userId: 'user-1',
          user: { id: 'user-1', username: 'johndoe', firstName: 'John', lastName: 'Doe', alias: '', birthDate: '', createdAt: '' },
          likesCount: 0,
          userHasLiked: false,
        },
      ],
    });
    usePublicationsStore.getState().updateLikeCount('pub-1', 5, 'added', 'user-2');
    const state = usePublicationsStore.getState();
    expect(state.publications[0].likesCount).toBe(5);
  });
});
