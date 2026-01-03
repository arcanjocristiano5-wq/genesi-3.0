import React, { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends React.Component<Props, State> {
  // FIX: Reverted to using a standard constructor for state initialization.
  // The class field syntax was causing an issue where `this.props` was not recognized in the render method.
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white p-8 text-center">
            <h1 className="text-3xl font-bold text-red-500 mb-4">Oops! Algo deu errado.</h1>
            <p className="text-lg text-gray-300 mb-6">Ocorreu um erro inesperado na aplicação. Por favor, atualize a página e tente novamente.</p>
            <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-cyan-600 text-white font-bold rounded-md hover:bg-cyan-500 transition-colors"
            >
                Atualizar Página
            </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
