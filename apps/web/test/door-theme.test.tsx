import { render } from '@testing-library/react';
import { DOOR_IDS } from '@zarf/schemas';
import { describe, expect, it } from 'vitest';
import { doorTheme } from '@/lib/door-theme';

describe('doorTheme (regression: building door CTA had no accent, axe color-contrast)', () => {
  it('always sets --door with the brand accent as fallback', () => {
    for (const id of DOOR_IDS) {
      const { container } = render(<div {...doorTheme(id)} />);
      const el = container.firstElementChild as HTMLElement;
      expect(el.dataset.door).toBe(id);
      expect(el.style.getPropertyValue('--door')).toBe(`var(--door-${id}, var(--accent))`);
    }
  });
});
