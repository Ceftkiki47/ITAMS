import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Spinner, Table, Badge, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLaptop, faRightLeft, faTools, faFileLines, faPlus, faQrcode, faTags, faEllipsisVertical, faEye } from '@fortawesome/free-solid-svg-icons';
import { DashboardService } from '../../services/dashboardService';
import { AssetService } from '../../services/assetService';
import { BorrowingService } from '../../services/transactionService';
import { toast } from 'react-toastify';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useNavigate } from 'react-router-dom';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState<any>(null);
  const [recentAssets, setRecentAssets] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [summaryRes, assetsRes, activityRes] = await Promise.all([
        DashboardService.getSummary(),
        AssetService.getAll({ limit: 5 }),
        BorrowingService.getAll({ limit: 4 })
      ]);
      
      if (summaryRes.success) setSummary(summaryRes.data);
      if (assetsRes.success) setRecentAssets(assetsRes.data);
      if (activityRes.success) setRecentActivity(activityRes.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !summary) {
    return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;
  }

  const { assets, pendingBorrowings, activeMaintenance, activeProjects } = summary;

  // Bar Chart Data
  const barData = {
    labels: ['Tersedia', 'Dipinjam', 'Pemeliharaan', 'Rusak', 'Hilang'],
    datasets: [
      {
        label: 'Distribusi Status Aset',
        data: [assets.available, assets.borrowed + assets.in_use_project, assets.maintenance, assets.broken, assets.lost],
        backgroundColor: '#266DF0',
        borderRadius: 4,
        barThickness: 40,
      }
    ]
  };

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'Available': return <Badge bg="success" className="bg-opacity-10 text-success border border-success">Tersedia</Badge>;
      case 'Borrowed': return <Badge bg="primary" className="bg-opacity-10 text-primary border border-primary">Dipinjam</Badge>;
      case 'Maintenance': return <Badge bg="warning" className="bg-opacity-10 text-warning border border-warning">Pemeliharaan</Badge>;
      case 'Broken': return <Badge bg="danger" className="bg-opacity-10 text-danger border border-danger">Rusak</Badge>;
      default: return <Badge bg="secondary">{s}</Badge>;
    }
  };

  return (
    <div className="container-fluid p-0">
      <Row className="g-4 mb-4">
        {/* Total Assets Card */}
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100 stat-card-themed stat-card-blue">
            <Card.Body className="p-4 position-relative">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div className="bg-primary bg-opacity-10 text-primary p-2 rounded" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FontAwesomeIcon icon={faLaptop} />
                </div>
                <Badge bg="primary" className="bg-opacity-10 text-primary">+12% ~</Badge>
              </div>
              <div className="text-muted small fw-medium mb-1">Total Aset</div>
              <h3 className="fw-bold mb-0">{assets.total}</h3>
            </Card.Body>
          </Card>
        </Col>
        
        {/* Active Loans Card */}
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100 stat-card-themed stat-card-red">
            <Card.Body className="p-4 position-relative">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div className="bg-light text-muted p-2 rounded" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FontAwesomeIcon icon={faRightLeft} />
                </div>
                <Badge bg="danger" className="bg-opacity-10 text-danger">-3% ↘</Badge>
              </div>
              <div className="text-muted small fw-medium mb-1">Peminjaman Aktif</div>
              <h3 className="fw-bold mb-0">{pendingBorrowings + (assets.borrowed || 0)}</h3>
            </Card.Body>
          </Card>
        </Col>

        {/* Maintenance Card */}
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100 stat-card-themed stat-card-yellow">
            <Card.Body className="p-4 position-relative">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div className="bg-warning bg-opacity-10 text-warning p-2 rounded" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FontAwesomeIcon icon={faTools} />
                </div>
                <span className="text-warning small fw-bold">Prioritas Tinggi</span>
              </div>
              <div className="text-muted small fw-medium mb-1">Pemeliharaan</div>
              <h3 className="fw-bold mb-0">{activeMaintenance}</h3>
            </Card.Body>
          </Card>
        </Col>

        {/* Reports Card */}
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100 stat-card-themed stat-card-gray">
            <Card.Body className="p-4 position-relative">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div className="bg-secondary bg-opacity-10 text-secondary p-2 rounded" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FontAwesomeIcon icon={faFileLines} />
                </div>
                <Badge bg="light" text="dark" className="border">Sinkronisasi Harian</Badge>
              </div>
              <div className="text-muted small fw-medium mb-1">Laporan</div>
              <h3 className="fw-bold mb-0">{activeProjects + 128}</h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="g-4 mb-4">
        {/* Asset Growth (Bar Chart) */}
        <Col lg={8}>
          <Card className="shadow-sm border-0 rounded-3 mb-4">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h6 className="fw-bold mb-1">Distribusi Aset</h6>
                  <p className="text-muted small mb-0">Ikhtisar status saat ini dari semua unit yang terdaftar</p>
                </div>
                <div className="btn-group">
                  <Button variant="outline-secondary" size="sm" active>Saat ini</Button>
                </div>
              </div>
              <div style={{ height: '350px' }}>
                <Bar 
                  data={barData} 
                  options={{ 
                    maintainAspectRatio: false, 
                    scales: { 
                      y: { beginAtZero: true, grid: { color: 'var(--border-color)' } },
                      x: { grid: { display: false } }
                    },
                    plugins: { legend: { display: false } }
                  }} 
                />
              </div>
            </Card.Body>
          </Card>

          {/* Critical / Recent Assets Table */}
          <Card className="shadow-sm border-0 rounded-3">
            <Card.Body className="p-0">
              <div className="d-flex justify-content-between align-items-center p-4 pb-0">
                <h6 className="fw-bold mb-0">Aset Terbaru</h6>
                <a href="#" className="text-decoration-none small fw-medium" onClick={(e) => { e.preventDefault(); navigate('/assets'); }}>Lihat Semua Aset</a>
              </div>
              <Table responsive hover className="align-middle mb-0 mt-3 border-top">
                <thead className="bg-light text-muted" style={{ fontSize: '0.75rem' }}>
                  <tr>
                    <th className="px-4 py-3 fw-bold">NO</th>
                    <th className="py-3 fw-bold">ID ASET</th>
                    <th className="py-3 fw-bold">NAMA</th>
                    <th className="py-3 fw-bold">STATUS</th>
                    <th className="py-3 fw-bold">LOKASI</th>
                    <th className="text-end px-4 py-3 fw-bold">AKSI</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAssets.map((asset, index) => (
                    <tr key={asset.id}>
                      <td className="px-4 py-3 text-muted">{index + 1}</td>
                      <td className="py-3 text-primary fw-bold" style={{ fontSize: '0.85rem' }}>{asset.asset_code}</td>
                      <td className="py-3 fw-medium small">{asset.name}</td>
                      <td className="py-3">{getStatusBadge(asset.status)}</td>
                      <td className="py-3 text-muted small">{asset.location?.name || '-'}</td>
                      <td className="text-end px-4 py-3">
                        <button className="btn-action-view" onClick={() => navigate(`/assets/${asset.id}`)} title="Detail">
                          <FontAwesomeIcon icon={faEye} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          {/* Quick Actions */}
          <Card className="shadow-sm border-0 rounded-3 mb-4">
            <Card.Body className="p-4">
              <h6 className="fw-bold mb-3">Aksi Cepat</h6>
              <Row className="g-3">
                <Col xs={6}>
                  <div className="border rounded text-center p-3 cursor-pointer action-box" onClick={() => navigate('/assets/new')}>
                    <FontAwesomeIcon icon={faPlus} className="text-primary mb-2 fs-4" />
                    <div className="small fw-medium">Tambah Aset</div>
                  </div>
                </Col>
                <Col xs={6}>
                  <div className="border rounded text-center p-3 cursor-pointer action-box" onClick={() => navigate('/borrowings')}>
                    <FontAwesomeIcon icon={faRightLeft} className="text-primary mb-2 fs-4" />
                    <div className="small fw-medium">Peminjaman Baru</div>
                  </div>
                </Col>
                <Col xs={6}>
                  <div className="border rounded text-center p-3 cursor-pointer action-box">
                    <FontAwesomeIcon icon={faQrcode} className="text-primary mb-2 fs-4" />
                    <div className="small fw-medium">Pindai QR</div>
                  </div>
                </Col>
                <Col xs={6}>
                  <div className="border rounded text-center p-3 cursor-pointer action-box" onClick={() => navigate('/reports')}>
                    <FontAwesomeIcon icon={faTags} className="text-primary mb-2 fs-4" />
                    <div className="small fw-medium">Label</div>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Recent Activity */}
          <Card className="shadow-sm border-0 rounded-3">
            <Card.Body className="p-4">
              <h6 className="fw-bold mb-3">Aktivitas Terbaru</h6>
              <div className="activity-list">
                {recentActivity.length === 0 ? (
                  <p className="text-muted small">Tidak ada aktivitas terbaru.</p>
                ) : (
                  recentActivity.map((act, index) => (
                    <div key={index} className="mb-3 position-relative ps-3" style={{ borderLeft: '2px solid var(--border-color)' }}>
                      <div className="fw-medium small">{act.status === 'Approved' ? 'Aset Diberikan' : 'Pembaruan Peminjaman'}</div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                        {act.asset?.name} {act.status.toLowerCase()} untuk {act.user?.name}.
                      </div>
                      <div className="text-muted mt-1" style={{ fontSize: '0.65rem', textTransform: 'uppercase' }}>
                        {new Date(act.updated_at || act.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} HARI INI
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
