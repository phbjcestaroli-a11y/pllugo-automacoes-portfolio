import { runJmsMonitoria } from './automations/jms-monitoria.js';
import { runJmsAutomacao2 } from './automations/jms-automacao-2.js';
import { runJmsAutomacao3 } from './automations/jms-automacao-3.js';
import { runJmsAutomacao4 } from './automations/jms-automacao-4.js';

const automationsMap = {
  'jms-monitoria': {
    id: 'jms-monitoria',
    name: 'SLA Motorista — Expedido X Entregue',
    description: 'Acessa o Monitoramento de Despacho, executa a consulta, exporta e baixa o relatório de SLA por motorista.',
    category: 'JMS Operacional',
    runner: runJmsMonitoria,
    ready: true,
  },
  'jms-automacao-2': {
    id: 'jms-automacao-2',
    name: 'Automação JMS #2',
    description: 'Template pronto para inclusão da 2ª automação no sistema JMS.',
    category: 'JMS Operacional',
    runner: runJmsAutomacao2,
    ready: false,
  },
  'jms-automacao-3': {
    id: 'jms-automacao-3',
    name: 'Automação JMS #3',
    description: 'Template pronto para inclusão da 3ª automação no sistema JMS.',
    category: 'JMS Operacional',
    runner: runJmsAutomacao3,
    ready: false,
  },
  'jms-automacao-4': {
    id: 'jms-automacao-4',
    name: 'Automação JMS #4',
    description: 'Template pronto para inclusão da 4ª automação no sistema JMS.',
    category: 'JMS Operacional',
    runner: runJmsAutomacao4,
    ready: false,
  },
};

// Armazena a página ativa do Playwright para permitir interação remota
let activePage = null;

export function getActivePage() {
  return activePage;
}

export function setActivePage(page) {
  activePage = page;
}

export function getAutomationsList() {
  return Object.values(automationsMap).map(({ id, name, description, category, ready }) => ({
    id,
    name,
    description,
    category,
    ready,
  }));
}

export async function executeAutomation(id, options, sendEvent) {
  const item = automationsMap[id];
  if (!item) {
    throw new Error(`Automação com ID '${id}' não foi encontrada.`);
  }

  sendEvent('status', { status: 'running', message: `Iniciando ${item.name}...` });

  const emitLog = (text) => {
    const formatted = `[${new Date().toLocaleTimeString('pt-BR')}] ${text}`;
    sendEvent('log', { line: formatted });
  };

  // Callback para transmitir capturas de tela em tempo real
  const onScreenshot = (base64Img) => {
    sendEvent('screenshot', { image: base64Img });
  };

  try {
    const result = await item.runner({ ...options, onScreenshot, setActivePage }, emitLog);
    sendEvent('status', { status: 'completed', result });
    return result;
  } catch (error) {
    emitLog(`❌ Erro: ${error.message}`);
    if (error.stack) {
      const firstLine = error.stack.split('\n')[1]?.trim() ?? '';
      if (firstLine) emitLog(`   📍 ${firstLine}`);
    }
    sendEvent('status', { status: 'error', error: error.message });
    throw error;
  } finally {
    setActivePage(null);
  }
}
