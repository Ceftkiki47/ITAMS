import React, { useState, useEffect } from 'react';
import { Table, Button, Badge, Form, Modal } from 'react-bootstrap';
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

  // Image Modal State
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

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
      toast.error(error.response?.data?.message || 'Gagal memuat daftar aset');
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
      toast.success('Aset berhasil dihapus');
      setShowConfirm(false);
      if (data.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchData();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal menghapus aset');
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusBadge = (assetStatus: string) => {
    switch (assetStatus) {
      case 'Available': return <Badge bg="success">Tersedia</Badge>;
      case 'In Use': return <Badge bg="primary">Dipinjam</Badge>;
      case 'Maintenance': return <Badge bg="warning" text="dark">Sedang Diperbaiki</Badge>;
      case 'Disposed': return <Badge bg="secondary">Dihapus</Badge>;
      case 'Lost': return <Badge bg="danger">Hilang</Badge>;
      default: return <Badge bg="light" text="dark">{assetStatus}</Badge>;
    }
  };

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">Aset</h4>
          <p className="text-muted small mb-0">Kelola dan lacak aset IT Anda.</p>
        </div>
        <Button 
          variant="primary" 
          className="btn-primary-custom text-white d-flex align-items-center gap-2" 
          onClick={() => navigate('/assets/new')}
        >
          <FontAwesomeIcon icon={faPlus} /> Tambah Aset
        </Button>
      </div>

      {/* Filters */}
      <div className="card shadow-sm border-0 rounded-3 mb-4">
        <div className="card-body p-3">
          <div className="row g-3">
            <div className="col-md-4">
              <Form.Control
                type="text"
                placeholder="Cari berdasarkan nama, QR, atau Nomor Seri..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              />
            </div>
            <div className="col-md-3">
              <Form.Select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setCurrentPage(1); }}>
                <option value="">Semua Kategori</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Form.Select>
            </div>
            <div className="col-md-3">
              <Form.Select value={status} onChange={(e) => { setStatus(e.target.value); setCurrentPage(1); }}>
                <option value="">Semua Status</option>
                <option value="Available">Tersedia</option>
                <option value="In Use">Dipinjam</option>
                <option value="Maintenance">Sedang Diperbaiki</option>
                <option value="Disposed">Dihapus</option>
                <option value="Lost">Hilang</option>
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
                <th className="py-3">ASET / QR</th>
                <th className="py-3">KATEGORI</th>
                <th className="py-3">LOKASI</th>
                <th className="py-3">STATUS</th>
                <th className="py-3">DITAMBAHKAN</th>
                <th className="py-3 text-center">FOTO</th>
                <th className="text-end px-4 py-3">AKSI</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonLoader type="table-row" count={5} />
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-0 border-0">
                    <EmptyState 
                      icon={faLaptop}
                      title="Aset Tidak Ditemukan" 
                      description="Mulai dengan mendaftarkan aset IT pertama Anda di sistem." 
                      actionText="Tambah Aset"
                      onAction={() => navigate('/assets/new')}
                    />
                  </td>
                </tr>
              ) : (
                data.map((item, index) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 text-muted">{(currentPage - 1) * 10 + index + 1}</td>
                    <td className="py-3">
                      <div>
                        <div className="fw-bold text-dark">{item.name}</div>
                        <div className="text-muted small mb-1">{item.qr_code || item.serial_number || '-'}</div>
                      </div>
                    </td>
                    <td className="py-3 text-muted">{item.category?.name || '-'}</td>
                    <td className="py-3 text-muted">{item.location?.name || '-'}</td>
                    <td className="py-3">{getStatusBadge(item.status)}</td>
                    <td className="py-3 text-muted small">
                      {new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-3 text-center">
                      {item.photo_url ? (
                        <img 
                          src={`http://localhost:3000${item.photo_url}`} 
                          alt={item.name} 
                          className="rounded shadow-sm cursor-pointer" 
                          style={{ width: '60px', height: '60px', objectFit: 'cover', cursor: 'pointer', border: '2px solid #fff' }} 
                          onClick={() => {
                            setSelectedImage(`http://localhost:3000${item.photo_url}`);
                            setShowImageModal(true);
                          }}
                        />
                      ) : (
                        <div className="bg-light rounded d-inline-flex align-items-center justify-content-center text-muted" style={{ width: '60px', height: '60px', fontSize: '12px' }}>
                          Tanpa Gbr
                        </div>
                      )}
                    </td>
                    <td className="text-end px-4 py-3">
                      <button className="btn-action-view me-2" onClick={() => navigate(`/assets/${item.id}`)} title="Detail">
                        <FontAwesomeIcon icon={faEye} />
                      </button>
                      <button className="btn-action-edit me-2" onClick={() => navigate(`/assets/${item.id}/edit`)} title="Edit">
                        <FontAwesomeIcon icon={faPen} />
                      </button>
                      <button className="btn-action-delete" onClick={() => { setDeleteId(item.id); setShowConfirm(true); }} title="Hapus">
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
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
        title="Hapus Aset"
        message="Apakah Anda yakin ingin menghapus aset ini? Ini juga akan menghapus riwayat alokasinya. Tindakan ini tidak dapat dibatalkan."
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowConfirm(false)}
        loading={isDeleting}
      />

      {/* Image Modal */}
      <Modal show={showImageModal} onHide={() => setShowImageModal(false)} centered size="lg">
        <Modal.Header closeButton className="border-0 pb-0"></Modal.Header>
        <Modal.Body className="text-center pt-0 pb-4">
          {selectedImage && (
            <img src={selectedImage} alt="Pratinjau Aset" className="img-fluid rounded shadow" style={{ maxHeight: '70vh' }} />
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default AssetList;
