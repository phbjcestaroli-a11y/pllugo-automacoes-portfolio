import React, { useState, useEffect, useCallback } from 'react';
import { Bot, FileDown, Zap } from 'lucide-react';
import { AutomationCard } from './AutomationCard.jsx';

export function AutomationsPage({ onRun }) {
  const [automations, setAutomations] = useState([]);

  useEffect(() => {
    fetch('/api/automations')
      .then(r => r.json())
      .then(setAutomations)
      .catch(() => setAutomations([
        { id: 'jms-monitoria',   name: 'Monitoria de Entregas (派件监控)',  description: 'Acessa o JMS, executa a consulta de monitoria de entregas e salva a captura de tela.', category: 'JMS', ready: true },
        { id: 'jms-automacao-2', name: 'Automação JMS #2', description: 'Template pronto. Adicione o fluxo em server/automations/jms-automacao-2.js.', category: 'JMS', ready: false },
        { id: 'jms-automacao-3', name: 'Automação JMS #3', description: 'Template pronto. Adicione o fluxo em server/automations/jms-automacao-3.js.', category: 'JMS', ready: false },
        { id: 'jms-automacao-4', name: 'Automação JMS #4', description: 'Template pronto. Adicione o fluxo em server/automations/jms-automacao-4.js.', category: 'JMS', ready: false },
      ]));
  }, []);

  const ready   = automations.filter(a => a.ready);
  const pending = automations.filter(a => !a.ready);

  return (
    <div>
      {/* Topbar */}
      <div className="topbar">
        <div>
          <div className="topbar-title">Automações JMS</div>
          <div className="topbar-subtitle">Execute os robôs e baixe as planilhas automaticamente</div>
        </div>
        <div className="topbar-actions">
          <span className="badge badge-success">
            <span className="dot" /> {ready.length} disponível{ready.length !== 1 ? 'is' : ''}
          </span>
        </div>
      </div>

      <div className="page">
        {/* Stats rápidos */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon"><Bot size={20} /></div>
            <div className="stat-label">Robôs Cadastrados</div>
            <div className="stat-value">{automations.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><Zap size={20} /></div>
            <div className="stat-label">Prontos para Uso</div>
            <div className="stat-value">{ready.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><FileDown size={20} /></div>
            <div className="stat-label">Em Desenvolvimento</div>
            <div className="stat-value">{pending.length}</div>
          </div>
        </div>

        {/* Automações prontas */}
        {ready.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <div className="section-label">✅ Prontos para executar</div>
            <div className="automations-grid">
              {ready.map(a => (
                <AutomationCard key={a.id} automation={a} onRun={onRun} />
              ))}
            </div>
          </div>
        )}

        {/* Templates pendentes */}
        {pending.length > 0 && (
          <div>
            <div className="section-label">🔧 Em desenvolvimento — aguardando especificação do fluxo</div>
            <div className="automations-grid">
              {pending.map(a => (
                <AutomationCard key={a.id} automation={a} onRun={onRun} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
