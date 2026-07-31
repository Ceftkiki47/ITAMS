import React, { useState } from 'react';
import { Row, Col, Card, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileExcel, faFilePdf } from '@fortawesome/free-solid-svg-icons';
import { toast } from 'react-toastify';
import { ReportService } from '../../services/reportService';

const ReportGeneration: React.FC = () => {
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  const handleDownloadExcel = async () => {
    setLoadingExcel(true);
    try {
      await ReportService.downloadAssetReportExcel();
      toast.success('Excel report downloaded successfully');
    } catch (error) {
      toast.error('Failed to download Excel report');
    } finally {
      setLoadingExcel(false);
    }
  };

  const handleDownloadPDF = async () => {
    setLoadingPDF(true);
    try {
      await ReportService.downloadAssetReportPDF();
      toast.success('PDF report downloaded successfully');
    } catch (error) {
      toast.error('Failed to download PDF report');
    } finally {
      setLoadingPDF(false);
    }
  };

  return (
    <div className="container-fluid p-0">
      <div className="mb-4">
        <h4 className="fw-bold mb-1">System Reports</h4>
        <p className="text-muted small mb-0">Generate and download official reports.</p>
      </div>

      <Row className="g-4">
        <Col md={6}>
          <Card className="shadow-sm border-0 rounded-3 h-100">
            <Card.Body className="p-4 text-center">
              <div className="mb-4 text-success" style={{ fontSize: '3rem' }}>
                <FontAwesomeIcon icon={faFileExcel} />
              </div>
              <h5 className="fw-bold">Asset Inventory Report (Excel)</h5>
              <p className="text-muted small mb-4">
                Download a comprehensive spreadsheet containing all registered IT assets, categories, and their current locations.
              </p>
              <Button 
                variant="outline-success" 
                className="w-100 fw-medium"
                onClick={handleDownloadExcel}
                disabled={loadingExcel}
              >
                {loadingExcel ? 'Generating...' : 'Download Excel'}
              </Button>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="shadow-sm border-0 rounded-3 h-100">
            <Card.Body className="p-4 text-center">
              <div className="mb-4 text-danger" style={{ fontSize: '3rem' }}>
                <FontAwesomeIcon icon={faFilePdf} />
              </div>
              <h5 className="fw-bold">Asset Inventory Report (PDF)</h5>
              <p className="text-muted small mb-4">
                Generate a ready-to-print official PDF document containing the master list of all IT assets in the enterprise.
              </p>
              <Button 
                variant="outline-danger" 
                className="w-100 fw-medium"
                onClick={handleDownloadPDF}
                disabled={loadingPDF}
              >
                {loadingPDF ? 'Generating...' : 'Download PDF'}
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ReportGeneration;
