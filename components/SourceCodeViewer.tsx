
import React, { useState, useRef, useEffect } from 'react';
import JSZip from 'jszip';
import { CopyIcon } from './icons/CopyIcon';
import { ExportIcon } from './icons/ExportIcon';
import { CodeIcon } from './icons/CodeIcon';
import { PackageIcon } from './icons/PackageIcon';
import PublishGuide from './PublishGuide';

interface SourceCodeViewerProps {
  code: string | null;
}

type View = 'code' | 'publish';

const SourceCodeViewer: React.FC<SourceCodeViewerProps> = ({ code }) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [activeView, setActiveView] = useState<View>('code');
  
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const exportButtonRef = useRef<HTMLButtonElement>(null);

  const handleDownloadHtml = () => {
    if (code) {
      const blob = new Blob([code], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'index.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    setIsExportMenuOpen(false);
  };

  const handleDownloadZip = async () => {
    if (!code) return;

    const zip = new JSZip();
    let htmlContent = code;

    const styleRegex = /<style>([\s\S]*?)<\/style>/i;
    const styleMatch = code.match(styleRegex);
    if (styleMatch && styleMatch[1]) {
      const cssContent = styleMatch[1].trim();
      zip.file("style.css", cssContent);
      htmlContent = htmlContent.replace(styleMatch[0], '    <link rel="stylesheet" href="style.css">');
    }
    
    const scriptRegex = /<script type="text\/babel">([\s\S]*?)<\/script>/i;
    const scriptMatch = code.match(scriptRegex);
    if (scriptMatch && scriptMatch[1]) {
      const jsContent = scriptMatch[1].trim();
      zip.file("script.js", jsContent);
      htmlContent = htmlContent.replace(scriptMatch[0], '    <script type="text/babel" src="script.js"><\/script>');
    }
    
    zip.file("index.html", htmlContent);

    try {
      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'projeto.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Falha ao gerar o arquivo zip:", error);
    }
    
    setIsExportMenuOpen(false);
  };
  
  const exportFormats = [
    { id: 'html', name: 'Como index.html', handler: handleDownloadHtml },
    { id: 'zip', name: 'Como projeto.zip', handler: handleDownloadZip },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(event.target as Node) &&
        exportButtonRef.current &&
        !exportButtonRef.current.contains(event.target as Node)
      ) {
        setIsExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleCopy = () => {
    if (code) {
      navigator.clipboard.writeText(code);
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2000);
    }
  };

  const ViewButton: React.FC<{
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
  }> = ({ label, icon, isActive, onClick }) => (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
        isActive ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400 hover:bg-gray-700 hover:text-white'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  if (!code) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 p-4">
        <CodeIcon className="h-16 w-16 text-gray-600 mb-4" />
        <h3 className="text-lg font-medium text-gray-400">Nenhum Código Gerado Ainda</h3>
        <p className="mt-1 text-sm">Use o chat para gerar o código do seu aplicativo. Ele aparecerá aqui.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-900/50">
      <div className="flex-shrink-0 p-2 flex justify-between items-center border-b border-gray-700/50 bg-gray-800/50">
        <div className="flex items-center gap-1 bg-gray-900/50 p-1 rounded-md border border-gray-700">
            <ViewButton label="Código-fonte" icon={<CodeIcon className="h-4 w-4" />} isActive={activeView === 'code'} onClick={() => setActiveView('code')} />
            <ViewButton label="Publicar" icon={<PackageIcon className="h-4 w-4" />} isActive={activeView === 'publish'} onClick={() => setActiveView('publish')} />
        </div>

        {activeView === 'code' && (
           <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-colors bg-gray-700 text-gray-200 hover:bg-gray-600"
            >
              <CopyIcon className="h-4 w-4" />
              {copyStatus === 'copied' ? 'Copiado!' : 'Copiar Código'}
            </button>
            <div className="relative">
              <button
                ref={exportButtonRef}
                onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-colors bg-cyan-600 text-white hover:bg-cyan-500"
              >
                <ExportIcon className="h-4 w-4" />
                Exportar
              </button>
              {isExportMenuOpen && (
                <div ref={exportMenuRef} className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-20 overflow-hidden">
                  <ul className="text-sm text-gray-200">
                    {exportFormats.map(format => (
                         <li key={format.id}>
                            <button onClick={format.handler} className="w-full text-left px-4 py-2 hover:bg-gray-700 transition-colors">{format.name}</button>
                        </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
           </div>
        )}
      </div>

      {activeView === 'code' ? (
        <div className="flex-1 overflow-auto">
          <pre className="p-4 text-xs text-gray-300">
            <code>{code}</code>
          </pre>
        </div>
      ) : (
        <PublishGuide code={code} />
      )}
    </div>
  );
};

export default SourceCodeViewer;
