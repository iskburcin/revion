import { InMemoryStorageProvider } from '@revion/storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import messages from '../messages/tr.json';
import { LeadStepper } from '@/components/forms/lead-stepper';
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

function renderStepper(services: ClientServices) {
  return render(
    <NextIntlClientProvider locale="tr" messages={messages}>
      <div data-door="homeowners">
        <LeadStepper form={form} services={services} policy={policy} />
      </div>
    </NextIntlClientProvider>,
  );
}

const next = () => userEvent.click(screen.getByRole('button', { name: /devam/i }));

describe('<LeadStepper>', () => {
  it('blocks the step and shows a translated error until a choice is made', async () => {
    renderStepper(makeServices());
    await screen.findByRole('heading', { name: 'Hangi odadan şikayetçisiniz?' });
    await next();
    expect(await screen.findByRole('alert')).toHaveTextContent('Bu alan zorunlu');

    await userEvent.click(screen.getByRole('checkbox', { name: /yatak odası/i }));
    expect(screen.queryByRole('alert')).toBeNull();
    await next();
    expect(await screen.findByRole('heading', { name: 'Ses nereden geliyor?' })).toHaveFocus();
  });

  it('makes "Emin değilim" exclusive in multi-choice questions', async () => {
    renderStepper(makeServices());
    const bedroom = await screen.findByRole('checkbox', { name: /yatak odası/i });
    await userEvent.click(bedroom);
    await next();
    const sideWall = await screen.findByRole('checkbox', { name: /yan duvar/i });
    await userEvent.click(sideWall);
    expect(sideWall).toBeChecked();
  });

  it('opens the inline guide for noise types', async () => {
    const services = makeServices();
    await services.drafts.save({ formId: form.id, door: 'homeowners', stepIndex: 2, answers: {}, schemaVersion: form.version, updatedAt: '', expiresAt: '2999-01-01T00:00:00.000Z' });
    renderStepper(services);
    const toggle = await screen.findByRole('button', { name: /ses türünü nasıl ayırt ederim/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: /rehberi oku/i })).toHaveAttribute('href', '/blog/darbe-sesi-ve-hava-dogusu-ses-farki');
  });

  it('restores a saved draft after a "refresh" (remount)', async () => {
    const services = makeServices();
    const first = renderStepper(services);
    await userEvent.click(await screen.findByRole('checkbox', { name: /salon/i }));
    await next();
    await screen.findByRole('heading', { name: 'Ses nereden geliyor?' });
    await waitFor(async () => expect((await services.drafts.load(form.id))?.stepIndex).toBe(1), { timeout: 2000 });
    first.unmount();

    renderStepper(services);
    expect(await screen.findByText('Kaldığınız yerden devam ediyorsunuz.', { exact: false })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Ses nereden geliyor?' })).toBeInTheDocument();
  });

  it('attaches valid files, rejects disguised ones, removes and starts over', async () => {
    const services = makeServices();
    await services.drafts.save({ formId: form.id, door: 'homeowners', stepIndex: 4, answers: { rooms: ['living'] }, schemaVersion: form.version, updatedAt: '', expiresAt: '2999-01-01T00:00:00.000Z' });
    const { container } = render(
      <NextIntlClientProvider locale="tr" messages={messages}>
        <LeadStepper form={form} services={services} policy={{ ...policy, persistPii: true }} />
      </NextIntlClientProvider>,
    );
    await screen.findByRole('heading', { name: 'Fotoğraf, video ve belgeler' });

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
    await userEvent.click(screen.getByRole('button', { name: 'Hangi odadan şikayetçisiniz?' }));
    expect(await screen.findByRole('heading', { name: 'Hangi odadan şikayetçisiniz?' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Baştan başla' }));
    await waitFor(async () => expect(await services.drafts.load(form.id)).toBeUndefined());
    expect(screen.getByRole('checkbox', { name: /salon/i })).not.toBeChecked();
  });

  it('flags spam when the honeypot is filled', async () => {
    const services = makeServices();
    await services.drafts.save({
      formId: form.id, door: 'homeowners', stepIndex: form.steps.length - 1,
      answers: { rooms: ['bedroom'], source: ['ceiling'], noiseType: 'impact', wallType: 'solid' },
      schemaVersion: form.version, updatedAt: '', expiresAt: '2999-01-01T00:00:00.000Z',
    });
    const { container } = renderStepper(services);
    await screen.findByRole('heading', { name: 'İletişim bilgileri' });
    await userEvent.type(screen.getByLabelText(/adınız soyadınız/i), 'Bot');
    await userEvent.type(screen.getByLabelText(/^telefon/i), '0532 123 45 67');
    await userEvent.type(screen.getByLabelText(/ilçe/i), 'X');
    await userEvent.click(screen.getByRole('checkbox', { name: /kvkk/i }));
    fireEvent.change(container.querySelector('input[name=website]')!, { target: { value: 'spam.example' } });
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));
    expect(await screen.findByText('Talebiniz gönderilemedi.')).toBeInTheDocument();
  });

  it('submits a complete lead and shows the reference with the demo notice', async () => {
    const services = makeServices();
    await services.drafts.save({
      formId: form.id,
      door: 'homeowners',
      stepIndex: form.steps.length - 1,
      answers: { rooms: ['bedroom'], source: ['ceiling'], noiseType: 'impact', wallType: 'solid' },
      schemaVersion: form.version,
      updatedAt: '',
      expiresAt: '2999-01-01T00:00:00.000Z',
    });
    renderStepper(services);
    await screen.findByRole('heading', { name: 'İletişim bilgileri' });

    await userEvent.type(screen.getByLabelText(/adınız soyadınız/i), 'Ayşe Yılmaz');
    await userEvent.type(screen.getByLabelText(/^telefon/i), '0532 123 45 67');
    await userEvent.type(screen.getByLabelText(/ilçe/i), 'İstanbul');
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));
    expect(await screen.findByText('Devam etmek için onay vermeniz gerekiyor')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('checkbox', { name: /kvkk/i }));
    await userEvent.click(screen.getByRole('button', { name: /talebi gönder/i }));

    expect(await screen.findByText('Önizleme: talebiniz bu cihazda kaydedildi')).toBeInTheDocument();
    expect(screen.getByText(/RV-261127-AAAA/)).toBeInTheDocument();
    expect(screen.getByText(/önizleme sürümüdür/)).toBeInTheDocument();
    expect(services.leads.submit).toHaveBeenCalledOnce();
  });
});
