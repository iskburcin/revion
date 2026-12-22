import { expect, test } from '@playwright/test';

/**
 * CLAUDE.md rule 11 — every page must work at these widths:
 * no horizontal overflow and the primary heading/action stays visible.
 */
const WIDTHS = [320, 375, 768, 1024, 1440] as const;
const PAGES = [
  'tr/',
  'tr/yapi-akustigi/',
  'tr/yapi-akustigi/?senaryo=footsteps&yapi=unknown',
  'en/yapi-akustigi/',
  'tr/yapi-akustigi/kesif/',
  'tr/mekanik-endustriyel/',
  'tr/mekanik-endustriyel/kesif/',
  'tr/ticari-ozel-mekan/',
  'tr/ticari-ozel-mekan/?senaryo=home-cinema',
  'tr/ticari-ozel-mekan/kesif/',
  'en/mekanik-endustriyel/',
  'en/ticari-ozel-mekan/',
  'tr/teknik-sistemler/',
  'en/teknik-sistemler/',
  'tr/nasil-calisiyoruz/',
  'en/nasil-calisiyoruz/',
  'tr/on-analiz/',
  'tr/on-analiz/?kapi=yapi-akustigi&senaryo=footsteps&yapi=light-steel',
  'en/on-analiz/?kapi=yapi-akustigi',
  'tr/yapi-tipleri/',
  'tr/yapi-tipleri/betonarme/',
  'tr/yapi-tipleri/hafif-celik/',
  'tr/yapi-tipleri/celik-karkas/',
  'tr/yapi-tipleri/ahsap-clt/',
  'tr/yapi-tipleri/yigma-gazbeton/',
  'tr/yapi-tipleri/prefabrik-panel/',
  'en/yapi-tipleri/hafif-celik/',
  'tr/bilgi-merkezi/',
  'tr/bilgi-merkezi/hidrofor-pompa-dairesi-titresim-gurultu/',
  'tr/bilgi-merkezi/makine-kaidesi-yayli-izolator-secimi/',
  'tr/bilgi-merkezi/boru-tesisatinda-titresim-ve-ses/',
  'tr/bilgi-merkezi/ust-kattan-gelen-darbe-sesi/',
  'tr/bilgi-merkezi/kutle-yay-kutle-sistemi/',
  'tr/bilgi-merkezi/akustik-sunger-ses-yalitimi-farki/',
  'tr/bilgi-merkezi/yuzer-doseme-nasil-calisir/',
  'tr/bilgi-merkezi/ses-koprusu-dolayli-ses-iletimi/',
  'tr/bilgi-merkezi/db-dba-dbc-farklari/',
  'tr/bilgi-merkezi/akredite-akustik-olcum-sureci/',
  'en/bilgi-merkezi/db-dba-dbc-farklari/',
  'tr/sss/',
  'en/sss/',
  'tr/hizmet-bolgesi/',
  'en/hizmet-bolgesi/',
  // Corporate/legal pages (Z7): long words, tables (stacked below sm), contact grid.
  'tr/hakkimizda/',
  'tr/iletisim/',
  'tr/hizmet-ve-odeme-sureci/',
  'tr/mesafeli-hizmet-sozlesmesi/',
  'tr/on-bilgilendirme-formu/',
  'tr/iptal-iade-cayma/',
  'tr/kvkk/',
  'tr/gizlilik/',
  'tr/cerez-politikasi/',
  'en/kvkk/',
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

  test('home page at 320 px: short sticky label, wrapping hero actions, areas before the drawing', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('tr/');
    const bar = page.getByTestId('mobile-action-bar');
    await expect(bar.getByText('Ön değerlendirme', { exact: true })).toBeVisible();
    await expect(bar.getByText('Ön Değerlendirme Talep Et')).toBeHidden();
    const cta = await page.getByRole('main').getByRole('link', { name: /WhatsApp ile İletişime Geçin/ }).first().boundingBox();
    expect(cta?.width ?? 999).toBeLessThanOrEqual(320);
    const areas = await page.getByRole('navigation', { name: 'Hizmet alanları' }).boundingBox();
    const drawing = await page.getByRole('img', { name: /şematik kesiti/ }).boundingBox();
    expect(areas?.y ?? 0).toBeLessThan(drawing?.y ?? 0);
  });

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
    await page.goto('tr/yapi-akustigi/kesif/');
    const next = page.getByRole('button', { name: 'Devam' });
    await next.scrollIntoViewIfNeeded();
    await next.click({ trial: true });
  });

  test('stepper actions stay tappable (≥ 44 px) on small screens', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('tr/yapi-akustigi/kesif/');
    const box = await page.getByRole('button', { name: 'Devam' }).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    const option = await page.getByText('Konut (daire, müstakil ev, villa)', { exact: true }).locator('xpath=ancestor::label').boundingBox();
    expect(option?.height ?? 0).toBeGreaterThanOrEqual(44);
  });
});
