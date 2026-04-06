import { apiRequest } from '../client';
import type { AuthSession, AuthenticatedUser } from '../types';

export const authService = {
  login(email: string, password: string) {
    return apiRequest<AuthSession>('/auth/login', {
      method: 'POST',
      body: { email, password },
      skipAuth: true,
      retryOnAuthError: false,
    });
  },

  me() {
    return apiRequest<AuthenticatedUser>('/auth/me');
  },

  logout(refreshToken: string) {
    return apiRequest<{ success: true }>('/auth/logout', {
      method: 'POST',
      body: { refresh_token: refreshToken },
      skipAuth: true,
      retryOnAuthError: false,
    });
  },
};
