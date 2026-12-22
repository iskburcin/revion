import { expect, test } from '@playwright/test';

/** Brief §5: the 7-block door template (ADR-0017). Runs in the desktop and mobile projects. */
test.describe('door page template', () => {
  test('scenario and building type travel to the form and swap the texts', async ({ page }) => {
    await page.goto('tr/yapi-akustigi/');
    const cta = page.locator('main a[href*="/yapi-akustigi/kesif"]').first();
    await expect(cta).toHaveAttribute('href', /\/yapi-akustigi\/kesif\/?$/);

    await page.getByRole('button', { name: /Üst kat ayak sesi/ }).click();
    await expect(page).toHaveURL(/\?senaryo=footsteps$/);
    await expect(page.getByRole('status').filter({ hasText: 'Seçiminiz' })).toBeVisible();

    const cause = page.locator('#neden');
    await expect(cause).toContainText('darbe sesi denir');
    await page.locator('#yapi').getByText('Hafif çelik (LGSF)').click();
    await expect(page).toHaveURL(/senaryo=footsteps&yapi=light-steel/);
    await expect(cause).toContainText('Hafif çelik (LGSF) için');
    await expect(cause).toContainText('bas sesler');
    await expect(cta).toHaveAttribute('href', /kesif\/?\?senaryo=footsteps&yapi=light-steel$/);

    // A type without a draft falls back to the general text.
    await page.locator('#yapi').getByText('Prefabrik / sandviç panel').click();
    await expect(cause).toContainText('darbe sesi denir');
    await page.locator('#yapi').getByText('Bilmiyorum').click();
    await expect(page.locator('#yapi')).toContainText('yapım yılını');
  });

  test('a shared link opens the page in the same state', async ({ page }) => {
    await page.goto('tr/ticari-ozel-mekan/?senaryo=home-cinema&yapi=concrete');
    await expect(page.getByRole('button', { name: /Ev sineması/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#neden')).toContainText('Betonarme için');
  });

  test('layers open their detail and "?" links point to the knowledge centre', async ({ page }) => {
    await page.goto('tr/yapi-akustigi/');
    await expect(page.getByText('Örnek şema')).toBeVisible();
    const layer = page.locator('#katmanlar details').first();
    await layer.locator('summary').click();
    await expect(layer).toHaveAttribute('open', '');
    await expect(page.locator('[data-term="yuzer-doseme-nedir"]').first()).toHaveAttribute('href', /\/tr\/bilgi-merkezi\/yuzer-doseme-nasil-calisir\/?#yuzer-doseme-nedir$/);
    await expect(page.getByRole('heading', { name: 'Ne vaat ederiz, ne etmeyiz' })).toBeVisible();
    // Packages stay hidden until client question S23 is answered.
    await expect(page.locator('#packages')).toHaveCount(0);
  });

  test('the building-acoustics door shows the building-type matrix', async ({ page, isMobile }) => {
    await page.goto('tr/yapi-akustigi/');
    await expect(page.getByRole('heading', { name: 'Yapı sisteminize göre yalıtım yaklaşımı' })).toBeVisible();
    // M3's BuildingTypeMatrix: stacked cards on phones, a table from md up.
    const matrix = page.getByTestId('building-type-matrix');
    if (!isMobile) await expect(matrix.getByRole('table')).toBeVisible();
    await expect(matrix.locator('[data-building-type]:visible')).toHaveCount(6);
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

  test('every door renders all seven blocks', async ({ page }) => {
    for (const slug of ['mekanik-endustriyel', 'yapi-akustigi', 'ticari-ozel-mekan']) {
      await page.goto(`tr/${slug}/`);
      for (const id of ['senaryo', 'yapi', 'neden', 'katmanlar', 'surec', 'sss']) {
        await expect(page.locator(`#${id}`), `${slug} #${id}`).toHaveCount(1);
      }
    }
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
      await expect(page.locator('#senaryo')).toHaveCount(1);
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
