
import React from 'react';
import { DeviceType } from './DeviceToolbar';

interface DeviceFrameProps {
  device: DeviceType;
  children: React.ReactNode;
}

const DeviceFrame: React.FC<DeviceFrameProps> = ({ device, children }) => {
  // Base classes applied to the outermost container of the device frame
  const baseFrameClasses = 'relative transition-all duration-300 ease-in-out flex items-center justify-center';

  // Determines the classes for the device's physical frame/bezel
  const getDeviceClasses = () => {
    switch (device) {
      case 'mobile':
        return 'w-[375px] h-[667px] bg-gray-900 p-2.5 rounded-[40px] shadow-2xl shadow-black/50 border-4 border-gray-800';
      case 'tablet':
        return 'w-[768px] h-[1024px] bg-gray-900 p-3 rounded-[24px] shadow-2xl shadow-black/50 border-4 border-gray-800';
      case 'laptop':
        // Laptops are more complex, composed of a screen and a base
        return 'w-full max-w-4xl h-[80%]';
      case 'tv':
        return 'w-full max-w-6xl aspect-video bg-black p-4 rounded-lg shadow-2xl shadow-black/50 border-4 border-gray-800';
      case 'desktop':
      default:
        // Desktop has no frame, it's just the screen area
        return 'w-full h-full';
    }
  };
  
  // Determines the corner rounding for the actual screen content (the iframe)
  const getInnerScreenClasses = () => {
      switch (device) {
          case 'mobile':
            return 'rounded-[30px]';
          case 'tablet':
            return 'rounded-[20px]';
          case 'laptop':
            return 'rounded-sm';
          case 'tv':
             return 'rounded-sm';
          case 'desktop':
          default:
            return 'rounded-lg';
      }
  };

  // Base classes for the container that holds the iframe content
  const screenContainerClasses = 'w-full h-full overflow-hidden shadow-inner shadow-black/50';

  // Laptops have a special structure with a screen and a base
  if (device === 'laptop') {
    return (
      <div className={`${baseFrameClasses} ${getDeviceClasses()}`}>
        <div className="w-full h-full flex flex-col">
          {/* Screen part */}
          <div className="flex-1 bg-gray-800 p-4 rounded-t-lg border-x-4 border-t-4 border-gray-700">
            <div className={`${screenContainerClasses} ${getInnerScreenClasses()}`}>
              {children}
            </div>
          </div>
          {/* Base part */}
          <div className="w-full h-6 bg-gray-700 rounded-b-lg relative">
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/4 h-1 bg-gray-600/50 rounded-t-md"></div>
          </div>
        </div>
      </div>
    );
  }
  
  // Desktops are simpler, just a bordered container for the content
  if (device === 'desktop') {
      return (
          <div className={`${baseFrameClasses} ${getDeviceClasses()}`}>
              <div className={`bg-gray-900 border-2 border-gray-700 ${screenContainerClasses} ${getInnerScreenClasses()}`}>
                  {children}
              </div>
          </div>
      );
  }

  // Mobile, Tablet, and TV use a similar structure: a frame with the screen inside
  return (
    <div className={`${baseFrameClasses} ${getDeviceClasses()}`}>
      <div className={`${screenContainerClasses} ${getInnerScreenClasses()}`}>
        {children}
      </div>
      {/* Add a cosmetic notch for mobile phones */}
      {device === 'mobile' && (
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-gray-900 rounded-b-xl border-x-4 border-b-4 border-gray-800"></div>
      )}
       {/* Add a cosmetic camera for tablets */}
      {device === 'tablet' && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-700 rounded-full"></div>
      )}
    </div>
  );
};

export default DeviceFrame;
