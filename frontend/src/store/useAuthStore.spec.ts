import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useAuthStore } from './useAuthStore';

vi.mock('../api/auth', () => ({
  login: vi.fn().mockResolvedValue({
    access_token: 'test-token',
    user: { id: '1', username: 'johndoe', firstName: 'John', lastName: 'Doe' },
  }),
}));

vi.mock('../api/users', () => ({
  getProfile: vi.fn().mockResolvedValue({
    id: '1',
    username: 'johndoe',
    firstName: 'John',
    lastName: 'Doe',
  }),
}));

describe('useAuthStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  });

  it('should start with default state', () => {
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
  });

  it('should initialize from localStorage', () => {
    localStorage.setItem('token', 'saved-token');
    localStorage.setItem('user', JSON.stringify({ id: '1', username: 'johndoe' }));
    useAuthStore.getState().initialize();
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.token).toBe('saved-token');
  });

  it('should login successfully', async () => {
    await useAuthStore.getState().login('johndoe', 'password123');
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.token).toBe('test-token');
    expect(state.user?.username).toBe('johndoe');
  });

  it('should logout and clear state', () => {
    useAuthStore.setState({ user: { id: '1' } as any, token: 'tok', isAuthenticated: true });
    useAuthStore.getState().logout();
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
  });
});
