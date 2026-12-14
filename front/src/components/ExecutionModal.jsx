import React, { useState, useEffect, useRef } from 'react';
import { Terminal, X, CheckCircle2, AlertCircle, Image as ImageIcon, Monitor, Send, MousePointer, CornerDownLeft } from 'lucide-react';
import BACKEND from '../config.js';

function classifyLine(text) {
  if (text.includes('❌') || text.includes('Erro') || text.includes('error'))   return 'error';
  if (text.includes('✅') || text.includes('sucesso') || text.includes('Concluído')) return 'success';
  if (text.includes('🌐') || text.includes('⏳') || text.includes('🔑') || text.includes('📂') || text.includes('☁️')) return 'info';
  return '';
}

export function ExecutionModal({ activeAutomation, logs, status, result, liveImage, onClose, onRefreshOutputs }) {
  const termRef = useRef(null);
  const imgRef = useRef(null);

  const [activeTab, setActiveTab]   = useState('logs'); // 'live' ou 'logs'
  const [inputText, setInputText]   = useState('');
  const [sending, setSending]       = useState(false);
  const [lastAction, setLastAction] = useState('');

  useEffect(() => {
    if (termRef.current) termRef.current.scrollTop = termRef.current.scrollHeight;
  }, [logs]);

  // Se receber a imagem ao vivo pela primeira vez, foca na aba ao vivo
  useEffect(() => {
    if (liveImage && activeTab === 'logs' && logs.some(l => l.includes('CAPTCHA') || l.includes('verificação'))) {
      setActiveTab('live');
    }
  }, [liveImage, logs, activeTab]);

  if (!activeAutomation) return null;

  const isRunning   = status === 'running';
  const isCompleted = status === 'completed';
  const isError     = status === 'error';

  // Envia um clique no ponto exato da imagem transmitida
  const handleImageClick = async (e) => {
    if (!isRunning || !imgRef.current) return;

    const rect = imgRef.current.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = (e.clientY - rect.top) / rect.height;

    setLastAction(`Clique enviado (${Math.round(xRatio * 100)}%, ${Math.round(yRatio * 100)}%)`);

    try {
      await fetch(`${BACKEND}/api/interact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ xRatio, yRatio }),
      });
    } catch (err) {
      console.error('Erro ao enviar clique:', err);
    }
  };

  // Envia texto (ex: código 2FA ou CAPTCHA) para o navegador remoto
  const handleSendText = async (e) => {
    e?.preventDefault();
    if (!inputText.trim() || sending) return;

    setSending(true);
    setLastAction(`Texto enviado: "${inputText}"`);

    try {
      await fetch(`${BACKEND}/api/interact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText, key: 'Enter' }),
      });
      setInputText('');
    } catch (err) {
      console.error('Erro ao enviar texto:', err);
    } finally {
      setSending(false);
    }
  };

  // Envia pressionamento de tecla (Enter, Tab, Backspace)
  const handleSendKey = async (keyName) => {
    setLastAction(`Tecla enviada: ${keyName}`);
    try {
      await fetch(`${BACKEND}/api/interact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: keyName }),
      });
    } catch (err) {
      console.error('Erro ao enviar tecla:', err);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: '900px' }}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title">
            <div className="modal-title-icon">
              <Monitor size={16} />
            </div>
            Executando: {activeAutomation.name}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {isRunning && (
              <span className="badge badge-warning" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <span className="spinner spinner-dark" style={{ width: 12, height: 12 }} />
                Em andamento
              </span>
            )}
            {isCompleted && (
              <span className="badge badge-success">
                <CheckCircle2 size={13} /> Concluído
              </span>
            )}
            {isError && (
              <span className="badge badge-danger">
                <AlertCircle size={13} /> Falha
              </span>
            )}
            <button className="btn-icon" onClick={onClose} aria-label="Fechar">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Barra de Abas (Tabs) */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--color-border)', background: 'var(--gray-50)', padding: '0 1rem' }}>
          <button
            className={`tab-btn ${activeTab === 'live' ? 'active' : ''}`}
            onClick={() => setActiveTab('live')}
            style={{
              padding: '0.65rem 1.25rem',
              border: 'none',
              background: 'none',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: activeTab === 'live' ? 'var(--red-brand)' : 'var(--gray-600)',
              borderBottom: activeTab === 'live' ? '2.5px solid var(--red-brand)' : 'none',
            }}
          >
            <Monitor size={15} /> Navegador ao Vivo {liveImage && <span className="dot" style={{ background: '#10B981' }} />}
          </button>

          <button
            className={`tab-btn ${activeTab === 'logs' ? 'active' : ''}`}
            onClick={() => setActiveTab('logs')}
            style={{
              padding: '0.65rem 1.25rem',
              border: 'none',
              background: 'none',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: activeTab === 'logs' ? 'var(--red-brand)' : 'var(--gray-600)',
              borderBottom: activeTab === 'logs' ? '2.5px solid var(--red-brand)' : 'none',
            }}
          >
            <Terminal size={15} /> Terminal de Logs ({logs.length})
          </button>
        </div>

        {/* Conteúdo da Aba 1: Transmissão ao Vivo & Controle Remoto */}
        {activeTab === 'live' && (
          <div style={{ padding: '1rem', background: '#0F172A', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#94A3B8', fontSize: '0.75rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <MousePointer size={13} color="var(--red-brand)" /> Clique direto na imagem para posicionar o cursor no site do JMS
              </span>
              {lastAction && <span style={{ color: '#38BDF8', fontWeight: 600 }}>{lastAction}</span>}
            </div>

            {/* Tela do Navegador em Tempo Real */}
            <div style={{ position: 'relative', width: '100%', height: '360px', background: '#000', borderRadius: 'var(--radius-sm)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {liveImage ? (
                <img
                  ref={imgRef}
                  src={liveImage}
                  alt="Navegador ao Vivo"
                  onClick={handleImageClick}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', cursor: isRunning ? 'crosshair' : 'default' }}
                />
              ) : (
                <div style={{ textAlign: 'center', color: '#64748B', fontSize: '0.85rem' }}>
                  <span className="spinner spinner-dark" style={{ width: 24, height: 24, marginBottom: '0.5rem' }} />
                  <div>Carregando transmissão ao vivo do navegador...</div>
                </div>
              )}
            </div>

            {/* Caixa de Digitação Remota (para 2FA / CAPTCHA / Códigos) */}
            {isRunning && (
              <form onSubmit={handleSendText} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', background: '#1E293B', padding: '0.6rem', borderRadius: 'var(--radius-sm)' }}>
                <input
                  type="text"
                  placeholder="Digite aqui um código 2FA, texto ou CAPTCHA recebido por e-mail..."
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '0.5rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid #334155',
                    background: '#0F172A',
                    color: '#F8FAFC',
                    fontSize: '0.85rem',
                    outline: 'none',
                  }}
                />

                <button type="submit" className="btn btn-primary btn-sm" disabled={!inputText.trim() || sending}>
                  <Send size={13} /> Enviar
                </button>

                <button type="button" className="btn btn-ghost btn-sm" style={{ color: '#94A3B8', borderColor: '#334155' }} onClick={() => handleSendKey('Enter')}>
                  <CornerDownLeft size={13} /> Enter
                </button>

                <button type="button" className="btn btn-ghost btn-sm" style={{ color: '#94A3B8', borderColor: '#334155' }} onClick={() => handleSendKey('Tab')}>
                  Tab
                </button>
              </form>
            )}
          </div>
        )}

        {/* Conteúdo da Aba 2: Terminal de Logs */}
        {activeTab === 'logs' && (
          <div className="terminal" ref={termRef} style={{ height: '410px' }}>
            {logs.length === 0 ? (
              <div className="terminal-line">
                <span className="terminal-prompt">$</span>
                <span className="terminal-text muted">Inicializando robô...</span>
              </div>
            ) : (
              logs.map((line, i) => (
                <div key={i} className="terminal-line">
                  <span className="terminal-prompt">›</span>
                  <span className={`terminal-text ${classifyLine(line)}`}>{line}</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* Footer */}
        <div className="modal-footer">
          <div>
            {result?.screenshot && (
              <a href={`${BACKEND}${result.screenshot}`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm" style={{ textDecoration: 'none' }}>
                <ImageIcon size={14} /> Ver Captura Final
              </a>
            )}
          </div>

          <button
            className="btn btn-primary"
            disabled={isRunning}
            onClick={() => { onClose(); onRefreshOutputs(); }}
          >
            {isRunning
              ? <><span className="spinner" /> Executando...</>
              : isCompleted
                ? '✅ Ver Planilhas Baixadas'
                : 'Fechar'}
          </button>
        </div>
      </div>
    </div>
  );
}
