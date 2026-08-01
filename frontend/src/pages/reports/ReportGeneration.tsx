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
      toast.success('Laporan Excel berhasil diunduh');
    } catch (error) {
      toast.error('Gagal mengunduh laporan Excel');
    } finally {
      setLoadingExcel(false);
    }
  };

  const handleDownloadPDF = async () => {
    setLoadingPDF(true);
    try {
      await ReportService.downloadAssetReportPDF();
      toast.success('Laporan PDF berhasil diunduh');
    } catch (error) {
      toast.error('Gagal mengunduh laporan PDF');
    } finally {
      setLoadingPDF(false);
    }
  };

  return (
    <div className="container-fluid p-0">
      <div className="mb-4">
        <h4 className="fw-bold mb-1">Laporan Sistem</h4>
        <p className="text-muted small mb-0">Buat dan unduh laporan resmi.</p>
      </div>

      <Row className="g-4">
        <Col md={6}>
          <Card className="shadow-sm border-0 rounded-3 h-100">
            <Card.Body className="p-4 text-center">
              <div className="mb-4 text-success" style={{ fontSize: '3rem' }}>
                <FontAwesomeIcon icon={faFileExcel} />
              </div>
              <h5 className="fw-bold">Laporan Inventaris Aset (Excel)</h5>
              <p className="text-muted small mb-4">
                Unduh spreadsheet komprehensif yang berisi semua aset TI yang terdaftar, kategori, dan lokasinya saat ini.
              </p>
              <Button 
                variant="outline-success" 
                className="w-100 fw-medium"
                onClick={handleDownloadExcel}
                disabled={loadingExcel}
              >
                {loadingExcel ? 'Membuat...' : 'Unduh Excel'}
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
              <h5 className="fw-bold">Laporan Inventaris Aset (PDF)</h5>
              <p className="text-muted small mb-4">
                Buat dokumen PDF resmi siap cetak yang berisi daftar master semua aset TI di perusahaan.
              </p>
              <Button 
                variant="outline-danger" 
                className="w-100 fw-medium"
                onClick={handleDownloadPDF}
                disabled={loadingPDF}
              >
                {loadingPDF ? 'Membuat...' : 'Unduh PDF'}
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ReportGeneration;
