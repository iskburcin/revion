/** Google Maps URL builders (pure; usable from server and client components). */
export function mapsEmbedUrl(query: string, locale: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&hl=${locale}&output=embed`;
}

export function mapsDirectionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}
