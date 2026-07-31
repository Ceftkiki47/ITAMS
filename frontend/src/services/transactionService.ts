import api from './api';

export const BorrowingService = {
  getAll: async (params?: { page?: number; limit?: number; status?: string; user_id?: number }) => {
    const res = await api.get('/borrowings', { params });
    return res.data;
  },
  getById: async (id: number) => {
    const res = await api.get(`/borrowings/${id}`);
    return res.data;
  },
  request: async (data: { asset_id: number; start_date: string; end_date: string; notes?: string }) => {
    const res = await api.post('/borrowings', data);
    return res.data;
  },
  approve: async (id: number) => {
    const res = await api.put(`/borrowings/${id}/approve`);
    return res.data;
  },
  reject: async (id: number, rejection_reason: string) => {
    const res = await api.put(`/borrowings/${id}/reject`, { rejection_reason });
    return res.data;
  },
  submitReturn: async (id: number, return_notes?: string) => {
    const res = await api.post(`/borrowings/${id}/return`, { return_notes });
    return res.data;
  },
  verifyReturn: async (id: number, condition_on_return: string, notes?: string) => {
    // Note: the backend uses /returns/:id/verify
    const res = await api.put(`/returns/${id}/verify`, { condition_on_return, notes });
    return res.data;
  }
};
