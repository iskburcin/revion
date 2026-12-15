import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DoorId, FormDefinition } from '@revion/schemas';
import messages from '../messages/tr.json';
import { PreAnalysisForm, type PreAnalysisDoor } from '@/components/forms/pre-analysis-form';
import { getContent } from '@/lib/content/static-repository';
import { probeMediaDuration } from '@/lib/media-duration';
import { setClientServices } from '@/lib/services';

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

function renderForm(fixedDoor?: DoorId) {
  return render(
    <NextIntlClientProvider locale="tr" messages={messages}>
      <PreAnalysisForm doors={doors} forms={forms} fixedDoor={fixedDoor} />
    </NextIntlClientProvider>,
  );
}

afterEach(() => {
  window.history.replaceState(null, '', '/');
  setClientServices(undefined);
});

describe('<PreAnalysisForm> (shared form, both entry points)', () => {
  it('asks for the type of space first, then opens that door’s form and lets the visitor change it', async () => {
    renderForm();
    expect(screen.getByRole('heading', { name: 'Mekân tipi: sorun nerede?' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /mekanik/i }));
    expect(await screen.findByRole('heading', { name: 'Sorun nerede, nasıl bir ses?' })).toBeInTheDocument();
    expect(screen.getByTestId('chosen-door')).toHaveTextContent(/mekanik/i);
    expect(window.location.search).toBe(`?kapi=${content.getDoor('mechanical').slug}`);
    expect(screen.getByRole('radio', { name: /hidrofor/i })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /değiştir/i }));
    expect(screen.getByTestId('door-picker')).toBeInTheDocument();
    expect(window.location.search).toBe('');
  });

  it('opens the door named in ?kapi= and pre-fills step 1 from ?senaryo=&yapi=&ses=', async () => {
    window.history.replaceState(null, '', `/?kapi=${content.getDoor('homeowners').slug}&senaryo=footsteps&yapi=light-steel&ses=impact`);
    renderForm();
    await waitFor(() => expect(screen.getByRole('radio', { name: /üst kat ayak sesi/i })).toBeChecked());
    expect(screen.getByRole('radio', { name: /hafif çelik/i })).toBeChecked();
    expect(screen.getByRole('radio', { name: /ayak sesi, darbe/i })).toBeChecked();
  });

  it('on a door page (/<door>/kesif) fixes the door and drops unknown query values', async () => {
    window.history.replaceState(null, '', '/?senaryo=<script>&yapi=unknown');
    renderForm('homeowners');
    await screen.findByRole('heading', { name: 'Sorun nerede, nasıl bir ses?' });
    expect(screen.queryByTestId('door-picker')).toBeNull();
    expect(screen.queryByTestId('chosen-door')).toBeNull();
    expect(screen.getAllByRole('radio').filter((r) => (r as HTMLInputElement).checked)).toHaveLength(0);
  });
});

describe('probeMediaDuration', () => {
  it('only reads audio and video files', async () => {
    expect(await probeMediaDuration(new File(['x'], 'a.png', { type: 'image/png' }), 'image')).toBeNull();
  });
});
