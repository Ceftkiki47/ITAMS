import api from './api';

export const MaintenanceService = {
  getAll: async (params?: { page?: number; limit?: number; status?: string }) => {
    const res = await api.get('/maintenance', { params });
    return res.data;
  },
  reportMaintenance: async (data: { asset_id: number; description: string; expected_cost?: number }) => {
    const res = await api.post('/maintenance', data);
    return res.data;
  },
  updateMaintenance: async (id: number, data: { status: string; completion_date?: string; actual_cost?: number; technician_notes?: string }) => {
    const res = await api.put(`/maintenance/${id}`, data);
    return res.data;
  }
};
