import { expect, test } from '@playwright/test';

/**
 * CLAUDE.md rule 11 — every page must work at these widths:
 * no horizontal overflow and the primary heading/action stays visible.
 */
const WIDTHS = [320, 375, 768, 1024, 1440] as const;
const PAGES = [
  'tr/',
  'tr/ev-konut/',
  'tr/ev-konut/?senaryo=footsteps&yapi=unknown',
  'en/ev-konut/',
  'tr/insaat-projeler/',
  'tr/studyo-sinema/',
  'tr/ev-konut/kesif/',
  'tr/insaat-projeler/kesif/',
  'tr/studyo-sinema/kesif/',
  'tr/mekanik-endustriyel/',
  'tr/mekanik-endustriyel/kesif/',
  'tr/ticari-mekanlar/',
  'tr/ticari-mekanlar/kesif/',
  'tr/on-analiz/',
  'tr/on-analiz/?kapi=ev-konut&senaryo=footsteps&yapi=light-steel',
  'en/on-analiz/?kapi=ev-konut',
  'tr/yapi-tipleri/',
  'tr/yapi-tipleri/betonarme/',
  'tr/yapi-tipleri/hafif-celik/',
  'tr/yapi-tipleri/celik-karkas/',
  'tr/yapi-tipleri/ahsap-clt/',
  'tr/yapi-tipleri/yigma-gazbeton/',
  'tr/yapi-tipleri/prefabrik-panel/',
  'en/yapi-tipleri/hafif-celik/',
  'tr/bilgi-merkezi/',
  'tr/blog/',
  'tr/blog/celik-ve-betonarme-yapilarda-ses-yalitimi/',
  'tr/iletisim/',
  'tr/kvkk/',
  'en/',
];

test.describe('responsive layout', () => {
  // Widths are set explicitly, so one project is enough.
  // Playwright requires an object pattern for the fixtures argument (no fixtures needed here).
  // eslint-disable-next-line no-empty-pattern
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'runs once, in the chromium project');
  });

  for (const path of PAGES) {
    test(`${path} has no horizontal overflow at ${WIDTHS.join('/')} px`, async ({ page }) => {
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${path} @ ${width}px overflows by ${overflow}px`).toBeLessThanOrEqual(0);
        await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
      }
    });
  }

  test('mobile navigation is reachable at 320 px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('tr/');
    await page.getByRole('button', { name: 'Menü' }).click();
    await expect(page.locator('#mobile-nav').getByRole('link', { name: 'İletişim' })).toBeVisible();
  });

  test('the sticky bottom bar never covers the last footer line or the stepper', async ({ page }) => {
    for (const width of [320, 375, 768]) {
      await page.setViewportSize({ width, height: 700 });
      await page.goto('tr/');
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const bar = await page.getByTestId('mobile-action-bar').boundingBox();
      const rights = await page.getByText('Tüm hakları saklıdır.').boundingBox();
      expect((rights?.y ?? 0) + (rights?.height ?? 0), `footer hidden under the bar at ${width}px`).toBeLessThanOrEqual(bar?.y ?? 0);
    }
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('tr/ev-konut/kesif/');
    const next = page.getByRole('button', { name: 'Devam' });
    await next.scrollIntoViewIfNeeded();
    await next.click({ trial: true });
  });

  test('stepper actions stay tappable (≥ 44 px) on small screens', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('tr/ev-konut/kesif/');
    const box = await page.getByRole('button', { name: 'Devam' }).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    const option = await page.getByText('Betonarme', { exact: true }).locator('xpath=ancestor::label').boundingBox();
    expect(option?.height ?? 0).toBeGreaterThanOrEqual(44);
  });
});
