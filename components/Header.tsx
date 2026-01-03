
import React, { memo } from 'react';
import { AtomIcon } from './icons/AtomIcon';
import ThemeSelector from './ThemeSelector';
import { Theme } from '../App';

interface HeaderProps {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}

const Header: React.FC<HeaderProps> = ({ theme, onThemeChange }) => {
  return (
    <header className="flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <AtomIcon className="h-8 w-8" />
        <h1 className="text-xl font-bold text-white tracking-wider">
          Gênese <span className="text-cyan-400">3.0</span>
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <ThemeSelector theme={theme} onThemeChange={onThemeChange} />
        
        <button 
          className="hidden md:inline-flex items-center justify-center h-9 px-4 rounded-md text-sm font-medium bg-gray-700 hover:bg-gray-600 transition-colors"
          aria-label="Ver documentação"
        >
          Documentação
        </button>
        <img
          src="https://picsum.photos/40/40"
          alt="User Avatar"
          className="h-9 w-9 rounded-full border-2 border-gray-600"
        />
      </div>
    </header>
  );
};

export default memo(Header);
