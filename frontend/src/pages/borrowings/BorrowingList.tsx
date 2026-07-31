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
import { faRightLeft } from '@fortawesome/free-solid-svg-icons';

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
  
  const [selectedId, setSelectedId] = useState<number | null>(null);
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
      toast.error('Failed to load borrowings');
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableAssets = async () => {
    try {
      const res = await AssetService.getAll({ status: 'Available', limit: 100 });
      if (res.success) setAvailableAssets(res.data);
    } catch (error) {
      toast.error('Failed to load available assets');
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
    setIsProcessing(true);
    try {
      await BorrowingService.request({
        asset_id: Number(requestForm.asset_id),
        start_date: requestForm.start_date,
        end_date: requestForm.end_date,
        notes: requestForm.notes
      });
      toast.success('Borrowing request submitted successfully');
      setShowRequestModal(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit request');
    } finally {
      setIsProcessing(false);
    }
  };

  const approveBorrowing = async (id: number) => {
    if (!window.confirm('Are you sure you want to approve this request?')) return;
    try {
      await BorrowingService.approve(id);
      toast.success('Request approved successfully');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to approve');
    }
  };

  const submitReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setIsProcessing(true);
    try {
      await BorrowingService.reject(selectedId, rejectReason);
      toast.success('Request rejected');
      setShowRejectModal(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to reject');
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
      toast.success('Return request submitted');
      setShowSubmitReturnModal(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit return');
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
      toast.success('Return verified and asset returned to inventory');
      setShowReturnVerifyModal(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to verify return');
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'Pending Approval': return <Badge bg="warning" text="dark">Pending Approval</Badge>;
      case 'Approved': return <Badge bg="primary">Approved</Badge>;
      case 'Active': return <Badge bg="info">Active / In Use</Badge>;
      case 'Pending Return': return <Badge bg="warning" text="dark">Pending Return</Badge>;
      case 'Returned': return <Badge bg="success">Returned</Badge>;
      case 'Rejected': return <Badge bg="danger">Rejected</Badge>;
      case 'Overdue': return <Badge bg="danger">Overdue</Badge>;
      default: return <Badge bg="secondary">{s}</Badge>;
    }
  };

  const isAdminOrManagement = ['Administrator', 'Admin', 'Manajemen'].includes(user?.roleName || '');
  const isTeknisiOrAdmin = ['Administrator', 'Admin', 'Teknisi'].includes(user?.roleName || '');
  const isEmployee = user?.roleName === 'Karyawan';

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">Borrowings</h4>
          <p className="text-muted small mb-0">Manage asset borrowing requests and returns.</p>
        </div>
        <Button variant="primary" className="btn-primary-custom text-white d-flex align-items-center gap-2" onClick={handleOpenRequest}>
          <FontAwesomeIcon icon={faPlus} /> New Request
        </Button>
      </div>

      <div className="card shadow-sm border-0 rounded-3 mb-4">
        <div className="card-body p-3">
          <div className="row">
            <div className="col-md-3">
              <Form.Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}>
                <option value="">All Statuses</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Approved">Approved (Ready to Use)</option>
                <option value="Active">Active</option>
                <option value="Pending Return">Pending Return</option>
                <option value="Returned">Returned</option>
                <option value="Rejected">Rejected</option>
                <option value="Overdue">Overdue</option>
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
                <th className="px-4 py-3">ASSET</th>
                <th className="py-3">BORROWER</th>
                <th className="py-3">PERIOD</th>
                <th className="py-3">STATUS</th>
                <th className="text-end px-4 py-3">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonLoader type="table-row" count={5} />
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-0 border-0">
                    <EmptyState 
                      icon={faRightLeft}
                      title="No Borrowing Records" 
                      description={isEmployee ? "You haven't requested any assets yet." : "There are no pending requests or active borrowings."}
                      actionText="New Request"
                      onAction={handleOpenRequest}
                    />
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 fw-medium">{item.asset?.name || '-'}</td>
                    <td className="py-3 text-muted">{item.user?.name || '-'}</td>
                    <td className="py-3 text-muted small">
                      {item.start_date ? new Date(item.start_date).toLocaleDateString() : '-'} <br /> 
                      to {item.end_date ? new Date(item.end_date).toLocaleDateString() : '-'}
                    </td>
                    <td className="py-3">{getStatusBadge(item.status)}</td>
                    <td className="text-end px-4 py-3">
                      
                      {/* Approvals (Management/Admin) */}
                      {item.status === 'Pending Approval' && isAdminOrManagement && (
                        <>
                          <Button variant="success" size="sm" className="me-2" onClick={() => approveBorrowing(item.id)}>
                            <FontAwesomeIcon icon={faCheck} /> Approve
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => { setSelectedId(item.id); setRejectReason(''); setShowRejectModal(true); }}>
                            <FontAwesomeIcon icon={faXmark} /> Reject
                          </Button>
                        </>
                      )}

                      {/* Return Submission (Borrower) */}
                      {['Active', 'Overdue'].includes(item.status) && (isEmployee || item.user_id === user?.id) && (
                        <Button variant="outline-primary" size="sm" onClick={() => { setSelectedId(item.id); setReturnNotes(''); setShowSubmitReturnModal(true); }}>
                          <FontAwesomeIcon icon={faReply} /> Return Asset
                        </Button>
                      )}

                      {/* Return Verification (Teknisi/Admin) */}
                      {item.status === 'Pending Return' && isTeknisiOrAdmin && (
                        <Button variant="info" size="sm" className="text-white" onClick={() => { setSelectedId(item.id); setVerifyForm({ condition: 'Good', notes: '' }); setShowReturnVerifyModal(true); }}>
                          <FontAwesomeIcon icon={faClipboardCheck} /> Verify Return
                        </Button>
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

      {/* --- Modal: Request Borrowing --- */}
      <Modal show={showRequestModal} onHide={() => setShowRequestModal(false)} backdrop="static" centered>
        <Form onSubmit={submitRequest}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">Request Asset Borrowing</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Select Available Asset</Form.Label>
              <Form.Select required value={requestForm.asset_id} onChange={e => setRequestForm({...requestForm, asset_id: e.target.value})}>
                <option value="">-- Select Asset --</option>
                {availableAssets.map(a => <option key={a.id} value={a.id}>{a.name} ({a.qr_code})</option>)}
              </Form.Select>
            </Form.Group>
            <div className="row mb-3">
              <Form.Group className="col-md-6">
                <Form.Label className="small fw-medium">Start Date</Form.Label>
                <Form.Control type="date" required value={requestForm.start_date} onChange={e => setRequestForm({...requestForm, start_date: e.target.value})} />
              </Form.Group>
              <Form.Group className="col-md-6">
                <Form.Label className="small fw-medium">End Date</Form.Label>
                <Form.Control type="date" required value={requestForm.end_date} onChange={e => setRequestForm({...requestForm, end_date: e.target.value})} />
              </Form.Group>
            </div>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Reason / Notes</Form.Label>
              <Form.Control as="textarea" rows={2} value={requestForm.notes} onChange={e => setRequestForm({...requestForm, notes: e.target.value})} placeholder="Why do you need this asset?" />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShowRequestModal(false)} disabled={isProcessing}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={isProcessing}>{isProcessing ? 'Submitting...' : 'Submit Request'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* --- Modal: Reject Request --- */}
      <Modal show={showRejectModal} onHide={() => setShowRejectModal(false)} centered>
        <Form onSubmit={submitReject}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold text-danger">Reject Request</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group>
              <Form.Label className="small fw-medium">Rejection Reason</Form.Label>
              <Form.Control as="textarea" rows={3} required value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Please provide a reason for rejection..." />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShowRejectModal(false)} disabled={isProcessing}>Cancel</Button>
            <Button variant="danger" type="submit" disabled={isProcessing}>{isProcessing ? 'Processing...' : 'Confirm Reject'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* --- Modal: Submit Return (By Borrower) --- */}
      <Modal show={showSubmitReturnModal} onHide={() => setShowSubmitReturnModal(false)} centered>
        <Form onSubmit={submitReturnRequest}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">Return Asset</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group>
              <Form.Label className="small fw-medium">Return Notes (Optional)</Form.Label>
              <Form.Control as="textarea" rows={3} value={returnNotes} onChange={e => setReturnNotes(e.target.value)} placeholder="Any issues or notes during usage?" />
            </Form.Group>
            <p className="text-muted small mt-3 mb-0">After submission, the asset must be physically returned to the technician for condition verification.</p>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShowSubmitReturnModal(false)} disabled={isProcessing}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={isProcessing}>{isProcessing ? 'Processing...' : 'Submit Return'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* --- Modal: Verify Return (By Technician) --- */}
      <Modal show={showReturnVerifyModal} onHide={() => setShowReturnVerifyModal(false)} centered>
        <Form onSubmit={submitVerifyReturn}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">Verify Asset Return</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Asset Condition Upon Return</Form.Label>
              <Form.Select required value={verifyForm.condition} onChange={e => setVerifyForm({...verifyForm, condition: e.target.value})}>
                <option value="Good">Good (Ready for next use)</option>
                <option value="Fair">Fair (Wear and tear but usable)</option>
                <option value="Poor">Poor (Needs attention)</option>
                <option value="Broken">Broken (Requires maintenance)</option>
              </Form.Select>
            </Form.Group>
            <Form.Group>
              <Form.Label className="small fw-medium">Verification Notes</Form.Label>
              <Form.Control as="textarea" rows={3} value={verifyForm.notes} onChange={e => setVerifyForm({...verifyForm, notes: e.target.value})} placeholder="Note any missing components or new damage..." />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShowReturnVerifyModal(false)} disabled={isProcessing}>Cancel</Button>
            <Button variant="info" className="text-white" type="submit" disabled={isProcessing}>{isProcessing ? 'Processing...' : 'Complete Verification'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>

    </div>
  );
};

export default BorrowingList;
