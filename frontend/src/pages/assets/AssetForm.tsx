import React, { useState, useEffect, useRef } from 'react';
import { Button, Form, Card, Row, Col, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faInfoCircle, faMapLocationDot, faImage, faSave, faTimes, faUpload } from '@fortawesome/free-solid-svg-icons';
import { toast } from 'react-toastify';
import { AssetService } from '../../services/assetService';
import { CategoryService, BrandService, SupplierService, LocationService, DepartmentService } from '../../services/masterDataService';

const AssetForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  // Master Data
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    brand_id: '',
    supplier_id: '',
    location_id: '',
    department_id: '',
    purchase_date: '',
    purchase_price: '',
    serial_number: '',
    status: 'Available',
    condition: 'Good',
    notes: '',
    description: ''
  });

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchMasterData();
    if (isEdit) {
      fetchAsset();
    }
  }, [id]);

  const fetchMasterData = async () => {
    try {
      const [catRes, brandRes, supRes, locRes, depRes] = await Promise.all([
        CategoryService.getAll({ limit: 100 }),
        BrandService.getAll({ limit: 100 }),
        SupplierService.getAll({ limit: 100 }),
        LocationService.getAll({ limit: 100 }),
        DepartmentService.getAll({ limit: 100 })
      ]);
      if (catRes.success) setCategories(catRes.data);
      if (brandRes.success) setBrands(brandRes.data);
      if (supRes.success) setSuppliers(supRes.data);
      if (locRes.success) setLocations(locRes.data);
      if (depRes.success) setDepartments(depRes.data);
    } catch (error) {
      toast.error('Gagal memuat data master');
    }
  };

  const fetchAsset = async () => {
    try {
      const res = await AssetService.getById(Number(id));
      if (res.success) {
        const asset = res.data;
        setFormData({
          name: asset.name,
          category_id: asset.category_id?.toString() || '',
          brand_id: asset.brand_id?.toString() || '',
          supplier_id: asset.supplier_id?.toString() || '',
          location_id: asset.location_id?.toString() || '',
          department_id: asset.department_id?.toString() || '',
          purchase_date: asset.purchase_date ? asset.purchase_date.split('T')[0] : '',
          purchase_price: asset.purchase_price?.toString() || '',
          serial_number: asset.serial_number || '',
          status: asset.status || 'Available',
          condition: asset.condition || 'Good',
          notes: asset.notes || '',
          description: asset.description || ''
        });
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal memuat aset');
      navigate('/assets');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhotoFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        setPhotoFile(file);
        setPreviewUrl(URL.createObjectURL(file));
      } else {
        toast.error('Silakan unggah file gambar (PNG, JPG)');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Ensure numeric fields are numbers
      const payload: any = { ...formData };
      ['category_id', 'brand_id', 'supplier_id', 'location_id', 'department_id'].forEach(key => {
        if (payload[key]) payload[key] = Number(payload[key]);
        else delete payload[key];
      });
      if (payload.purchase_price) payload.purchase_price = Number(payload.purchase_price);
      else delete payload.purchase_price;

      let assetId = id;
      if (isEdit && assetId) {
        await AssetService.update(Number(assetId), payload);
        toast.success('Aset berhasil diubah');
      } else {
        const res = await AssetService.create(payload);
        assetId = res.data.id;
        toast.success('Aset berhasil ditambahkan');
      }

      // Upload photo if selected
      if (photoFile && assetId) {
        await AssetService.uploadPhoto(Number(assetId), photoFile);
        toast.success('Foto berhasil diunggah');
      }

      navigate('/assets');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal menyimpan aset');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;
  }

  return (
    <div className="container-fluid p-0">
      <h4 className="fw-bold mb-4">{isEdit ? 'Ubah Aset' : 'Daftar Aset Baru'}</h4>

      <Card className="shadow-sm border-0 rounded-4">
        <Card.Body className="p-4 p-md-5">
          <Form onSubmit={handleSubmit}>
            
            {/* Section 1: Informasi Dasar */}
            <div className="p-4 rounded-4 mb-4" style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}>
              <h6 className="fw-bold text-primary mb-4 d-flex align-items-center gap-2">
                <FontAwesomeIcon icon={faInfoCircle} />
                Informasi Dasar
              </h6>
              <Row className="mb-3">
                <Form.Group as={Col} md={6}>
                  <Form.Label className="small fw-bold text-secondary">Nama Aset <span className="text-danger">*</span></Form.Label>
                  <Form.Control type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="Masukkan Nama Aset" className="border-0 shadow-sm rounded-3 py-2" />
                </Form.Group>
                <Form.Group as={Col} md={6}>
                  <Form.Label className="small fw-bold text-secondary">Nomor Seri</Form.Label>
                  <Form.Control type="text" name="serial_number" value={formData.serial_number} onChange={handleChange} placeholder="Masukkan Nomor Seri" className="border-0 shadow-sm rounded-3 py-2" />
                </Form.Group>
              </Row>

              <Row>
                <Form.Group as={Col} md={6}>
                  <Form.Label className="small fw-bold text-secondary">Kategori <span className="text-danger">*</span></Form.Label>
                  <Form.Select name="category_id" value={formData.category_id} onChange={handleChange} required className="border-0 shadow-sm rounded-3 py-2">
                    <option value="">Pilih Kategori</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </Form.Select>
                </Form.Group>
                <Form.Group as={Col} md={6}>
                  <Form.Label className="small fw-bold text-secondary">Merek</Form.Label>
                  <Form.Select name="brand_id" value={formData.brand_id} onChange={handleChange} className="border-0 shadow-sm rounded-3 py-2">
                    <option value="">Pilih Merek</option>
                    {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </Form.Select>
                </Form.Group>
              </Row>
            </div>

            {/* Section 2: Lokasi & Pengadaan */}
            <div className="p-4 rounded-4 mb-4" style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}>
              <h6 className="fw-bold text-primary mb-4 d-flex align-items-center gap-2">
                <FontAwesomeIcon icon={faMapLocationDot} />
                Lokasi & Pengadaan
              </h6>
              <Row className="mb-3">
                <Form.Group as={Col} md={4}>
                  <Form.Label className="small fw-bold text-secondary">Lokasi</Form.Label>
                  <Form.Select name="location_id" value={formData.location_id} onChange={handleChange} className="border-0 shadow-sm rounded-3 py-2">
                    <option value="">Pilih Lokasi</option>
                    {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </Form.Select>
                </Form.Group>
                <Form.Group as={Col} md={4}>
                  <Form.Label className="small fw-bold text-secondary">Departemen</Form.Label>
                  <Form.Select name="department_id" value={formData.department_id} onChange={handleChange} className="border-0 shadow-sm rounded-3 py-2">
                    <option value="">Pilih Departemen</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </Form.Select>
                </Form.Group>
                <Form.Group as={Col} md={4}>
                  <Form.Label className="small fw-bold text-secondary">Pemasok</Form.Label>
                  <Form.Select name="supplier_id" value={formData.supplier_id} onChange={handleChange} className="border-0 shadow-sm rounded-3 py-2">
                    <option value="">Pilih Pemasok</option>
                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </Form.Select>
                </Form.Group>
              </Row>

              <Row>
                <Form.Group as={Col} md={6}>
                  <Form.Label className="small fw-bold text-secondary">Tanggal Pembelian</Form.Label>
                  <Form.Control type="date" name="purchase_date" value={formData.purchase_date} onChange={handleChange} className="border-0 shadow-sm rounded-3 py-2" />
                </Form.Group>
                <Form.Group as={Col} md={6}>
                  <Form.Label className="small fw-bold text-secondary">Harga Pembelian</Form.Label>
                  <Form.Control type="number" name="purchase_price" value={formData.purchase_price} onChange={handleChange} placeholder="Rp." className="border-0 shadow-sm rounded-3 py-2" />
                </Form.Group>
              </Row>
            </div>

            {/* Section 3: Status & Media */}
            <div className="p-4 rounded-4 mb-4" style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}>
              <h6 className="fw-bold text-primary mb-4 d-flex align-items-center gap-2">
                <FontAwesomeIcon icon={faImage} />
                Status & Media
              </h6>
              <Row className="mb-4">
                <Form.Group as={Col} md={4}>
                  <Form.Label className="small fw-bold text-secondary">Status <span className="text-danger">*</span></Form.Label>
                  <Form.Select name="status" value={formData.status} onChange={handleChange} required className="border-0 shadow-sm rounded-3 py-2">
                    <option value="Available">Tersedia</option>
                    <option value="In Use">Dipinjam</option>
                    <option value="Maintenance">Sedang Diperbaiki</option>
                    <option value="Disposed">Dihapus</option>
                    <option value="Lost">Hilang</option>
                  </Form.Select>
                </Form.Group>
                <Form.Group as={Col} md={4}>
                  <Form.Label className="small fw-bold text-secondary">Kondisi <span className="text-danger">*</span></Form.Label>
                  <Form.Select name="condition" value={formData.condition} onChange={handleChange} required className="border-0 shadow-sm rounded-3 py-2">
                    <option value="Good">Baik</option>
                    <option value="Fair">Cukup</option>
                    <option value="Poor">Buruk</option>
                    <option value="Broken">Rusak</option>
                  </Form.Select>
                </Form.Group>
                <Form.Group as={Col} md={4}>
                  <Form.Label className="small fw-bold text-secondary">Foto Aset</Form.Label>
                  <div 
                    className={`border rounded-3 p-3 text-center position-relative transition-all`}
                    style={{ 
                      borderStyle: 'dashed', 
                      borderWidth: '2px', 
                      borderColor: isDragging ? 'var(--primary-color)' : '#cbd5e1', 
                      backgroundColor: isDragging ? 'rgba(38, 109, 240, 0.05)' : '#ffffff',
                      cursor: 'pointer' 
                    }}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input type="file" accept="image/*" ref={fileInputRef} onChange={handlePhotoChange} className="d-none" />
                    
                    {previewUrl ? (
                      <div className="position-relative">
                        <img src={previewUrl} alt="Preview" className="img-fluid rounded" style={{ maxHeight: '120px', objectFit: 'contain' }} />
                        <Button variant="danger" size="sm" className="position-absolute top-0 end-0 m-1 rounded-circle" style={{ width: '28px', height: '28px', padding: 0 }} onClick={(e) => {
                          e.stopPropagation();
                          setPhotoFile(null);
                          setPreviewUrl(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}>
                          <FontAwesomeIcon icon={faTimes} />
                        </Button>
                      </div>
                    ) : (
                      <div className="py-2 text-muted">
                        <FontAwesomeIcon icon={faUpload} className="fs-3 mb-2 text-primary opacity-50" />
                        <div className="small fw-medium text-dark">Klik atau tarik gambar ke sini</div>
                        <div className="small mt-1" style={{ fontSize: '0.75rem' }}>PNG, JPG (Maks. 5MB)</div>
                      </div>
                    )}
                  </div>
                  <Form.Text className="text-muted small mt-2 d-block">Biarkan kosong untuk mempertahankan foto yang ada.</Form.Text>
                </Form.Group>
              </Row>

              <Row>
                <Form.Group as={Col} md={12}>
                  <Form.Label className="small fw-bold text-secondary">Catatan / Deskripsi</Form.Label>
                  <Form.Control as="textarea" rows={4} name="description" value={formData.description} onChange={handleChange} placeholder="Detail tambahan lainnya..." className="border-0 shadow-sm rounded-3 py-2" />
                </Form.Group>
              </Row>
            </div>

            <div className="d-flex justify-content-end gap-3 mt-4 border-top pt-4">
              <Button variant="light" onClick={() => navigate('/assets')} disabled={saving} className="px-4 py-2 rounded-3 fw-bold shadow-sm border">
                <FontAwesomeIcon icon={faTimes} className="me-2" /> Batal
              </Button>
              <Button variant="primary" type="submit" className="btn-primary-custom px-4 py-2 rounded-3 text-white" disabled={saving}>
                <FontAwesomeIcon icon={faSave} className="me-2" /> {saving ? 'Menyimpan...' : 'Simpan Aset'}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default AssetForm;
