import React, { useState, useCallback } from 'react';
import { Sidebar }          from './components/Sidebar.jsx';
import { AutomationsPage }  from './components/AutomationsPage.jsx';
import { OutputsPage }      from './components/OutputsPage.jsx';
import { ExecutionModal }   from './components/ExecutionModal.jsx';
import BACKEND              from './config.js';
import './styles/index.css';

export default function App() {
  const [activePage,     setActivePage]     = useState('automations');
  const [isHeadless,     setIsHeadless]     = useState(false);
  const [activeAuto,     setActiveAuto]     = useState(null);
  const [logs,           setLogs]           = useState([]);
  const [status,         setStatus]         = useState('idle');
  const [result, setResult] = useState(null);
  const [outputRefresh, setOutputRefresh] = useState(0);
  const [liveImage,      setLiveImage]      = useState(null);

  const handleRun = useCallback((automation) => {
    setActiveAuto(automation);
    setLogs([]);
    setStatus('running');
    setResult(null);
    setLiveImage(null);

    const params     = new URLSearchParams({ headless: isHeadless ? 'true' : 'false' });
    const evtSource  = new EventSource(`${BACKEND}/api/execute/${automation.id}?${params}`);

    evtSource.addEventListener('log', e => {
      setLogs(prev => [...prev, JSON.parse(e.data).line]);
    });

    evtSource.addEventListener('screenshot', e => {
      setLiveImage(JSON.parse(e.data).image);
    });

    evtSource.addEventListener('status', e => {
      const data = JSON.parse(e.data);
      setStatus(data.status);
      if (data.result) setResult(data.result);
      if (data.status === 'completed' || data.status === 'error') {
        evtSource.close();
        if (data.status === 'completed') {
          setOutputRefresh(k => k + 1);
        }
      }
    });

    evtSource.onerror = () => {
      setLogs(prev => [...prev, '❌ Conexão com o servidor perdida.']);
      setStatus('error');
      evtSource.close();
    };
  }, [isHeadless]);

  const handleClose = () => {
    setActiveAuto(null);
    setLogs([]);
    setStatus('idle');
    setResult(null);
  };

  return (
    <div className="app-wrapper">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isHeadless={isHeadless}
        setIsHeadless={setIsHeadless}
      />

      <main className="main-content">
        {activePage === 'automations' && (
          <AutomationsPage onRun={handleRun} />
        )}
        {activePage === 'outputs' && (
          <OutputsPage refreshKey={outputRefresh} backend={BACKEND} />
        )}
      </main>

      {activeAuto && (
        <ExecutionModal
          activeAutomation={activeAuto}
          logs={logs}
          status={status}
          result={result}
          liveImage={liveImage}
          onClose={handleClose}
          onRefreshOutputs={() => {
            setOutputRefresh(k => k + 1);
            setActivePage('outputs');
          }}
          backend={BACKEND}
        />
      )}
    </div>
  );
}
