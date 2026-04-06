export interface Area {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  type: 'DEPARTMENT' | 'LAB';
  parent_id?: string | null;
  responsible_user_id?: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateAreaDto {
  name: string;
  code: string;
  description?: string;
  type: 'DEPARTMENT' | 'LAB';
  parent_id?: string;
  responsible_user_id?: string;
}

export interface UpdateAreaDto {
  name?: string;
  code?: string;
  description?: string;
  type?: 'DEPARTMENT' | 'LAB';
  parent_id?: string;
  responsible_user_id?: string | null;
}
