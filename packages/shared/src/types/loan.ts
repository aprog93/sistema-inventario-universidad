export interface EquipmentLoan {
  id: string;
  equipment_id: string;
  borrower_name: string;
  borrower_id?: string | null;
  borrower_email?: string | null;
  start_date: Date;
  expected_return_date: Date;
  actual_return_date?: Date | null;
  status: string;
  notes?: string | null;
  created_by: string;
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
  creator?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    role?: { name: 'ADMIN' | 'DEPT_HEAD' | 'TECH' | 'LAB_TECH' | 'AUDITOR' };
  };
}

export interface CreateLoanDto {
  equipment_id: string;
  created_by: string;
  borrower_name: string;
  borrower_id?: string;
  borrower_email?: string;
  start_date: string;
  expected_return_date: string;
  notes?: string;
}

export interface ReturnLoanDto {
  actual_return_date?: string;
}
