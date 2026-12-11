import { BUILDING_TYPES, type BuildingType } from './taxonomy';

/**
 * URL contract between the door page and the form (brief §5 blocks 2, 3 and 7):
 * the chosen scenario and building type travel as `?senaryo=` and `?yapi=` so the
 * form can pre-fill them and a shared link opens the page in the same state.
 * Values are validated on read: anything unknown is dropped, never echoed.
 */
export const DOOR_QUERY = { scenario: 'senaryo', building: 'yapi' } as const;

export interface DoorSelection {
  scenario?: string;
  building?: BuildingType;
}

function isBuildingType(value: string): value is BuildingType {
  return (BUILDING_TYPES as readonly string[]).includes(value);
}

/** Reads `?senaryo=` / `?yapi=`; the scenario must be one of `scenarioIds`. */
export function parseDoorQuery(search: string | URLSearchParams, scenarioIds: readonly string[]): DoorSelection {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search;
  const scenario = params.get(DOOR_QUERY.scenario) ?? '';
  const building = params.get(DOOR_QUERY.building) ?? '';
  const selection: DoorSelection = {};
  if (scenarioIds.includes(scenario)) selection.scenario = scenario;
  if (isBuildingType(building)) selection.building = building;
  return selection;
}

/** Query string for a selection (empty string when nothing is chosen). */
export function doorQueryString(selection: DoorSelection): string {
  const params = new URLSearchParams();
  if (selection.scenario) params.set(DOOR_QUERY.scenario, selection.scenario);
  if (selection.building) params.set(DOOR_QUERY.building, selection.building);
  const query = params.toString();
  return query ? `?${query}` : '';
}

/** The door's form URL with the selection attached (locale prefix is added by the router). */
export function doorFormHref(slug: string, selection: DoorSelection = {}): string {
  return `/${slug}/kesif${doorQueryString(selection)}`;
}
