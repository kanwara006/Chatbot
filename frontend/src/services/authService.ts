import { api } from './api';
import { AdminUser } from '../types/admin';

export const authService = {
  async login(username: string, password: string): Promise<{ access_token: string; username: string }> {
    const res = await api.post('/auth/login', { username, password });
    if (res.data.access_token) {
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('username', res.data.username);
    }
    return res.data;
  },

  async getMe(): Promise<AdminUser> {
    const res = await api.get('/auth/me');
    return res.data;
  },

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }
};
