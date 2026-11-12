// Isolated visual QA: renders real components without logging in or writing Firebase data.
import { chromium, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const base = process.env.QA_BASE_URL || "http://localhost:5178";
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => {
    errors.push(error.message);
    console.error(error.message);
  });
  await page.route("**/__process-scenes-qa", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<html><head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/src/styles/global.css"></head><body><main id="root" style="max-width:1000px;margin:auto;padding:12px"></main><script type="module">
      import RefreshRuntime from '/@react-refresh';
      RefreshRuntime.injectIntoGlobalHook(window);
      window.$RefreshReg$ = () => {};
      window.$RefreshSig$ = () => (type) => type;
      window.__vite_plugin_react_preamble_installed__ = true;
      const { default: React } = await import('/node_modules/.vite/deps/react.js');
      const { default: ReactDOM } = await import('/node_modules/.vite/deps/react-dom_client.js');
      const { ProcessScene } = await import('/src/components/ProcessScene.tsx');
      const root = ReactDOM.createRoot(document.getElementById('root'));
      window.showScene = (step, schemaVersion = 2) => root.render(React.createElement(ProcessScene, { key: schemaVersion + ':' + step, step, schemaVersion, completed: false }));
      window.showScene(0);
    </script></body></html>`,
    }),
  );
  await page.goto(`${base}/__process-scenes-qa`);
  await expect(page.getByRole("heading")).toBeVisible();
  await mkdir("docs/qa/process-scenes", { recursive: true });
  for (const width of [320, 360, 390, 430, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const schema of [1, 2]) {
      for (let step = 0; step < (schema === 1 ? 20 : 40); step++) {
        await page.evaluate(
          ({ step, schema }) => window.showScene(step, schema),
          { step, schema },
        );
        await expect(
          page.getByRole("button", { name: "Ampliar cena" }),
        ).toBeVisible();
        await page.getByRole("button", { name: "Ampliar cena" }).click();
        await expect(
          page.getByRole("button", { name: "Reduzir cena" }),
        ).toHaveAttribute("aria-expanded", "true");
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        await page.getByRole("button", { name: "Reduzir cena" }).click();
      }
    }
    await page.evaluate(() => window.showScene(22));
    await expect(page.getByRole("heading")).toHaveText(
      "Carregamento e distribuição",
    );
    await page.screenshot({
      path: `docs/qa/process-scenes/loading-${width}.png`,
      fullPage: true,
    });
  }
  expect(errors).toEqual([]);
  console.log(
    "PASS: 60 etapas × 6 larguras (320–1440px), ampliar/reduzir, sem overflow ou erros JS. QA isolada, sem Firebase.",
  );
} finally {
  await browser.close();
}
