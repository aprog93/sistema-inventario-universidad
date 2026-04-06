export interface LoginDto {
  email: string;
  password: string;
}

export interface RefreshTokenDto {
  refresh_token: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  role?: {
    id: string;
    name: 'ADMIN' | 'DEPT_HEAD' | 'TECH' | 'LAB_TECH' | 'AUDITOR';
  };
  area?: {
    id: string;
    name: string;
    code: string;
    type: 'DEPARTMENT' | 'LAB';
  } | null;
}
