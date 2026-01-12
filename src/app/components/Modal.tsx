'use client'
import React, { useEffect } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'max-w-lg w-11/12 sm:w-auto',
  md: 'max-w-xl w-11/12 sm:w-auto',
  lg: 'max-w-2xl w-11/12 sm:w-auto',
  xl: 'max-w-4xl w-11/12 sm:w-auto',
};

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  className = '',
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
      {/* Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-80" />
      {/* Modal content */}
      <div
        className={`relative z-10 w-full ${sizeClasses[size]} mx-auto my-4 sm:my-0 bg-black text-white rounded-xl shadow-2xl max-h-[90vh] sm:max-h-[85vh] overflow-hidden ${className}`}
        onClick={e => e.stopPropagation()}
      >
        <button
          className="absolute top-3 right-3 text-white hover:text-bright-green text-3xl font-bold focus:outline-none"
          onClick={onClose}
          aria-label="Close modal"
        >
          &times;
        </button>
        {title && (
          <div className="px-6 pt-6 pb-2 text-2xl font-semibold border-b border-bright-green">
            {title}
          </div>
        )}
        <div className="px-4 sm:px-6 py-4 overflow-y-auto max-h-[calc(90vh-120px)] sm:max-h-[calc(85vh-120px)]">{children}</div>
        {footer && <div className="px-6 pb-4 pt-2 border-t border-bright-green">{footer}</div>}
      </div>
    </div>
  );
};

export default Modal; 