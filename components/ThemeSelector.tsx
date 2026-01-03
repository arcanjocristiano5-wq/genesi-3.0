
import React, { useState, useRef, useEffect } from 'react';
import { Theme } from '../App';
import { PaletteIcon } from './icons/PaletteIcon';
import { CheckIcon } from './icons/CheckIcon';

interface ThemeSelectorProps {
    theme: Theme;
    onThemeChange: (theme: Theme) => void;
}

const themes: { id: Theme, name: string }[] = [
    { id: 'abyss', name: 'Abismo' },
    { id: 'matrix', name: 'Matrix' },
    { id: 'cyberpunk', name: 'Cyberpunk' },
    { id: 'solaris', name: 'Solaris' },
];

const ThemeSelector: React.FC<ThemeSelectorProps> = ({ theme, onThemeChange }) => {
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

    const handleSelect = (selectedTheme: Theme) => {
        onThemeChange(selectedTheme);
        setIsOpen(false);
    };

    return (
        <div className="relative">
            <button
                ref={buttonRef}
                onClick={() => setIsOpen(!isOpen)}
                title="Alterar Tema"
                className="p-2 rounded-md transition-colors text-gray-400 hover:text-white hover:bg-gray-700"
            >
                <PaletteIcon className="h-6 w-6" />
            </button>

            {isOpen && (
                <div
                    ref={popoverRef}
                    className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-2xl z-30 overflow-hidden"
                >
                    <ul className="py-1">
                        {themes.map(t => (
                            <li key={t.id}>
                                <button
                                    onClick={() => handleSelect(t.id)}
                                    className="w-full text-left px-3 py-2 text-sm flex items-center justify-between hover:bg-gray-700 transition-colors text-white"
                                >
                                    <span>{t.name}</span>
                                    {t.id === theme && (
                                        <CheckIcon className="h-5 w-5 text-cyan-400" />
                                    )}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default ThemeSelector;
