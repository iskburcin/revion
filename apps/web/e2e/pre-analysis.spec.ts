import { expect, test, type Page } from '@playwright/test';

/** Module M5: the shared 3-step pre-analysis form (brief v3 §8, §8b; ADR-0018). */

const WIDTHS = [320, 375, 768, 1024, 1440] as const;

/** Option cards hide the native input (sr-only); click the card like a visitor does. */
const option = (page: Page, name: string) =>
  page.locator('label').filter({ has: page.getByRole('radio', { name, exact: true }) });

async function expectNoOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `${label} overflows by ${overflow}px`).toBeLessThanOrEqual(0);
}

test.describe('pre-analysis form', () => {
  test('/on-analiz asks for the space first and keeps the building type from a building-type page', async ({ page }) => {
    await page.goto('tr/on-analiz/?yapi=light-steel');
    await expect(page.getByRole('heading', { name: 'Mekân tipi: sorun nerede?' })).toBeVisible();
    await page.getByTestId('door-picker').getByRole('button', { name: /Yapı Akustiği/ }).click();
    await expect(page).toHaveURL(/kapi=yapi-akustigi/);
    await expect(page.getByRole('heading', { name: 'Sorun nerede, nasıl bir ses?' })).toBeVisible();
    await expect(page.getByRole('radio', { name: /Hafif çelik/ })).toBeChecked();
    await expect(page.getByTestId('pre-analysis-funnel')).toContainText('Yerinde ölçüm ve teşhis raporu (ücretli)');
  });

  test('a door page CTA carries the scenario and building type into the form', async ({ page }) => {
    await page.goto('tr/yapi-akustigi/?senaryo=footsteps&yapi=light-steel&ses=impact');
    const cta = page.locator('main a[href*="/yapi-akustigi/kesif"]').first();
    await expect(cta).toHaveAttribute('href', /ses=impact/);
    await cta.click();
    await expect(page).toHaveURL(/\/yapi-akustigi\/kesif\/?\?senaryo=footsteps&yapi=light-steel&ses=impact$/);
    await expect(page.getByRole('radio', { name: 'Üst kat ayak sesi' })).toBeChecked();
    await expect(page.getByRole('radio', { name: /Hafif çelik/ })).toBeChecked();
    await expect(page.getByRole('radio', { name: 'Ayak sesi, darbe' })).toBeChecked();
  });

  test('submits with only the required fields and shows the on-screen confirmation', async ({ page }) => {
    await page.goto('tr/on-analiz/?kapi=yapi-akustigi');
    await page.getByRole('button', { name: 'Devam' }).click();
    await page.getByRole('button', { name: 'Devam' }).click();
    await expect(page.getByRole('heading', { name: 'Size nasıl dönelim?' })).toBeVisible();

    // S26: the e-mail field appears only for the e-mail channel.
    await expect(page.getByRole('textbox', { name: /E-posta/ })).toHaveCount(0);
    await option(page, 'E-posta').click();
    await expect(page.getByRole('textbox', { name: /E-posta/ })).toBeVisible();
    await option(page, 'Telefon').click();
    await expect(page.getByRole('textbox', { name: /E-posta/ })).toHaveCount(0);

    await page.getByRole('button', { name: 'Talebi gönder' }).click();
    await expect(page.getByText('Bu alan zorunlu')).toHaveCount(3);

    await page.getByLabel(/Adınız soyadınız/).fill('Test Kişi');
    await page.getByRole('textbox', { name: /^Telefon/ }).fill('0532 000 00 00');
    await page.getByLabel(/İl \/ ilçe/).fill('Karacabey, Bursa');
    await option(page, 'Bu hafta').click();
    await page.getByRole('checkbox', { name: /KVKK/ }).check();
    await page.getByRole('button', { name: 'Talebi gönder' }).click();

    const success = page.getByTestId('lead-success');
    await expect(success).toBeVisible();
    await expect(success).toContainText('Şimdi ne olacak?');
    await expect(success).toContainText('otomatik e-posta ya da SMS gönderilmez');
    await expect(success.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', /^https:\/\/wa\.me\//);
    await expect(success.getByRole('link', { name: /ses ölçümü/i })).toHaveAttribute('href', /bilgi-merkezi\/#ses-olcumu-nasil-yapilir/);
  });

  test('every step and the confirmation fit at 320–1440 px (CLAUDE.md rule 11)', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'widths are set explicitly');
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('tr/on-analiz/');
      await expectNoOverflow(page, `picker @ ${width}`);
      await page.getByTestId('door-picker').getByRole('button', { name: /Ticari/ }).click();
      for (const step of ['Sorun nerede, nasıl bir ses?', 'Sorunu biraz anlatın', 'Size nasıl dönelim?']) {
        await expect(page.getByRole('heading', { name: step })).toBeVisible();
        await expectNoOverflow(page, `${step} @ ${width}`);
        const next = page.getByRole('button', { name: step === 'Size nasıl dönelim?' ? 'Talebi gönder' : 'Devam' });
        const box = await next.boundingBox();
        expect(box?.height ?? 0, `button height @ ${width}`).toBeGreaterThanOrEqual(44);
        if (step !== 'Size nasıl dönelim?') await next.click();
      }
      await option(page, 'E-posta').click();
      await page.getByRole('textbox', { name: /E-posta/ }).fill('test@example.com');
      await page.getByLabel(/Adınız soyadınız/).fill('Test Kişi');
      await page.getByRole('textbox', { name: /^Telefon/ }).fill('0532 000 00 00');
      await page.getByLabel(/İl \/ ilçe/).fill('Bursa');
      await page.getByRole('checkbox', { name: /KVKK/ }).check();
      await page.getByRole('button', { name: 'Talebi gönder' }).click();
      await expect(page.getByTestId('lead-success')).toBeVisible();
      await expectNoOverflow(page, `confirmation @ ${width}`);
      if (width === 320) await page.screenshot({ path: testInfo.outputPath('pre-analysis-confirmation-320.png'), fullPage: true });
    }
  });
});
