
import React, { useState } from 'react';
import { TrashIcon } from './icons/TrashIcon';
import { PencilIcon } from './icons/PencilIcon';
import { PowerIcon } from './icons/PowerIcon';
import { BrainIcon } from './icons/BrainIcon';
import Modal from './Modal';
import { AIConfig } from '../App';

interface AIManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  ais: AIConfig[];
  addAi: (ai: Omit<AIConfig, 'id'>) => void;
  removeAi: (id: string) => void;
  updateAi: (ai: AIConfig) => void;
  activeAiId: string | null;
  setActiveAi: (id: string) => void;
}

const AIManagerModal: React.FC<AIManagerModalProps> = ({ isOpen, onClose, ais, addAi, removeAi, updateAi, activeAiId, setActiveAi }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<'Nuvem' | 'Local'>('Nuvem');
  const [editingAi, setEditingAi] = useState<AIConfig | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null);

  if (!isOpen) {
    return null;
  }

  const resetForm = () => {
    setName('');
    setType('Nuvem');
    setEditingAi(null);
  };

  const handleEditClick = (ai: AIConfig) => {
    setEditingAi(ai);
    setName(ai.name);
    setType(ai.type);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      if (editingAi) {
        updateAi({ ...editingAi, name, type });
      } else {
        addAi({ name, type });
      }
      resetForm();
    }
  };

  const handleRemoveClick = (id: string) => {
    setConfirmingDelete(id);
  };

  const confirmRemove = () => {
    if (confirmingDelete) {
      removeAi(confirmingDelete);
    }
    setConfirmingDelete(null);
  };

  const cancelRemove = () => {
    setConfirmingDelete(null);
  };

  const cloudAis = ais.filter(ai => ai.type === 'Nuvem');
  const localAis = ais.filter(ai => ai.type === 'Local');

  const renderAiList = (aiList: AIConfig[]) => (
    <ul className="space-y-2">
      {aiList.length > 0 ? aiList.map(ai => {
        const isActive = ai.id === activeAiId;
        return (
          <li key={ai.id} className={`flex items-center justify-between p-2 rounded-md text-sm transition-all duration-200 ${isActive ? 'bg-cyan-500/20 ring-1 ring-cyan-500/50' : 'bg-gray-700/50 hover:bg-gray-700'}`}>
            <span className="truncate" title={ai.name}>{ai.name}</span>
            <div className="flex items-center gap-2 flex-shrink-0 ml-2">
               <button 
                onClick={() => !isActive && setActiveAi(ai.id)}
                disabled={isActive}
                title={isActive ? 'IA Ativa' : 'Ativar esta IA'}
                className={`p-1 rounded-full transition-colors ${
                  isActive 
                    ? 'text-cyan-400 cursor-default' 
                    : 'text-gray-400 hover:text-green-400 hover:bg-gray-600'
                }`}
              >
                <PowerIcon className={`h-5 w-5 ${isActive ? 'animate-pulse' : ''}`} />
              </button>
              <button onClick={() => handleEditClick(ai)} className="text-gray-400 hover:text-cyan-400 p-1 rounded-full hover:bg-gray-600 transition-colors" title="Editar IA">
                <PencilIcon className="h-4 w-4" />
              </button>
              <button onClick={() => handleRemoveClick(ai.id)} className="text-gray-400 hover:text-red-400 p-1 rounded-full hover:bg-gray-600 transition-colors" title="Remover IA">
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
          </li>
        );
      }) : <p className="text-xs text-gray-500 px-2">Nenhuma IA configurada.</p>}
    </ul>
  );

  const footerContent = (
      <button onClick={onClose} className="px-4 py-2 bg-gray-600 text-white font-bold rounded-md hover:bg-gray-500 transition-colors">
          Fechar
      </button>
  );

  return (
     <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Gerenciar IAs"
        icon={<BrainIcon className="h-6 w-6 text-cyan-400" />}
        footer={footerContent}
        maxWidth="max-w-2xl"
      >
            {confirmingDelete && (
                <div className="absolute inset-0 bg-gray-900/80 flex items-center justify-center z-30 rounded-lg">
                <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700 text-center mx-4">
                    <h4 className="text-lg font-semibold mb-2 text-white">Confirmar Remoção</h4>
                    <p className="text-gray-300 mb-6">Tem certeza que deseja remover esta IA?</p>
                    <div className="flex justify-center gap-4">
                    <button
                        onClick={cancelRemove}
                        className="px-4 py-2 bg-gray-600 text-white font-bold rounded-md hover:bg-gray-500 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={confirmRemove}
                        className="px-4 py-2 bg-red-600 text-white font-bold rounded-md hover:bg-red-500 transition-colors"
                    >
                        Remover
                    </button>
                    </div>
                </div>
                </div>
            )}
            
            <div className="flex flex-col gap-6 max-h-[70vh] overflow-y-auto">
                <form onSubmit={handleSubmit} className="space-y-3 p-4 bg-gray-900/50 rounded-md border border-gray-700/50">
                    <h3 className="text-lg font-semibold text-gray-200">{editingAi ? 'Editar IA' : 'Adicionar Nova IA'}</h3>
                    <div className='flex flex-col gap-3'>
                    <input
                        type="text"
                        placeholder="Nome da IA (ex: OpenAI GPT-4)"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full p-2 bg-gray-800 rounded-md border border-gray-600 focus:ring-2 focus:ring-cyan-500 text-sm"
                        required
                    />
                    <select 
                        value={type}
                        onChange={(e) => setType(e.target.value as 'Nuvem' | 'Local')}
                        className="w-full p-2 bg-gray-800 rounded-md border border-gray-600 focus:ring-2 focus:ring-cyan-500 text-sm"
                    >
                        <option>Nuvem</option>
                        <option>Local</option>
                    </select>
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                    <button type="submit" className="w-full px-4 py-2 bg-cyan-600 text-white font-bold rounded-md hover:bg-cyan-500 transition-colors text-sm">
                        {editingAi ? 'Atualizar IA' : 'Adicionar IA'}
                    </button>
                    {editingAi && (
                        <button type="button" onClick={resetForm} className="w-full px-4 py-2 bg-gray-600 text-white font-bold rounded-md hover:bg-gray-500 transition-colors text-sm">
                        Cancelar Edição
                        </button>
                    )}
                    </div>
                </form>

                <div className="space-y-4">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-200 mb-3">IAs na Nuvem</h3>
                        {renderAiList(cloudAis)}
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-200 mb-3">IAs Locais (Instaladas na Máquina)</h3>
                        {renderAiList(localAis)}
                    </div>
                </div>
            </div>
     </Modal>
  );
};

export default AIManagerModal;
