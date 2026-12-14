import express from 'express';
import authorize from './authorize.cjs';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getAutomationsList, executeAutomation, getActivePage } from './runner.js';
process.env.NODE_ENV = process.argv.includes('--dev') ? 'development' : 'production';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// ── Carregar configuração do cliente (pllugo.config.json) ──────────────
const configPath = path.join(rootDir, 'pllugo.config.json');
let clientConfig = {};
try {
  clientConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  console.log(`⚙️  Configuração carregada: ${configPath}`);
} catch {
  console.log('ℹ️  Nenhum pllugo.config.json encontrado — usando pasta padrão "outputs/".');
}

// Pasta de saída: usa o caminho do cliente se definido, senão usa /outputs
const outputsDir = clientConfig.downloadPath
  ? path.normalize(clientConfig.downloadPath)
  : path.join(rootDir, 'outputs');               // padrão local

// Garante que a pasta existe
if (!fs.existsSync(outputsDir)) {
  fs.mkdirSync(outputsDir, { recursive: true });
  console.log(`📁 Pasta de downloads criada: ${outputsDir}`);
}
console.log(`📂 Downloads serão salvos em: ${outputsDir}\n`);

// ── Servidor Express ───────────────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 3001;

app.get('/health', (_req,res) => res.json({ok:true}));
app.use((req,res,next) => { if (authorize(req,res)) next(); });
app.use(express.json());

// Expõe a configuração atual para o frontend
app.get('/api/config', (req, res) => {
  res.json({
    downloadPath: "outputs",
    headless: clientConfig.headless ?? false,
  });
});

// Servir arquivos de saída via URL /outputs (para visualizar no sistema)
app.use('/outputs', express.static(outputsDir));

// API: Listar automações disponíveis
app.get('/api/automations', (req, res) => {
  res.json(getAutomationsList());
});

// API: Listar arquivos gerados (lê do outputsDir, seja local ou pasta do cliente)
app.get('/api/outputs', (req, res) => {
  try {
    const files = fs.readdirSync(outputsDir).filter(f => !f.startsWith('.'));
    const fileList = files.map(filename => {
      const filePath = path.join(outputsDir, filename);
      const stats = fs.statSync(filePath);
      return {
        filename,
        url: `/outputs/${filename}`,

        size: stats.size,
        createdAt: stats.birthtime || stats.mtime,
      };
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(fileList);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao ler a pasta de downloads.' });
  }
});

// API: Interação remota com o navegador (clique, digitação, tecla)
app.post('/api/interact', async (req, res) => {
  const page = getActivePage();
  if (!page || page.isClosed()) {
    return res.status(400).json({ error: 'Nenhum navegador ativo no momento.' });
  }

  try {
    const { xRatio, yRatio, text, key } = req.body;

    if (typeof xRatio === 'number' && typeof yRatio === 'number') {
      const viewport = page.viewportSize() || { width: 1280, height: 800 };
      const realX = Math.round(xRatio * viewport.width);
      const realY = Math.round(yRatio * viewport.height);
      await page.mouse.click(realX, realY);
    }

    if (text) {
      await page.keyboard.type(text);
    }

    if (key) {
      await page.keyboard.press(key);
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API: Executar automação via SSE (Server-Sent Events)
app.get('/api/execute/:id', async (req, res) => {
  const { id } = req.params;
  const headless = req.query.headless === 'true' || clientConfig.headless === true;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    await executeAutomation(id, { headless, outputsDir }, sendEvent);
  } catch {
    // Erro já capturado e enviado via SSE dentro do runner
  } finally {
    res.end();
  }
});

// ── Inicialização ──────────────────────────────────────────────────────
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
      root: path.join(rootDir, 'front'),
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(rootDir, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(rootDir, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`✨ Servidor Pllugo rodando!`);
    console.log(`🌐 Acesse: http://localhost:${PORT}\n`);
  });
}

startServer();
