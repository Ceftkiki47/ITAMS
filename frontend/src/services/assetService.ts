import api from './api';

export interface Asset {
  id: number;
  qr_code: string;
  name: string;
  description?: string;
  category_id: number;
  brand_id?: number;
  supplier_id?: number;
  location_id?: number;
  department_id?: number;
  purchase_date?: string;
  purchase_price?: number;
  serial_number?: string;
  status: 'Available' | 'In Use' | 'Maintenance' | 'Disposed' | 'Lost';
  condition: 'Good' | 'Fair' | 'Poor' | 'Broken';
  photo_url?: string;
  notes?: string;
  category?: { name: string };
  brand?: { name: string };
  location?: { name: string };
}

export const AssetService = {
  getAll: async (params?: { page?: number; limit?: number; search?: string; category_id?: number; status?: string }) => {
    const res = await api.get('/assets', { params });
    return res.data;
  },
  getById: async (id: number) => {
    const res = await api.get(`/assets/${id}`);
    return res.data;
  },
  create: async (data: any) => {
    const res = await api.post('/assets', data);
    return res.data;
  },
  update: async (id: number, data: any) => {
    const res = await api.put(`/assets/${id}`, data);
    return res.data;
  },
  delete: async (id: number) => {
    const res = await api.delete(`/assets/${id}`);
    return res.data;
  },
  uploadPhoto: async (id: number, file: File) => {
    const formData = new FormData();
    formData.append('photo', file);
    const res = await api.post(`/assets/${id}/photo`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
  getAllocationHistory: async (id: number, params?: { page?: number; limit?: number }) => {
    const res = await api.get(`/assets/${id}/allocation-history`, { params });
    return res.data;
  }
};
