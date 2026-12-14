import React from 'react';
import { Play, FileDown, Clock } from 'lucide-react';

export function AutomationCard({ automation, onRun }) {
  const isReady = automation.ready;

  return (
    <div className="auto-card">
      <div className={`auto-card-stripe ${!isReady ? 'inactive' : ''}`} />

      <div className="auto-card-body">
        <div className="auto-card-header">
          <div className={`auto-icon-wrap ${!isReady ? 'inactive' : ''}`}>
            <FileDown size={22} />
          </div>
          <div style={{ flex: 1 }}>
            <div className="auto-card-title">{automation.name}</div>
          </div>
          <span className={isReady ? 'badge badge-success' : 'badge badge-warning'}>
            {isReady ? 'Pronto' : 'Em breve'}
          </span>
        </div>

        <p className="auto-card-desc">{automation.description}</p>
      </div>

      <div className="auto-card-footer">
        <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <Clock size={12} /> JMS Operacional
        </span>

        <button
          id={`run-${automation.id}`}
          className={`btn btn-primary btn-sm`}
          onClick={() => isReady && onRun(automation)}
          disabled={!isReady}
        >
          <Play size={14} fill="currentColor" />
          {isReady ? 'Executar & Baixar' : 'Aguardando'}
        </button>
      </div>
    </div>
  );
}
