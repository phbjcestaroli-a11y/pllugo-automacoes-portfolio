/**
 * Automação #1 — Relatório Expedido X Entregue para SLA Motorista
 *
 * Fluxo:
 *   Login → Monitoramento de Dados → Monitoramento de Despacho (Novo)
 *   → Consultar → Selecionar linha → Exportar → Centro de Downloads → Baixar
 */

import path from 'node:path';
import fs from 'node:fs';
import { openJmsSession } from './jms-session.js';

export async function runJmsMonitoria(options = {}, emitLog = console.log) {
  // outputsDir vem do servidor (lê pllugo.config.json).
  // Se não vier, cai no padrão local /outputs
  const outputsDir = options.outputsDir ?? path.resolve(process.cwd(), 'outputs');
  if (!fs.existsSync(outputsDir)) fs.mkdirSync(outputsDir, { recursive: true });

  emitLog('🚀 Iniciando: Relatório Expedido X Entregue para SLA Motorista');
  emitLog(`📁 Arquivos serão salvos em: ${outputsDir}`);

  // ── 1. Login compartilhado ──────────────────────────────────────────
  const { context, page, stopStreaming } = await openJmsSession(
    { ...options, outputsDir },
    emitLog
  );

  try {
    // ── 2. Navegação até o relatório ──────────────────────────────────
    emitLog('📂 Abrindo Monitoramento de Dados...');
    await page.locator('div:nth-child(2) > .square > .index-icon').click();

    emitLog('📋 Selecionando Monitoramento de Despacho...');
    await page.locator('div').filter({ hasText: /^数据监控$/ }).nth(1).click();

    emitLog('📊 Abrindo Monitoramento de Despacho (Novo)...');
    await page.locator('span').filter({ hasText: '派件监控（新）' }).click();

    // ── 3. Executar consulta ──────────────────────────────────────────
    emitLog('🔍 Executando consulta...');
    await page.getByRole('button', { name: ' 查询' }).click();

    // ── 4. Selecionar linha do resultado ─────────────────────────────
    emitLog('🖱️  Selecionando resultado da consulta...');
    await page.locator('div').filter({ hasText: /^2328$/ }).first().click();

    // ── 5. Exportar relatório ─────────────────────────────────────────
    emitLog('📤 Clicando em Exportar...');
    await page.getByRole('button', { name: '导出' }).click();

    // ── 6. Centro de downloads → Baixar ──────────────────────────────
    emitLog('📥 Acessando Central de Downloads...');
    await page.getByRole('button', { name: '下载中心' }).click();

    emitLog('⬇️  Iniciando download do arquivo mais recente...');
    const downloadPromise = page.waitForEvent('download');
    await page.getByTitle('下载').first().click();
    const download = await downloadPromise;

    // ── 7. Salvar o arquivo em outputs/ ──────────────────────────────
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const ext = path.extname(download.suggestedFilename()) || '.xlsx';
    const filename = `sla-motorista-${timestamp}${ext}`;
    const savePath = path.join(outputsDir, filename);

    await download.saveAs(savePath);

    emitLog(`✅ Planilha salva com sucesso: ${filename}`);
    emitLog(`📊 Disponível na aba "Planilhas Baixadas" do sistema.`);

    return {
      success: true,
      file: `/outputs/${filename}`,
      timestamp: new Date().toISOString(),
    };

  } catch (error) {
    emitLog(`❌ Erro durante a execução: ${error.message}`);

    // Salva captura de tela para diagnóstico
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const errPath = path.join(outputsDir, `erro-sla-motorista-${timestamp}.png`);
    await page.screenshot({ path: errPath, fullPage: true }).catch(() => {});
    emitLog(`📸 Captura do erro salva: ${path.basename(errPath)}`);

    throw error;
  } finally {
    if (stopStreaming) stopStreaming();
    if (options.headless) {
      await context.close();
    } else {
      emitLog('🪟 Navegador mantido aberto. Feche quando quiser.');
    }
  }
}
