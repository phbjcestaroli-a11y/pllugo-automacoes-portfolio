import React from 'react';
import { FileSpreadsheet, Bot, HardDrive, Settings } from 'lucide-react';

const navItems = [
  { id: 'automations', label: 'Automações', icon: Bot },
  { id: 'outputs',     label: 'Planilhas Baixadas', icon: HardDrive },
];

export function Sidebar({ activePage, setActivePage, isHeadless, setIsHeadless }) {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark">P</div>
        <div>
          <div className="sidebar-logo-text">Pllugo</div>
          <div className="sidebar-logo-sub">Robôs Operacionais</div>
        </div>
      </div>

      {/* Navegação */}
      <nav className="sidebar-section">
        <div className="sidebar-section-title">Menu</div>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`sidebar-item ${activePage === id ? 'active' : ''}`}
            onClick={() => setActivePage(id)}
          >
            <Icon size={17} className="sidebar-item-icon" />
            {label}
          </button>
        ))}
      </nav>

      {/* Footer: toggle headless */}
      <div className="sidebar-footer">
        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.6rem' }}>
          Modo de Execução
        </div>
        <div className="mode-toggle">
          <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>
            {isHeadless ? 'Oculto (Headless)' : 'Visível (Janela)'}
          </span>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={isHeadless}
              onChange={e => setIsHeadless(e.target.checked)}
            />
            <div className="toggle-track" />
            <div className="toggle-thumb" />
          </label>
        </div>
        <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)', marginTop: '0.4rem', lineHeight: 1.4 }}>
          {isHeadless
            ? 'O robô roda em segundo plano, sem abrir o navegador.'
            : 'O robô abre o navegador para você acompanhar.'}
        </div>
      </div>
    </aside>
  );
}
