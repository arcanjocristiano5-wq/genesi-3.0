
import React, { useState, useCallback, Suspense, lazy, useEffect } from 'react';
import Header from './components/Header';
import Sidebar, { NavLink } from './components/Sidebar';
import Inspector from './components/Inspector';
import Canvas from './components/Canvas';
import { generateAppCode } from './services/geminiService';
import MatrixRain from './components/MatrixRain';
import WelcomeScreen from './components/WelcomeScreen';
import ContentPanel from './components/ContentPanel';

const DebugModal = lazy(() => import('./components/DebugModal'));
const AIManagerModal = lazy(() => import('./components/AIManagerModal'));


export interface AIConfig {
  id: string;
  name: string;
  type: 'Nuvem' | 'Local';
}

export interface Message {
  role: 'user' | 'model';
  content: string;
}

export type Theme = 'abyss' | 'matrix' | 'cyberpunk' | 'solaris';
export type ActiveModal = 'debug' | 'aiManager' | null;

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: 'Olá! Eu sou Nexu. Como posso ajudá-lo a construir seu aplicativo hoje?' }
  ]);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [ais, setAis] = useState<AIConfig[]>([]);
  const [activeAiId, setActiveAiId] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('app-theme') as Theme) || 'abyss');
  const [isWelcomeScreenVisible, setIsWelcomeScreenVisible] = useState(
    !sessionStorage.getItem('welcomeScreenShown')
  );
  const [activePanel, setActivePanel] = useState<NavLink | null>(null);

  useEffect(() => {
    document.body.dataset.theme = theme;
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (isWelcomeScreenVisible) {
        const timer = setTimeout(() => {
            setIsWelcomeScreenVisible(false);
            sessionStorage.setItem('welcomeScreenShown', 'true');
        }, 5000); // Duração da animação da tela de boas-vindas
        return () => clearTimeout(timer);
    }
  }, [isWelcomeScreenVisible]);


  const setActiveAi = useCallback((id: string) => {
    setActiveAiId(id);
  }, []);

  const addAi = useCallback((aiData: Omit<AIConfig, 'id'>) => {
    const newAi = { ...aiData, id: `ai-${Date.now()}-${Math.random()}` };
    setAis(prev => {
      const newAis = [...prev, newAi];
      if (newAis.length === 1) { // If this is the first AI, make it active
        setActiveAiId(newAi.id);
      }
      return newAis;
    });
  }, []);

  const removeAi = useCallback((id: string) => {
    setAis(prev => {
      const remainingAis = prev.filter(ai => ai.id !== id);
      if (id === activeAiId) { // If the active AI was removed
        // Activate the first remaining AI, or null if none are left
        setActiveAiId(remainingAis.length > 0 ? remainingAis[0].id : null);
      }
      return remainingAis;
    });
  }, [activeAiId]);

  const updateAi = useCallback((updatedAi: AIConfig) => {
    setAis(prev => prev.map(ai => (ai.id === updatedAi.id ? updatedAi : ai)));
  }, []);


  const handleSendMessage = useCallback(async (message: string) => {
    if (!message.trim()) {
      return;
    }
    
    const activeAi = ais.find(ai => ai.id === activeAiId);
    if (!activeAi) {
      setError('Por favor, adicione e ative uma configuração de IA para gerar o aplicativo.');
      return;
    }

    const newMessages: Message[] = [...messages, { role: 'user', content: message }];
    setMessages(newMessages);
    setIsLoading(true);
    setError(null);

    try {
      const responseText = await generateAppCode(newMessages);
      setMessages(prev => [...prev, { role: 'model', content: responseText }]);

      const codeBlockRegex = /```html\s*([\s\S]*?)\s*```/;
      const match = responseText.match(codeBlockRegex);
      if (match && match[1]) {
        setGeneratedCode(match[1].trim());
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.';
      setError(errorMessage);
      setMessages(prev => [...prev, { role: 'model', content: `Desculpe, ocorreu um erro. ${errorMessage}` }]);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [messages, ais, activeAiId]);

  const handleDebugCode = useCallback(async (codeToDebug: string, scenario: string): Promise<string> => {
    const activeAi = ais.find(ai => ai.id === activeAiId);
    if (!activeAi) {
      const errorMsg = 'Nenhuma IA ativa selecionada para depuração.';
      setError(errorMsg);
      return `### Erro\n${errorMsg}`;
    }

    const scenarioText = scenario.trim() 
      ? `### Cenário de Erro para Simular\nO usuário forneceu o seguinte cenário para análise:\n"${scenario}"\n\nConsidere este cenário ao analisar o código.`
      : '';

    const debugPrompt = `Estou no modo de depuração. ${scenarioText}

Analise profundamente o seguinte código em busca de erros (runtime, lógicos), possíveis bugs e vulnerabilidades de segurança. Simule cenários de erro (ex: input inválido, falha de API) e adicione tratamento de erros robusto. Forneça uma versão corrigida e mais segura do código. ANTES do bloco de código, adicione uma seção '### Análise de Depuração' com um resumo em markdown das issues encontradas e das soluções aplicadas.

\`\`\`html
${codeToDebug}
\`\`\``;

    const debugMessages: Message[] = [...messages, { role: 'user', content: debugPrompt }];
    setMessages(debugMessages);
    
    let responseText = '';
    try {
      responseText = await generateAppCode(debugMessages);
      setMessages(prev => [...prev, { role: 'model', content: responseText }]);
    } catch (err)
 {
      const errorMessage = err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.';
      setError(errorMessage);
      setMessages(prev => [...prev, { role: 'model', content: `Desculpe, ocorreu um erro. ${errorMessage}` }]);
      responseText = `### Erro\n${errorMessage}`;
      console.error(err);
    }
    
    return responseText;
  }, [messages, ais, activeAiId]);

  const handleApplyFix = (fixedCode: string) => {
    setGeneratedCode(fixedCode);
    setActiveModal(null);
  };

  const handlePanelChange = (panel: NavLink) => {
    setActivePanel(prev => (prev === panel ? null : panel));
  };


  return (
    <>
      <WelcomeScreen isVisible={isWelcomeScreenVisible} />
      <MatrixRain isVisible={theme === 'matrix'} />
      <div className={`flex flex-col h-screen text-white app-container ${!isWelcomeScreenVisible ? 'app-visible' : ''}`}>
        <Header 
          theme={theme}
          onThemeChange={setTheme}
        />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar 
            activePanel={activePanel}
            onPanelChange={handlePanelChange}
          />
          <ContentPanel activePanel={activePanel} onClose={() => setActivePanel(null)} />
          <main className="flex-1 p-4 flex flex-row gap-4 overflow-hidden">
            <div className="flex-1 min-w-0">
              <Inspector
                messages={messages}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
                error={error}
                generatedCode={generatedCode}
                ais={ais}
                activeAiId={activeAiId}
                setActiveAi={setActiveAi}
                onOpenAiManager={() => setActiveModal('aiManager')}
              />
            </div>
            <div className="flex-1 min-w-0">
              <Canvas 
                generatedCode={generatedCode} 
                isLoading={isLoading}
                onOpenDebugModal={() => setActiveModal('debug')}
              />
            </div>
          </main>
        </div>
        <Suspense fallback={<div />}>
          <DebugModal 
            isOpen={activeModal === 'debug'}
            onClose={() => setActiveModal(null)}
            code={generatedCode}
            onConfirmDebug={handleDebugCode}
            onApplyFix={handleApplyFix}
          />
          <AIManagerModal
            isOpen={activeModal === 'aiManager'}
            onClose={() => setActiveModal(null)}
            ais={ais}
            addAi={addAi}
            removeAi={removeAi}
            updateAi={updateAi}
            activeAiId={activeAiId}
            setActiveAi={setActiveAi}
          />
        </Suspense>
      </div>
    </>
  );
};

export default App;
