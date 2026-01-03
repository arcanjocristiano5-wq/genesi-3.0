
import React, { useState } from 'react';
import { XIcon } from './icons/XIcon';
import { LinkIcon } from './icons/LinkIcon';
import Modal from './Modal';

interface UrlImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (url: string) => void;
}

const UrlImportModal: React.FC<UrlImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) {
    return null;
  }

  const handleImportClick = () => {
    setError(null);
    if (url.trim()) {
      try {
        new URL(url.trim()); // Basic validation for a valid URL structure
        onImport(url.trim());
      } catch (_) {
        setError('Por favor, insira uma URL válida.');
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleImportClick();
    }
  };

  const footerContent = (
     <>
        <button onClick={onClose} className="px-4 py-2 bg-gray-600 text-white font-bold rounded-md hover:bg-gray-500 transition-colors">
            Cancelar
        </button>
        <button 
            onClick={handleImportClick}
            disabled={!url.trim()}
            className="px-4 py-2 bg-cyan-600 text-white font-bold rounded-md hover:bg-cyan-500 disabled:bg-cyan-800 disabled:cursor-not-allowed transition-colors"
        >
            Importar e Adicionar ao Chat
        </button>
    </>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Importar de URL"
      icon={<LinkIcon className="h-6 w-6 text-cyan-400" />}
      footer={footerContent}
      maxWidth="max-w-lg"
    >
        <p className="text-sm text-gray-400 mb-4">
            Insira a URL do site ou repositório que você deseja usar como referência. A IA analisará a URL para informar a criação do aplicativo.
        </p>
        <div className="relative w-full">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
            <LinkIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="https://exemplo.com"
            className={`w-full p-3 pl-10 bg-gray-900/50 rounded-md border  focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-md transition-colors ${error ? 'border-red-500' : 'border-gray-600'}`}
            autoFocus
            />
        </div>
        {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
    </Modal>
  );
};

export default UrlImportModal;
