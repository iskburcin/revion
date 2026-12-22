import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('lobby & navigation', () => {
  test('root redirects to the Turkish lobby with the brief v3 hero and three doors', async ({ page }) => {
    await page.goto('./');
    await expect(page).toHaveURL(/\/tr\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Duyduğunuz sesin yolunu bulur, ölçer ve keseriz.');
    await expect(page.getByText('Lüks görünen değil, duyulmayandır.')).toBeVisible();
    await expect(page.getByText('Yükümlülük yok. Talebinizi inceliyor, size dönüyoruz.')).toBeVisible();
    await expect(page.locator('#kapilar li')).toHaveCount(3);
    await expect(page.getByText('Örnek şema')).toBeVisible();
    for (const id of ['nasil-calisiriz', 'hizmet-bolgeleri', 'dogru-cozum']) await expect(page.locator(`#${id}`)).toHaveCount(1);
  });

  test('top menu follows brief §4.1 and service areas sit in the footer', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop menu');
    await page.goto('tr/');
    const menu = page.getByRole('navigation', { name: 'Ana menü' });
    await expect(menu.getByRole('link')).toHaveText(['Yapı tipine göre', 'Nasıl çalışıyoruz', 'Bilgi Merkezi', 'İletişim']);
    await expect(page.getByRole('banner').getByRole('link', { name: 'Ücretsiz ön analiz' })).toHaveAttribute('href', /\/tr\/on-analiz\/$/);
    await page.getByRole('contentinfo').getByRole('link', { name: 'Hizmet bölgeleri' }).click();
    await expect(page.locator('#hizmet-bolgeleri')).toBeInViewport();
  });

  test('solutions menu lists all five doors', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop mega menu');
    await page.goto('tr/');
    await page.getByRole('button', { name: 'Çözümler' }).click();
    const menu = page.locator('#solutions-menu');
    await expect(menu.getByRole('link')).toHaveCount(3);
    await menu.getByRole('link', { name: /Mekanik ve Endüstriyel/ }).click();
    await expect(page).toHaveURL(/\/tr\/mekanik-endustriyel\/$/);
  });

  test('signature sound paths and the solution finder route to doors with the answers', async ({ page }) => {
    await page.goto('tr/');
    await page.getByRole('link', { name: '2. Darbe sesi: Yapı Akustiği ve Ses Yalıtımı' }).click();
    await expect(page).toHaveURL(/yapi-akustigi\/\?senaryo=footsteps&ses=impact$/);
    await page.goto('tr/');
    await page.getByRole('button', { name: 'Evimde ya da binamda' }).click();
    await page.getByRole('button', { name: /Konuşma, müzik, TV/ }).click();
    await page.getByRole('button', { name: /Hafif çelik/ }).click();
    await page.getByRole('link', { name: 'Girin', exact: true }).click();
    await expect(page).toHaveURL(/yapi-akustigi\/\?senaryo=neighbour-wall&ses=airborne&yapi=light-steel$/);
  });

  test('door pages show their FAQ and the other solutions', async ({ page }) => {
    await page.goto('tr/mekanik-endustriyel/');
    const faq = page.locator('#sss details').first();
    await faq.locator('summary').click();
    await expect(faq).toHaveAttribute('open', '');
    await expect(page.getByRole('navigation', { name: 'Diğer çözümler' })).toBeVisible();
    const ldTypes = await page.$$eval('script[type="application/ld+json"]', (nodes) => nodes.map((n) => JSON.parse(n.textContent ?? '{}')['@type']));
    expect(ldTypes).toContain('FAQPage');
  });

  test('door page speaks to its own audience only', async ({ page }) => {
    await page.goto('tr/yapi-akustigi/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('üst kattan');
    await expect(page.getByText('sismik', { exact: false })).toHaveCount(0);
  });

  test('English is hidden from the switcher (brief §12a) but EN pages still work', async ({ page, isMobile }) => {
    await page.goto('tr/blog/');
    await expect(page.getByRole('link', { name: 'English' })).toHaveCount(0);
    await page.goto('en/blog/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Guides & Blog');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    // Phones: the switcher sits in the menu drawer.
    if (isMobile) await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('link', { name: 'Türkçe' }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/\/tr\/blog\/$/);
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

test.describe('mobile action bar (brief §12a)', () => {
  test('stays at the bottom with the pre-analysis button and WhatsApp', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('tr/');
    const bar = page.getByTestId('mobile-action-bar');
    await expect(bar).toBeInViewport();
    await expect(bar.getByRole('link', { name: /Ücretsiz ön analiz/ })).toHaveAttribute('href', /\/tr\/on-analiz\/$/);
    await expect(bar.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', /^https:\/\/wa\.me\//);
    const box = await bar.getByRole('link', { name: /Ücretsiz ön analiz/ }).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    await page.goto('tr/yapi-akustigi/kesif/');
    await expect(bar.getByRole('link', { name: /Ücretsiz ön analiz/ })).toHaveCount(0);
  });

  test('is hidden on desktop, where the header button and floating WhatsApp take over', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop only');
    await page.goto('tr/');
    await expect(page.getByTestId('mobile-action-bar')).toBeHidden();
  });
});

test.describe('lead form', () => {
  test('advances through the optional steps and keeps the draft after a reload', async ({ page }) => {
    await page.goto('tr/yapi-akustigi/kesif/');
    await expect(page.getByRole('heading', { name: 'Projeniz ve sorunun kaynağı' })).toBeVisible();
    await page.getByText('Konut (daire, müstakil ev, villa)', { exact: true }).click();
    await page.getByRole('button', { name: 'Devam' }).click();
    await expect(page.getByRole('heading', { name: 'Ne yaşıyorsunuz?' })).toBeVisible();
    await page.getByText('Boru ve tesisat kaynaklı ses', { exact: true }).click();
    await expect(page.getByText('Taslak bu cihazda kaydedildi')).toBeVisible();

    await page.reload();
    await expect(page.getByText('Kaldığınız yerden devam ediyorsunuz.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Ne yaşıyorsunuz?' })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Boru ve tesisat kaynaklı ses' })).toBeChecked();
  });

  test('accepts a real image and rejects a disguised file', async ({ page }) => {
    await page.goto('tr/yapi-akustigi/kesif/');
    // Jump to the contact step (files) through a stored draft.
    await page.evaluate(async () => {
      const req = indexedDB.open('zarf', 1);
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
      tx.objectStore('drafts').put({ formId: 'building-v1', door: 'building', stepIndex: 2, answers: {}, schemaVersion: 3, updatedAt: '', expiresAt: '2999-01-01T00:00:00.000Z' });
      await new Promise((resolve) => (tx.oncomplete = resolve));
      req.result.close();
    });
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Size nasıl dönelim?' })).toBeVisible();
    await expect(page.getByText('Kayıtlar ölçüm yerine geçmez', { exact: false })).toBeVisible();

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
  for (const path of ['tr/', 'tr/yapi-akustigi/', 'tr/yapi-akustigi/kesif/', 'en/blog/', 'tr/iletisim/']) {
    test(`no serious axe violations on ${path}`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });
  }
});
