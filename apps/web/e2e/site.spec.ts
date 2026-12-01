import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('lobby & navigation', () => {
  test('root redirects to Turkish lobby with four doors, subtitle and disclaimer', async ({ page }) => {
    await page.goto('./');
    await expect(page).toHaveURL(/\/tr\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lüks görünen değil, duyulmayandır.');
    await expect(page.getByText('görünmeyen sistemlerde kurulur')).toBeVisible();
    await expect(page.getByText(/taahhüdü verilmez/)).toBeVisible();
    await expect(page.locator('#kapilar li')).toHaveCount(4);
  });

  test('solutions menu lists all four doors', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop mega menu');
    await page.goto('tr/');
    await page.getByRole('button', { name: 'Çözümler' }).click();
    const menu = page.locator('#solutions-menu');
    await expect(menu.getByRole('link')).toHaveCount(4);
    await menu.getByRole('link', { name: /Mekanik & Tesisat/ }).click();
    await expect(page).toHaveURL(/\/tr\/mekanik-tesisat\/$/);
  });

  test('building map hotspots and solution finder route to doors', async ({ page }) => {
    await page.goto('tr/');
    await page.getByRole('link', { name: 'Stüdyo & Endüstriyel Alanlar' }).first().click();
    await expect(page).toHaveURL(/ileri-muhendislik\/$/);
    await page.goto('tr/');
    await page.getByRole('button', { name: /İnşaatı süren bir projede/ }).click();
    await page.getByRole('link', { name: 'Bu kapıdan girin' }).click();
    await expect(page).toHaveURL(/proje-cozumleri\/kesif\/$/);
  });

  test('door pages show their FAQ and the other solutions', async ({ page }) => {
    await page.goto('tr/mekanik-tesisat/');
    const faq = page.locator('details').first();
    await faq.locator('summary').click();
    await expect(faq).toHaveAttribute('open', '');
    await expect(page.locator('#other-title')).toBeVisible();
    const ldTypes = await page.$$eval('script[type="application/ld+json"]', (nodes) => nodes.map((n) => JSON.parse(n.textContent ?? '{}')['@type']));
    expect(ldTypes).toContain('FAQPage');
  });

  test('door page speaks to its own audience only', async ({ page }) => {
    await page.goto('tr/ev-sahipleri/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('kaderiniz değil');
    await expect(page.getByText('sismik', { exact: false })).toHaveCount(0);
  });

  test('language switch keeps the page', async ({ page }) => {
    await page.goto('tr/blog/');
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(/\/en\/blog\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Guides & Blog');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('theme toggle switches to dark mode and persists', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('tr/');
    await page.getByRole('button', { name: 'Koyu tema' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });

  test('every page ships a hashed CSP without unsafe-inline scripts', async ({ page }) => {
    await page.goto('tr/iletisim/');
    const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
    expect(csp).toContain("default-src 'self'");
    expect(csp?.split('; ').find((d) => d.startsWith('script-src'))).not.toContain('unsafe-inline');
  });

  test('Google Maps is click-to-load', async ({ page }) => {
    const googleRequests: string[] = [];
    page.on('request', (r) => r.url().includes('google.com') && googleRequests.push(r.url()));
    await page.goto('tr/iletisim/');
    expect(googleRequests).toHaveLength(0);
    await page.getByRole('button', { name: 'Haritayı göster' }).click();
    await expect(page.locator('iframe[title*="Google"]')).toBeVisible();
  });
});

test.describe('lead form', () => {
  test('validates, advances and keeps the draft after a reload', async ({ page }) => {
    await page.goto('tr/ev-sahipleri/kesif/');
    await page.getByRole('button', { name: 'Devam' }).click();
    await expect(page.getByRole('alert').first()).toHaveText('Bu alan zorunlu');

    await page.getByText('Yatak odası').click();
    await page.getByRole('button', { name: 'Devam' }).click();
    await expect(page.getByRole('heading', { name: 'Ses nereden geliyor?' })).toBeVisible();
    await page.getByText('Tavan (üst kat)').click();
    await expect(page.getByText('Taslak bu cihazda kaydedildi')).toBeVisible();

    await page.reload();
    await expect(page.getByText('Kaldığınız yerden devam ediyorsunuz.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Ses nereden geliyor?' })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: /Tavan/ })).toBeChecked();
  });

  test('accepts a real image and rejects a disguised file', async ({ page }) => {
    await page.goto('tr/ev-sahipleri/kesif/');
    // Jump to the evidence step through a stored draft.
    await page.evaluate(async () => {
      const req = indexedDB.open('revion', 1);
      await new Promise((resolve) => {
        req.onupgradeneeded = () => {
          const db = req.result;
          db.createObjectStore('drafts', { keyPath: 'formId' }).createIndex('byExpiresAt', 'expiresAt');
          db.createObjectStore('draftFiles', { keyPath: 'key' }).createIndex('byOwner', 'owner');
          db.createObjectStore('outbox', { keyPath: 'id' }).createIndex('byCreatedAt', 'createdAt');
        };
        req.onsuccess = resolve;
      });
      const tx = req.result.transaction('drafts', 'readwrite');
      tx.objectStore('drafts').put({ formId: 'homeowners-v1', door: 'homeowners', stepIndex: 4, answers: {}, schemaVersion: 1, updatedAt: '', expiresAt: '2999-01-01T00:00:00.000Z' });
      await new Promise((resolve) => (tx.oncomplete = resolve));
      req.result.close();
    });
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Fotoğraf, video ve belgeler' })).toBeVisible();

    const png = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8cfc0f01f0005000201a5f6a1d40000000049454e44ae426082', 'hex');
    await page.locator('input[type=file]').setInputFiles([
      { name: 'oda.png', mimeType: 'image/png', buffer: png },
      { name: 'virus.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('<html><script>alert(1)</script>') },
    ]);
    await expect(page.getByText('oda.png')).toBeVisible();
    await expect(page.getByText('virus.jpg: Dosya içeriği tanınmadı')).toBeVisible();

    await page.reload();
    await expect(page.getByText('oda.png')).toBeVisible();
  });
});

test.describe('accessibility', () => {
  for (const path of ['tr/', 'tr/ev-sahipleri/', 'tr/ev-sahipleri/kesif/', 'en/blog/', 'tr/iletisim/']) {
    test(`no serious axe violations on ${path}`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });
  }
});
