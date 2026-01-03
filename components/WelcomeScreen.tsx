
import React from 'react';
import { AtomIcon } from './icons/AtomIcon';

interface WelcomeScreenProps {
  isVisible: boolean;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ isVisible }) => {
  if (!isVisible) {
    return null;
  }

  return (
    <div className="welcome-screen">
      <div className="cosmic-bg"></div>
      <div className="grid-bg"></div>
      <div className="content">
        <AtomIcon className="logo" />
        <h1 className="title">Gênese 3.0</h1>
        <p className="subtitle">Inicializando o Futuro</p>
      </div>
    </div>
  );
};

export default WelcomeScreen;
