
import React, { ReactNode } from 'react';
import { XIcon } from './icons/XIcon';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  icon: ReactNode;
  children: ReactNode;
  footer: ReactNode;
  maxWidth?: string;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  icon,
  children,
  footer,
  maxWidth = 'max-w-2xl'
}) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div 
        className="modal-backdrop p-4"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
    >
      <div 
        className={`modal-content-container bg-gray-800/80 ring-1 ring-white/10 shadow-2xl shadow-cyan-900/20 rounded-lg w-full ${maxWidth} flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="p-4 border-b border-gray-700/50 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            {icon}
            <h2 id="modal-title" className="text-xl font-semibold">{title}</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors" aria-label="Fechar modal">
            <XIcon className="h-5 w-5" />
          </button>
        </header>

        <div className="p-6 flex-1 overflow-y-auto">
            {children}
        </div>

        <footer className="p-4 border-t border-gray-700/50 flex justify-end items-center gap-4 flex-shrink-0 bg-gray-800/50">
          {footer}
        </footer>
      </div>
    </div>
  );
};

export default Modal;
