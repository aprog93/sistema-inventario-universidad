export interface ReportMeta {
  generated_at: string;
  generated_by: string;
  filters: Record<string, unknown>;
  format: string;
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

export interface ApiResponse<T> {
  data: T;
  meta?: Record<string, unknown>;
}
