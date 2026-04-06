export interface Location {
  id: string;
  name: string;
  type: string;
  building?: string | null;
  floor?: string | null;
  room?: string | null;
  area_id?: string | null;
  parent_id?: string | null;
  is_active: boolean;
  created_at: Date;
}

export interface CreateLocationDto {
  name: string;
  type: string;
  building?: string;
  floor?: string;
  room?: string;
  area_id?: string;
  parent_id?: string;
}

export interface UpdateLocationDto {
  name?: string;
  type?: string;
  building?: string;
  floor?: string;
  room?: string;
  area_id?: string;
  parent_id?: string;
}
