export interface ApiErrorPayload {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface Equipment {
  id: string;
  inventory_number: string;
  name: string;
  description?: string | null;
  serial_number?: string | null;
  purchase_date?: string | null;
  purchase_cost?: string | number | null;
  status: 'OPERATIONAL' | 'DEFECTIVE' | 'UNDER_REPAIR' | 'ON_LOAN' | 'DECOMMISSIONED';
  category_id: string;
  area_id?: string | null;
  location_id?: string | null;
  category?: { id: string; name: string; code: string };
  area?: { id: string; name: string; code: string; type: 'DEPARTMENT' | 'LAB' };
  location?: { id: string; name: string } | null;
  created_at?: string;
  updated_at?: string;
}

export interface Area {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  type: 'DEPARTMENT' | 'LAB';
  parent_id?: string | null;
  responsible_user_id?: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
  parent?: { id: string; name: string; code: string } | null;
  responsible_user?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    role?: { name: 'ADMIN' | 'DEPT_HEAD' | 'TECH' | 'LAB_TECH' | 'AUDITOR' };
  } | null;
}

export interface UserSummary {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  area_id?: string | null;
  role?: { id: string; name: 'ADMIN' | 'DEPT_HEAD' | 'TECH' | 'LAB_TECH' | 'AUDITOR' };
  area?: { id: string; name: string; code: string; type: 'DEPARTMENT' | 'LAB' } | null;
}

export interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface AuthenticatedUser extends UserSummary {
  is_active: boolean;
}

export interface MaintenanceRequest {
  id: string;
  equipment_id: string;
  requested_by: string;
  assigned_to?: string | null;
  type: 'PREVENTIVE' | 'CORRECTIVE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  observations?: string | null;
  status: 'PENDING' | 'APPROVED' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'REJECTED';
  scheduled_date?: string | null;
  started_at?: string | null;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
  equipment?: Equipment;
  requester?: UserSummary;
  assignee?: UserSummary | null;
}

export interface Category {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  icon?: string | null;
  is_active: boolean;
}

export interface Location {
  id: string;
  name: string;
  type: 'BUILDING' | 'FLOOR' | 'ROOM';
  building?: string | null;
  floor?: string | null;
  room?: string | null;
  area_id?: string | null;
  parent_id?: string | null;
  is_active: boolean;
}

export interface DashboardSummary {
  metrics: {
    total_equipment: number;
    operational: number;
    defective: number;
    under_repair: number;
    on_loan: number;
    decommissioned: number;
    active_loans: number;
    overdue_loans: number;
    pending_maintenance: number;
  };
  recent_activity: Array<{
    action: string;
    user: string;
    entity_type: string;
    timestamp: string;
  }>;
  generated_at: string;
}

export interface SummaryReport {
  total: number;
  operational: number;
  defective: number;
  under_repair: number;
  on_loan: number;
  decommissioned: number;
  active_loans: number;
  pending_maintenance: number;
}

export interface InventoryByAreaReport {
  area: string;
  type: 'DEPARTMENT' | 'LAB';
  code: string;
  total: number;
  OPERATIONAL?: number;
  DEFECTIVE?: number;
  UNDER_REPAIR?: number;
  ON_LOAN?: number;
}

export interface DefectiveEquipmentReport extends Equipment {
  days_in_status: number;
}

export interface EquipmentAgingReport {
  range: string;
  count: number;
}

export interface MaintenanceStatusReport {
  status: string;
  count: number;
}

export interface ActiveLoanReport {
  id: string;
  borrower_name: string;
  borrower_email?: string | null;
  status: 'ACTIVE' | 'RETURNED' | 'OVERDUE';
  start_date: string;
  expected_return_date: string;
  equipment?: Equipment;
}

export interface EquipmentLoan {
  id: string;
  equipment_id: string;
  borrower_name: string;
  borrower_id?: string | null;
  borrower_email?: string | null;
  start_date: string;
  expected_return_date: string;
  actual_return_date?: string | null;
  status: 'ACTIVE' | 'RETURNED' | 'OVERDUE';
  notes?: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  equipment?: Equipment;
  creator?: UserSummary;
}

export interface EquipmentAssignment {
  id: string;
  equipment_id: string;
  from_area_id?: string | null;
  to_area_id?: string | null;
  reason: string;
  performed_by: string;
  assigned_at: string;
  equipment?: { id: string; name: string; inventory_number: string };
  from_area?: { id: string; name: string; type: 'DEPARTMENT' | 'LAB' } | null;
  to_area?: { id: string; name: string; type: 'DEPARTMENT' | 'LAB' } | null;
  performer?: UserSummary;
}

export interface AuditLog {
  id: string;
  user_id?: string | null;
  user_email?: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
  created_at: string;
}

export interface EquipmentFilters {
  page?: number;
  limit?: number;
  search?: string;
  areaId?: string;
  status?: string;
  categoryId?: string;
}
