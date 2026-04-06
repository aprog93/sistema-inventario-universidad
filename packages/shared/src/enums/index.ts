export enum EquipmentStatus {
  OPERATIONAL = 'OPERATIONAL',
  DEFECTIVE = 'DEFECTIVE',
  UNDER_REPAIR = 'UNDER_REPAIR',
  ON_LOAN = 'ON_LOAN',
  DECOMMISSIONED = 'DECOMMISSIONED',
}

export enum MaintenanceStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REJECTED = 'REJECTED',
}

export enum MaintenanceType {
  PREVENTIVE = 'PREVENTIVE',
  CORRECTIVE = 'CORRECTIVE',
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum LoanStatus {
  ACTIVE = 'ACTIVE',
  RETURNED = 'RETURNED',
  OVERDUE = 'OVERDUE',
}

export enum RoleName {
  ADMIN = 'ADMIN',
  DEPT_HEAD = 'DEPT_HEAD',
  TECH = 'TECH',
  LAB_TECH = 'LAB_TECH',
  AUDITOR = 'AUDITOR',
}

export enum AreaType {
  DEPARTMENT = 'DEPARTMENT',
  LAB = 'LAB',
}

export enum LocationType {
  BUILDING = 'BUILDING',
  FLOOR = 'FLOOR',
  ROOM = 'ROOM',
}
