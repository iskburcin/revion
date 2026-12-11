'use client';

import { DOOR_QUERY, parseDoorQuery, type DoorSelection } from '@revion/schemas';
import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { createAppLogger } from '@/lib/logger';

const log = createAppLogger('door/selection');

/** Fired after we rewrite the query string, so every subscriber re-reads it. */
const CHANGE_EVENT = 'revion:door-selection';

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

const readSearch = () => window.location.search;
/** The static HTML always renders the general (no selection) state. */
const readServerSearch = () => '';

/**
 * Door page state (scenario + building type) lives in the URL (`?senaryo=`, `?yapi=`),
 * so a shared link opens the same view and the form can pre-fill it. The page is a
 * static export, so the query is read on the client only; the URL is updated with
 * `history.replaceState` (no navigation, no scroll jump, no history entry per click).
 */
export function useDoorSelection(scenarioIds: readonly string[]) {
  const search = useSyncExternalStore(subscribe, readSearch, readServerSearch);
  // Props arrive as a new array on every render; key the memo on the ids themselves.
  const idsKey = scenarioIds.join('|');
  const ids = useMemo(() => (idsKey ? idsKey.split('|') : []), [idsKey]);
  const selection = useMemo(() => parseDoorQuery(search, ids), [search, ids]);

  const update = useCallback(
    (patch: Partial<DoorSelection>) => {
      const url = new URL(window.location.href);
      // Start from the validated selection: an invalid value in the URL is dropped, never re-shared.
      const next: DoorSelection = { ...parseDoorQuery(url.searchParams, ids), ...patch };
      const entries: [string, string | undefined][] = [
        [DOOR_QUERY.scenario, next.scenario],
        [DOOR_QUERY.building, next.building],
      ];
      // Other params (e.g. the lobby's `ses=`) are kept as they are.
      for (const [key, value] of entries) {
        if (value) url.searchParams.set(key, value);
        else url.searchParams.delete(key);
      }
      // Same-origin URL object: no string joining, so the path can never be read as another host.
      window.history.replaceState(window.history.state, '', url);
      window.dispatchEvent(new Event(CHANGE_EVENT));
      // Validated content ids only, no personal data.
      log.info('door selection changed', { scenario: next.scenario ?? null, building: next.building ?? null });
    },
    [ids],
  );

  return { selection, update };
}
