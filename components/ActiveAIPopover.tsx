
import React, { useState, useRef, useEffect } from 'react';
import { AIConfig } from '../App';
import { BrainIcon } from './icons/BrainIcon';
import { CheckIcon } from './icons/CheckIcon';
import { SettingsIcon } from './icons/SettingsIcon';

interface ActiveAIPopoverProps {
  ais: AIConfig[];
  activeAiId: string | null;
  setActiveAi: (id: string) => void;
  onOpenAiManager: () => void;
}

const ActiveAIPopover: React.FC<ActiveAIPopoverProps> = ({ ais, activeAiId, setActiveAi, onOpenAiManager }) => {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current && !popoverRef.current.contains(event.target as Node) &&
        buttonRef.current && !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeAi = ais.find(ai => ai.id === activeAiId);

  const handleSelect = (id: string) => {
    setActiveAi(id);
    setIsOpen(false);
  };

  const handleManageClick = () => {
    onOpenAiManager();
    setIsOpen(false);
  };

  const statusIndicator = (type: 'Nuvem' | 'Local') => {
    const isCloud = type === 'Nuvem';
    return (
        <span 
            className={`w-2.5 h-2.5 rounded-full mr-1.5 ${isCloud ? 'bg-sky-400' : 'bg-purple-400'}`}
            title={isCloud ? 'Nuvem' : 'Local'}
        ></span>
    );
  };

  if (ais.length === 0) {
    return (
      <button
        onClick={onOpenAiManager}
        title="Configurar IA"
        className="flex-shrink-0 inline-flex items-center justify-center h-11 px-3 bg-cyan-600 text-white font-medium rounded-md hover:bg-cyan-500 transition-colors text-sm"
      >
        <BrainIcon className="h-5 w-5 mr-2" />
        Configurar IA
      </button>
    );
  }

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        title="Selecionar IA Ativa"
        className="flex-shrink-0 inline-flex items-center justify-center h-11 px-3 bg-gray-700 text-white font-medium rounded-md hover:bg-gray-600 transition-colors text-sm"
      >
        <BrainIcon className="h-5 w-5 mr-2 text-cyan-400" />
        <div className="flex items-center">
            {activeAi ? (
                <>
                    {statusIndicator(activeAi.type)}
                    <span className="truncate max-w-[100px]">{activeAi.name}</span>
                </>
            ) : (
                <span>Selecione uma IA</span>
            )}
        </div>
      </button>

      {isOpen && (
        <div 
            ref={popoverRef}
            className="absolute bottom-full right-0 mb-2 w-64 bg-gray-800 border border-gray-700 rounded-lg shadow-2xl z-30 overflow-hidden flex flex-col"
        >
            <div className="p-3 border-b border-gray-700">
                <h3 className="font-semibold text-gray-200">Selecionar IA Ativa</h3>
            </div>
            <ul className="py-1 max-h-48 overflow-y-auto flex-grow">
                {ais.map(ai => (
                    <li key={ai.id}>
                        <button 
                            onClick={() => handleSelect(ai.id)}
                            className="w-full text-left px-3 py-2 text-sm flex items-center justify-between hover:bg-gray-700/50 transition-colors"
                        >
                            <div className="flex items-center truncate">
                                {statusIndicator(ai.type)}
                                <span className="text-gray-200 truncate">{ai.name}</span>
                            </div>
                            {ai.id === activeAiId && (
                                <CheckIcon className="h-5 w-5 text-cyan-400 flex-shrink-0 ml-2" />
                            )}
                        </button>
                    </li>
                ))}
            </ul>
             <div className="p-2 border-t border-gray-700/50 bg-gray-800/50">
                <button 
                    onClick={handleManageClick}
                    className="w-full text-center px-3 py-1.5 text-sm flex items-center justify-center gap-2 text-cyan-400 hover:bg-gray-700 rounded-md transition-colors"
                >
                    <SettingsIcon className="h-4 w-4" />
                    Gerenciar IAs
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default ActiveAIPopover;
