
import React, { useState } from 'react';
import JSZip from 'jszip';
import { DesktopIcon } from './icons/DesktopIcon';
import { MobileIcon } from './icons/MobileIcon';
import { DownloadIcon } from './icons/DownloadIcon';

interface PublishGuideProps {
    code: string | null;
}

type Platform = 'desktop' | 'mobile';

const platformConfigs = {
    desktop: {
        name: 'Desktop (Windows, macOS, Linux)',
        framework: 'Tauri',
        icon: DesktopIcon,
        buttonClasses: 'border-cyan-500 bg-cyan-500/10',
        iconClasses: 'text-cyan-400',
        downloadButtonClasses: 'bg-cyan-600 hover:bg-cyan-500',
    },
    mobile: {
        name: 'Mobile (Android, iOS)',
        framework: 'Capacitor',
        icon: MobileIcon,
        buttonClasses: 'border-green-500 bg-green-500/10',
        iconClasses: 'text-green-400',
        downloadButtonClasses: 'bg-green-600 hover:bg-green-500',
    }
};


const extractCodeParts = (code: string) => {
    let htmlContent = code;
    let cssContent = '';
    let jsContent = '';

    const styleRegex = /<style>([\s\S]*?)<\/style>/i;
    const styleMatch = code.match(styleRegex);
    if (styleMatch && styleMatch[1]) {
        cssContent = styleMatch[1].trim();
        htmlContent = htmlContent.replace(styleMatch[0], '    <link rel="stylesheet" href="style.css">');
    }

    const scriptRegex = /<script type="text\/babel">([\s\S]*?)<\/script>/i;
    const scriptMatch = code.match(scriptRegex);
    if (scriptMatch && scriptMatch[1]) {
        jsContent = scriptMatch[1].trim();
        htmlContent = htmlContent.replace(scriptMatch[0], '    <script type="text/babel" src="script.js"><\/script>');
    }

    return { htmlContent, cssContent, jsContent };
};

const handleDownloadTauriKit = async (code: string) => {
    const { htmlContent, cssContent, jsContent } = extractCodeParts(code);
    const zip = new JSZip();

    const packageJson = {
        name: "genesis-app-desktop",
        private: true,
        version: "0.0.0",
        type: "module",
        scripts: {
            "tauri": "tauri",
        },
        dependencies: {
            "@tauri-apps/api": "^1.5.2"
        },
        devDependencies: {
            "@tauri-apps/cli": "^1.5.8"
        }
    };

    const tauriConfJson = {
        build: {
            distDir: "../dist",
            devPath: "http://localhost:1420",
            beforeDevCommand: "",
            beforeBuildCommand: "",
        },
        package: {
            productName: "Gênese App",
            version: "0.1.0",
        },
        tauri: {
            bundle: {
                active: true,
                identifier: "com.genesis.dev",
                icon: ["icons/32x32.png", "icons/128x128.png", "icons/128x128@2x.png", "icons/icon.icns", "icons/icon.ico"],
            },
        },
    };

    const distDir = zip.folder('dist');
    distDir.file('index.html', htmlContent);
    if (cssContent) distDir.file('style.css', cssContent);
    if (jsContent) distDir.file('script.js', jsContent);
    
    zip.file('package.json', JSON.stringify(packageJson, null, 2));
    const srcTauri = zip.folder('src-tauri');
    srcTauri.file('tauri.conf.json', JSON.stringify(tauriConfJson, null, 2));
    srcTauri.file('main.rs', '// Placeholder for main.rs - Tauri will generate this');
    srcTauri.file('Cargo.toml', '# Placeholder for Cargo.toml - Tauri will generate this');
    const icons = srcTauri.folder('icons');
    icons.file('32x32.png', new Blob(), { base64: true }); // Placeholder icon

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'genesis-tauri-kit.zip';
    a.click();
    URL.revokeObjectURL(url);
};

const handleDownloadCapacitorKit = async (code: string) => {
     const { htmlContent, cssContent, jsContent } = extractCodeParts(code);
    const zip = new JSZip();

    const packageJson = {
        name: "genesis-app-mobile",
        private: true,
        version: "1.0.0",
        description: "A mobile app built with Gênese 3.0",
        scripts: {
            "start": "echo \"Error: no start script specified\" && exit 1"
        },
        dependencies: {
            "@capacitor/core": "latest",
            "@capacitor/android": "latest",
            "@capacitor/ios": "latest"
        },
        devDependencies: {
            "@capacitor/cli": "latest"
        }
    };
    
    const capacitorConfig = `
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.genesis.app',
  appName: 'Gênese App',
  webDir: 'www',
  bundledWebRuntime: false
};

export default config;
`;

    const wwwDir = zip.folder('www');
    wwwDir.file('index.html', htmlContent);
    if (cssContent) wwwDir.file('style.css', cssContent);
    if (jsContent) wwwDir.file('script.js', jsContent);

    zip.file('package.json', JSON.stringify(packageJson, null, 2));
    zip.file('capacitor.config.ts', capacitorConfig);

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'genesis-capacitor-kit.zip';
    a.click();
    URL.revokeObjectURL(url);
};


const PublishGuide: React.FC<PublishGuideProps> = ({ code }) => {
    const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(null);

    const InstructionStep: React.FC<{ number: number; children: React.ReactNode }> = ({ number, children }) => (
        <li className="flex gap-4">
            <span className="flex items-center justify-center w-6 h-6 font-bold text-xs bg-gray-700 text-cyan-400 rounded-full flex-shrink-0">{number}</span>
            <span className="flex-1">{children}</span>
        </li>
    );

    const renderInstructions = () => {
        if (!selectedPlatform) return null;
        if (selectedPlatform === 'desktop') {
            return (
                <>
                    <p className="text-sm text-gray-400">Tauri permite empacotar seu aplicativo web em um executável nativo leve. Você precisará do <a href="https://rustup.rs/" target="_blank" className="text-cyan-400 hover:underline">Rust</a> e <a href="https://nodejs.org/" target="_blank" className="text-cyan-400 hover:underline">Node.js</a> instalados.</p>
                    <ol className="mt-4 space-y-3 text-sm text-gray-300">
                        <InstructionStep number={1}>Baixe e extraia o Kit de Iniciação. Ele já contém seu código e as configurações necessárias.</InstructionStep>
                        <InstructionStep number={2}>Abra o terminal na pasta do projeto e instale as dependências com: <code className="bg-gray-700 px-1.5 py-0.5 rounded text-white">npm install</code></InstructionStep>
                        <InstructionStep number={3}>Inicie o ambiente de desenvolvimento para testar seu app: <code className="bg-gray-700 px-1.5 py-0.5 rounded text-white">npm run tauri dev</code></InstructionStep>
                        <InstructionStep number={4}>Quando estiver pronto, compile o aplicativo para sua plataforma: <code className="bg-gray-700 px-1.5 py-0.5 rounded text-white">npm run tauri build</code></InstructionStep>
                        <InstructionStep number={5}>O executável final estará na pasta <code className="bg-gray-700 px-1.5 py-0.5 rounded text-white">src-tauri/target/release</code>.</InstructionStep>
                    </ol>
                </>
            );
        }
        if (selectedPlatform === 'mobile') {
            return (
                <>
                    <p className="text-sm text-gray-400">Capacitor envolve seu aplicativo web em um contêiner nativo para Android e iOS. Você precisará do <a href="https://nodejs.org/" target="_blank" className="text-cyan-400 hover:underline">Node.js</a> e do <a href="https://developer.android.com/studio" target="_blank" className="text-cyan-400 hover:underline">Android Studio</a> (para Android) ou Xcode (para iOS).</p>
                    <ol className="mt-4 space-y-3 text-sm text-gray-300">
                        <InstructionStep number={1}>Baixe e extraia o Kit de Iniciação. Ele contém seu código e as configurações do Capacitor.</InstructionStep>
                        <InstructionStep number={2}>Abra o terminal, instale as dependências: <code className="bg-gray-700 px-1.5 py-0.5 rounded text-white">npm install</code></InstructionStep>
                        <InstructionStep number={3}>Adicione a plataforma desejada (ex: Android): <code className="bg-gray-700 px-1.5 py-0.5 rounded text-white">npx cap add android</code></InstructionStep>
                        <InstructionStep number={4}>Sincronize seu código web com o projeto nativo: <code className="bg-gray-700 px-1.5 py-0.5 rounded text-white">npx cap sync</code></InstructionStep>
                        <InstructionStep number={5}>Abra o projeto no IDE nativo para compilar e rodar: <code className="bg-gray-700 px-1.5 py-0.5 rounded text-white">npx cap open android</code></InstructionStep>
                    </ol>
                </>
            )
        }
    };


    return (
        <div className="h-full flex flex-col p-4 overflow-y-auto">
            <h3 className="text-lg font-semibold text-white">Publicar seu Aplicativo</h3>
            <p className="mt-1 text-sm text-gray-400">Transforme sua aplicação web em um executável nativo para Desktop ou Mobile.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
                {Object.entries(platformConfigs).map(([key, config]) => (
                    <button 
                        key={key} 
                        onClick={() => setSelectedPlatform(key as Platform)}
                        className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${selectedPlatform === key ? config.buttonClasses : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'}`}
                    >
                        <config.icon className={`h-8 w-8 mb-2 ${config.iconClasses}`} />
                        <h4 className="font-semibold text-white">{config.name}</h4>
                        <p className="text-xs text-gray-400">Empacotar usando {config.framework}</p>
                    </button>
                ))}
            </div>

            {selectedPlatform && (
                <div className={`p-4 rounded-lg bg-gray-800/50 border border-gray-700/50`}>
                    <div className="flex justify-between items-start">
                        <div>
                            <h4 className="text-md font-semibold text-white">Instruções para {platformConfigs[selectedPlatform].framework}</h4>
                        </div>
                         <button 
                            onClick={() => selectedPlatform === 'desktop' ? handleDownloadTauriKit(code!) : handleDownloadCapacitorKit(code!)}
                            className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-colors text-white ${platformConfigs[selectedPlatform].downloadButtonClasses}`}
                        >
                            <DownloadIcon className="h-4 w-4"/>
                            Baixar Kit Inicial ({platformConfigs[selectedPlatform].framework})
                        </button>
                    </div>
                    <hr className={`my-3 border-t border-gray-600`} />
                    {renderInstructions()}
                </div>
            )}
        </div>
    );
};

export default PublishGuide;