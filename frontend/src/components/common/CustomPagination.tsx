import React from 'react';
import { Pagination } from 'react-bootstrap';

interface CustomPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  maxPageItems?: number; // How many page numbers to show at once
}

/**
 * A reusable pagination component built on top of react-bootstrap's Pagination.
 * It automatically handles ellipsis and boundary pages for a clean UI.
 */
const CustomPagination: React.FC<CustomPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  maxPageItems = 5
}) => {
  if (totalPages <= 1) return null;

  const handlePageClick = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page);
    }
  };

  const getPageItems = () => {
    const items = [];
    let startPage = Math.max(1, currentPage - Math.floor(maxPageItems / 2));
    let endPage = startPage + maxPageItems - 1;

    if (endPage > totalPages) {
      endPage = totalPages;
      startPage = Math.max(1, endPage - maxPageItems + 1);
    }

    if (startPage > 1) {
      items.push(<Pagination.First key="first" onClick={() => handlePageClick(1)} />);
      items.push(<Pagination.Prev key="prev" onClick={() => handlePageClick(currentPage - 1)} />);
      if (startPage > 2) {
        items.push(<Pagination.Ellipsis key="ell1" disabled />);
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <Pagination.Item key={i} active={i === currentPage} onClick={() => handlePageClick(i)}>
          {i}
        </Pagination.Item>
      );
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        items.push(<Pagination.Ellipsis key="ell2" disabled />);
      }
      items.push(<Pagination.Next key="next" onClick={() => handlePageClick(currentPage + 1)} />);
      items.push(<Pagination.Last key="last" onClick={() => handlePageClick(totalPages)} />);
    }

    return items;
  };

  return (
    <Pagination className="mb-0 justify-content-end" size="sm">
      {getPageItems()}
    </Pagination>
  );
};

export default CustomPagination;
