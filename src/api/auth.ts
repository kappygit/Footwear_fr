import { apiClient } from './client';
import { ApiError } from './errors';

export interface UserSession {
  user: string;
  fullName?: string;
  isAuthenticated: boolean;
}

export const authApi = {
  login: async (usr: string, pwd: string): Promise<{ message: string; full_name?: string }> => {
    const res = await apiClient.post('/api/method/login', { usr, pwd });
    return res.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/api/method/logout');
  },

  getLoggedUser: async (): Promise<string | null> => {
    try {
      const res = await apiClient.get('/api/method/mahi.analytics_engine.get_current_user');
      if (res.data && res.data.message && res.data.message.is_authenticated) {
        return res.data.message.user;
      }
      return null;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        return null;
      }
      throw error;
    }
  },
};
