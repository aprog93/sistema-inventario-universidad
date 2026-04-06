import { apiRequest } from '../client';
import type {
  ActiveLoanReport,
  DefectiveEquipmentReport,
  EquipmentAgingReport,
  InventoryByAreaReport,
  MaintenanceStatusReport,
  SummaryReport,
} from '../types';

export const reportsService = {
  getSummary() {
    return apiRequest<SummaryReport>('/reports/summary');
  },

  getInventoryByArea(areaId?: string) {
    return apiRequest<InventoryByAreaReport[]>('/reports/inventory-by-area', {
      query: { areaId },
    });
  },

  getDefectiveEquipment() {
    return apiRequest<DefectiveEquipmentReport[]>('/reports/defective-equipment');
  },

  getEquipmentAging() {
    return apiRequest<EquipmentAgingReport[]>('/reports/equipment-aging');
  },

  getMaintenanceStatus() {
    return apiRequest<MaintenanceStatusReport[]>('/reports/maintenance-status');
  },

  getActiveLoans() {
    return apiRequest<ActiveLoanReport[]>('/reports/active-loans');
  },
};
