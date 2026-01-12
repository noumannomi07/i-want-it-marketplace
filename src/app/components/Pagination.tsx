import React from 'react';
import Pagination from '@mui/material/Pagination';
import { styled } from '@mui/material/styles';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  perPage: number;
  onPerPageChange: (perPage: number) => void;
}

const perPageOptions = [10, 15, 20, 30, 50, 100];

// Styled MUI Pagination to match your custom design
const CustomPagination = styled(Pagination)(({ theme }) => ({
  '& .MuiPagination-ul': {
    justifyContent: 'flex-end',
    gap: '2px',
  },
  '& .MuiPaginationItem-root': {
    borderRadius: '0.375rem', // rounded
    minWidth: 36,
    height: 36,
    fontWeight: 500,
    color: '#000',
    backgroundColor: '#e5e7eb', // gray-200
    margin: '0 2px',
    '&.Mui-selected': {
      backgroundColor: 'var(--bright-green, #00FF00)', // fallback to green if CSS var missing
      color: '#000',
      fontWeight: 700,
    },
    '&:not(.Mui-selected):hover': {
      backgroundColor: '#d1fae5', // light green on hover
    },
  },
  '& .MuiPaginationItem-ellipsis': {
    color: '#000',
    fontWeight: 700,
  },
  // Style the previous/next arrow buttons
  '& .MuiPaginationItem-previousNext': {
    backgroundColor: 'var(--bright-green, #00FF00)',
    color: '#000',
    borderRadius: '0.375rem',
    fontWeight: 700,
    '&.Mui-disabled': {
      opacity: 0.5,
      backgroundColor: 'var(--bright-green, #00FF00)',
      color: '#000',
    },
  },
}));

const MUIPagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange, perPage, onPerPageChange }) => {


  return (
    <div className="flex items-center justify-end mt-4 gap-4">
      <div className="flex items-center">
        <label htmlFor="perPage" className="mr-2 text-white">Per page:</label>
        <select
          id="perPage"
          value={perPage}
          onChange={e => onPerPageChange(Number(e.target.value))}
          className="p-1 border border-gray-300 rounded-md shadow-sm focus:outline-none text-black"
        >
          {perPageOptions.map(option => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </div>
      <CustomPagination
        count={totalPages}
        page={currentPage}
        onChange={(_, page) => onPageChange(page)}
        shape="rounded"
        siblingCount={2}
        boundaryCount={1}
      />
    </div>
  );
};

export default MUIPagination;