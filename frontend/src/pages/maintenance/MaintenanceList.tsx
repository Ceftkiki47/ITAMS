import React, { useState, useEffect } from 'react';
import { Table, Button, Badge, Form, Modal } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTools, faPen } from '@fortawesome/free-solid-svg-icons';
import { toast } from 'react-toastify';
import { MaintenanceService } from '../../services/maintenanceService';
import { AssetService } from '../../services/assetService';
import CustomPagination from '../../components/common/CustomPagination';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';

const MaintenanceList: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [meta, setMeta] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const [showReportModal, setShowReportModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const [assets, setAssets] = useState<any[]>([]);
  
  const [reportForm, setReportForm] = useState({ asset_id: '', description: '', expected_cost: '' });
  const [updateForm, setUpdateForm] = useState({ status: 'In Progress', technician_notes: '', actual_cost: '', completion_date: '' });

  useEffect(() => {
    fetchData();
  }, [currentPage, statusFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params: any = { page: currentPage, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const res = await MaintenanceService.getAll(params);
      if (res.success) {
        setData(res.data);
        setMeta(res.meta);
      }
    } catch (error) {
      toast.error('Gagal memuat catatan pemeliharaan');
    } finally {
      setLoading(false);
    }
  };

  const loadAssets = async () => {
    try {
      const res = await AssetService.getAll({ limit: 1000 });
      if (res.success) setAssets(res.data);
    } catch (error) {
      toast.error('Gagal memuat aset');
    }
  };

  const handleOpenReport = () => {
    loadAssets();
    setReportForm({ asset_id: '', description: '', expected_cost: '' });
    setShowReportModal(true);
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      const payload: any = { 
        asset_id: Number(reportForm.asset_id), 
        description: reportForm.description 
      };
      if (reportForm.expected_cost) payload.expected_cost = Number(reportForm.expected_cost);
      
      await MaintenanceService.reportMaintenance(payload);
      toast.success('Pemeliharaan berhasil dilaporkan');
      setShowReportModal(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal melaporkan pemeliharaan');
    } finally {
      setIsProcessing(false);
    }
  };

  const openUpdateModal = (id: number) => {
    setSelectedId(id);
    setUpdateForm({ status: 'In Progress', technician_notes: '', actual_cost: '', completion_date: '' });
    setShowUpdateModal(true);
  };

  const submitUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setIsProcessing(true);
    try {
      const payload: any = { 
        status: updateForm.status,
        technician_notes: updateForm.technician_notes 
      };
      if (updateForm.actual_cost) payload.actual_cost = Number(updateForm.actual_cost);
      if (updateForm.completion_date) payload.completion_date = updateForm.completion_date;
      
      await MaintenanceService.updateMaintenance(selectedId, payload);
      toast.success('Catatan pemeliharaan diperbarui');
      setShowUpdateModal(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal memperbarui pemeliharaan');
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'Reported': return <Badge bg="warning" text="dark">Dilaporkan</Badge>;
      case 'In Progress': return <Badge bg="primary">Dalam Proses</Badge>;
      case 'Completed': return <Badge bg="success">Selesai</Badge>;
      case 'Cancelled': return <Badge bg="secondary">Dibatalkan</Badge>;
      default: return <Badge bg="light">{s}</Badge>;
    }
  };

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">Pemeliharaan</h4>
          <p className="text-muted small mb-0">Lacak perbaikan aset dan jadwal pemeliharaan.</p>
        </div>
        <Button variant="primary" className="btn-primary-custom text-white d-flex align-items-center gap-2" onClick={handleOpenReport}>
          <FontAwesomeIcon icon={faTools} /> Laporkan Masalah
        </Button>
      </div>

      <div className="card shadow-sm border-0 rounded-3 mb-4">
        <div className="card-body p-3">
          <div className="row">
            <div className="col-md-3">
              <Form.Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}>
                <option value="">Semua Status</option>
                <option value="Reported">Dilaporkan</option>
                <option value="In Progress">Dalam Proses</option>
                <option value="Completed">Selesai</option>
                <option value="Cancelled">Dibatalkan</option>
              </Form.Select>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0 rounded-3">
        <div className="card-body p-0">
          <Table hover responsive className="align-middle mb-0">
            <thead className="bg-light text-muted small">
              <tr>
                <th className="px-4 py-3">NO</th>
                <th className="py-3">ASET</th>
                <th className="py-3">DESKRIPSI MASALAH</th>
                <th className="py-3">TANGGAL DILAPORKAN</th>
                <th className="py-3">STATUS</th>
                <th className="text-end px-4 py-3">AKSI</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonLoader type="table-row" count={5} />
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-0 border-0">
                    <EmptyState 
                      icon={faTools}
                      title="Tidak Ada Catatan Pemeliharaan" 
                      description="Semua aset dalam kondisi baik. Tidak ada tugas pemeliharaan yang tertunda."
                      actionText="Laporkan Masalah"
                      onAction={handleOpenReport}
                    />
                  </td>
                </tr>
              ) : (
                data.map((item, index) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 text-muted">{(currentPage - 1) * 10 + index + 1}</td>
                    <td className="py-3 fw-medium">{item.asset?.name || '-'}</td>
                    <td className="py-3 text-muted small">{item.description}</td>
                    <td className="py-3 text-muted small">{new Date(item.maintenance_date).toLocaleDateString()}</td>
                    <td className="py-3">{getStatusBadge(item.status)}</td>
                    <td className="text-end px-4 py-3">
                      {item.status !== 'Completed' && item.status !== 'Cancelled' && (
                        <button className="btn-action-edit" onClick={() => openUpdateModal(item.id)} title="Perbarui">
                          <FontAwesomeIcon icon={faPen} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
        {!loading && meta && meta.totalPages > 1 && (
          <div className="card-footer bg-white border-top-0 py-3">
            <CustomPagination currentPage={currentPage} totalPages={meta.totalPages} onPageChange={setCurrentPage} />
          </div>
        )}
      </div>

      <Modal show={showReportModal} onHide={() => setShowReportModal(false)} centered>
        <Form onSubmit={submitReport}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">Laporkan Masalah Aset</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Pilih Aset <span className="text-danger">*</span></Form.Label>
              <Form.Select required value={reportForm.asset_id} onChange={e => setReportForm({...reportForm, asset_id: e.target.value})}>
                <option value="">-- Pilih Aset --</option>
                {assets.map(a => <option key={a.id} value={a.id}>{a.name} ({a.qr_code})</option>)}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Deskripsi Masalah <span className="text-danger">*</span></Form.Label>
              <Form.Control as="textarea" rows={3} required value={reportForm.description} onChange={e => setReportForm({...reportForm, description: e.target.value})} placeholder="Jelaskan masalah pada aset..." />
            </Form.Group>
            <Form.Group>
              <Form.Label className="small fw-medium">Perkiraan Biaya (Opsional)</Form.Label>
              <Form.Control type="number" value={reportForm.expected_cost} onChange={e => setReportForm({...reportForm, expected_cost: e.target.value})} placeholder="Rp." />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShowReportModal(false)} disabled={isProcessing}>Batal</Button>
            <Button variant="primary" type="submit" disabled={isProcessing}>{isProcessing ? 'Mengajukan...' : 'Ajukan Laporan'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={showUpdateModal} onHide={() => setShowUpdateModal(false)} centered>
        <Form onSubmit={submitUpdate}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">Perbarui Pemeliharaan</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Status <span className="text-danger">*</span></Form.Label>
              <Form.Select required value={updateForm.status} onChange={e => setUpdateForm({...updateForm, status: e.target.value})}>
                <option value="In Progress">Dalam Proses</option>
                <option value="Completed">Selesai</option>
                <option value="Cancelled">Dibatalkan</option>
              </Form.Select>
            </Form.Group>
            
            {updateForm.status === 'Completed' && (
              <>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-medium">Tanggal Selesai</Form.Label>
                  <Form.Control type="date" required value={updateForm.completion_date} onChange={e => setUpdateForm({...updateForm, completion_date: e.target.value})} />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-medium">Biaya Aktual</Form.Label>
                  <Form.Control type="number" required value={updateForm.actual_cost} onChange={e => setUpdateForm({...updateForm, actual_cost: e.target.value})} placeholder="Rp." />
                </Form.Group>
              </>
            )}
            
            <Form.Group>
              <Form.Label className="small fw-medium">Catatan Teknisi</Form.Label>
              <Form.Control as="textarea" rows={3} value={updateForm.technician_notes} onChange={e => setUpdateForm({...updateForm, technician_notes: e.target.value})} placeholder="Apa yang diperbaiki?" />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShowUpdateModal(false)} disabled={isProcessing}>Batal</Button>
            <Button variant="primary" type="submit" disabled={isProcessing}>{isProcessing ? 'Memperbarui...' : 'Perbarui Catatan'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default MaintenanceList;
