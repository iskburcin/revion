import { expect, test, type Page } from '@playwright/test';

/**
 * Module Z5: the shared 3-stage pre-assessment form ("Ön değerlendirme", brief §6.6,
 * brand doc §5.7; ADR-0018, ADR-0023): stages, prefill, result screen and WhatsApp hand-off.
 */

const WIDTHS = [320, 375, 768, 1024, 1440] as const;
const WHATSAPP = '905424565482';

/** Option cards hide the native input (sr-only); click the card like a visitor does. */
const card = (page: Page, name: string, role: 'radio' | 'checkbox' = 'radio') =>
  page.locator('label').filter({ has: page.getByRole(role, { name, exact: true }) });

/** Rows left in the browser database, per store (ADR-0028: a submitted lead leaves none). */
const storedRows = (page: Page) =>
  page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open('zarf');
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const count = (store: string) =>
      new Promise<number>((resolve) => {
        const request = db.transaction(store).objectStore(store).count();
        request.onsuccess = () => resolve(request.result);
      });
    const rows = await Promise.all([...db.objectStoreNames].map(async (store) => [store, await count(store)] as const));
    db.close();
    return Object.fromEntries(rows);
  });

async function expectNoOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `${label} overflows by ${overflow}px`).toBeLessThanOrEqual(0);
}

/** The prefilled WhatsApp text of the result screen, line by line. */
async function whatsappLines(page: Page) {
  const href = await page.getByTestId('whatsapp-handoff').getAttribute('href');
  const url = new URL(href ?? '');
  expect(`${url.origin}${url.pathname}`).toBe(`https://wa.me/${WHATSAPP}`);
  return (url.searchParams.get('text') ?? '').split('\n');
}

test.describe('pre-assessment form', () => {
  test('/on-analiz asks for the project type first, then the three stages', async ({ page }) => {
    await page.goto('tr/on-analiz/?yapi=light-steel');
    await expect(page.getByRole('heading', { name: 'Proje türü: hangi alanda destek istiyorsunuz?' })).toBeVisible();
    await page.getByTestId('door-picker').getByRole('button', { name: /Yapı Akustiği/ }).click();
    await expect(page).toHaveURL(/kapi=yapi-akustigi/);
    await expect(page.getByTestId('chosen-door')).toContainText('Proje türü');
    await expect(page.getByRole('heading', { name: 'Projeniz ve sorunun kaynağı' })).toBeVisible();
    await expect(page.getByRole('group', { name: /Mekân veya tesis türü/ })).toBeVisible();
    await expect(page.getByRole('group', { name: /Sorunun kaynağı/ })).toBeVisible();
    // ?yapi= is no longer asked (ADR-0023): nothing is pre-selected.
    await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
    await expect(page.getByTestId('pre-analysis-funnel')).toBeVisible();
  });

  test('a door page CTA carries the scenario and source into the form (prefill)', async ({ page }) => {
    await page.goto('tr/yapi-akustigi/?senaryo=footsteps&ses=impact');
    const cta = page.locator('main a[href*="/yapi-akustigi/kesif"]').first();
    await expect(cta).toHaveAttribute('href', /ses=impact/);
    await cta.click();
    await expect(page).toHaveURL(/\/yapi-akustigi\/kesif\/?\?senaryo=footsteps.*ses=impact/);
    await expect(page.getByRole('radio', { name: 'Konut (daire, müstakil ev, villa)' })).toBeChecked();
    await expect(page.getByRole('radio', { name: 'Darbe ve ayak sesi (üst kat, zemin)' })).toBeChecked();
    await page.getByRole('button', { name: 'Devam' }).click();
    await expect(page.getByRole('heading', { name: 'Ne yaşıyorsunuz?' })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Üst kattan gelen darbe sesi' })).toBeChecked();
    // Stage-2 options follow the source: speech/TV is not offered for impact noise.
    await expect(page.getByRole('checkbox', { name: 'Komşu konuşma ve televizyon sesi' })).toHaveCount(0);
  });

  test('happy path (tr): result summary, disclaimer and a WhatsApp message without PII', async ({ page }) => {
    await page.goto('tr/mekanik-endustriyel/kesif/?senaryo=booster-pump');
    await expect(page.getByRole('radio', { name: /^Teknik hacim/ })).toBeChecked();
    await page.getByRole('button', { name: 'Devam' }).click();
    await card(page, 'Boru ve tesisat kaynaklı ses', 'checkbox').click();
    await page.getByRole('button', { name: 'Devam' }).click();
    await expect(page.getByRole('heading', { name: 'Size nasıl dönelim?' })).toBeVisible();

    await page.getByRole('button', { name: 'Talebi gönder' }).click();
    await expect(page.getByText('Bu alan zorunlu')).toHaveCount(3);

    await page.getByRole('textbox', { name: /^Ad soyad/ }).fill('Test Kişi');
    await page.getByRole('textbox', { name: /^Telefon/ }).fill('0532 000 00 00');
    await page.getByRole('textbox', { name: /^E-posta/ }).fill('test@example.com');
    await page.getByRole('textbox', { name: /İl \/ ilçe/ }).fill('Bursa / Karacabey');
    await page.getByRole('spinbutton', { name: /Yaklaşık alan/ }).fill('250');
    await page.getByRole('textbox', { name: /açıklaması/ }).fill('Adresim Atatürk Cd. 5');
    await expect(page.getByRole('link', { name: 'KVKK Aydınlatma Metni’ni okuyun' })).toHaveAttribute('href', /\/tr\/kvkk\/?$/);
    await page.getByRole('checkbox', { name: /okudum ve anladım/ }).check();
    await page.getByRole('button', { name: 'Talebi gönder' }).click();

    const result = page.getByTestId('lead-success');
    await expect(result).toBeVisible();
    await expect(result.getByRole('heading', { name: 'Ön değerlendirme özetiniz hazır' })).toBeVisible();
    await expect(page.getByTestId('lead-disclaimer')).toContainText(
      'Bu bir ön değerlendirmedir; bağlayıcı teşhis, teklif veya garanti değildir.',
    );
    const summary = page.getByTestId('lead-summary');
    await expect(summary).toContainText('Mekanik ve Endüstriyel Akustik');
    await expect(summary).toContainText('Hidrofor, pompa veya makine titreşimi, Boru ve tesisat kaynaklı ses');
    await expect(summary).not.toContainText('Test Kişi');

    const lines = await whatsappLines(page);
    expect(lines[0]).toBe('Merhaba ZARF Akustik, web sitesinden ön değerlendirme talebi gönderiyorum.');
    expect(lines).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/^Referans: ZA-\d{6}-[A-Z2-9]{4}$/),
        'Proje türü: Mekanik ve Endüstriyel Akustik',
        'Mekân veya tesis türü: Teknik hacim (hidrofor, pompa, jeneratör, makine dairesi)',
        'Sorunun kaynağı: Makine, pompa veya tesisat (titreşim, uğultu)',
        'Belirti: Hidrofor, pompa veya makine titreşimi, Boru ve tesisat kaynaklı ses',
        'İl / ilçe: Bursa / Karacabey',
        'Yaklaşık alan: 250 m²',
      ]),
    );
    const text = lines.join('\n');
    for (const pii of ['Test Kişi', '0532', 'test@example.com', 'Atatürk']) expect(text).not.toContain(pii);
    await expect(page.getByTestId('whatsapp-handoff')).toHaveAttribute('target', '_blank');
    await expect(result.getByRole('link', { name: /ses ölçümü/i })).toHaveAttribute('href', /bilgi-merkezi\/akredite-akustik-olcum-sureci\/#ses-olcumu-nasil-yapilir$/);
    // Nothing of the submitted lead stays on the device, also after the save debounce.
    await page.waitForTimeout(600);
    expect(await storedRows(page)).toEqual({ drafts: 0, draftFiles: 0, outbox: 0 });
    // No answer ever lands in the page URL.
    expect(page.url()).not.toMatch(/Test|0532|example|Karacabey/);
  });

  test('happy path (en): English stages and WhatsApp message', async ({ page }) => {
    await page.goto('en/on-analiz/?kapi=ticari-ozel-mekan&senaryo=restaurant-bar');
    await expect(page.getByRole('heading', { name: 'Your project and the source of the problem' })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Restaurant, café, bar or hotel' })).toBeChecked();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('checkbox', { name: 'Echo, ringing or bass music' })).toBeChecked();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('textbox', { name: /^Full name/ }).fill('Test Person');
    await page.getByRole('textbox', { name: /^Phone/ }).fill('+90 532 000 00 00');
    await page.getByRole('textbox', { name: /City \/ district/ }).fill('Bursa');
    await page.getByRole('checkbox', { name: /read and understood/ }).check();
    await page.getByRole('button', { name: 'Send request' }).click();

    await expect(page.getByRole('heading', { name: 'Your preliminary assessment summary is ready' })).toBeVisible();
    await expect(page.getByTestId('lead-disclaimer')).toContainText('not a binding diagnosis, quotation or guarantee');
    const lines = await whatsappLines(page);
    expect(lines[0]).toBe('Hello ZARF Akustik, I am sending a preliminary assessment request from your website.');
    expect(lines).toEqual(expect.arrayContaining(['Space or facility type: Restaurant, café, bar or hotel', 'Symptom: Echo, ringing or bass music', 'City / district: Bursa']));
    expect(lines.join('\n')).not.toMatch(/Test Person|532/);
  });

  test('every stage and the result fit at 320–1440 px, with sticky 44 px actions (CLAUDE.md rule 11)', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'widths are set explicitly');
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 700 });
      await page.goto('tr/on-analiz/');
      await expectNoOverflow(page, `picker @ ${width}`);
      await page.getByTestId('door-picker').getByRole('button', { name: /Ticari/ }).click();
      for (const step of ['Projeniz ve sorunun kaynağı', 'Ne yaşıyorsunuz?', 'Size nasıl dönelim?']) {
        await expect(page.getByRole('heading', { name: step })).toBeVisible();
        await expectNoOverflow(page, `${step} @ ${width}`);
        const last = step === 'Size nasıl dönelim?';
        const action = page.getByRole('button', { name: last ? 'Talebi gönder' : 'Devam' });
        // Sticky: with the step heading at the top (where step navigation puts focus), the
        // primary action is on screen without scrolling to the end of the step…
        await page.getByRole('heading', { name: step }).evaluate((el) => el.scrollIntoView({ block: 'start' }));
        await expect(action).toBeInViewport();
        const box = await action.boundingBox();
        expect(box?.height ?? 0, `button height @ ${width}`).toBeGreaterThanOrEqual(44);
        // …and never under the mobile action bar.
        const bar = page.getByTestId('mobile-action-bar');
        if (await bar.isVisible()) {
          const barBox = await bar.boundingBox();
          expect((box?.y ?? 0) + (box?.height ?? 0), `actions under the bar @ ${width}`).toBeLessThanOrEqual((barBox?.y ?? 0) + 1);
        }
        if (!last) await action.click();
      }
      await page.getByRole('textbox', { name: /^Ad soyad/ }).fill('Test Kişi');
      await page.getByRole('textbox', { name: /^Telefon/ }).fill('0532 000 00 00');
      await page.getByRole('textbox', { name: /İl \/ ilçe/ }).fill('Bursa');
      await page.getByRole('checkbox', { name: /okudum ve anladım/ }).check();
      await page.getByRole('button', { name: 'Talebi gönder' }).click();
      await expect(page.getByTestId('lead-success')).toBeVisible();
      await expectNoOverflow(page, `result @ ${width}`);
      const wa = await page.getByTestId('whatsapp-handoff').boundingBox();
      expect(wa?.height ?? 0, `WhatsApp button @ ${width}`).toBeGreaterThanOrEqual(44);
      if (width === 320) await page.screenshot({ path: testInfo.outputPath('pre-assessment-result-320.png'), fullPage: true });
    }
  });
});
