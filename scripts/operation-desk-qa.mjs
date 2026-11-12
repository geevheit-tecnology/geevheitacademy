// Isolated UI verification with real forms and synthetic missions; no Firebase writes.
import { chromium, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("https://tile.openstreetmap.org/**", route => route.abort());
  await page.route("**/__operation-desk-qa", route => route.fulfill({ contentType: "text/html", body: `
    <html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/src/styles/global.css"></head>
    <body><div class="workspace"><aside class="sidebar">TransportSim 360</aside><div class="workspace-main"><header class="workspace-header">Central de operações</header><main class="dashboard"><div class="operation-page"><div class="page-heading"><h1>Operação de treinamento</h1></div><div id="root"></div></div></main></div></div>
    <script type="module">
      import RefreshRuntime from '/@react-refresh';
      RefreshRuntime.injectIntoGlobalHook(window);
      window.$RefreshReg$ = () => {}; window.$RefreshSig$ = () => type => type;
      window.__vite_plugin_react_preamble_installed__ = true;
      const { default: React } = await import('/node_modules/.vite/deps/react.js');
      const { default: ReactDOM } = await import('/node_modules/.vite/deps/react-dom_client.js');
      const { OperationDesk } = await import('/src/components/OperationDesk.tsx');
      const { ProcessScene } = await import('/src/components/ProcessScene.tsx');
      const { ProcessRecordForm } = await import('/src/components/ProcessRecordForm.tsx');
      const { RouteMap } = await import('/src/components/RouteMap.tsx');
      const { missionAt } = await import('/tests/fixtures/enterprise.ts');
      const root = ReactDOM.createRoot(document.getElementById('root'));
      const h = React.createElement;
      window.showStep = step => {
        const mission = missionAt(step);
        root.render(h(OperationDesk, { key: step,
          scene: h(ProcessScene, { step, schemaVersion: 2, completed: false }),
          map: h(RouteMap, { input: mission.input }) },
          h('aside', { className: 'operation-control-column' },
            h('div', { className: 'panel operation-checklist' },
              h('h2', null, 'Etapa ' + (step + 1)),
              h(ProcessRecordForm, { mission, disabled: false, onSave: async () => true }),
              h('button', { className: 'primary' }, 'Concluir etapa e avançar')))));
      };
      window.showStep(0);
    </script></body></html>` }));
  await page.goto("http://localhost:5178/__operation-desk-qa");
  await expect(page.getByRole("button", { name: "Salvar registro da etapa" })).toBeVisible();
  await mkdir("docs/qa/operation-desk", { recursive: true });
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 768 });
    for (let step = 0; step < 40; step++) {
      await page.evaluate(step => window.showStep(step), step);
      await expect(page.getByRole("heading", { name: `Etapa ${step + 1}`, exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await page.evaluate(() => window.showStep(0));
    const input = page.getByLabel("Contato comercial", { exact: true });
    await input.fill("Contato preservado");
    await page.getByRole("button", { name: "Cena", exact: true }).click();
    await expect(page.getByRole("img", { name: /Atendimento comercial/ })).toBeVisible();
    if (width <= 1000) await expect(input).toBeHidden();
    else await expect(input).toBeVisible();
    await page.getByRole("button", { name: "Mapa", exact: true }).click();
    await expect(page.getByRole("region", { name: "Mapa interativo da rota com caminhão e armazéns" })).toBeVisible();
    await expect(page.getByRole("img", { name: /Atendimento comercial/ })).toBeHidden();
    if (width <= 1000) await page.getByRole("button", { name: "Preencher etapa" }).click();
    await expect(input).toBeVisible();
    await expect(input).toHaveValue("Contato preservado");
    await page.getByRole("button", { name: "Concluir etapa e avançar" }).scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", { name: "Concluir etapa e avançar" })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `docs/qa/operation-desk/desk-${width}.png`, fullPage: true });
  }
  expect(errors).toEqual([]);
  console.log("PASS: 40 formulários × 4 larguras; alternância cena/mapa/etapa, rascunho preservado e botão acessível. QA isolada sem Firebase.");
} finally { await browser.close(); }
