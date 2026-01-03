
import React from 'react';

interface SwitchProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  label?: string;
}

const Switch: React.FC<SwitchProps> = ({ enabled, onChange, label }) => {
  return (
    <label className="flex items-center cursor-pointer">
      <div className="relative">
        <input type="checkbox" className="sr-only" checked={enabled} onChange={() => onChange(!enabled)} />
        <div className={`block w-11 h-6 rounded-full transition-colors ${enabled ? 'bg-cyan-500' : 'bg-gray-600'}`}></div>
        <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${enabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
      </div>
      {label && <span className="ml-3 text-sm font-medium text-gray-300">{label}</span>}
    </label>
  );
};

export default Switch;