export const escape = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, letter => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[letter]!)

export function element<T extends Element = HTMLElement>(selector: string, scope: ParentNode = document): T {
  const found = scope.querySelector<T>(selector)
  if (!found) throw new Error('Missing portfolio element ' + selector)
  return found
}

const paths: Record<string, string> = {
  crystal: '<path d="m12 1 9 7-3 10-6 5-7-6L3 8zM12 1 8 9l4 14 4-14zM3 8l5 1 4-4 4 4 5-1M5 17l3-8m10 9-2-9"/>',
  home: '<path d="m3 11 9-8 9 8v9h-6v-6H9v6H3z"/>',
  projects: '<rect x="3" y="4" width="7" height="7" rx="2"/><rect x="14" y="4" width="7" height="7" rx="2"/><rect x="3" y="15" width="7" height="6" rx="2"/><rect x="14" y="15" width="7" height="6" rx="2"/>',
  skills: '<ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-35 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(42 12 12)"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  about: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2c0-7 16-7 16 0v2"/>',
  experience: '<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V4h8v3M3 12q9 5 18 0"/>',
  contact: '<path d="m3 10 18-7-7 18-3-8zM11 13l7-7"/>',
  faqs: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1.5 1-1.5 1.6-1.5 2.5M12 16.5h.01"/>',
  reviews: '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  diagonal: '<path d="M6 18 18 6M7 6h11v11"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0z"/><circle cx="12" cy="10" r="2.3"/>',
  code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
  github: '<path d="M9 20c-4 1-4-2-6-2m12 4v-4c0-1-.3-1.8-1-2.4 3.4-.4 6-1.5 6-5.5 0-1.4-.5-2.5-1.3-3.4.2-1 .1-2.2-.3-3.2-1.5 0-2.6.6-3.5 1.3a12 12 0 0 0-6 0C8 4 7 3.5 5.5 3.5c-.5 1-.6 2.3-.3 3.2C4.4 7.6 4 8.8 4 10.1c0 4 2.6 5.1 6 5.5-1 .7-1 1.6-1 2.6V22"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 10v7m0-10h.01m4 10v-7m0 3c0-4 6-4 6 0v4"/>',
  whatsapp: '<path d="M3 21l1.5-4A9 9 0 1 1 8 20z"/><path d="M8.3 8c0 4.5 3.5 8 8 8l.5-2-2-.8-1 1a8 8 0 0 1-4-4l.8-.9-.8-2z"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>', close: '<path d="m6 6 12 12m0-12L6 18"/>',
  pause: '<path d="M9 5v14m6-14v14"/>', play: '<path d="m7 4 13 8-13 8z"/>',
  pulse: '<path d="M2 12h5l3-8 4 16 3-8h5"/>', check: '<path d="m5 12 5 5L20 7"/>'
}
export function icon(name: string) {
  return '<svg class="icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || paths.skills) + '</svg>'
}
export const motionMedia = matchMedia('(prefers-reduced-motion: reduce)')
export const finePointer = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)')
