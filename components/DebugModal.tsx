
import React, { useState, useEffect } from 'react';
import { DebugIcon } from './icons/DebugIcon';
import Modal from './Modal';

interface DebugModalProps {
  isOpen: boolean;
  onClose: () => void;
  code: string | null;
  onConfirmDebug: (codeToDebug: string, scenario: string) => Promise<string>;
  onApplyFix: (fixedCode: string) => void;
}

const DebugModal: React.FC<DebugModalProps> = ({ isOpen, onClose, code, onConfirmDebug, onApplyFix }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [fixedCode, setFixedCode] = useState<string | null>(null);
  const [scenario, setScenario] = useState('');

  useEffect(() => {
    // Reset state when modal is opened
    if (isOpen) {
      setIsLoading(false);
      setAnalysis(null);
      setFixedCode(null);
      setScenario('');
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleDebug = async () => {
    if (!code) return;
    setIsLoading(true);
    setAnalysis(null);
    setFixedCode(null);
    try {
      const responseText = await onConfirmDebug(code, scenario);
      const codeBlockRegex = /```html\s*([\s\S]*?)\s*```/;
      const match = responseText.match(codeBlockRegex);
      
      if (match && match[1]) {
        setFixedCode(match[1].trim());
        const analysisText = responseText.substring(0, match.index).trim();
        setAnalysis(analysisText || 'Análise concluída. Verifique o código corrigido abaixo.');
      } else {
        setAnalysis(responseText);
        setFixedCode(null); // No code block found in response
      }
    } catch (error) {
      console.error("Debug failed:", error);
      setAnalysis('Ocorreu um erro durante a depuração. Por favor, tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleApply = () => {
    if (fixedCode) {
      onApplyFix(fixedCode);
      onClose();
    }
  };

  const renderAnalysis = (text: string) => {
    const blocks: React.ReactNode[] = [];
    const lines = text.split('\n');
    let currentList: string[] = [];

    const flushList = () => {
        if (currentList.length > 0) {
            blocks.push(
                <ul key={`ul-${blocks.length}`} className="list-disc list-inside space-y-1 my-2">
                    {currentList.map((item, idx) => <li key={idx}>{item}</li>)}
                </ul>
            );
            currentList = [];
        }
    };

    lines.forEach((line, index) => {
        if (line.startsWith('### ')) {
            flushList();
            blocks.push(<h3 key={index} className="text-lg font-semibold text-gray-200 mt-4 mb-2">{line.substring(4)}</h3>);
        } else if (line.startsWith('* ')) {
            currentList.push(line.substring(2));
        } else {
            flushList();
            if (line.trim()) {
                blocks.push(<p key={index} className="text-gray-300 my-2">{line}</p>);
            }
        }
    });

    flushList(); // Make sure to flush any remaining list items
    return blocks;
  };

  const footerContent = (
    <>
      <button onClick={onClose} className="px-4 py-2 bg-gray-600 text-white font-bold rounded-md hover:bg-gray-500 transition-colors">
        Cancelar
      </button>
      {!fixedCode ? (
        <button 
            onClick={handleDebug} 
            disabled={!code || isLoading}
            className="px-4 py-2 bg-cyan-600 text-white font-bold rounded-md hover:bg-cyan-500 disabled:bg-cyan-800 disabled:cursor-not-allowed transition-colors"
        >
            {isLoading ? 'Analisando...' : 'Analisar e Corrigir Código'}
        </button>
      ) : (
        <button 
            onClick={handleApply}
            className="px-4 py-2 bg-green-600 text-white font-bold rounded-md hover:bg-green-500 transition-colors"
        >
            Aplicar Correção e Fechar
        </button>
      )}
    </>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Debug & Análise"
      icon={<DebugIcon className="h-6 w-6 text-cyan-400" />}
      footer={footerContent}
      maxWidth="max-w-4xl"
    >
        <main className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-hidden h-[calc(90vh-140px)]">
          <div className="flex flex-col gap-2 overflow-hidden">
            <div className="flex flex-col gap-2 flex-1 overflow-hidden">
              <h3 className="text-lg font-medium text-gray-300 flex-shrink-0">Código Atual</h3>
              <div className="flex-1 bg-gray-900/50 rounded-md overflow-auto border border-gray-700">
                <pre className="p-4 text-xs text-gray-300">
                  <code>{code || 'Nenhum código para depurar.'}</code>
                </pre>
              </div>
            </div>
            <div className="flex flex-col gap-2 flex-shrink-0 pt-2">
                <h3 className="text-lg font-medium text-gray-300">Simular Cenário de Erro (Opcional)</h3>
                <textarea
                    value={scenario}
                    onChange={(e) => setScenario(e.target.value)}
                    placeholder="Ex: O usuário insere um e-mail inválido, a API externa retorna um erro 500, a conexão de rede falha..."
                    className="w-full p-2 bg-gray-900/50 rounded-md border border-gray-700 focus:ring-2 focus:ring-cyan-500 text-sm h-24 resize-none"
                    disabled={isLoading}
                />
            </div>
          </div>
          <div className="flex flex-col gap-2 overflow-hidden">
             <h3 className="text-lg font-medium text-gray-300 flex-shrink-0">Análise da IA & Código Corrigido</h3>
             <div className="flex-1 bg-gray-900/50 rounded-md overflow-auto border border-gray-700 p-4 relative">
                {isLoading && (
                    <div className="absolute inset-0 bg-gray-900/70 flex flex-col items-center justify-center gap-2">
                        <svg className="animate-spin h-8 w-8 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <p className="text-gray-300">Analisando o código...</p>
                    </div>
                )}
                {!isLoading && !analysis && (
                    <div className="text-center text-gray-500 flex flex-col items-center justify-center h-full">
                        <p>Descreva um cenário (opcional) e clique em "Analisar" para iniciar.</p>
                    </div>
                )}
                {analysis && (
                    <div className="prose-custom text-sm max-w-none text-gray-300">
                      {renderAnalysis(analysis)}
                    </div>
                )}
                {fixedCode && (
                    <>
                      <hr className="my-4 border-gray-600"/>
                      <h4 className="text-md font-semibold mb-2 text-cyan-400">Código Corrigido:</h4>
                      <pre className="text-xs bg-gray-800 rounded p-2">
                        <code>{fixedCode}</code>
                      </pre>
                    </>
                )}
             </div>
          </div>
        </main>
    </Modal>
  );
};

export default DebugModal;
