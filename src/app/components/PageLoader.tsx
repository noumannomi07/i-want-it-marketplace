'use client';
import CircularProgress from '@mui/material/CircularProgress';

const PageLoader = () => (
  <div className="flex items-center justify-center w-full h-[80vh]">
    <CircularProgress
      size={80}
      thickness={4}
      sx={{
        color: 'var(--bright-green, #00FF00)',
      }}
    />
  </div>
);

export default PageLoader; 