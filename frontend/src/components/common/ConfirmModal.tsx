import React from 'react';
import { Modal, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTriangleExclamation, faCircleQuestion, faCheckCircle, faTrash, faInfoCircle } from '@fortawesome/free-solid-svg-icons';

interface ConfirmModalProps {
  show: boolean;
  title: string;
  message: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'primary' | 'warning' | 'success';
  loading?: boolean;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  show,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Konfirmasi',
  cancelText = 'Batal',
  variant = 'danger',
  loading = false,
}) => {
  const getIcon = () => {
    switch (variant) {
      case 'danger': return faTrash;
      case 'warning': return faTriangleExclamation;
      case 'success': return faCheckCircle;
      default: return faCircleQuestion;
    }
  };

  const getBadgeBg = () => {
    switch (variant) {
      case 'danger': return 'bg-danger-subtle text-danger';
      case 'warning': return 'bg-warning-subtle text-warning-emphasis';
      case 'success': return 'bg-success-subtle text-success';
      default: return 'bg-primary-subtle text-primary';
    }
  };

  return (
    <Modal show={show} onHide={onCancel} centered backdrop="static" className="confirm-modal">
      <Modal.Body className="p-4 text-center">
        <div className={`modal-icon-wrapper mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle ${getBadgeBg()}`} style={{ width: '60px', height: '60px', fontSize: '1.5rem' }}>
          <FontAwesomeIcon icon={getIcon()} />
        </div>
        <h5 className="fw-bold text-dark mb-2">{title}</h5>
        <div className="text-muted small mb-4">{message}</div>
        <div className="d-flex justify-content-center gap-2">
          <Button variant="light" className="px-4 py-2 fw-medium border" onClick={onCancel} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={variant} className="px-4 py-2 fw-medium shadow-sm" onClick={onConfirm} disabled={loading}>
            {loading ? 'Memproses...' : confirmText}
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default ConfirmModal;
