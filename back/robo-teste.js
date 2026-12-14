import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';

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

// Perfil exclusivo e persistente: mantém os cookies/sessão entre execuções.
// Não aponte para o perfil do seu Chrome pessoal.
const context = await chromium.launchPersistentContext('.playwright-jms-profile', {
  headless: false,
  slowMo: 250,
  acceptDownloads: true,
});
const page = await context.newPage();

try {
  await page.goto('https://jmsbr.jtjms-br.com/login', { waitUntil: 'domcontentloaded' });

  const loginField = page.getByRole('textbox', { name: '请输入员工编号' });
  if (await loginField.isVisible().catch(() => false)) {
    const username = process.env.JMS_USER ?? readKeychain('jms-robo-username');
    const password = process.env.JMS_PASSWORD ?? readKeychain('jms-robo-password');

    if (!username || !password) {
      throw new Error('Cadastre as credenciais no Chaves do macOS antes de iniciar o robô.');
    }

    await loginField.fill(username);
    await page.getByRole('textbox', { name: '请输密码' }).fill(password);
    await page.locator('.rp-check').click();
    await page.getByRole('button', { name: '登录' }).click();
  }

  console.log('\nResolva o CAPTCHA manualmente quando ele aparecer.');
  console.log('Na primeira execução, faça também qualquer verificação de e-mail solicitada.');
  console.log('As próximas execuções reutilizarão esta sessão, enquanto ela continuar válida.\n');

  await page.waitForURL(url => !url.pathname.includes('/login'), { timeout: 0 });

  await page.locator('div:nth-child(3) > .square > .index-icon').click();
  await page.getByRole('tab', { name: '操作平台' }).click();
  await page.getByRole('menuitem', { name: '  数据监控' }).click();
  await page.locator('span').filter({ hasText: '派件监控（新）' }).click();
  await page.getByRole('button', { name: ' 查询' }).click();

  console.log('Teste concluído: a consulta foi executada.');
  console.log('Deixei o navegador aberto para você localizar o botão de exportação.');
  await new Promise(() => {});
} catch (error) {
  console.error('O teste parou:', error.message);
  await page.screenshot({ path: 'erro-robo.png', fullPage: true }).catch(() => {});
  console.log('O navegador foi mantido aberto para você ver a tela onde parou.');
  console.log('Uma captura foi salva como erro-robo.png na pasta do robô.');
  process.exitCode = 1;
  await new Promise(() => {});
}
