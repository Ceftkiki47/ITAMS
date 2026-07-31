import api from './api';

// Interface for Pagination Metadata returned by the backend
export interface MetaData {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Interface for typical API Response from ITAMS backend
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: MetaData;
}

const createCrudService = (endpoint: string) => ({
  getAll: async (params?: { page?: number; limit?: number; search?: string }) => {
    const res = await api.get(endpoint, { params });
    return res.data;
  },
  getById: async (id: number) => {
    const res = await api.get(`${endpoint}/${id}`);
    return res.data;
  },
  create: async (data: any) => {
    const res = await api.post(endpoint, data);
    return res.data;
  },
  update: async (id: number, data: any) => {
    const res = await api.put(`${endpoint}/${id}`, data);
    return res.data;
  },
  delete: async (id: number) => {
    const res = await api.delete(`${endpoint}/${id}`);
    return res.data;
  }
});

// Master Data Services
export const CategoryService = createCrudService('/categories');
export const BrandService = createCrudService('/brands');
export const SupplierService = createCrudService('/suppliers');
export const LocationService = createCrudService('/locations');
export const DepartmentService = createCrudService('/departments');
