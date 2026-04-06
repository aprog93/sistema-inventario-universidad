import { apiRequest } from '../client';
import type { Area, Category, Location } from '../types';

export interface Role {
  id: string;
  name: string;
  description?: string;
}

export const catalogService = {
  getAreas(search?: string, type?: 'DEPARTMENT' | 'LAB') {
    return apiRequest<Area[]>('/areas', {
      query: { search, type },
    });
  },

  getCategories(search?: string) {
    return apiRequest<Category[]>('/categories', {
      query: { search },
    });
  },

  getLocations(areaId?: string) {
    return apiRequest<Location[]>('/locations', {
      query: { areaId },
    });
  },

  getRoles() {
    return apiRequest<Role[]>('/roles');
  },
};
