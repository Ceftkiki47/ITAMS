import React from 'react';
import './SkeletonLoader.css';

interface SkeletonProps {
  type?: 'text' | 'title' | 'avatar' | 'thumbnail' | 'table-row';
  count?: number;
  width?: string | number;
  height?: string | number;
  className?: string;
}

const SkeletonLoader: React.FC<SkeletonProps> = ({ 
  type = 'text', 
  count = 1, 
  width, 
  height,
  className = ''
}) => {
  const elements = Array.from({ length: count }, (_, i) => i);
  
  if (type === 'table-row') {
    return (
      <>
        {elements.map((i) => (
          <tr key={i} className={`skeleton-row ${className}`}>
            <td><div className="skeleton skeleton-text" style={{ width: '40px', height: '40px', borderRadius: '4px' }}></div></td>
            <td><div className="skeleton skeleton-text" style={{ width: '60%' }}></div><div className="skeleton skeleton-text" style={{ width: '40%', marginTop: '5px' }}></div></td>
            <td><div className="skeleton skeleton-text" style={{ width: '80%' }}></div></td>
            <td><div className="skeleton skeleton-text" style={{ width: '50%' }}></div></td>
            <td className="text-end"><div className="skeleton skeleton-text" style={{ width: '60px', marginLeft: 'auto' }}></div></td>
          </tr>
        ))}
      </>
    );
  }

  return (
    <>
      {elements.map((i) => (
        <div 
          key={i} 
          className={`skeleton skeleton-${type} ${className}`}
          style={{ width, height }}
        ></div>
      ))}
    </>
  );
};

export default SkeletonLoader;
