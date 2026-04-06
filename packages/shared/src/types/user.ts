export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role_id: string;
  area_id?: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserDto {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  role_id: string;
  area_id?: string;
}

export interface UpdateUserDto {
  email?: string;
  first_name?: string;
  last_name?: string;
  role_id?: string;
  area_id?: string;
}
