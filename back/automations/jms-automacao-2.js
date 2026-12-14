/**
 * Automação #2 — Template (aguardando script gravado)
 *
 * Para implementar:
 * 1. Grave o fluxo com: npx playwright codegen https://jmsbr.jtjms-br.com
 * 2. Cole os passos gravados no bloco "Navegação e Download" abaixo
 * 3. Atualize o nome em server/runner.js
 */

import path from 'node:path';
import fs from 'node:fs';
import { openJmsSession } from './jms-session.js';

export async function runJmsAutomacao2(options = {}, emitLog = console.log) {
  const outputsDir = path.resolve(process.cwd(), 'outputs');
  if (!fs.existsSync(outputsDir)) fs.mkdirSync(outputsDir, { recursive: true });

  emitLog('🚀 Iniciando: Automação JMS #2 (template)');

  const { context, page } = await openJmsSession(
    { ...options, outputsDir },
    emitLog
  );

  try {
    // ── Cole aqui os passos gravados pelo Playwright Codegen ──────────
    //
    // Exemplo:
    // await page.locator('...').click();
    // await page.getByRole('button', { name: '导出' }).click();
    //
    // const downloadPromise = page.waitForEvent('download');
    // await page.getByRole('button', { description: '下载', exact: true }).click();
    // const download = await downloadPromise;
    //
    // const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    // const filename = `nome-do-relatorio-${timestamp}.xlsx`;
    // await download.saveAs(path.join(outputsDir, filename));
    // emitLog(`✅ Planilha salva: ${filename}`);
    // ─────────────────────────────────────────────────────────────────

    emitLog('⚠️  Esta automação ainda não tem o fluxo implementado.');
    emitLog('📌 Cole o script gravado no arquivo server/automations/jms-automacao-2.js');

    return { success: true, timestamp: new Date().toISOString() };

  } catch (error) {
    emitLog(`❌ Erro: ${error.message}`);
    const errPath = path.join(outputsDir, `erro-automacao2-${Date.now()}.png`);
    await page.screenshot({ path: errPath, fullPage: true }).catch(() => {});
    throw error;
  } finally {
    if (options.headless) await context.close();
    else emitLog('🪟 Navegador mantido aberto.');
  }
}
