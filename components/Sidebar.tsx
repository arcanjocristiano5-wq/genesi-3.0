
import React, { memo } from 'react';
import { PlusIcon } from './icons/PlusIcon';
import { LayoutIcon } from './icons/LayoutIcon';
import { ComponentIcon } from './icons/ComponentIcon';
import { DatabaseIcon } from './icons/DatabaseIcon';

export type NavLink = 'Adicionar' | 'Layouts' | 'Componentes' | 'Dados';

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, active = false, onClick }) => (
  <button
    onClick={onClick}
    className={`relative flex flex-col items-center justify-center w-full h-20 gap-1 transition-colors ${
      active ? 'bg-cyan-500/10 text-cyan-400' : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
    }`}
    title={label}
    aria-label={label}
    aria-current={active ? 'page' : undefined}
  >
    {/* Destaque visual proeminente para o item ativo */}
    {active && <div className="absolute left-0 top-0 h-full w-1 bg-cyan-400 rounded-r-md"></div>}
    {icon}
    <span className="text-xs font-medium">{label}</span>
  </button>
);

interface SidebarProps {
  activePanel: NavLink | null;
  onPanelChange: (panel: NavLink) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activePanel, onPanelChange }) => {

  const navLinks: { id: NavLink; icon: React.ReactNode }[] = [
    { id: 'Adicionar', icon: <PlusIcon /> },
    { id: 'Layouts', icon: <LayoutIcon /> },
    { id: 'Componentes', icon: <ComponentIcon /> },
    { id: 'Dados', icon: <DatabaseIcon /> },
  ];
  
  const handleItemClick = (linkId: NavLink) => {
    onPanelChange(linkId);
  };

  return (
    <aside className="hidden md:flex flex-col items-center bg-gray-900/30 border-r border-gray-700/50 w-24 flex-shrink-0">
      <nav className="flex flex-col items-center w-full mt-auto">
        {navLinks.map((link) => (
          <NavItem
            key={link.id}
            icon={link.icon}
            label={link.id}
            active={activePanel === link.id}
            onClick={() => handleItemClick(link.id)}
          />
        ))}
      </nav>
    </aside>
  );
};

export default memo(Sidebar);
