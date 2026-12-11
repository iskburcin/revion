import { expect, test } from '@playwright/test';

/** Brief §5: the 7-block door template (ADR-0014). Runs in the desktop and mobile projects. */
test.describe('door page template', () => {
  test('scenario and building type travel to the form and swap the texts', async ({ page }) => {
    await page.goto('tr/ev-konut/');
    const cta = page.locator('main a[href*="/ev-konut/kesif"]').first();
    await expect(cta).toHaveAttribute('href', /\/ev-konut\/kesif\/?$/);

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
    await page.goto('tr/studyo-sinema/?senaryo=home-cinema&yapi=concrete');
    await expect(page.getByRole('button', { name: /Ev sineması/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#neden')).toContainText('Betonarme için');
  });

  test('layers open their detail and "?" links point to the knowledge centre', async ({ page }) => {
    await page.goto('tr/ev-konut/');
    await expect(page.getByText('Örnek şema')).toBeVisible();
    const layer = page.locator('#katmanlar details').first();
    await layer.locator('summary').click();
    await expect(layer).toHaveAttribute('open', '');
    await expect(page.locator('[data-term="yuzer-doseme-nedir"]').first()).toHaveAttribute('href', /\/tr\/bilgi-merkezi\/?#yuzer-doseme-nedir$/);
    await expect(page.getByRole('heading', { name: 'Ne vaat ederiz, ne etmeyiz' })).toBeVisible();
    // Packages stay hidden until client question S23 is answered.
    await expect(page.locator('#packages')).toHaveCount(0);
  });

  test('the construction door shows the building-type matrix', async ({ page, isMobile }) => {
    await page.goto('tr/insaat-projeler/');
    await expect(page.getByRole('heading', { name: 'Yapı sisteminize göre yalıtım yaklaşımı' })).toBeVisible();
    if (isMobile) await expect(page.getByRole('list', { name: 'Yapı sisteminize göre yalıtım yaklaşımı' })).toBeVisible();
    else await expect(page.getByRole('table')).toBeVisible();
    await expect(page.locator('tr[data-building], li[data-building]').filter({ visible: true })).toHaveCount(6);
  });

  test('phones get a sticky pre-analysis button that keeps the selection', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('tr/mekanik-endustriyel/?senaryo=generator');
    const sticky = page.locator('[data-sticky-cta] a');
    // Hidden while the hero button is on screen, shown once it scrolls away.
    await expect(sticky).toBeHidden();
    await page.locator('#neden').scrollIntoViewIfNeeded();
    await expect(sticky).toBeVisible();
    await expect(sticky).toHaveAttribute('href', /senaryo=generator$/);
    const box = await sticky.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  });

  test('every door renders all seven blocks', async ({ page }) => {
    for (const slug of ['ev-konut', 'mekanik-endustriyel', 'insaat-projeler', 'studyo-sinema', 'ticari-mekanlar']) {
      await page.goto(`tr/${slug}/`);
      for (const id of ['senaryo', 'yapi', 'neden', 'katmanlar', 'surec', 'sss']) {
        await expect(page.locator(`#${id}`), `${slug} #${id}`).toHaveCount(1);
      }
    }
  });
});
