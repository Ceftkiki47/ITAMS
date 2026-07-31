import React from 'react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center vh-100">
      <h1 className="fw-bold">404</h1>
      <p className="text-muted">Page not found</p>
      <Link to="/" className="btn btn-primary-custom text-white">Back to Dashboard</Link>
    </div>
  );
};

export default NotFound;
