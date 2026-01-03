
import React from 'react';
import { NavLink } from './Sidebar';
import { XIcon } from './icons/XIcon';
import { LayoutIcon } from './icons/LayoutIcon';
import { ComponentIcon } from './icons/ComponentIcon';
import { DatabaseIcon } from './icons/DatabaseIcon';
import { PlusIcon } from './icons/PlusIcon';

interface ContentPanelProps {
  activePanel: NavLink | null;
  onClose: () => void;
}

const panelIcons: Record<NavLink, React.ReactNode> = {
    'Adicionar': <PlusIcon />,
    'Layouts': <LayoutIcon />,
    'Componentes': <ComponentIcon />,
    'Dados': <DatabaseIcon />,
};


const ContentPanel: React.FC<ContentPanelProps> = ({ activePanel, onClose }) => {
  if (!activePanel) {
    return null;
  }

  const icon = panelIcons[activePanel];

  return (
    <div className="w-80 h-full bg-gray-800/80 border-r border-gray-700/50 flex flex-col flex-shrink-0 transition-all duration-300 ease-in-out">
        <header className="p-4 flex items-center justify-between border-b border-gray-700/50">
            <div className="flex items-center gap-3 text-white">
                <span className="h-6 w-6">{icon}</span>
                <h2 className="text-lg font-semibold">{activePanel}</h2>
            </div>
            <button 
                onClick={onClose} 
                className="p-1 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors"
                aria-label={`Fechar painel ${activePanel}`}
            >
                <XIcon className="h-5 w-5" />
            </button>
        </header>
        <main className="flex-1 p-6 text-center flex flex-col items-center justify-center">
            <div className="p-4 bg-gray-700/50 rounded-full mb-4">
                {icon && React.cloneElement(icon as React.ReactElement, { className: "h-10 w-10 text-cyan-400"})}
            </div>
            <h3 className="text-xl font-bold text-white">Em Breve</h3>
            <p className="mt-2 text-sm text-gray-400 max-w-xs">
                A funcionalidade para '{activePanel}' ainda está em desenvolvimento. Volte em breve para explorar layouts, componentes e muito mais!
            </p>
        </main>
    </div>
  );
};

export default ContentPanel;
