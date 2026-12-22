import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'allow' });

test('the first visit installs the worker without reloading the page, and works offline', async ({ page, context, browserName }, info) => {
  test.skip(browserName !== 'chromium' || info.project.name !== 'chromium', 'one browser is enough');
  let loads = 0;
  page.on('load', () => (loads += 1));
  await page.goto('tr/');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  expect(new URL('../', page.url()).href).toBe(scope);
  await page.waitForTimeout(500); // a wrong reload would start right after the worker takes over
  expect(loads).toBe(1);

  await context.setOffline(true);
  await page.goto('tr/sss/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
