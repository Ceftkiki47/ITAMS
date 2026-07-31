import React, { useState, useEffect } from 'react';

const LiveClock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }).replace('.', ':');
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-3 mb-3 mx-3" style={{ 
      backgroundColor: 'var(--bg-tertiary)', 
      borderRadius: '24px',
      border: '1px solid var(--border-color)'
    }}>
      <div className="fw-bold" style={{ fontSize: '1.75rem', color: 'var(--text-primary)', letterSpacing: '1px', lineHeight: '1.2' }}>
        {formatTime(time)}
      </div>
      <div className="small fw-medium" style={{ color: 'var(--text-secondary)' }}>
        {formatDate(time)}
      </div>
    </div>
  );
};

export default LiveClock;
