import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBoxOpen } from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { Button } from 'react-bootstrap';

interface EmptyStateProps {
  icon?: IconDefinition;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({ 
  icon = faBoxOpen, 
  title, 
  description, 
  actionText, 
  onAction 
}) => {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-center">
      <div 
        className="mb-4 d-flex align-items-center justify-content-center bg-light text-muted rounded-circle" 
        style={{ width: '80px', height: '80px', fontSize: '2rem', backgroundColor: 'var(--bg-tertiary)' }}
      >
        <FontAwesomeIcon icon={icon} />
      </div>
      <h5 className="fw-bold mb-2">{title}</h5>
      <p className="text-muted small mb-4" style={{ maxWidth: '400px' }}>
        {description}
      </p>
      {actionText && onAction && (
        <Button variant="primary" className="btn-primary-custom text-white" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
