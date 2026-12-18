/** Stable ATS code from display name (e.g. "Workday" → WORKDAY). */
export function slugAtsCode(name: string): string {
  return name.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').toUpperCase().slice(0, 80) || 'CUSTOM_ATS'
}