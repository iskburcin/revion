import 'fake-indexeddb/auto';
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => cleanup());

// jsdom lacks matchMedia (used by next-themes) and URL.createObjectURL.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}
URL.createObjectURL ??= () => 'blob:mock';
URL.revokeObjectURL ??= () => {};
// jsdom lacks scrollIntoView (Bilgi Merkezi anchors).
Element.prototype.scrollIntoView ??= function scrollIntoView() {};
