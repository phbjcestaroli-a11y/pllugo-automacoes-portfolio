/**
 * jms-session.js
 * 
 * Módulo compartilhado de login JMS.
 * Todas as automações importam este arquivo para abrir
 * o navegador e fazer login com sessão persistente.
 */

import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

// Lê credenciais salvas no Chaves do macOS
function readKeychain(service) {
  try {
    return execFileSync(
      'security',
      ['find-generic-password', '-a', 'jms-robo', '-s', service, '-w'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim();
  } catch {
    return undefined;
  }
}

/**
 * Abre o navegador, faz login no JMS se necessário,
 * e retorna { context, page, stopStreaming } prontos para uso.
 */
export async function openJmsSession(options = {}, emitLog = console.log) {
  const {
    headless = false,
    username: paramUser,
    password: paramPass,
    outputsDir,
    onScreenshot,
    setActivePage,
  } = options;

  const profileDir = path.resolve(process.cwd(), '.playwright-jms-profile');

  emitLog('🌐 Iniciando navegador Chromium...');

  // Limpa arquivos de lock
  const lockFiles = ['SingletonLock', 'SingletonSocket', 'SingletonCookie'];
  for (const lockFile of lockFiles) {
    const lockPath = path.join(profileDir, lockFile);
    try { fs.unlinkSync(lockPath); } catch {}
  }

  const isCloud = process.env.NODE_ENV === 'production' || process.env.RAILWAY_ENVIRONMENT;
  const useHeadless = isCloud ? true : !!headless;

  if (isCloud) emitLog('☁️  Ambiente cloud detectado — rodando em modo headless.');

  const context = await chromium.launchPersistentContext(profileDir, {
    headless: useHeadless,
    viewport: { width: 1280, height: 800 },
    slowMo: isCloud ? 100 : 300,
    acceptDownloads: true,
  });

  const page = await context.newPage();

  // Registra a página ativa para receber cliques/teclas remotos
  if (setActivePage) {
    setActivePage(page);
  }

  // Loop de streaming de capturas de tela em tempo real para o WebApp
  let streamingInterval = null;
  if (onScreenshot) {
    const captureFrame = async () => {
      try {
        if (!page.isClosed()) {
          const buffer = await page.screenshot({ type: 'jpeg', quality: 60 });
          onScreenshot(`data:image/jpeg;base64,${buffer.toString('base64')}`);
        }
      } catch {}
    };

    // Captura inicial
    setTimeout(captureFrame, 1000);
    // Transmissão a cada 800ms
    streamingInterval = setInterval(captureFrame, 800);
  }

  const stopStreaming = () => {
    if (streamingInterval) clearInterval(streamingInterval);
  };

  // ── Login ──────────────────────────────────────────────────────────
  emitLog('🔗 Abrindo portal JMS...');
  await page.goto('https://jmsbr.jtjms-br.com/login', { waitUntil: 'domcontentloaded' });

  const loginField = page.getByRole('textbox', { name: '请输入员工编号' });
  const needsLogin = await loginField.isVisible().catch(() => false);

  if (needsLogin) {
    emitLog('🔑 Tela de login detectada. Buscando credenciais...');

    const username = paramUser || process.env.JMS_USER || readKeychain('jms-robo-username');
    const password = paramPass || process.env.JMS_PASSWORD || readKeychain('jms-robo-password');

    if (!username || !password) {
      throw new Error(
        'Credenciais não encontradas.\n' +
        'Configure no Chaves do macOS ou passe via variáveis de ambiente JMS_USER e JMS_PASSWORD.'
      );
    }

    await loginField.fill(username);
    await page.getByRole('textbox', { name: '请输密码' }).fill(password);
    await page.locator('.rp-check').click();
    await page.getByRole('button', { name: '登录' }).click();

    emitLog('🔐 Dados de login enviados.');
    emitLog('⏳ Aguardando autenticação ou verificação (CAPTCHA / 2FA)...');
    
    // Aguarda até o login ser concluído
    await page.waitForURL(url => !url.pathname.includes('/login'), { timeout: 120000 });
    emitLog('✅ Login realizado com sucesso!');
  } else {
    emitLog('✅ Sessão anterior encontrada — login não necessário.');
  }

  return { context, page, stopStreaming };
}
