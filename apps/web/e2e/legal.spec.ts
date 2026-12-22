import { expect, test } from '@playwright/test';

/** Z7 (ADR-0024): nine corporate/legal pages, footer "Kurumsal" column, payment badges hidden. */
const PAGES = [
  ['hakkimizda', 'Hakkımızda ve Firma Künyesi'],
  ['iletisim', 'İletişim'],
  ['hizmet-ve-odeme-sureci', 'Hizmet ve Ödeme Süreci'],
  ['mesafeli-hizmet-sozlesmesi', 'Mesafeli Hizmet Sözleşmesi'],
  ['on-bilgilendirme-formu', 'Ön Bilgilendirme Formu'],
  ['iptal-iade-cayma', 'İptal, İade ve Cayma Koşulları'],
  ['kvkk', 'KVKK Aydınlatma Metni'],
  ['gizlilik', 'Gizlilik Politikası'],
  ['cerez-politikasi', 'Çerez Politikası'],
] as const;

test.describe('corporate and legal pages', () => {
  for (const [slug, title] of PAGES) {
    test(`/${slug}/ has one H1, a draft notice and noindex`, async ({ page }) => {
      await page.goto(`tr/${slug}/`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
      await expect(page.getByTestId('legal-draft-notice')).toContainText('Taslak — hukuki inceleme bekleniyor');
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await expect(page.locator('main')).not.toContainText('TODO');
    });
  }

  test('the footer links every corporate page and hides the payment badges', async ({ page }) => {
    await page.goto('tr/');
    const column = page.getByTestId('footer-corporate');
    for (const [slug] of PAGES) await expect(column.locator(`a[href$="/tr/${slug}/"]`)).toHaveCount(1);
    await expect(page.getByTestId('footer-company')).toContainText('Karacabey Vergi Dairesi');
    await expect(page.getByTestId('payment-badges')).toHaveCount(0);
    await expect(page.locator('footer')).not.toContainText(/Visa|Troy|taksit/i);
  });

  test('footer links open the pages', async ({ page }) => {
    await page.goto('tr/');
    await page.getByTestId('footer-corporate').getByRole('link', { name: 'Mesafeli Hizmet Sözleşmesi' }).click();
    await expect(page).toHaveURL(/\/tr\/mesafeli-hizmet-sozlesmesi\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mesafeli Hizmet Sözleşmesi');
  });

  test('the company register shows the identity and a pending VKN', async ({ page }) => {
    await page.goto('tr/hakkimizda/');
    const register = page.getByTestId('company-register');
    await expect(register).toContainText('Doğukan Işık — ZARF Akustik');
    await expect(register).toContainText('Eklenecek');
  });

  test('the KVKK page keeps the "delete my data" control', async ({ page }) => {
    await page.goto('tr/kvkk/');
    await expect(page.getByRole('button', { name: /Verilerimi bu cihazdan sil/ })).toBeVisible();
  });

  test('the browser keeps only what the cookie policy lists', async ({ page, context }) => {
    await page.goto('tr/on-analiz/');
    await page.goto('en/');
    await page.goto('tr/cerez-politikasi/');
    const policy = await page.locator('main').innerText();
    // No cookies at all: neither ours nor the locale cookie of the i18n library.
    expect(await context.cookies()).toEqual([]);
    const keys = await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]);
    for (const key of keys) expect(policy, `undeclared storage key "${key}"`).toContain(key);
    expect(policy).toContain('theme');
    const databases = await page.evaluate(async () => (await indexedDB.databases()).map((d) => d.name));
    expect(databases.filter((name) => name !== 'zarf')).toEqual([]);
  });
});
