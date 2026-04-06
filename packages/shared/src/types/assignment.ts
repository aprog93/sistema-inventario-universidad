export interface EquipmentAssignment {
  id: string;
  equipment_id: string;
  from_area_id?: string | null;
  to_area_id?: string | null;
  reason: string;
  performed_by: string;
  assigned_at: Date;
  equipment?: {
    id: string;
    name: string;
    inventory_number: string;
  };
  from_area?: { id: string; name: string; type: 'DEPARTMENT' | 'LAB' } | null;
  to_area?: { id: string; name: string; type: 'DEPARTMENT' | 'LAB' } | null;
  performer?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    role?: { name: 'ADMIN' | 'DEPT_HEAD' | 'TECH' | 'LAB_TECH' | 'AUDITOR' };
  };
}

export interface TransferEquipmentDto {
  to_area_id: string;
  reason: string;
  performed_by: string;
}
