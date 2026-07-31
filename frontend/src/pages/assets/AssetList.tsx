import React, { useState, useEffect } from 'react';
import { Table, Button, Badge, Form } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEye, faPen, faTrash } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AssetService } from '../../services/assetService';
import type { Asset } from '../../services/assetService';
import { CategoryService } from '../../services/masterDataService';
import type { MetaData } from '../../services/masterDataService';
import CustomPagination from '../../components/common/CustomPagination';
import ConfirmModal from '../../components/common/ConfirmModal';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import { faLaptop } from '@fortawesome/free-solid-svg-icons';

const AssetList: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<Asset[]>([]);
  const [meta, setMeta] = useState<MetaData | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('');
  
  // Master Data for filters
  const [categories, setCategories] = useState<any[]>([]);

  // Delete State
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchMasterData();
  }, []);

  const fetchMasterData = async () => {
    try {
      const [catRes] = await Promise.all([
        CategoryService.getAll({ limit: 100 })
      ]);
      if (catRes.success) setCategories(catRes.data);
    } catch (error) {
      console.error('Failed to load filters data', error);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const params: any = { page: currentPage, limit: 10 };
      if (search) params.search = search;
      if (categoryId) params.category_id = categoryId;
      if (status) params.status = status;

      const res = await AssetService.getAll(params);
      if (res.success) {
        setData(res.data);
        setMeta(res.meta || null);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch assets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, search, categoryId, status]);

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await AssetService.delete(deleteId);
      toast.success('Asset deleted successfully');
      setShowConfirm(false);
      if (data.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchData();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete asset');
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusBadge = (assetStatus: string) => {
    switch (assetStatus) {
      case 'Available': return <Badge bg="success">Available</Badge>;
      case 'In Use': return <Badge bg="primary">In Use</Badge>;
      case 'Maintenance': return <Badge bg="warning" text="dark">Maintenance</Badge>;
      case 'Disposed': return <Badge bg="secondary">Disposed</Badge>;
      case 'Lost': return <Badge bg="danger">Lost</Badge>;
      default: return <Badge bg="light" text="dark">{assetStatus}</Badge>;
    }
  };

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">Assets</h4>
          <p className="text-muted small mb-0">Manage and track your IT assets.</p>
        </div>
        <Button 
          variant="primary" 
          className="btn-primary-custom text-white d-flex align-items-center gap-2" 
          onClick={() => navigate('/assets/new')}
        >
          <FontAwesomeIcon icon={faPlus} /> New Asset
        </Button>
      </div>

      {/* Filters */}
      <div className="card shadow-sm border-0 rounded-3 mb-4">
        <div className="card-body p-3">
          <div className="row g-3">
            <div className="col-md-4">
              <Form.Control
                type="text"
                placeholder="Search by name, QR or Serial Number..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              />
            </div>
            <div className="col-md-3">
              <Form.Select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setCurrentPage(1); }}>
                <option value="">All Categories</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Form.Select>
            </div>
            <div className="col-md-3">
              <Form.Select value={status} onChange={(e) => { setStatus(e.target.value); setCurrentPage(1); }}>
                <option value="">All Statuses</option>
                <option value="Available">Available</option>
                <option value="In Use">In Use</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Disposed">Disposed</option>
                <option value="Lost">Lost</option>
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
                <th className="px-4 py-3">ASSET / QR</th>
                <th className="py-3">CATEGORY</th>
                <th className="py-3">LOCATION</th>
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
                      icon={faLaptop}
                      title="No Assets Found" 
                      description="Get started by registering your first IT asset in the system." 
                      actionText="New Asset"
                      onAction={() => navigate('/assets/new')}
                    />
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">
                      <div className="d-flex align-items-center gap-3">
                        {item.photo_url ? (
                          <img src={`http://localhost:3000${item.photo_url}`} alt={item.name} className="rounded" style={{ width: '40px', height: '40px', objectFit: 'cover' }} />
                        ) : (
                          <div className="bg-light rounded d-flex align-items-center justify-content-center text-muted" style={{ width: '40px', height: '40px', fontSize: '12px' }}>
                            No Img
                          </div>
                        )}
                        <div>
                          <div className="fw-medium text-dark">{item.name}</div>
                          <div className="text-muted small">{item.qr_code}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-muted">{item.category?.name || '-'}</td>
                    <td className="py-3 text-muted">{item.location?.name || '-'}</td>
                    <td className="py-3">{getStatusBadge(item.status)}</td>
                    <td className="text-end px-4 py-3">
                      <Button variant="link" className="text-info p-0 me-3" onClick={() => navigate(`/assets/${item.id}`)}>
                        <FontAwesomeIcon icon={faEye} />
                      </Button>
                      <Button variant="link" className="text-primary p-0 me-3" onClick={() => navigate(`/assets/${item.id}/edit`)}>
                        <FontAwesomeIcon icon={faPen} />
                      </Button>
                      <Button variant="link" className="text-danger p-0" onClick={() => { setDeleteId(item.id); setShowConfirm(true); }}>
                        <FontAwesomeIcon icon={faTrash} />
                      </Button>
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

      <ConfirmModal
        show={showConfirm}
        title="Delete Asset"
        message="Are you sure you want to delete this asset? This will also remove its allocation history. This action cannot be undone."
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowConfirm(false)}
        loading={isDeleting}
      />
    </div>
  );
};

export default AssetList;
