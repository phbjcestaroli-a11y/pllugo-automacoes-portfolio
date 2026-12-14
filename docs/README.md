# Pllugo • Painel de automações JMS

**🚧 Em desenvolvimento**

[**Testar demonstração sem login →**](https://phbjcestaroli-a11y.github.io/phbjcestaroli-a11y/entregas/)

Execute o relatório de SLA e acompanhe os eventos no painel. A simulação usa três remessas fictícias, duas entregues e uma pendente. O acesso real ao JMS e os demais fluxos dependem de configuração e validação.

![Demonstração com dados fictícios](demo.gif)

O painel acompanha a exportação do relatório de SLA por motorista, da consulta de despachos até o download da planilha. A tela mostra o andamento em tempo real e reúne os arquivos gerados.

## Como funciona

- **Interface** — React e Vite em `front/` exibem as automações e acompanham cada execução por eventos enviados pelo servidor (SSE).
- **Servidor** — Express em `back/index.js` atende a interface, a API e os downloads na mesma porta.
- **Automação** — `back/runner.js` seleciona o fluxo Playwright em `back/automations/`. Apenas o relatório de SLA está marcado como disponível.

## Executar localmente

A versão completa exige o usuário `admin` e uma senha forte em `APP_PASSWORD` no ambiente do processo Node.js. Sem a senha, as operações protegidas retornam HTTP 503. Use HTTPS em produção. A demonstração pública é independente desse servidor.

Na raiz, com Node.js e npm instalados, execute os comandos abaixo.

```bash
npm ci
npx playwright install chromium
npm run dev
```

Abra [o painel](http://localhost:3001) e confira [a lista de automações](http://localhost:3001/api/automations). É possível inspecionar o painel sem iniciar uma sessão JMS.

A execução real exige acesso autorizado ao JMS. Configure `JMS_USER` e `JMS_PASSWORD` no ambiente do servidor. Os relatórios ficam em `outputs/`. Para alterar a pasta, defina `downloadPath` em `pllugo.config.json` na raiz.

## Produção

```bash
npm run build
npm start
```

O Vite gera `dist/` na raiz. O Dockerfile executa o mesmo build e o servidor usa a porta definida por `PORT`, com padrão 3001. Mantenha o painel em ambiente restrito, pois ele oferece interação com o navegador e acesso aos relatórios.

## Testes automatizados

Execute na raiz.

```bash
node --test back/authorize.test.cjs
```
