import { InMemoryStorageProvider } from '@revion/storage';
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

const form = getContent().getForm('homeowners-v1');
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
      <div data-door="homeowners">
        <LeadStepper form={form} services={services} policy={policy} {...props} />
      </div>
    </NextIntlClientProvider>,
  );
}

const next = () => userEvent.click(screen.getByRole('button', { name: /devam/i }));
const draft = (stepIndex: number, answers: Record<string, unknown> = {}) => ({
  formId: form.id,
  door: 'homeowners' as const,
  stepIndex,
  answers,
  schemaVersion: form.version,
  updatedAt: '',
  expiresAt: '2999-01-01T00:00:00.000Z',
});
const STEP = { situation: 'Sorun nerede, nasıl bir ses?', details: 'Sorunu biraz anlatın', contact: 'Size nasıl dönelim?' };

describe('<LeadStepper> with the shared pre-analysis form (brief §8)', () => {
  it('has three steps and lets the visitor skip the optional first two', async () => {
    renderStepper(makeServices());
    await screen.findByRole('heading', { name: STEP.situation });
    expect(screen.getByText('Adım 1 / 3')).toBeInTheDocument();
    await next();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(await screen.findByRole('heading', { name: STEP.details })).toHaveFocus();
    await next();
    expect(await screen.findByRole('heading', { name: STEP.contact })).toBeInTheDocument();
  });

  it('pre-fills step 1 from the door selection, over a restored draft', async () => {
    const services = makeServices();
    await services.drafts.save(draft(0, { scenario: 'neighbour-wall', noiseType: 'airborne' }));
    renderStepper(services, { initialAnswers: { scenario: 'footsteps', buildingType: 'light-steel' } });
    await waitFor(() => expect(screen.getByRole('radio', { name: /üst kat ayak sesi/i })).toBeChecked());
    expect(screen.getByRole('radio', { name: /hafif çelik/i })).toBeChecked();
    // Not in the URL: the draft answer stays.
    expect(screen.getByRole('radio', { name: /^konuşma, müzik, tv$/i })).toBeChecked();
  });

  it('clears an optional one-tap answer when it is tapped again', async () => {
    renderStepper(makeServices());
    const impact = await screen.findByRole('radio', { name: /ayak sesi, darbe/i });
    await userEvent.click(impact);
    expect(impact).toBeChecked();
    await userEvent.click(impact);
    expect(impact).not.toBeChecked();
  });

  it('opens the inline guide for noise types', async () => {
    renderStepper(makeServices());
    const toggle = await screen.findByRole('button', { name: /ses türünü nasıl ayırt ederim/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: /rehberi oku/i })).toHaveAttribute('href', '/blog/darbe-sesi-ve-hava-dogusu-ses-farki');
  });

  it('restores a saved draft after a "refresh" (remount)', async () => {
    const services = makeServices();
    const first = renderStepper(services);
    await userEvent.click(await screen.findByRole('radio', { name: /betonarme/i }));
    await next();
    await screen.findByRole('heading', { name: STEP.details });
    await waitFor(async () => expect((await services.drafts.load(form.id))?.stepIndex).toBe(1), { timeout: 2000 });
    first.unmount();

    renderStepper(services);
    expect(await screen.findByText('Kaldığınız yerden devam ediyorsunuz.', { exact: false })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: STEP.details })).toBeInTheDocument();
  });

  it('shows the diagnosis questions, the recording note and the sound-meter tip on step 2', async () => {
    const services = makeServices();
    await services.drafts.save(draft(1));
    renderStepper(services);
    await screen.findByRole('heading', { name: STEP.details });
    expect(screen.getByRole('radio', { name: /^ara ara/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /konuşma anlaşılıyor/i })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /makine dairesinden/i })).toBeInTheDocument();
    expect(screen.getByText('Ses kaydı ölçüm yerine geçmez; yalnızca sesin karakterini anlamamız içindir.')).toBeInTheDocument();
    expect(screen.getByText('En fazla 10 dosya · dosya başına 200 MB · video en fazla 2 dk, ses en fazla 60 sn')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /telefonla ölçmek ister misiniz/i }));
    expect(screen.getByText(/ücretsiz bir ses ölçer uygulamasıyla ölçüp ekran görüntüsünü ekleyebilirsiniz; sonuç yaklaşıktır/i)).toBeInTheDocument();
  });

  it('attaches valid files, rejects disguised ones, removes and starts over', async () => {
    const services = makeServices();
    await services.drafts.save(draft(1, { buildingType: 'concrete' }));
    const { container } = render(
      <NextIntlClientProvider locale="tr" messages={messages}>
        <LeadStepper form={form} services={services} policy={{ ...policy, persistPii: true }} />
      </NextIntlClientProvider>,
    );
    await screen.findByRole('heading', { name: STEP.details });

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
    await userEvent.click(screen.getByRole('button', { name: STEP.situation }));
    expect(await screen.findByRole('heading', { name: STEP.situation })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Baştan başla' }));
    await waitFor(async () => expect(await services.drafts.load(form.id)).toBeUndefined());
    expect(screen.getByRole('radio', { name: /betonarme/i })).not.toBeChecked();
  });

  it('shows the e-mail field only when e-mail is the preferred channel (S26)', async () => {
    const services = makeServices();
    await services.drafts.save(draft(2));
    renderStepper(services);
    await screen.findByRole('heading', { name: STEP.contact });
    expect(screen.queryByLabelText(/^e-posta/i, { selector: 'input[type=email]' })).toBeNull();
    expect(screen.getAllByRole('radio').map((r) => r.closest('label')?.textContent)).toEqual(
      expect.arrayContaining(['Telefon', 'WhatsApp', 'E-posta', 'Bu hafta', 'Bu ay', 'Acelem yok']),
    );
    await userEvent.click(screen.getByRole('radio', { name: 'E-posta' }));
    const email = await screen.findByRole('textbox', { name: /e-posta/i });
    await userEvent.type(email, 'nope');
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));
    expect(await screen.findByText('Geçerli bir e-posta girin')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: 'WhatsApp' }));
    expect(screen.queryByRole('textbox', { name: /e-posta/i })).toBeNull();
  });

  it('requires only name, phone, city and consent', async () => {
    const services = makeServices();
    await services.drafts.save(draft(2));
    renderStepper(services);
    await screen.findByRole('heading', { name: STEP.contact });
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));
    await waitFor(() => expect(screen.getAllByRole('alert')).toHaveLength(4));
  });

  it('flags spam when the honeypot is filled', async () => {
    const services = makeServices();
    await services.drafts.save(draft(2));
    const { container } = renderStepper(services);
    await screen.findByRole('heading', { name: STEP.contact });
    await userEvent.type(screen.getByLabelText(/adınız soyadınız/i), 'Bot');
    await userEvent.type(screen.getByRole('textbox', { name: /^telefon/i }), '0532 123 45 67');
    await userEvent.type(screen.getByLabelText(/ilçe/i), 'X');
    await userEvent.click(screen.getByRole('checkbox', { name: /kvkk/i }));
    fireEvent.change(container.querySelector('input[name=website]')!, { target: { value: 'spam.example' } });
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));
    expect(await screen.findByText('Talebiniz gönderilemedi.')).toBeInTheDocument();
  });

  it('submits a lead (hidden e-mail dropped) and shows the on-screen confirmation', async () => {
    const services = makeServices();
    await services.drafts.save(draft(2, { scenario: 'footsteps', noiseType: 'impact', channel: 'email', email: 'old@example.com' }));
    renderStepper(services, { successExtra: <a href="https://wa.me/1">WhatsApp’tan yazın</a> });
    await screen.findByRole('heading', { name: STEP.contact });

    await userEvent.type(screen.getByLabelText(/adınız soyadınız/i), 'Ayşe Yılmaz');
    await userEvent.type(screen.getByRole('textbox', { name: /^telefon/i }), '0532 123 45 67');
    await userEvent.click(screen.getByRole('radio', { name: 'Telefon' }));
    await userEvent.type(screen.getByLabelText(/ilçe/i), 'Karacabey, Bursa');
    await userEvent.click(screen.getByRole('radio', { name: 'Bu ay' }));
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));
    expect(await screen.findByText('Devam etmek için onay vermeniz gerekiyor')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('checkbox', { name: /kvkk/i }));
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));

    expect(await screen.findByText('Önizleme: talebiniz bu cihazda kaydedildi')).toBeInTheDocument();
    expect(screen.getByText(/RV-261127-AAAA/)).toBeInTheDocument();
    expect(screen.getByText(/önizleme sürümüdür/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Şimdi ne olacak?' })).toBeInTheDocument();
    expect(screen.getByText(/otomatik e-posta ya da SMS gönderilmez/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'WhatsApp’tan yazın' })).toBeInTheDocument();

    const submit = vi.mocked(services.leads.submit);
    expect(submit).toHaveBeenCalledOnce();
    const payload = buildSubmission(submit.mock.calls[0]![0], new Date());
    expect(payload.answers).toMatchObject({ scenario: 'footsteps', channel: 'phone', urgency: 'this-month', city: 'Karacabey, Bursa' });
    expect(payload.answers).not.toHaveProperty('email');
  });
});
