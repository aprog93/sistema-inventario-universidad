export interface MaintenanceRequest {
  id: string;
  equipment_id: string;
  requested_by: string;
  assigned_to?: string | null;
  type: string;
  priority: string;
  description: string;
  observations?: string | null;
  status: string;
  scheduled_date?: Date | null;
  started_at?: Date | null;
  completed_at?: Date | null;
  created_at: Date;
  updated_at: Date;
  equipment?: {
    id: string;
    name: string;
    inventory_number: string;
    area?: {
      id: string;
      name: string;
      type: 'DEPARTMENT' | 'LAB';
    } | null;
  };
  requester?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    role?: { name: 'ADMIN' | 'DEPT_HEAD' | 'TECH' | 'LAB_TECH' | 'AUDITOR' };
  };
  assignee?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    role?: { name: 'ADMIN' | 'DEPT_HEAD' | 'TECH' | 'LAB_TECH' | 'AUDITOR' };
  } | null;
}

export interface CreateMaintenanceDto {
  equipment_id: string;
  requested_by: string;
  type: string;
  priority: string;
  description: string;
}

export interface UpdateMaintenanceDto {
  type?: string;
  priority?: string;
  description?: string;
  observations?: string;
}

export interface AssignMaintenanceDto {
  assigned_to: string;
}

export interface CompleteMaintenanceDto {
  description: string;
}
