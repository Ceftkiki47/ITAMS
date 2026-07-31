import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Spinner, Table, Badge, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLaptop, faRightLeft, faTools, faFileLines, faPlus, faQrcode, faTags, faEllipsisVertical } from '@fortawesome/free-solid-svg-icons';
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
    labels: ['Available', 'In Use', 'Maintenance', 'Broken', 'Lost'],
    datasets: [
      {
        label: 'Asset Status Distribution',
        data: [assets.available, assets.borrowed + assets.in_use_project, assets.maintenance, assets.broken, assets.lost],
        backgroundColor: '#266DF0',
        borderRadius: 4,
        barThickness: 40,
      }
    ]
  };

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'Available': return <Badge bg="success" className="bg-opacity-10 text-success border border-success">Available</Badge>;
      case 'Borrowed': return <Badge bg="primary" className="bg-opacity-10 text-primary border border-primary">Borrowed</Badge>;
      case 'Maintenance': return <Badge bg="warning" className="bg-opacity-10 text-warning border border-warning">Maintenance</Badge>;
      case 'Broken': return <Badge bg="danger" className="bg-opacity-10 text-danger border border-danger">Broken</Badge>;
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
              <div className="text-muted small fw-medium mb-1">Total Assets</div>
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
              <div className="text-muted small fw-medium mb-1">Active Loans</div>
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
                <span className="text-warning small fw-bold">High Priority</span>
              </div>
              <div className="text-muted small fw-medium mb-1">Maintenance</div>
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
                <Badge bg="light" text="dark" className="border">Daily Sync</Badge>
              </div>
              <div className="text-muted small fw-medium mb-1">Reports</div>
              <h3 className="fw-bold mb-0">{activeProjects + 128}</h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="g-4 mb-4">
        {/* Asset Growth (Bar Chart) */}
        <Col lg={8}>
          <Card className="shadow-sm border-0 rounded-3 h-100">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h6 className="fw-bold mb-1">Asset Distribution</h6>
                  <p className="text-muted small mb-0">Current status overview of all registered units</p>
                </div>
                <div className="btn-group">
                  <Button variant="outline-secondary" size="sm" active>Current</Button>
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
        </Col>

        <Col lg={4}>
          {/* Quick Actions */}
          <Card className="shadow-sm border-0 rounded-3 mb-4">
            <Card.Body className="p-4">
              <h6 className="fw-bold mb-3">Quick Actions</h6>
              <Row className="g-3">
                <Col xs={6}>
                  <div className="border rounded text-center p-3 cursor-pointer action-box" onClick={() => navigate('/assets/new')}>
                    <FontAwesomeIcon icon={faPlus} className="text-primary mb-2 fs-4" />
                    <div className="small fw-medium">Add Asset</div>
                  </div>
                </Col>
                <Col xs={6}>
                  <div className="border rounded text-center p-3 cursor-pointer action-box" onClick={() => navigate('/borrowings')}>
                    <FontAwesomeIcon icon={faRightLeft} className="text-primary mb-2 fs-4" />
                    <div className="small fw-medium">New Loan</div>
                  </div>
                </Col>
                <Col xs={6}>
                  <div className="border rounded text-center p-3 cursor-pointer action-box">
                    <FontAwesomeIcon icon={faQrcode} className="text-primary mb-2 fs-4" />
                    <div className="small fw-medium">Scan QR</div>
                  </div>
                </Col>
                <Col xs={6}>
                  <div className="border rounded text-center p-3 cursor-pointer action-box" onClick={() => navigate('/reports')}>
                    <FontAwesomeIcon icon={faTags} className="text-primary mb-2 fs-4" />
                    <div className="small fw-medium">Labels</div>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Recent Activity */}
          <Card className="shadow-sm border-0 rounded-3 h-100">
            <Card.Body className="p-4">
              <h6 className="fw-bold mb-3">Recent Activity</h6>
              <div className="activity-list">
                {recentActivity.length === 0 ? (
                  <p className="text-muted small">No recent activity.</p>
                ) : (
                  recentActivity.map((act, index) => (
                    <div key={index} className="mb-3 position-relative ps-3" style={{ borderLeft: '2px solid var(--border-color)' }}>
                      <div className="fw-medium small">{act.status === 'Approved' ? 'Asset Assigned' : 'Loan Update'}</div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                        {act.asset?.name} {act.status.toLowerCase()} for {act.user?.name}.
                      </div>
                      <div className="text-muted mt-1" style={{ fontSize: '0.65rem', textTransform: 'uppercase' }}>
                        {new Date(act.updated_at || act.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} TODAY
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Critical / Recent Assets Table */}
      <Card className="shadow-sm border-0 rounded-3">
        <Card.Body className="p-0">
          <div className="d-flex justify-content-between align-items-center p-4 pb-0">
            <h6 className="fw-bold mb-0">Recent Assets</h6>
            <a href="#" className="text-decoration-none small fw-medium" onClick={(e) => { e.preventDefault(); navigate('/assets'); }}>View All Assets</a>
          </div>
          <Table responsive hover className="align-middle mb-0 mt-3 border-top">
            <thead className="bg-light text-muted" style={{ fontSize: '0.75rem' }}>
              <tr>
                <th className="px-4 py-3 fw-bold">ASSET ID</th>
                <th className="py-3 fw-bold">NAME</th>
                <th className="py-3 fw-bold">STATUS</th>
                <th className="py-3 fw-bold">LOCATION</th>
                <th className="py-3 fw-bold">LAST SYNC</th>
                <th className="text-end px-4 py-3 fw-bold">ACTION</th>
              </tr>
            </thead>
            <tbody>
              {recentAssets.map(asset => (
                <tr key={asset.id}>
                  <td className="px-4 py-3 text-primary fw-bold" style={{ fontSize: '0.85rem' }}>{asset.asset_code}</td>
                  <td className="py-3 fw-medium small">{asset.name}</td>
                  <td className="py-3">{getStatusBadge(asset.status)}</td>
                  <td className="py-3 text-muted small">{asset.location?.name || '-'}</td>
                  <td className="py-3 text-muted small">{new Date(asset.updated_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} Today</td>
                  <td className="text-end px-4 py-3">
                    <Button variant="link" className="text-muted p-0" onClick={() => navigate(`/assets/${asset.id}`)}>
                      <FontAwesomeIcon icon={faEllipsisVertical} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Dashboard;
