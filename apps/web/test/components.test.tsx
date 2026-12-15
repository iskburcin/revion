import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import messages from '../messages/tr.json';
import { FilesField } from '@/components/forms/files-field';
import { LocaleSwitcher } from '@/components/layout/locale-switcher';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { MapEmbed } from '@/components/maps/map-embed';
import { LocalDataControls } from '@/components/privacy/local-data-controls';
import { ServiceWorkerManager } from '@/components/pwa/service-worker';
import { ShareButtons } from '@/components/social/share-buttons';
import { SocialLinks } from '@/components/social/social-links';
import { getContent } from '@/lib/content/static-repository';
import { getDb } from '@/lib/offline/db';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, locale, ...rest }: { href: string; children: ReactNode; locale?: string }) => (
    <a href={locale ? `/${locale}${href}` : href} {...rest}>
      {children}
    </a>
  ),
  usePathname: () => '/blog',
}));

const wrap = (ui: ReactNode) =>
  render(
    <NextIntlClientProvider locale="tr" messages={messages}>
      {ui}
    </NextIntlClientProvider>,
  );

describe('<FilesField>', () => {
  const field = getContent().getForm('homeowners-v1').steps.find((s) => s.id === 'details')!.fields.find((f) => f.type === 'files')! as Extract<ReturnType<ReturnType<typeof getContent>['getForm']>['steps'][number]['fields'][number], { type: 'files' }>;
  const files = [
    { key: 'k1', owner: 'f', name: 'oda.png', type: 'image/png', size: 2048, kind: 'png', createdAt: '' },
    { key: 'k2', owner: 'f', name: 'kayit.m4a', type: 'audio/mp4', size: 4096, kind: 'm4a', createdAt: '' },
  ];

  it('lists files with previews/icons, shows limits and removes files', async () => {
    const onRemove = vi.fn();
    const loadBlob = vi.fn(async () => new Blob(['x'], { type: 'image/png' }));
    const view = wrap(
      <FilesField field={field} formId="f" files={files} rejected={[]} onAdd={vi.fn()} onRemove={onRemove} loadBlob={loadBlob} />,
    );
    expect(screen.getByText('En fazla 10 dosya · dosya başına 200 MB · video en fazla 2 dk, ses en fazla 60 sn')).toBeInTheDocument();
    expect(screen.getByText('oda.png')).toBeInTheDocument();
    await waitFor(() => expect(loadBlob).toHaveBeenCalledWith('k1'));
    expect(loadBlob).not.toHaveBeenCalledWith('k2'); // audio is not previewable
    await userEvent.click(screen.getByRole('button', { name: 'kayit.m4a dosyasını kaldır' }));
    expect(onRemove).toHaveBeenCalledWith('k2');
    view.unmount();
  });

  it('passes picked and dropped files to onAdd and shows translated rejections', async () => {
    const onAdd = vi.fn();
    const rejectedFile = new File(['<svg'], 'logo.svg');
    const { container } = wrap(
      <FilesField field={field} formId="f" files={[]} rejected={[{ file: rejectedFile, code: 'extension_not_allowed' }]} onAdd={onAdd} onRemove={vi.fn()} loadBlob={vi.fn()} />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('logo.svg: Bu dosya türü kabul edilmiyor');

    const input = container.querySelector('input[type=file]') as HTMLInputElement;
    expect(input.accept).toContain('.jpg');
    expect(input.accept).not.toContain('.svg');
    const photo = new File(['x'], 'a.jpg', { type: 'image/jpeg' });
    await userEvent.upload(input, photo);
    expect(onAdd).toHaveBeenLastCalledWith([photo]);

    const dropZone = screen.getByText('Dosyaları buraya sürükleyin veya seçin').parentElement!;
    fireEvent.dragOver(dropZone);
    fireEvent.drop(dropZone, { dataTransfer: { files: [photo] } });
    expect(onAdd).toHaveBeenCalledTimes(2);
  });
});

describe('<LocalDataControls>', () => {
  it('clears local data and toggles the opt-out', async () => {
    const db = await getDb();
    await db.put('outbox', { id: '1', reference: 'R', payload: {} as never, fileKeys: [], createdAt: '', attempts: 0 });
    wrap(<LocalDataControls />);
    await userEvent.click(screen.getByRole('button', { name: /verilerimi bu cihazdan sil/i }));
    expect(await screen.findByText('Bu cihazdaki tüm taslaklar ve dosyalar silindi.')).toBeInTheDocument();
    expect(await db.count('outbox')).toBe(0);

    const checkbox = screen.getByRole('checkbox', { name: /taslak kaydetme/i });
    await userEvent.click(checkbox);
    expect(window.localStorage.getItem('revion:drafts-opt-out')).toBe('1');
    await userEvent.click(checkbox);
    expect(window.localStorage.getItem('revion:drafts-opt-out')).toBeNull();
  });
});

describe('<MapEmbed>', () => {
  it('loads the Google iframe only after the user clicks', async () => {
    const { container } = wrap(<MapEmbed query="İstanbul" locale="tr" />);
    expect(container.querySelector('iframe')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Haritayı göster' }));
    const iframe = container.querySelector('iframe')!;
    expect(iframe.src).toContain('google.com/maps');
    expect(iframe.getAttribute('sandbox')).toContain('allow-scripts');
    expect(iframe.getAttribute('referrerpolicy')).toBe('no-referrer');
  });
});

describe('social', () => {
  it('renders outbound profile links safely', () => {
    wrap(<SocialLinks links={getContent().getSiteConfig().social} showHandles />);
    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
    links.forEach((link) => expect(link).toHaveAttribute('rel', 'noopener noreferrer'));
  });

  it('builds share intents and copies the link', async () => {
    const writeText = vi.fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    wrap(<ShareButtons url="https://example.test/a" title="Başlık" />);
    expect(screen.getByRole('link', { name: 'LinkedIn' }).getAttribute('href')).toContain(encodeURIComponent('https://example.test/a'));
    await userEvent.click(screen.getByRole('button', { name: 'Bağlantıyı kopyala' }));
    expect(writeText).toHaveBeenCalledWith('https://example.test/a');
    expect(await screen.findByRole('button', { name: 'Kopyalandı' })).toBeInTheDocument();
  });
});

describe('layout controls', () => {
  it('toggles the theme', async () => {
    wrap(
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
        <ThemeToggle />
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Koyu tema' }));
    expect(document.documentElement).toHaveClass('dark');
    await userEvent.click(screen.getByRole('button', { name: 'Açık tema' }));
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('links to the same page in every locale and marks the current one (EN flag on)', () => {
    vi.stubEnv('NEXT_PUBLIC_SHOW_EN', 'true');
    wrap(<LocaleSwitcher />);
    vi.unstubAllEnvs();
    expect(screen.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en/blog');
    expect(screen.getByRole('link', { name: 'Türkçe' })).toHaveAttribute('aria-current', 'true');
  });
});

describe('<ServiceWorkerManager>', () => {
  it('shows an offline banner while offline', async () => {
    wrap(<ServiceWorkerManager />);
    expect(screen.queryByText(/Çevrimdışısınız/)).toBeNull();
    const onLine = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    await act(async () => window.dispatchEvent(new Event('offline')));
    expect(screen.getByText(/Çevrimdışısınız/)).toBeInTheDocument();
    onLine.mockReturnValue(true);
    await act(async () => window.dispatchEvent(new Event('online')));
    expect(screen.queryByText(/Çevrimdışısınız/)).toBeNull();
  });
});
