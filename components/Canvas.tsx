
import React, { useState } from 'react';
import { AtomIcon } from './icons/AtomIcon';
import { DebugIcon } from './icons/DebugIcon';
import DeviceToolbar, { DeviceType } from './DeviceToolbar';
import DeviceFrame from './DeviceFrame';

interface CanvasProps {
  generatedCode: string | null;
  isLoading: boolean;
  onOpenDebugModal: () => void;
}

const Canvas: React.FC<CanvasProps> = ({ generatedCode, isLoading, onOpenDebugModal }) => {
  const [previewDevice, setPreviewDevice] = useState<DeviceType>('desktop');

  return (
    <div className="h-full bg-gray-800/50 rounded-lg border border-gray-700/50 flex flex-col overflow-hidden">
      <div className="p-4 border-b border-gray-700/50 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button className="h-3.5 w-3.5 bg-red-500 rounded-full border border-black/20 hover:bg-red-600 transition-colors" title="Fechar"></button>
            <button className="h-3.5 w-3.5 bg-yellow-500 rounded-full border border-black/20 hover:bg-yellow-600 transition-colors" title="Minimizar"></button>
            <button className="h-3.5 w-3.5 bg-green-500 rounded-full border border-black/20 hover:bg-green-600 transition-colors" title="Maximizar"></button>
          </div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">Preview</h2>
            <button 
              onClick={onOpenDebugModal}
              disabled={!generatedCode || isLoading}
              className="p-1.5 text-gray-400 rounded-md hover:bg-gray-700 hover:text-cyan-400 disabled:text-gray-600 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
              title="Debug & Análise"
            >
              <DebugIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <DeviceToolbar activeDevice={previewDevice} onDeviceChange={setPreviewDevice} />
        </div>
      </div>
      <div className="flex-1 bg-gray-900/50 flex items-center justify-center relative p-2 md:p-8 transition-all duration-300 ease-in-out overflow-hidden">
        {isLoading && (
          <div className="absolute inset-0 bg-gray-900/80 flex flex-col items-center justify-center gap-4 z-20 overflow-hidden">
            <div className="relative w-48 h-48 flex items-center justify-center">
              {/* Merged Atom - appears after collision and pulses */}
              <AtomIcon className="h-32 w-32 text-cyan-400 opacity-0 animate-merged-atom-pulse" style={{ animationDelay: '1.2s' }} />

              {/* Colliding Atoms */}
              <AtomIcon className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-24 w-24 text-cyan-400 animate-atom-collide-left" />
              <AtomIcon className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-24 w-24 text-cyan-400 animate-atom-collide-right" />
              
              {/* Collision Burst Effect */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-cyan-300 rounded-full opacity-0 animate-collision-burst" style={{ animationDelay: '1.15s' }}></div>
            </div>
            <p className="text-lg text-gray-300 opacity-0 animate-fade-in" style={{ animationDelay: '1.5s' }}>
              A Mágica está acontecendo...
            </p>
          </div>
        )}
        {!generatedCode && !isLoading && (
          <div className="text-center text-gray-600 flex flex-col items-center justify-center gap-4 p-8 z-10">
            <AtomIcon className="h-32 w-32 text-cyan-400/30" />
            <h3 className="text-xl font-medium text-gray-400">Seu aplicativo aparecerá aqui</h3>
            <p className="mt-1 max-w-sm text-gray-500">
              Descreva o que você quer criar no painel de controle para ver a mágica acontecer.
            </p>
          </div>
        )}
        {generatedCode && (
          <DeviceFrame device={previewDevice}>
            <iframe
              srcDoc={generatedCode}
              title="Generated App Preview"
              className="w-full h-full border-0 bg-white"
              sandbox="allow-scripts allow-same-origin"
            />
          </DeviceFrame>
        )}
      </div>
    </div>
  );
};

export default Canvas;
