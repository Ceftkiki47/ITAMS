import React, { useState, useEffect, useRef } from 'react';
import { Button, Form, Card, Row, Col, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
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
      toast.error('Failed to load master data dropdowns');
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
      toast.error(error.response?.data?.message || 'Failed to load asset');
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
      setPhotoFile(e.target.files[0]);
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
        toast.success('Asset updated successfully');
      } else {
        const res = await AssetService.create(payload);
        assetId = res.data.id;
        toast.success('Asset created successfully');
      }

      // Upload photo if selected
      if (photoFile && assetId) {
        await AssetService.uploadPhoto(Number(assetId), photoFile);
        toast.success('Photo uploaded successfully');
      }

      navigate('/assets');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save asset');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;
  }

  return (
    <div className="container-fluid p-0">
      <h4 className="fw-bold mb-4">{isEdit ? 'Edit Asset' : 'Register New Asset'}</h4>

      <Card className="shadow-sm border-0 rounded-3">
        <Card.Body className="p-4">
          <Form onSubmit={handleSubmit}>
            <h6 className="fw-bold text-primary mb-3 border-bottom pb-2">Basic Information</h6>
            <Row className="mb-3">
              <Form.Group as={Col} md={6}>
                <Form.Label className="small fw-medium">Asset Name <span className="text-danger">*</span></Form.Label>
                <Form.Control type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="e.g. MacBook Pro M2" />
              </Form.Group>
              <Form.Group as={Col} md={6}>
                <Form.Label className="small fw-medium">Serial Number</Form.Label>
                <Form.Control type="text" name="serial_number" value={formData.serial_number} onChange={handleChange} placeholder="e.g. C02F8..." />
              </Form.Group>
            </Row>

            <Row className="mb-4">
              <Form.Group as={Col} md={6}>
                <Form.Label className="small fw-medium">Category <span className="text-danger">*</span></Form.Label>
                <Form.Select name="category_id" value={formData.category_id} onChange={handleChange} required>
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={6}>
                <Form.Label className="small fw-medium">Brand</Form.Label>
                <Form.Select name="brand_id" value={formData.brand_id} onChange={handleChange}>
                  <option value="">Select Brand</option>
                  {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </Form.Select>
              </Form.Group>
            </Row>

            <h6 className="fw-bold text-primary mb-3 border-bottom pb-2">Location & Procurement</h6>
            <Row className="mb-3">
              <Form.Group as={Col} md={4}>
                <Form.Label className="small fw-medium">Location</Form.Label>
                <Form.Select name="location_id" value={formData.location_id} onChange={handleChange}>
                  <option value="">Select Location</option>
                  {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label className="small fw-medium">Department</Form.Label>
                <Form.Select name="department_id" value={formData.department_id} onChange={handleChange}>
                  <option value="">Select Department</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label className="small fw-medium">Supplier</Form.Label>
                <Form.Select name="supplier_id" value={formData.supplier_id} onChange={handleChange}>
                  <option value="">Select Supplier</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </Form.Select>
              </Form.Group>
            </Row>

            <Row className="mb-4">
              <Form.Group as={Col} md={6}>
                <Form.Label className="small fw-medium">Purchase Date</Form.Label>
                <Form.Control type="date" name="purchase_date" value={formData.purchase_date} onChange={handleChange} />
              </Form.Group>
              <Form.Group as={Col} md={6}>
                <Form.Label className="small fw-medium">Purchase Price</Form.Label>
                <Form.Control type="number" name="purchase_price" value={formData.purchase_price} onChange={handleChange} placeholder="Rp." />
              </Form.Group>
            </Row>

            <h6 className="fw-bold text-primary mb-3 border-bottom pb-2">Status & Media</h6>
            <Row className="mb-4">
              <Form.Group as={Col} md={4}>
                <Form.Label className="small fw-medium">Status <span className="text-danger">*</span></Form.Label>
                <Form.Select name="status" value={formData.status} onChange={handleChange} required>
                  <option value="Available">Available</option>
                  <option value="In Use">In Use</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Disposed">Disposed</option>
                  <option value="Lost">Lost</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label className="small fw-medium">Condition <span className="text-danger">*</span></Form.Label>
                <Form.Select name="condition" value={formData.condition} onChange={handleChange} required>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                  <option value="Poor">Poor</option>
                  <option value="Broken">Broken</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label className="small fw-medium">Asset Photo</Form.Label>
                <Form.Control type="file" accept="image/*" ref={fileInputRef} onChange={handlePhotoChange} />
                <Form.Text className="text-muted">Leave empty to keep existing photo.</Form.Text>
              </Form.Group>
            </Row>

            <Row className="mb-4">
              <Form.Group as={Col} md={12}>
                <Form.Label className="small fw-medium">Notes / Description</Form.Label>
                <Form.Control as="textarea" rows={3} name="description" value={formData.description} onChange={handleChange} placeholder="Any additional details..." />
              </Form.Group>
            </Row>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <Button variant="light" onClick={() => navigate('/assets')} disabled={saving}>Cancel</Button>
              <Button variant="primary" type="submit" className="btn-primary-custom text-white" disabled={saving}>
                {saving ? 'Saving...' : 'Save Asset'}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default AssetForm;
