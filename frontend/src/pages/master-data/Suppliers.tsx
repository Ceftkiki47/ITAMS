import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Badge, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faPen, faTrash, faSearch, faSync, faDatabase } from '@fortawesome/free-solid-svg-icons';
import { toast } from 'react-toastify';
import { SupplierService } from '../../services/masterDataService';
import type { MetaData } from '../../services/masterDataService';
import CustomPagination from '../../components/common/CustomPagination';
import ConfirmModal from '../../components/common/ConfirmModal';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';

const Suppliers: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [meta, setMeta] = useState<MetaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const limit = 10;

  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ name: '', contactInfo: '', address: '' });
  const [isSaving, setIsSaving] = useState(false);

  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const res = await SupplierService.getAll({ page, limit });
      if (res.success) {
        setData(res.data);
        setMeta(res.meta || null);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal memuat daftar pemasok');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(currentPage);
  }, [currentPage]);

  const filteredData = data.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (item.contact_info && item.contact_info.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleOpenAdd = () => {
    setIsEdit(false);
    setFormData({ name: '', contactInfo: '', address: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (item: any) => {
    setIsEdit(true);
    setCurrentId(item.id);
    setFormData({ name: item.name, contactInfo: item.contactInfo || '', address: item.address || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (isEdit && currentId) {
        await SupplierService.update(currentId, formData);
        toast.success('Pemasok berhasil diubah');
      } else {
        await SupplierService.create(formData);
        toast.success('Pemasok berhasil ditambahkan');
      }
      setShowModal(false);
      fetchData(currentPage);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal menyimpan pemasok');
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenDelete = (id: number) => {
    setDeleteId(id);
    setShowConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await SupplierService.delete(deleteId);
      toast.success('Pemasok berhasil dihapus');
      setShowConfirm(false);
      if (data.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchData(currentPage);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal menghapus pemasok');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">Pemasok</h4>
          <p className="text-muted small mb-0">Kelola vendor dan pemasok aset.</p>
        </div>
        <Button variant="primary" className="btn-primary-custom text-white d-flex align-items-center gap-2" onClick={handleOpenAdd}>
          <FontAwesomeIcon icon={faPlus} /> Tambah Pemasok
        </Button>
      </div>

      <div className="card shadow-sm border-0 rounded-3">
        <div className="card-header bg-white border-bottom p-4 d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-3">
            <h5 className="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
              <FontAwesomeIcon icon={faDatabase} className="text-primary" /> Pemasok
            </h5>
            <Badge bg="primary" className="bg-opacity-10 text-primary px-3 py-2 fw-semibold border-0" style={{ borderRadius: '15px' }}>
              Total: {meta?.total ?? data.length}
            </Badge>
          </div>
          <div className="d-flex gap-3">
            <InputGroup style={{ width: '250px' }} className="search-input-group">
              <InputGroup.Text className="bg-white border-end-0 text-muted" style={{ borderRadius: '15px 0 0 15px' }}>
                <FontAwesomeIcon icon={faSearch} />
              </InputGroup.Text>
              <Form.Control
                placeholder="Cari pemasok..."
                className="border-start-0 ps-0"
                style={{ boxShadow: 'none', borderRadius: '0 15px 15px 0' }}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
            <Button variant="outline-secondary" className="btn-refresh-custom d-flex align-items-center gap-2 px-3" onClick={() => fetchData(currentPage)}>
              <FontAwesomeIcon icon={faSync} className={loading ? 'fa-spin' : ''} /> Muat Ulang
            </Button>
          </div>
        </div>
        <div className="card-body p-0">
          <Table responsive hover className="align-middle mb-0">
            <thead className="bg-light text-muted" style={{ fontSize: '0.75rem' }}>
              <tr>
                <th className="px-4 py-3 fw-bold">NO</th>
                <th className="py-3 fw-bold">NAMA</th>
                <th className="py-3 fw-bold">INFO KONTAK</th>
                <th className="text-end px-4 py-3 fw-bold">AKSI</th>
              </tr>
            </thead>
            <tbody style={{ fontSize: '0.85rem' }}>
              {loading ? (
                <SkeletonLoader type="table-row" count={5} />
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-0 border-0">
                    <EmptyState 
                      icon={faDatabase}
                      title="Pemasok Tidak Ditemukan" 
                      description={searchTerm ? `Tidak ada hasil untuk "${searchTerm}"` : "Mulai dengan menambahkan pemasok pertama Anda."}
                    />
                  </td>
                </tr>
              ) : (
                filteredData.map((item, index) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 text-muted">{(currentPage - 1) * limit + index + 1}</td>
                    <td className="py-3">
                      <span className="fw-semibold text-dark" style={{ fontSize: '0.95rem' }}>
                        {item.name}
                      </span>
                    </td>
                    <td className="py-3 text-muted">{item.contact_info || '-'}</td>
                    <td className="text-end px-4 py-3">
                      <button className="btn-action-edit me-2" onClick={() => handleOpenEdit(item)} title="Edit">
                        <FontAwesomeIcon icon={faPen} />
                      </button>
                      <button className="btn-action-delete" onClick={() => handleOpenDelete(item.id)} title="Hapus">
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

      <Modal show={showModal} onHide={() => setShowModal(false)} centered backdrop="static">
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 fw-bold">{isEdit ? 'Ubah Pemasok' : 'Tambah Pemasok'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Nama Pemasok</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g. PT Mitra Informatika"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Info Kontak</Form.Label>
              <Form.Control
                type="text"
                placeholder="Email atau Nomor Telepon"
                value={formData.contactInfo}
                onChange={(e) => setFormData({ ...formData, contactInfo: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Alamat</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Alamat lengkap"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShowModal(false)} disabled={isSaving}>Batal</Button>
            <Button variant="primary" type="submit" className="btn-primary-custom text-white" disabled={isSaving}>
              {isSaving ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal
        show={showConfirm}
        title="Hapus Pemasok"
        message="Apakah Anda yakin ingin menghapus pemasok ini?"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowConfirm(false)}
        loading={isDeleting}
      />
    </div>
  );
};

export default Suppliers;
