/** Google Maps URL builders (pure; usable from server and client components). */
export function mapsEmbedUrl(query: string, locale: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&hl=${locale}&output=embed`;
}

/** Directions to the exact pin when known, otherwise to the address query. */
export function mapsDirectionsUrl(location: {
  lat?: number;
  lng?: number;
  mapsQuery: string;
}): string {
  const destination =
    location.lat !== undefined && location.lng !== undefined
      ? `${location.lat},${location.lng}`
      : location.mapsQuery;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
