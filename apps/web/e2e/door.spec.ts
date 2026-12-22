import { expect, test } from '@playwright/test';

/** Three service pages with their own order (ADR-0025). Runs in the desktop and mobile projects. */
test.describe('service pages', () => {
  /** Section ids per page, in reading order: each page has its own story. */
  const SECTIONS = {
    'mekanik-endustriyel': ['ekipman', 'titresimin-yolu', 'izolator-secimi', 'surec', 'yapi', 'sss'],
    'yapi-akustigi': ['sesin-turu', 'yuzeyler', 'ses-kopruleri', 'yapi', 'proje', 'sss'],
    'ticari-ozel-mekan': ['iki-is', 'mekanlar', 'box-in-box', 'yanki-kontrolu', 'yalitim', 'surec', 'yapi', 'sss'],
  };

  for (const [slug, ids] of Object.entries(SECTIONS)) {
    test(`/${slug}/ has its own sections in order and only pre-filled links to its own form`, async ({ page }) => {
      await page.goto(`tr/${slug}/`);
      const found = await page.$$eval('main [id]', (nodes) => nodes.map((n) => n.id));
      expect(found.filter((id) => ids.includes(id))).toEqual(ids);
      const hrefs = await page.$$eval('main a[href*="/kesif"]', (links) => links.map((l) => l.getAttribute('href') ?? ''));
      expect(hrefs.filter((h) => h.includes('senaryo=')).length).toBeGreaterThanOrEqual(6);
      for (const href of hrefs) expect(href).toContain(`/tr/${slug}/kesif`);
      await expect(page.getByRole('heading', { name: 'Ne vaat ederiz, ne etmeyiz' })).toBeVisible();
      // Packages stay hidden until client question S23 is answered.
      await expect(page.locator('#packages')).toHaveCount(0);
    });
  }

  test('a scenario row opens the form with the answers filled in', async ({ page }) => {
    await page.goto('tr/yapi-akustigi/');
    await page.locator('main a[href*="senaryo=footsteps"]').first().click();
    await expect(page).toHaveURL(/\/yapi-akustigi\/kesif\/?\?senaryo=footsteps&ses=impact$/);
    await expect(page.getByRole('radio', { name: 'Konut (daire, müstakil ev, villa)' })).toBeChecked();
  });

  test('a selection in the page URL reaches the general form button', async ({ page }) => {
    await page.goto('tr/ticari-ozel-mekan/?senaryo=home-cinema&ses=airborne');
    await expect(page.locator('main a[href*="/kesif"]').first()).toHaveAttribute('href', /kesif\/?\?senaryo=home-cinema&ses=airborne$/);
  });

  test('building types stay reachable from the building door, and terms point to the knowledge centre', async ({ page }) => {
    await page.goto('tr/yapi-akustigi/');
    const rows = page.locator('#yapi details');
    const steel = page.locator('#yapi details[data-building-type="light-steel"]');
    await steel.locator('summary').click();
    await expect(steel).toHaveAttribute('open', '');
    expect(await rows.count()).toBeGreaterThanOrEqual(4);
    await expect(page.locator('[data-term="yuzer-doseme-nedir"]').first()).toHaveAttribute('href', /\/tr\/bilgi-merkezi\/yuzer-doseme-nasil-calisir\/?#yuzer-doseme-nedir$/);
    await steel.getByRole('link').click();
    await expect(page).toHaveURL(/\/tr\/yapi-tipleri\/hafif-celik\/$/);
  });

  test('phones get one sticky bar whose button keeps the selection', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('tr/mekanik-endustriyel/?senaryo=generator');
    await expect(page.getByTestId('mobile-action-bar')).toHaveCount(1);
    const sticky = page.getByTestId('mobile-action-bar').getByRole('link').first();
    await expect(sticky).toBeVisible();
    await expect(sticky).toHaveAttribute('href', /mekanik-endustriyel\/kesif\/?\?senaryo=generator$/);
    const box = await sticky.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  });
});

test.describe('technical systems and process pages (ADR-0025)', () => {
  test('eight systems, each with a labelled drawing, reachable by anchor from a service page', async ({ page }) => {
    await page.goto('tr/teknik-sistemler/');
    await expect(page.locator('[data-system]')).toHaveCount(8);
    await expect(page.locator('[data-system] svg[role="img"]')).toHaveCount(8);
    await page.goto('tr/mekanik-endustriyel/');
    await page.locator('main a[href*="#yayli-makine-kaidesi"]').first().click();
    await expect(page).toHaveURL(/\/tr\/teknik-sistemler\/?#yayli-makine-kaidesi$/);
    await expect(page.locator('#yayli-makine-kaidesi')).toBeInViewport();
  });

  test('seven steps and a plain statement that ZARF is not accredited', async ({ page }) => {
    await page.goto('tr/nasil-calisiyoruz/');
    await expect(page.locator('[data-step]')).toHaveCount(7);
    await expect(page.getByTestId('not-accredited')).toContainText('akredite bir ölçüm kuruluşu değildir');
    await expect(page.getByText(/TÜRKAK/)).toHaveCount(0);
  });
});

/** ADR-0021: retired door URLs are static redirect pages (meta refresh + canonical + noindex). */
test.describe('retired door URLs', () => {
  const MOVED = [
    ['ev-konut', 'yapi-akustigi'],
    ['insaat-projeler', 'yapi-akustigi'],
    ['studyo-sinema', 'ticari-ozel-mekan'],
    ['ticari-mekanlar', 'ticari-ozel-mekan'],
  ] as const;

  for (const [old, current] of MOVED) {
    test(`/${old}/ redirects to /${current}/`, async ({ page }) => {
      await page.goto(`tr/${old}/`);
      await expect(page).toHaveURL(new RegExp(`/tr/${current}/$`));
      await expect(page.locator('#door-title')).toHaveCount(1);
    });
  }

  test('the redirect page is noindex, canonical to the new door, and the form URL moves too', async ({ page, request }) => {
    const html = await (await request.get('tr/studyo-sinema/')).text();
    expect(html).toMatch(/<meta http-equiv="refresh" content="0; url=[^"]*\/tr\/ticari-ozel-mekan\/"/);
    expect(html).toMatch(/<meta name="robots" content="noindex, follow"/);
    expect(html).toMatch(/<link rel="canonical" href="[^"]*\/tr\/ticari-ozel-mekan\/"/);
    await page.goto('tr/ev-konut/kesif/');
    await expect(page).toHaveURL(/\/tr\/yapi-akustigi\/kesif\/$/);
  });
});
