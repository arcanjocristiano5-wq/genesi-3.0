
import React from 'react';
import { DesktopIcon } from './icons/DesktopIcon';
import { LaptopIcon } from './icons/LaptopIcon';
import { TabletIcon } from './icons/TabletIcon';
import { MobileIcon } from './icons/MobileIcon';
import { TvIcon } from './icons/TvIcon';

export type DeviceType = 'desktop' | 'laptop' | 'tablet' | 'mobile' | 'tv';

interface DeviceToolbarProps {
  activeDevice: DeviceType;
  onDeviceChange: (device: DeviceType) => void;
}

const devices: { name: DeviceType; icon: React.FC<React.SVGProps<SVGSVGElement>>; title: string }[] = [
  { name: 'desktop', icon: DesktopIcon, title: 'Desktop' },
  { name: 'laptop', icon: LaptopIcon, title: 'Laptop' },
  { name: 'tv', icon: TvIcon, title: 'TV' },
  { name: 'tablet', icon: TabletIcon, title: 'Tablet' },
  { name: 'mobile', icon: MobileIcon, title: 'Celular' },
];

const DeviceToolbar: React.FC<DeviceToolbarProps> = ({ activeDevice, onDeviceChange }) => {
  return (
    <div className="flex items-center gap-1 bg-gray-900/50 p-1 rounded-md border border-gray-700">
      {devices.map((device) => (
        <button
          key={device.name}
          title={device.title}
          onClick={() => onDeviceChange(device.name)}
          className={`p-2 rounded-md transition-colors ${
            activeDevice === device.name
              ? 'bg-cyan-500/20 text-cyan-400'
              : 'text-gray-400 hover:bg-gray-700 hover:text-white'
          }`}
        >
          <device.icon className="h-5 w-5" />
        </button>
      ))}
    </div>
  );
};

export default DeviceToolbar;
