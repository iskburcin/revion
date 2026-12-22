import { InMemoryStorageProvider } from '@zarf/storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import messages from '../messages/tr.json';
import { LeadStepper, type LeadStepperProps } from '@/components/forms/lead-stepper';
import { getContent } from '@/lib/content/static-repository';
import { buildSubmission, createReference } from '@/lib/leads/lead-service';
import { MemoryDraftStore } from '@/lib/offline/draft-store';
import type { PersistencePolicy } from '@/lib/offline/persistence-policy';
import type { ClientServices } from '@/lib/services';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const form = getContent().getForm('building-v1');
const policy: PersistencePolicy = { draftsEnabled: true, persistPii: false, ttlDays: 30 };

function makeServices(): ClientServices {
  return {
    drafts: new MemoryDraftStore(),
    files: new InMemoryStorageProvider(),
    leads: {
      submit: vi.fn(async (input) => {
        buildSubmission(input, new Date());
        return { reference: createReference(new Date('2026-11-27T00:00:00Z'), () => 0), status: 'queued' as const };
      }),
    },
    persistent: false,
  };
}

function renderStepper(services: ClientServices, props: Partial<LeadStepperProps> = {}) {
  return render(
    <NextIntlClientProvider locale="tr" messages={messages}>
      <div data-door="building">
        <LeadStepper form={form} services={services} policy={policy} {...props} />
      </div>
    </NextIntlClientProvider>,
  );
}

const next = () => userEvent.click(screen.getByRole('button', { name: /devam/i }));
const draft = (stepIndex: number, answers: Record<string, unknown> = {}) => ({
  formId: form.id,
  door: 'building' as const,
  stepIndex,
  answers,
  schemaVersion: form.version,
  updatedAt: '',
  expiresAt: '2999-01-01T00:00:00.000Z',
});
const STEP = { project: 'Projeniz ve sorunun kaynağı', symptom: 'Ne yaşıyorsunuz?', contact: 'Size nasıl dönelim?' };

async function fillContact() {
  await userEvent.type(screen.getByRole('textbox', { name: /^ad soyad/i }), 'Ayşe Yılmaz');
  await userEvent.type(screen.getByRole('textbox', { name: /^telefon/i }), '0532 123 45 67');
  await userEvent.type(screen.getByRole('textbox', { name: /ilçe/i }), 'Karacabey, Bursa');
}

describe('<LeadStepper> with the shared pre-assessment form (brief §6.6, ADR-0023)', { timeout: 15_000 }, () => {
  it('has three stages and lets the visitor skip the optional first two', async () => {
    renderStepper(makeServices());
    await screen.findByRole('heading', { name: STEP.project });
    expect(screen.getByText('Adım 1 / 3')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /mekân veya tesis türü/i })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /sorunun kaynağı/i })).toBeInTheDocument();
    await next();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(await screen.findByRole('heading', { name: STEP.symptom })).toHaveFocus();
    await next();
    expect(await screen.findByRole('heading', { name: STEP.contact })).toBeInTheDocument();
  });

  it('pre-fills stages 1–2 from the door selection, over a restored draft', async () => {
    const services = makeServices();
    await services.drafts.save(draft(0, { spaceType: 'office', noiseType: 'airborne' }));
    renderStepper(services, { initialAnswers: { noiseType: 'impact', symptom: ['impact-above'] } });
    await waitFor(() => expect(screen.getByRole('radio', { name: /darbe ve ayak sesi/i })).toBeChecked());
    // Not in the URL: the draft answer stays.
    expect(screen.getByRole('radio', { name: /ofis veya toplantı alanı/i })).toBeChecked();
    await next();
    expect(await screen.findByRole('checkbox', { name: 'Üst kattan gelen darbe sesi' })).toBeChecked();
  });

  it('clears an optional one-tap answer when it is tapped again', async () => {
    renderStepper(makeServices());
    const impact = await screen.findByRole('radio', { name: /darbe ve ayak sesi/i });
    await userEvent.click(impact);
    expect(impact).toBeChecked();
    await userEvent.click(impact);
    expect(impact).not.toBeChecked();
  });

  it('opens the inline guide for the source', async () => {
    renderStepper(makeServices());
    const toggle = await screen.findByRole('button', { name: /kaynağı nasıl ayırt ederim/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: /rehberi oku/i })).toHaveAttribute('href', '/blog/darbe-sesi-ve-hava-dogusu-ses-farki');
  });

  it('offers stage-2 symptoms that fit the source and drops one that no longer fits', async () => {
    renderStepper(makeServices());
    await userEvent.click(await screen.findByRole('radio', { name: /havadan gelen ses/i }));
    await next();
    await screen.findByRole('heading', { name: STEP.symptom });
    const offered = () => screen.getAllByRole('checkbox').map((c) => c.closest('label')?.textContent);
    expect(offered()).toEqual(['Komşu konuşma ve televizyon sesi', 'Yankı, çınlama veya bas müzik', 'Diğer', 'Emin değilim']);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Komşu konuşma ve televizyon sesi' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Diğer' }));

    await userEvent.click(screen.getByRole('button', { name: /geri/i }));
    await userEvent.click(await screen.findByRole('radio', { name: /darbe ve ayak sesi/i }));
    await next();
    await screen.findByRole('heading', { name: STEP.symptom });
    expect(offered()).toEqual(['Hidrofor, pompa veya makine titreşimi', 'Üst kattan gelen darbe sesi', 'Boru ve tesisat kaynaklı ses', 'Diğer', 'Emin değilim']);
    expect(screen.getByRole('checkbox', { name: 'Diğer' })).toBeChecked();
  });

  it('makes "Emin değilim" exclusive with the concrete symptoms', async () => {
    const services = makeServices();
    await services.drafts.save(draft(1));
    renderStepper(services);
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Boru ve tesisat kaynaklı ses' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Emin değilim' }));
    expect(screen.getByRole('checkbox', { name: 'Boru ve tesisat kaynaklı ses' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Emin değilim' })).toBeChecked();
  });

  it('restores a saved draft after a "refresh" (remount)', async () => {
    const services = makeServices();
    const first = renderStepper(services);
    await userEvent.click(await screen.findByRole('radio', { name: /^konut/i }));
    await next();
    await screen.findByRole('heading', { name: STEP.symptom });
    await waitFor(async () => expect((await services.drafts.load(form.id))?.stepIndex).toBe(1), { timeout: 2000 });
    first.unmount();

    renderStepper(services);
    expect(await screen.findByText('Kaldığınız yerden devam ediyorsunuz.', { exact: false })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: STEP.symptom })).toBeInTheDocument();
  });

  it('asks for contact, optional e-mail, area, description and photo / video in stage 3', async () => {
    const services = makeServices();
    await services.drafts.save(draft(2));
    renderStepper(services);
    await screen.findByRole('heading', { name: STEP.contact });
    expect(screen.getByRole('textbox', { name: /^e-posta/i })).toBeInTheDocument();
    expect(screen.getByRole('spinbutton', { name: /yaklaşık alan/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /kısa problem açıklaması/i })).toBeInTheDocument();
    expect(screen.getByText('En fazla 10 dosya · dosya başına 200 MB · video en fazla 2 dk, ses en fazla 60 sn')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'KVKK Aydınlatma Metni’ni okuyun' })).toHaveAttribute('href', '/kvkk');
    // E-mail is optional, but must be valid when given.
    await userEvent.type(screen.getByRole('textbox', { name: /^e-posta/i }), 'nope');
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));
    expect(await screen.findByText('Geçerli bir e-posta girin')).toBeInTheDocument();
  });

  it('attaches valid files, rejects disguised ones, removes and starts over', async () => {
    const services = makeServices();
    await services.drafts.save(draft(2, { spaceType: 'residential' }));
    const { container } = render(
      <NextIntlClientProvider locale="tr" messages={messages}>
        <LeadStepper form={form} services={services} policy={{ ...policy, persistPii: true }} />
      </NextIntlClientProvider>,
    );
    await screen.findByRole('heading', { name: STEP.contact });

    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const input = container.querySelector('input[type=file]') as HTMLInputElement;
    await userEvent.upload(input, [
      new File([png], 'oda.png', { type: 'image/png' }),
      new File(['<html>'], 'virus.jpg', { type: 'image/jpeg' }),
    ]);
    expect(await screen.findByText('oda.png')).toBeInTheDocument();
    expect(screen.getByText('virus.jpg: Dosya içeriği tanınmadı')).toBeInTheDocument();
    expect(await services.files.list(form.id)).toHaveLength(1);

    await userEvent.click(screen.getByRole('button', { name: 'oda.png dosyasını kaldır' }));
    await waitFor(async () => expect(await services.files.list(form.id)).toHaveLength(0));

    // Jump back via the progress bar, then start over from the restored banner.
    await userEvent.click(screen.getByRole('button', { name: STEP.project }));
    expect(await screen.findByRole('heading', { name: STEP.project })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Baştan başla' }));
    await waitFor(async () => expect(await services.drafts.load(form.id)).toBeUndefined());
    expect(screen.getByRole('radio', { name: /^konut/i })).not.toBeChecked();
  });

  it('requires only name, phone, city and consent', async () => {
    const services = makeServices();
    await services.drafts.save(draft(2));
    renderStepper(services);
    await screen.findByRole('heading', { name: STEP.contact });
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));
    await waitFor(() => expect(screen.getAllByRole('alert')).toHaveLength(4));
  });

  // Sticky step actions above the mobile bar: behaviour is checked in e2e/pre-analysis.spec.ts.

  it('flags spam when the honeypot is filled', async () => {
    const services = makeServices();
    await services.drafts.save(draft(2));
    const { container } = renderStepper(services);
    await screen.findByRole('heading', { name: STEP.contact });
    await fillContact();
    await userEvent.click(screen.getByRole('checkbox', { name: /kvkk/i }));
    fireEvent.change(container.querySelector('input[name=website]')!, { target: { value: 'spam.example' } });
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));
    expect(await screen.findByText('Talebiniz gönderilemedi.')).toBeInTheDocument();
  });

  it('submits a lead (unoffered symptom dropped) and hands the snapshot to renderResult', async () => {
    const services = makeServices();
    // A stale draft: "neighbour-speech" does not fit an impact source.
    await services.drafts.save(draft(2, { spaceType: 'residential', noiseType: 'impact', symptom: ['impact-above', 'neighbour-speech'] }));
    const renderResult = vi.fn(({ result }: { result: { reference: string } }) => <p>Sonuç {result.reference}</p>);
    renderStepper(services, { renderResult });
    await screen.findByRole('heading', { name: STEP.contact });

    await fillContact();
    await userEvent.type(screen.getByRole('spinbutton', { name: /yaklaşık alan/i }), '120');
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));
    expect(await screen.findByText('Devam etmek için onay vermeniz gerekiyor')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('checkbox', { name: /kvkk/i }));
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));

    expect(await screen.findByText('Sonuç ZA-261127-AAAA')).toBeInTheDocument();
    const submit = vi.mocked(services.leads.submit);
    expect(submit).toHaveBeenCalledOnce();
    const payload = buildSubmission(submit.mock.calls[0]![0], new Date());
    expect(payload.answers).toMatchObject({ spaceType: 'residential', noiseType: 'impact', symptom: ['impact-above'], city: 'Karacabey, Bursa', area: 120 });
    expect(payload.answers).not.toHaveProperty('email');
    expect(renderResult.mock.calls.at(-1)![0]).toMatchObject({ submitted: { fileCount: 0, answers: { city: 'Karacabey, Bursa' } } });
  });

  it('falls back to the generic confirmation without renderResult', async () => {
    const services = makeServices();
    await services.drafts.save(draft(2));
    renderStepper(services, { successExtra: <a href="https://wa.me/1">WhatsApp</a> });
    await screen.findByRole('heading', { name: STEP.contact });
    await fillContact();
    await userEvent.click(screen.getByRole('checkbox', { name: /kvkk/i }));
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));
    expect(await screen.findByText('Önizleme: talebiniz bu cihazda kaydedildi')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'WhatsApp' })).toBeInTheDocument();
  });
});
