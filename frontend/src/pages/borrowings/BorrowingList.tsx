import React, { useState, useEffect } from 'react';
import { Table, Button, Badge, Form, Modal } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faCheck, faXmark, faReply, faClipboardCheck } from '@fortawesome/free-solid-svg-icons';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { BorrowingService } from '../../services/transactionService';
import { AssetService } from '../../services/assetService';
import CustomPagination from '../../components/common/CustomPagination';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmModal from '../../components/common/ConfirmModal';

const BorrowingList: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [meta, setMeta] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  // Modals State
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showReturnVerifyModal, setShowReturnVerifyModal] = useState(false);
  const [showSubmitReturnModal, setShowSubmitReturnModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [approveId, setApproveId] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Form States
  const [requestForm, setRequestForm] = useState({ asset_id: '', start_date: '', end_date: '', notes: '' });
  const [rejectReason, setRejectReason] = useState('');
  const [returnNotes, setReturnNotes] = useState('');
  const [verifyForm, setVerifyForm] = useState({ condition: 'Good', notes: '' });
  
  // Assets for dropdown
  const [availableAssets, setAvailableAssets] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, [currentPage, statusFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params: any = { page: currentPage, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      
      // If user is Employee (Karyawan), only show their own requests.
      if (user?.roleName === 'Karyawan') {
        params.user_id = user.id;
      }

      const res = await BorrowingService.getAll(params);
      if (res.success) {
        setData(res.data);
        setMeta(res.meta);
      }
    } catch (error: any) {
      toast.error('Gagal memuat daftar peminjaman');
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableAssets = async () => {
    try {
      const res = await AssetService.getAll({ status: 'Available', limit: 100 });
      if (res.success) setAvailableAssets(res.data);
    } catch (error) {
      toast.error('Gagal memuat aset yang tersedia');
    }
  };

  // --- Handlers for Modals ---

  const handleOpenRequest = () => {
    loadAvailableAssets();
    setRequestForm({ asset_id: '', start_date: '', end_date: '', notes: '' });
    setShowRequestModal(true);
  };

  const submitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestForm.asset_id) {
      toast.error('Minimal 1 aset harus dipilih');
      return;
    }
    setIsProcessing(true);
    try {
      await BorrowingService.request({
        asset_ids: [Number(requestForm.asset_id)],
        expected_return_date: requestForm.end_date,
        purpose: requestForm.notes
      });
      toast.success('Permintaan peminjaman berhasil diajukan');
      setShowRequestModal(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal mengajukan permintaan');
    } finally {
      setIsProcessing(false);
    }
  };

  const confirmApprove = async () => {
    if (!approveId) return;
    setIsProcessing(true);
    try {
      await BorrowingService.approve(approveId);
      toast.success('Permintaan peminjaman berhasil disetujui');
      setShowApproveModal(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal menyetujui');
    } finally {
      setIsProcessing(false);
    }
  };

  const submitReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setIsProcessing(true);
    try {
      await BorrowingService.reject(selectedId, rejectReason);
      toast.success('Permintaan ditolak');
      setShowRejectModal(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal menolak');
    } finally {
      setIsProcessing(false);
    }
  };

  const submitReturnRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setIsProcessing(true);
    try {
      await BorrowingService.submitReturn(selectedId, returnNotes);
      toast.success('Permintaan pengembalian diajukan');
      setShowSubmitReturnModal(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal mengajukan pengembalian');
    } finally {
      setIsProcessing(false);
    }
  };

  const submitVerifyReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setIsProcessing(true);
    try {
      await BorrowingService.verifyReturn(selectedId, verifyForm.condition, verifyForm.notes);
      toast.success('Pengembalian diverifikasi dan aset dikembalikan ke inventaris');
      setShowReturnVerifyModal(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal memverifikasi pengembalian');
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'Requested':
      case 'Pending Approval':
        return <Badge bg="warning" text="dark">Menunggu Persetujuan</Badge>;
      case 'Approved':
      case 'Borrowed':
      case 'Active':
        return <Badge bg="primary">Sedang Dipinjam</Badge>;
      case 'Returned':
      case 'Pending Return':
        return <Badge bg="warning" text="dark">Menunggu Verifikasi</Badge>;
      case 'Done':
        return <Badge bg="success">Selesai / Dikembalikan</Badge>;
      case 'Rejected':
        return <Badge bg="danger">Ditolak</Badge>;
      case 'Overdue':
        return <Badge bg="danger">Terlambat</Badge>;
      default:
        return <Badge bg="secondary">{s}</Badge>;
    }
  };

  const isAdminOrManagement = ['Administrator', 'Admin', 'Manajemen'].includes(user?.roleName || '');
  const isTeknisiOrAdmin = ['Administrator', 'Admin', 'Teknisi'].includes(user?.roleName || '');
  const isEmployee = user?.roleName === 'Karyawan';

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">Peminjaman</h4>
          <p className="text-muted small mb-0">Kelola permintaan peminjaman dan pengembalian aset.</p>
        </div>
        <Button variant="primary" className="btn-primary-custom text-white d-flex align-items-center gap-2" onClick={handleOpenRequest}>
          <FontAwesomeIcon icon={faPlus} /> Permintaan Baru
        </Button>
      </div>

      <div className="card shadow-sm border-0 rounded-3 mb-4">
        <div className="card-body p-3">
          <div className="row">
            <div className="col-md-3">
              <Form.Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}>
                <option value="">Semua Status</option>
                <option value="Requested">Menunggu Persetujuan</option>
                <option value="Borrowed">Sedang Dipinjam</option>
                <option value="Returned">Menunggu Verifikasi</option>
                <option value="Done">Selesai</option>
                <option value="Rejected">Ditolak</option>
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
                <th className="py-3">PEMINJAM</th>
                <th className="py-3">PERIODE</th>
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
                      icon={faRightLeft}
                      title="Tidak Ada Catatan Peminjaman" 
                      description={isEmployee ? "Anda belum meminta aset apa pun." : "Tidak ada permintaan yang tertunda atau peminjaman aktif."}
                      actionText="Permintaan Baru"
                      onAction={handleOpenRequest}
                    />
                  </td>
                </tr>
              ) : (
                data.map((item, index) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 text-muted">{(currentPage - 1) * 10 + index + 1}</td>
                    <td className="py-3 fw-medium">
                      {item.details?.map((d: any) => d.asset?.name).filter(Boolean).join(', ') || item.asset?.name || '-'}
                    </td>
                    <td className="py-3 text-muted">{item.requester?.name || item.user?.name || '-'}</td>
                    <td className="py-3 text-muted small">
                      {item.request_date ? new Date(item.request_date).toLocaleDateString() : (item.start_date ? new Date(item.start_date).toLocaleDateString() : '-')} <br /> 
                      s.d. {item.expected_return_date ? new Date(item.expected_return_date).toLocaleDateString() : (item.end_date ? new Date(item.end_date).toLocaleDateString() : '-')}
                    </td>
                    <td className="py-3">{getStatusBadge(item.status)}</td>
                    <td className="text-end px-4 py-3">
                      
                      {/* Approvals (Management/Admin) */}
                      {['Requested', 'Pending Approval'].includes(item.status) && isAdminOrManagement && (
                        <>
                          <button className="btn-action-edit me-2" onClick={() => { setApproveId(item.id); setShowApproveModal(true); }} title="Setujui">
                            <FontAwesomeIcon icon={faCheck} />
                          </button>
                          <button className="btn-action-delete" onClick={() => { setSelectedId(item.id); setRejectReason(''); setShowRejectModal(true); }} title="Tolak">
                            <FontAwesomeIcon icon={faXmark} />
                          </button>
                        </>
                      )}

                      {/* Return Submission (Borrower) */}
                      {['Borrowed', 'Active', 'Approved', 'Overdue'].includes(item.status) && (isEmployee || item.user_id === user?.id) && (
                        <button className="btn-action-view" onClick={() => { setSelectedId(item.id); setReturnNotes(''); setShowSubmitReturnModal(true); }} title="Kembalikan Aset">
                          <FontAwesomeIcon icon={faReply} />
                        </button>
                      )}

                      {/* Return Verification (Teknisi/Admin) */}
                      {['Returned', 'Pending Return'].includes(item.status) && isTeknisiOrAdmin && (
                        <button className="btn-action-view" onClick={() => { 
                          const detailId = item.details?.[0]?.return?.id || item.details?.[0]?.id || item.id;
                          setSelectedId(detailId); 
                          setVerifyForm({ condition: 'Good', notes: '' }); 
                          setShowReturnVerifyModal(true); 
                        }} title="Verifikasi Pengembalian">
                          <FontAwesomeIcon icon={faClipboardCheck} />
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

      {/* --- Modal: Approve Confirmation --- */}
      <ConfirmModal
        show={showApproveModal}
        title="Setujui Peminjaman"
        message="Apakah Anda yakin ingin menyetujui permintaan peminjaman aset ini?"
        variant="success"
        confirmText="Ya, Setujui"
        cancelText="Batal"
        loading={isProcessing}
        onConfirm={confirmApprove}
        onCancel={() => setShowApproveModal(false)}
      />

      {/* --- Modal: Request Borrowing --- */}
      <Modal show={showRequestModal} onHide={() => setShowRequestModal(false)} backdrop="static" centered>
        <Form onSubmit={submitRequest}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">Minta Peminjaman Aset</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Pilih Aset yang Tersedia</Form.Label>
              <Form.Select required value={requestForm.asset_id} onChange={e => setRequestForm({...requestForm, asset_id: e.target.value})}>
                <option value="">-- Pilih Aset --</option>
                {availableAssets.map(a => <option key={a.id} value={a.id}>{a.name} ({a.qr_code})</option>)}
              </Form.Select>
            </Form.Group>
            <div className="row mb-3">
              <Form.Group className="col-md-6">
                <Form.Label className="small fw-medium">Tanggal Mulai</Form.Label>
                <Form.Control type="date" required value={requestForm.start_date} onChange={e => setRequestForm({...requestForm, start_date: e.target.value})} />
              </Form.Group>
              <Form.Group className="col-md-6">
                <Form.Label className="small fw-medium">Tanggal Selesai</Form.Label>
                <Form.Control type="date" required value={requestForm.end_date} onChange={e => setRequestForm({...requestForm, end_date: e.target.value})} />
              </Form.Group>
            </div>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Alasan / Catatan</Form.Label>
              <Form.Control as="textarea" rows={2} value={requestForm.notes} onChange={e => setRequestForm({...requestForm, notes: e.target.value})} placeholder="Mengapa Anda membutuhkan aset ini?" />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShowRequestModal(false)} disabled={isProcessing}>Batal</Button>
            <Button variant="primary" type="submit" disabled={isProcessing}>{isProcessing ? 'Mengajukan...' : 'Ajukan Permintaan'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* --- Modal: Reject Request --- */}
      <Modal show={showRejectModal} onHide={() => setShowRejectModal(false)} centered>
        <Form onSubmit={submitReject}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold text-danger">Tolak Permintaan</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group>
              <Form.Label className="small fw-medium">Alasan Penolakan</Form.Label>
              <Form.Control as="textarea" rows={3} required value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Berikan alasan penolakan..." />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShowRejectModal(false)} disabled={isProcessing}>Batal</Button>
            <Button variant="danger" type="submit" disabled={isProcessing}>{isProcessing ? 'Memproses...' : 'Konfirmasi Tolak'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* --- Modal: Submit Return (By Borrower) --- */}
      <Modal show={showSubmitReturnModal} onHide={() => setShowSubmitReturnModal(false)} centered>
        <Form onSubmit={submitReturnRequest}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">Kembalikan Aset</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group>
              <Form.Label className="small fw-medium">Catatan Pengembalian (Opsional)</Form.Label>
              <Form.Control as="textarea" rows={3} value={returnNotes} onChange={e => setReturnNotes(e.target.value)} placeholder="Ada masalah atau catatan selama penggunaan?" />
            </Form.Group>
            <p className="text-muted small mt-3 mb-0">Setelah pengajuan, aset harus dikembalikan secara fisik kepada teknisi untuk verifikasi kondisi.</p>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShowSubmitReturnModal(false)} disabled={isProcessing}>Batal</Button>
            <Button variant="primary" type="submit" disabled={isProcessing}>{isProcessing ? 'Memproses...' : 'Ajukan Pengembalian'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* --- Modal: Verify Return (By Technician) --- */}
      <Modal show={showReturnVerifyModal} onHide={() => setShowReturnVerifyModal(false)} centered>
        <Form onSubmit={submitVerifyReturn}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">Verifikasi Pengembalian Aset</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Kondisi Aset Saat Dikembalikan</Form.Label>
              <Form.Select required value={verifyForm.condition} onChange={e => setVerifyForm({...verifyForm, condition: e.target.value})}>
                <option value="Good">Baik (Siap digunakan kembali)</option>
                <option value="Fair">Cukup (Ada tanda pemakaian tapi masih bisa digunakan)</option>
                <option value="Poor">Buruk (Perlu perhatian)</option>
                <option value="Broken">Rusak (Memerlukan pemeliharaan)</option>
              </Form.Select>
            </Form.Group>
            <Form.Group>
              <Form.Label className="small fw-medium">Catatan Verifikasi</Form.Label>
              <Form.Control as="textarea" rows={3} value={verifyForm.notes} onChange={e => setVerifyForm({...verifyForm, notes: e.target.value})} placeholder="Catat jika ada komponen yang hilang atau kerusakan baru..." />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShowReturnVerifyModal(false)} disabled={isProcessing}>Batal</Button>
            <Button variant="info" className="text-white" type="submit" disabled={isProcessing}>{isProcessing ? 'Memproses...' : 'Selesaikan Verifikasi'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>

    </div>
  );
};

export default BorrowingList;
