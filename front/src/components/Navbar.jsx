import React from 'react';
import { Bot, Cpu } from 'lucide-react';

export function Navbar({ isHeadless, setIsHeadless }) {
  return (
    <header className="navbar">
      <div className="brand">
        <div className="brand-icon">
          <Bot size={24} />
        </div>
        <div>
          <h1 className="brand-title">Plugo</h1>
          <div className="brand-subtitle">Plataforma de Automações JMS</div>
        </div>
      </div>

      <div className="nav-stats">
        <button
          className="stat-pill"
          style={{
            cursor: 'pointer',
            border: isHeadless
              ? '1px solid var(--border-subtle)'
              : '1px solid var(--accent-cyan)',
            transition: 'all 0.2s ease',
          }}
          onClick={() => setIsHeadless(!isHeadless)}
          title="Alternar entre modo Oculto (Headless) e Visível (Navegador com Janela)"
        >
          <Cpu size={16} color={isHeadless ? '#94a3b8' : '#00f2fe'} />
          <span>
            Modo: <strong>{isHeadless ? 'Oculto (Headless)' : 'Visível (Janela)'}</strong>
          </span>
        </button>

        <div className="stat-pill">
          <span className="stat-indicator"></span>
          <span>JMS: Online</span>
        </div>
      </div>
    </header>
  );
}
