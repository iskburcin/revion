import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InMemoryStorageProvider } from '@zarf/storage';
import { localize, NOISE_TYPES, type DoorId, type FormDefinition, type NoiseType } from '@zarf/schemas';
import messages from '../messages/tr.json';
import { PreAnalysisForm, type PreAnalysisDoor } from '@/components/forms/pre-analysis-form';
import { getContent } from '@/lib/content/static-repository';
import { buildSubmission } from '@/lib/leads/lead-service';
import { probeMediaDuration } from '@/lib/media-duration';
import { MemoryDraftStore } from '@/lib/offline/draft-store';
import { setClientServices, type ClientServices } from '@/lib/services';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const content = getContent();
const doors: PreAnalysisDoor[] = content.listDoors().map((d) => ({
  id: d.id,
  slug: d.slug,
  label: d.label.tr,
  icon: d.icon,
  scenarioIds: d.problems.map((p) => p.id),
}));
const forms = Object.fromEntries(content.listDoors().map((d) => [d.id, content.getForm(d.formId)])) as Record<DoorId, FormDefinition>;

const { scenarioAnswers, notes: rawNotes } = content.getPreAssessmentContent();
const notes = Object.fromEntries(NOISE_TYPES.map((id) => [id, localize(rawNotes[id], 'tr')])) as Record<NoiseType, string>;
const WHATSAPP = content.getSiteConfig().contact.whatsapp;

function renderForm(fixedDoor?: DoorId) {
  return render(
    <NextIntlClientProvider locale="tr" messages={messages}>
      <PreAnalysisForm
        doors={doors}
        forms={forms}
        fixedDoor={fixedDoor}
        scenarioAnswers={scenarioAnswers}
        notes={notes}
        whatsapp={WHATSAPP}
        phone="+90 542 456 54 82"
        successExtra={<a href="/bilgi-merkezi/#x">İlgili soru</a>}
      />
    </NextIntlClientProvider>,
  );
}

function memoryServices(status: 'queued' | 'sent' = 'queued'): ClientServices {
  return {
    drafts: new MemoryDraftStore(),
    files: new InMemoryStorageProvider(),
    leads: {
      submit: vi.fn(async (input) => {
        buildSubmission(input, new Date());
        return { reference: 'ZA-261220-ABCD', status };
      }),
    },
    persistent: false,
  };
}

const next = () => userEvent.click(screen.getByRole('button', { name: /devam/i }));

afterEach(() => {
  window.history.replaceState(null, '', '/');
  setClientServices(undefined);
});

describe('<PreAnalysisForm> (shared form, both entry points)', () => {
  it('asks for the project type first, then opens that door’s form and lets the visitor change it', async () => {
    renderForm();
    expect(screen.getByRole('heading', { name: 'Proje türü: hangi alanda destek istiyorsunuz?' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /mekanik/i }));
    expect(await screen.findByRole('heading', { name: 'Projeniz ve sorunun kaynağı' })).toBeInTheDocument();
    expect(screen.getByTestId('chosen-door')).toHaveTextContent(/proje türü: mekanik/i);
    expect(window.location.search).toBe(`?kapi=${content.getDoor('mechanical').slug}`);
    expect(screen.getByRole('radio', { name: /teknik hacim/i })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /değiştir/i }));
    expect(screen.getByTestId('door-picker')).toBeInTheDocument();
    expect(window.location.search).toBe('');
  });

  it('opens the door named in ?kapi= and pre-fills stages 1–2 from ?senaryo=&ses=', async () => {
    window.history.replaceState(null, '', `/?kapi=${content.getDoor('building').slug}&senaryo=footsteps&yapi=light-steel&ses=impact`);
    renderForm();
    await waitFor(() => expect(screen.getByRole('radio', { name: /^konut/i })).toBeChecked());
    expect(screen.getByRole('radio', { name: /darbe ve ayak sesi/i })).toBeChecked();
    await next();
    expect(await screen.findByRole('checkbox', { name: 'Üst kattan gelen darbe sesi' })).toBeChecked();
  });

  it('lets ?ses= win over the scenario and prunes symptoms that no longer fit', async () => {
    window.history.replaceState(null, '', `/?kapi=${content.getDoor('building').slug}&senaryo=footsteps&ses=airborne`);
    renderForm();
    await waitFor(() => expect(screen.getByRole('radio', { name: /havadan gelen ses/i })).toBeChecked());
    await next();
    await screen.findByRole('heading', { name: 'Ne yaşıyorsunuz?' });
    expect(screen.queryByRole('checkbox', { name: 'Üst kattan gelen darbe sesi' })).toBeNull();
    expect(screen.getAllByRole('checkbox').filter((c) => (c as HTMLInputElement).checked)).toHaveLength(0);
  });

  it('on a door page (/<door>/kesif) fixes the door and drops unknown query values', async () => {
    window.history.replaceState(null, '', '/?senaryo=<script>&yapi=unknown&ses=loud');
    renderForm('building');
    await screen.findByRole('heading', { name: 'Projeniz ve sorunun kaynağı' });
    expect(screen.queryByTestId('door-picker')).toBeNull();
    // Project type is shown, but cannot be changed on a door page.
    expect(screen.getByTestId('chosen-door')).toHaveTextContent(/proje türü/i);
    expect(screen.queryByRole('button', { name: /değiştir/i })).toBeNull();
    expect(screen.getAllByRole('radio').filter((r) => (r as HTMLInputElement).checked)).toHaveLength(0);
  });
});

describe('result screen and WhatsApp hand-off (ADR-0023)', { timeout: 20_000 }, () => {
  async function completeForm() {
    window.history.replaceState(null, '', '/?senaryo=booster-pump');
    renderForm('mechanical');
    await waitFor(() => expect(screen.getByRole('radio', { name: /teknik hacim/i })).toBeChecked());
    await next();
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Boru ve tesisat kaynaklı ses' }));
    await next();
    await screen.findByRole('heading', { name: 'Size nasıl dönelim?' });
    await userEvent.type(screen.getByRole('textbox', { name: /^ad soyad/i }), 'Ayşe Yılmaz');
    await userEvent.type(screen.getByRole('textbox', { name: /^telefon/i }), '0532 123 45 67');
    await userEvent.type(screen.getByRole('textbox', { name: /^e-posta/i }), 'ayse@example.com');
    await userEvent.type(screen.getByRole('textbox', { name: /ilçe/i }), 'Bursa / Karacabey');
    await userEvent.type(screen.getByRole('spinbutton', { name: /yaklaşık alan/i }), '250');
    await userEvent.type(screen.getByRole('textbox', { name: /açıklama/i }), 'Adresim Atatürk Cd. 5');
    await userEvent.click(screen.getByRole('checkbox', { name: /okudum ve anladım/i }));
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));
    return screen.findByTestId('lead-success');
  }

  it('summarises the answers, adds a non-binding note and prefills WhatsApp without PII', async () => {
    setClientServices(memoryServices('queued'));
    await completeForm();
    expect(screen.getByRole('heading', { name: 'Ön değerlendirme özetiniz hazır' })).toBeInTheDocument();
    expect(screen.getByTestId('lead-reference')).toHaveTextContent('Referans: ZA-261220-ABCD');
    expect(screen.getByTestId('lead-disclaimer')).toHaveTextContent(
      'Bu bir ön değerlendirmedir; bağlayıcı teşhis, teklif veya garanti değildir.',
    );
    const summary = screen.getByTestId('lead-summary');
    expect(summary).toHaveTextContent(/Proje türü\s*Mekanik/);
    expect(summary).toHaveTextContent('Teknik hacim (hidrofor, pompa, jeneratör, makine dairesi)');
    expect(summary).toHaveTextContent('Hidrofor, pompa veya makine titreşimi, Boru ve tesisat kaynaklı ses');
    expect(summary).toHaveTextContent('250 m²');
    expect(summary).not.toHaveTextContent(/Ayşe|0532|ayse@|Atatürk/);
    expect(screen.getByText(notes.machine)).toBeInTheDocument();

    const link = screen.getByRole('link', { name: 'Özeti WhatsApp ile gönder' });
    const url = new URL(link.getAttribute('href')!);
    expect(url.origin + url.pathname).toBe(`https://wa.me/${WHATSAPP}`);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    const text = url.searchParams.get('text')!;
    expect(text.split('\n')).toEqual([
      'Merhaba ZARF Akustik, web sitesinden ön değerlendirme talebi gönderiyorum.',
      '',
      'Referans: ZA-261220-ABCD',
      `Proje türü: ${doors.find((d) => d.id === 'mechanical')!.label}`,
      'Mekân veya tesis türü: Teknik hacim (hidrofor, pompa, jeneratör, makine dairesi)',
      'Sorunun kaynağı: Makine, pompa veya tesisat (titreşim, uğultu)',
      'Belirti: Hidrofor, pompa veya makine titreşimi, Boru ve tesisat kaynaklı ses',
      'İl / ilçe: Bursa / Karacabey',
      'Yaklaşık alan: 250 m²',
      '',
      'Kısa bir açıklamayı da buraya yazabilirim.',
    ]);
    expect(text).not.toMatch(/Ayşe|Yılmaz|0532|ayse@example\.com|Atatürk/);
    expect(screen.getByRole('link', { name: 'İlgili soru' })).toBeInTheDocument();
    expect(screen.getByTestId('call-alternative')).toHaveAttribute('href', 'tel:+905424565482');

    await userEvent.click(screen.getByRole('button', { name: 'Yeni talep oluştur' }));
    expect(await screen.findByRole('heading', { name: 'Projeniz ve sorunun kaynağı' })).toBeInTheDocument();
  });

  it('with the API on, confirms receipt and still offers WhatsApp', async () => {
    setClientServices(memoryServices('sent'));
    await completeForm();
    expect(screen.getByRole('heading', { name: 'Talebiniz alındı' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Özeti WhatsApp ile gönder' })).toHaveAttribute('href', expect.stringMatching(/^https:\/\/wa\.me\//));
  });
});

describe('probeMediaDuration', () => {
  it('only reads audio and video files', async () => {
    expect(await probeMediaDuration(new File(['x'], 'a.png', { type: 'image/png' }), 'image')).toBeNull();
  });
});
