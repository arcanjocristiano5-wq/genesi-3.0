
import React, { useState, useRef, useEffect } from 'react';
import SourceCodeViewer from './SourceCodeViewer';
import UrlImportModal from './UrlImportModal';
import ActiveAIPopover from './ActiveAIPopover';
import { Message, AIConfig } from '../App';

import { UploadIcon } from './icons/UploadIcon';
import { LinkIcon } from './icons/LinkIcon';
import { SendIcon } from './icons/SendIcon';
import { ChatIcon } from './icons/ChatIcon';
import { CodeIcon } from './icons/CodeIcon';


interface InspectorProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  error: string | null;
  generatedCode: string | null;
  ais: AIConfig[];
  activeAiId: string | null;
  setActiveAi: (id: string) => void;
  onOpenAiManager: () => void;
}

type ActiveTab = 'chat' | 'code';

const TabButton: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
      isActive
        ? 'border-cyan-400 text-cyan-400'
        : 'border-transparent text-gray-400 hover:text-white hover:border-gray-500'
    }`}
  >
    {icon}
    {label}
  </button>
);

const Inspector: React.FC<InspectorProps> = ({ messages, onSendMessage, isLoading, error, generatedCode, ais, activeAiId, setActiveAi, onOpenAiManager }) => {
  const [currentMessage, setCurrentMessage] = useState('');
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeTab === 'chat' && chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading, activeTab]);

  const handleSend = () => {
    if (currentMessage.trim() && !isLoading) {
      onSendMessage(currentMessage);
      setCurrentMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const fileNames = Array.from(files).map((f: File) => f.name).join(', ');
      const message = `Analisar os seguintes arquivos/pastas para criar o app: ${fileNames}`;
      setCurrentMessage(prev => prev ? `${prev}\n\n${message}` : message);
    }
  };

  const handleImportUrl = (url: string) => {
    const message = `Analisar o conteúdo da seguinte URL para criar o app: ${url}`;
    setCurrentMessage(prev => prev ? `${prev}\n\n${message}` : message);
    setIsUrlModalOpen(false);
  };


  return (
    <>
      <div className="flex flex-col h-full bg-gray-800/50 rounded-lg border border-gray-700/50 overflow-hidden">
        <header className="flex items-center justify-between pl-4 border-b border-gray-700/50">
          <div className="flex items-center">
            <TabButton label="Chat" icon={<ChatIcon className="h-5 w-5" />} isActive={activeTab === 'chat'} onClick={() => setActiveTab('chat')} />
            <TabButton label="Código & Exportação" icon={<CodeIcon className="h-5 w-5" />} isActive={activeTab === 'code'} onClick={() => setActiveTab('code')} />
          </div>
        </header>
        
        <main className="flex-1 overflow-hidden">
            {activeTab === 'chat' && (
              <div ref={chatContainerRef} className="h-full space-y-4 overflow-y-auto p-4">
                  {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'model' && <div className="h-8 w-8 rounded-full bg-cyan-900/50 flex-shrink-0"></div>}
                        <div className={`max-w-xl px-4 py-3 rounded-lg ${msg.role === 'user' ? 'bg-cyan-600 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'}`}>
                          <p className="text-sm" style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</p>
                        </div>
                    </div>
                  ))}
                  {isLoading && messages[messages.length-1]?.role === 'user' && (
                      <div className="flex items-start gap-2.5 justify-start">
                          <div className="h-8 w-8 rounded-full bg-cyan-900/50 flex-shrink-0"></div>
                          <div className="max-w-lg px-4 py-3 rounded-lg bg-gray-700 text-gray-200 rounded-bl-none">
                              <div className="flex items-center justify-center gap-1.5">
                                  <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                  <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                  <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                              </div>
                          </div>
                      </div>
                  )}
              </div>
            )}
            {activeTab === 'code' && (
              <SourceCodeViewer code={generatedCode} />
            )}
        </main>

        <footer className="p-4 border-t border-gray-700/50 bg-gray-800/30">
          {error && <p className="text-sm text-red-400 mb-2">{error}</p>}
          <div className="flex items-end gap-2">
              <div className="flex-grow flex flex-col rounded-md shadow-sm bg-gray-900/80 border border-gray-600 focus-within:ring-2 focus-within:ring-cyan-500 transition-all">
                   <textarea
                      value={currentMessage}
                      onChange={(e) => setCurrentMessage(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Converse com Nexu para criar ou modificar seu app..."
                      className="w-full p-3 bg-transparent resize-none focus:outline-none text-sm min-h-[44px] max-h-48"
                      rows={1}
                  />
                  <div className="flex items-center justify-end gap-1 p-1">
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange}
                        className="hidden" 
                        multiple 
                        {...({ webkitdirectory: "true" } as any)}
                      />
                      <button 
                        onClick={handleUploadClick}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md transition-colors"
                         title="Upload de Arquivos"
                      >
                        <UploadIcon className="h-5 w-5" />
                      </button>
                      <button onClick={() => setIsUrlModalOpen(true)} className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md transition-colors" title="Importar de URL">
                        <LinkIcon className="h-5 w-5" />
                      </button>
                  </div>
              </div>
              <ActiveAIPopover 
                ais={ais}
                activeAiId={activeAiId}
                setActiveAi={setActiveAi}
                onOpenAiManager={onOpenAiManager}
              />
              <button
                  onClick={handleSend}
                  disabled={isLoading || !currentMessage.trim()}
                  className="inline-flex items-center justify-center h-11 w-11 bg-cyan-600 text-white font-bold rounded-md hover:bg-cyan-500 disabled:bg-cyan-800 disabled:cursor-not-allowed transition-all flex-shrink-0"
                  aria-label="Enviar mensagem"
              >
                  {isLoading ? (
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8
 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                  ) : (
                      <SendIcon className="h-5 w-5" />
                  )}
              </button>
          </div>
        </footer>
      </div>
      <UrlImportModal 
        isOpen={isUrlModalOpen}
        onClose={() => setIsUrlModalOpen(false)}
        onImport={handleImportUrl}
      />
    </>
  );
};

export default Inspector;
