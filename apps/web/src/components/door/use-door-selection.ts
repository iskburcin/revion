'use client';

import { parseDoorQuery, type DoorSelection } from '@zarf/schemas';
import { useMemo, useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  return () => window.removeEventListener('popstate', onChange);
}

const readSearch = () => window.location.search;
/** The static HTML always renders the general (no selection) state. */
const readServerSearch = () => '';

/**
 * Selection carried in the door page URL (`?senaryo=`, `?ses=`, `?yapi=`). The site is a
 * static export, so the query is read on the client only; values that are not known ids
 * are dropped, never echoed.
 */
export function useDoorSelection(scenarioIds: readonly string[]): DoorSelection {
  const search = useSyncExternalStore(subscribe, readSearch, readServerSearch);
  // Props arrive as a new array on every render; key the memo on the ids themselves.
  const idsKey = scenarioIds.join('|');
  return useMemo(() => parseDoorQuery(search, idsKey ? idsKey.split('|') : []), [search, idsKey]);
}
