import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Row, Col, Table, Spinner } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faPrint, faPen } from '@fortawesome/free-solid-svg-icons';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { QRCodeSVG } from 'qrcode.react';
import { AssetService } from '../../services/assetService';
import type { Asset } from '../../services/assetService';

const AssetDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState<Asset | null>(null);
  const [allocations, setAllocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const res = await AssetService.getById(Number(id));
      if (res.success) {
        setAsset(res.data);
      }
      // Fetch allocation history
      const histRes = await AssetService.getAllocationHistory(Number(id), { limit: 5 });
      if (histRes.success) {
        setAllocations(histRes.data);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal memuat detail aset');
      navigate('/assets');
    } finally {
      setLoading(false);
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

  const getConditionBadge = (condition: string) => {
    switch (condition) {
      case 'Good': return <Badge bg="success">Baik</Badge>;
      case 'Fair': return <Badge bg="warning" text="dark">Cukup</Badge>;
      case 'Poor': return <Badge bg="secondary">Buruk</Badge>;
      case 'Broken': return <Badge bg="danger">Rusak</Badge>;
      default: return <Badge bg="light" text="dark">{condition}</Badge>;
    }
  };

  const handlePrintQR = () => {
    window.print();
  };

  if (loading || !asset) {
    return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;
  }

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4 d-print-none">
        <div className="d-flex align-items-center gap-3">
          <Button variant="light" className="text-muted rounded-circle p-2" onClick={() => navigate('/assets')}>
            <FontAwesomeIcon icon={faArrowLeft} />
          </Button>
          <div>
            <h4 className="fw-bold mb-1">{asset.name}</h4>
            <p className="text-muted small mb-0">{asset.qr_code}</p>
          </div>
        </div>
        <div className="d-flex gap-2">
          <Button variant="outline-primary" onClick={handlePrintQR}>
            <FontAwesomeIcon icon={faPrint} /> Cetak QR
          </Button>
          <Button variant="primary" className="btn-primary-custom text-white" onClick={() => navigate(`/assets/${asset.id}/edit`)}>
            <FontAwesomeIcon icon={faPen} /> Ubah
          </Button>
        </div>
      </div>

      <Row>
        {/* Left Column: Asset Info */}
        <Col lg={8} className="d-print-none">
          <Card className="shadow-sm border-0 rounded-3 mb-4">
            <Card.Body className="p-4">
              <h6 className="fw-bold text-primary mb-3 border-bottom pb-2">Informasi Aset</h6>
              <Row className="mb-4">
                <Col md={6}>
                  <div className="text-muted small">Kategori</div>
                  <div className="fw-medium">{asset.category?.name || '-'}</div>
                </Col>
                <Col md={6}>
                  <div className="text-muted small">Merek</div>
                  <div className="fw-medium">{asset.brand?.name || '-'}</div>
                </Col>
              </Row>
              <Row className="mb-4">
                <Col md={6}>
                  <div className="text-muted small">Nomor Seri</div>
                  <div className="fw-medium">{asset.serial_number || '-'}</div>
                </Col>
                <Col md={6}>
                  <div className="text-muted small">Lokasi</div>
                  <div className="fw-medium">{asset.location?.name || '-'}</div>
                </Col>
              </Row>
              <Row className="mb-4">
                <Col md={6}>
                  <div className="text-muted small">Status</div>
                  <div className="mt-1">{getStatusBadge(asset.status)}</div>
                </Col>
                <Col md={6}>
                  <div className="text-muted small">Kondisi</div>
                  <div className="mt-1">{getConditionBadge(asset.condition)}</div>
                </Col>
              </Row>
              <Row>
                <Col md={12}>
                  <div className="text-muted small">Deskripsi</div>
                  <div>{asset.description || 'Tidak ada deskripsi yang diberikan.'}</div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          <Card className="shadow-sm border-0 rounded-3">
            <Card.Body className="p-4">
              <h6 className="fw-bold text-primary mb-3 border-bottom pb-2">Alokasi Terbaru</h6>
              {allocations.length === 0 ? (
                <div className="text-center py-4 text-muted small">Tidak ada riwayat alokasi.</div>
              ) : (
                <Table responsive size="sm" className="align-middle">
                  <thead className="bg-light text-muted">
                    <tr>
                      <th>NO</th>
                      <th>Proyek</th>
                      <th>Dialokasikan Oleh</th>
                      <th>Tanggal</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allocations.map((alloc, index) => (
                      <tr key={alloc.id}>
                        <td>{index + 1}</td>
                        <td>{alloc.project?.name}</td>
                        <td>{alloc.allocator?.name}</td>
                        <td>{new Date(alloc.allocation_date).toLocaleDateString()}</td>
                        <td>{alloc.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Right Column: QR Code & Image */}
        <Col lg={4}>
          <Card className="shadow-sm border-0 rounded-3 mb-4 text-center print-card">
            <Card.Body className="p-4">
              <div className="mb-3 text-muted small fw-bold text-uppercase">Tag QR Aset</div>
              <div className="bg-light p-3 rounded-3 d-inline-block mb-3 border">
                <QRCodeSVG value={asset.qr_code} size={150} level="H" includeMargin />
              </div>
              <h5 className="fw-bold mb-1">{asset.qr_code}</h5>
              <div className="text-muted small">{asset.name}</div>
            </Card.Body>
          </Card>

          {asset.photo_url && (
            <Card className="shadow-sm border-0 rounded-3 d-print-none">
              <Card.Img variant="top" src={`http://localhost:3000${asset.photo_url}`} style={{ height: '250px', objectFit: 'cover' }} />
              <Card.Body>
                <div className="text-muted small text-center">Foto Aset</div>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>

      {/* Print Styles */}
      <style>
        {`
          @media print {
            body * { visibility: hidden; }
            .print-card, .print-card * { visibility: visible; }
            .print-card { position: absolute; left: 0; top: 0; width: 100%; border: none !important; box-shadow: none !important; }
          }
        `}
      </style>
    </div>
  );
};

export default AssetDetail;
