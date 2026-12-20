import type { CSSProperties } from 'react';
import type { DoorId } from '@zarf/schemas';

/**
 * Door accent scope for a container (ADR-0021). `globals.css` maps `[data-door]` to a
 * `--door-<id>` token, but the design tokens belong to the brand module (Z1), and the
 * new `building` door has no rule there yet. So the component sets `--door` itself, with
 * the brand accent as fallback. A door is never left without an accent (that once made
 * the hero CTA white on the page background, axe color-contrast), and the stylesheet
 * needs no change. Once Z1 defines `--door-building`, it is picked up automatically.
 */
export function doorTheme(id: DoorId): { 'data-door': DoorId; style: CSSProperties } {
  return {
    'data-door': id,
    style: { '--door': `var(--door-${id}, var(--accent))` } as CSSProperties,
  };
}
