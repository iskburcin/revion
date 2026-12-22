import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('home & navigation', () => {
  test('root redirects to the Turkish home page with the brief §6.1 hero and the home sections', async ({ page }) => {
    await page.goto('./');
    await expect(page).toHaveURL(/\/tr\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ses ve titreşim problemlerine, kaynağından yapıya uzanan sistem çözümleri.');
    await expect(page.getByRole('main').getByRole('link', { name: 'Projenizi Değerlendirelim' }).first()).toHaveAttribute('href', /\/tr\/on-analiz\/$/);
    await expect(page.getByRole('main').getByRole('link', { name: 'WhatsApp ile İletişime Geçin' }).first()).toHaveAttribute('href', /^https:\/\/wa\.me\//);
    // Three service areas on the first screen, Mekanik ve Endüstriyel first.
    const areas = page.getByRole('navigation', { name: 'Hizmet alanları' }).getByRole('link');
    await expect(areas).toHaveCount(3);
    await expect(areas.first()).toContainText('Mekanik ve Endüstriyel Akustik');
    for (const id of ['hizmetler', 'nasil-calisiyoruz', 'ornek-senaryolar', 'teknik-karsilastirma', 'sss', 'hizmet-bolgeleri']) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    await expect(page.locator('#nasil-calisiyoruz ol > li')).toHaveCount(7);
    await expect(page.locator('#ornek-senaryolar').getByText('Örnek senaryo', { exact: true })).toHaveCount(3);
    // Brand doc §3: no accreditation body is named while trust.turkakPartner is unset.
    await expect(page.getByText(/TÜRKAK/)).toHaveCount(0);
  });

  test('top menu follows the ZARF IA and service areas sit in the footer', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop menu');
    await page.goto('tr/');
    const menu = page.getByRole('navigation', { name: 'Ana menü' });
    await expect(menu.getByRole('link')).toHaveText(['Nasıl çalışıyoruz', 'Bilgi Merkezi', 'İletişim']);
    await expect(page.getByRole('banner').getByRole('link', { name: 'Ön Değerlendirme Talep Et' })).toHaveAttribute('href', /\/tr\/on-analiz\/$/);
    await menu.getByRole('link', { name: 'Nasıl çalışıyoruz' }).click();
    await expect(page).toHaveURL(/\/tr\/nasil-calisiyoruz\/$/);
    await page.getByRole('contentinfo').getByRole('link', { name: 'Hizmet bölgesi' }).click();
    await expect(page).toHaveURL(/\/tr\/hizmet-bolgesi\/$/);
    await expect(page.locator('[data-level]')).toHaveCount(3);
  });

  test('services menu lists the three doors with their sub-items', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop dropdown');
    await page.goto('tr/');
    await page.getByRole('button', { name: 'Hizmetler' }).click();
    const menu = page.locator('#services-menu');
    await expect(menu.getByRole('link')).toHaveCount(4);
    await expect(menu.getByRole('link', { name: /Teknik sistemler/ })).toHaveAttribute('href', /\/tr\/teknik-sistemler\/$/);
    await expect(menu.getByText('Hidrofor ve pompa odaları')).toBeVisible();
    await menu.getByRole('link', { name: /Mekanik ve Endüstriyel/ }).click();
    await expect(page).toHaveURL(/\/tr\/mekanik-endustriyel\/$/);
  });

  test('service blocks link to their door pages', async ({ page }) => {
    await page.goto('tr/');
    await page.getByRole('link', { name: 'Yapı Akustiği ve Ses Yalıtımı: hizmeti inceleyin' }).click();
    await expect(page).toHaveURL(/\/tr\/yapi-akustigi\/$/);
  });

  test('door pages show their FAQ and the other solutions', async ({ page }) => {
    await page.goto('tr/mekanik-endustriyel/');
    const faq = page.locator('#sss details').first();
    await faq.locator('summary').click();
    await expect(faq).toHaveAttribute('open', '');
    await expect(page.getByRole('navigation', { name: 'Diğer hizmetler' })).toBeVisible();
    const ldTypes = await page.$$eval('script[type="application/ld+json"]', (nodes) => nodes.map((n) => JSON.parse(n.textContent ?? '{}')['@type']));
    expect(ldTypes).toContain('FAQPage');
  });

  test('door page speaks to its own audience only', async ({ page }) => {
    await page.goto('tr/yapi-akustigi/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('üst kattan');
    await expect(page.getByText('sismik', { exact: false })).toHaveCount(0);
  });

  test('English is hidden from the switcher (brief §12a) but EN pages still work', async ({ page, isMobile }) => {
    await page.goto('tr/sss/');
    await expect(page.getByRole('link', { name: 'English' })).toHaveCount(0);
    await page.goto('en/sss/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Frequently asked questions');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    // Phones: the switcher sits in the menu drawer.
    if (isMobile) await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('link', { name: 'Türkçe' }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/\/tr\/sss\/$/);
  });

  test('theme toggle switches to dark mode and persists', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('tr/');
    await page.getByRole('button', { name: 'Koyu tema' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });

  for (const path of ['tr/', 'tr/yapi-akustigi/kesif/']) {
    test(`${path} runs without a CSP violation`, async ({ page }) => {
      await page.addInitScript(() => {
        const seen: string[] = ((window as unknown as { cspSeen: string[] }).cspSeen = []);
        addEventListener('securitypolicyviolation', (e) => seen.push(`${e.violatedDirective} ${e.blockedURI}`));
      });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      expect(await page.evaluate(() => (window as unknown as { cspSeen: string[] }).cspSeen)).toEqual([]);
    });
  }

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

test.describe('mobile action bar (brief §8, ADR-0022)', () => {
  test('stays at the bottom with the pre-assessment button and WhatsApp, and leaves form pages alone', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('tr/');
    const bar = page.getByTestId('mobile-action-bar');
    await expect(bar).toBeInViewport();
    await expect(bar.getByRole('link', { name: /Ön Değerlendirme Talep Et/ })).toHaveAttribute('href', /\/tr\/on-analiz\/$/);
    await expect(bar.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', /^https:\/\/wa\.me\//);
    const box = await bar.getByRole('link', { name: /Ön Değerlendirme Talep Et/ }).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    await page.goto('tr/yapi-akustigi/kesif/');
    await expect(bar).toHaveCount(0);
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
  for (const path of ['tr/', 'tr/mekanik-endustriyel/', 'tr/yapi-akustigi/', 'tr/ticari-ozel-mekan/', 'tr/teknik-sistemler/', 'tr/nasil-calisiyoruz/', 'tr/yapi-akustigi/kesif/', 'tr/iletisim/', 'tr/bilgi-merkezi/', 'tr/bilgi-merkezi/db-dba-dbc-farklari/', 'en/bilgi-merkezi/kutle-yay-kutle-sistemi/', 'tr/sss/', 'tr/hizmet-bolgesi/']) {
    test(`no serious axe violations on ${path}`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });
  }
});
