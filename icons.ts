const trackPointIcon = (fill: string, text: string) =>
  `<circle cx="12" cy="12" r="12" fill="${fill}" stroke="none"/><text x="12" y="12" fill="#ffffff" stroke="none" font-size="12" font-weight="600" text-anchor="middle" dominant-baseline="central">${text}</text>`

export const TRACK_POINT_ICONS: Record<string, string> = {
  'track-start': trackPointIcon('#16a34a', '起'),
  'track-end': trackPointIcon('#cf1322', '终'),
  ...Object.fromEntries(
    Array.from({ length: 9 }, (_, index) => [
      `track-stop-${index + 1}`,
      trackPointIcon('#f59e0b', String(index + 1)),
    ]),
  ),
}

export function trackPointIconMarkup(point: 'start' | 'end' | number): string {
  if (point === 'start') return TRACK_POINT_ICONS['track-start']
  if (point === 'end') return TRACK_POINT_ICONS['track-end']
  const index = Math.max(1, Math.trunc(point))
  return TRACK_POINT_ICONS[`track-stop-${index}`] ?? trackPointIcon('#f59e0b', String(index))
}

export const ICONS: Record<string, string> = {
  'arrow-left': '<path d="M15 18l-6-6 6-6"/>',
  'arrow-right': '<path d="m9 6 6 6-6 6"/>',
  'arrow-up': '<path d="m6 15 6-6 6 6"/>',
  'arrow-down': '<path d="m6 9 6 6 6-6"/>',
  cross: '<path d="M18 6 6 18M6 6l12 12"/>',
  delete: '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  success: '<path d="M20 6 9 17l-5-5"/>',
  link: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  'play-circle-o': '<circle cx="12" cy="12" r="9"/><path d="m10 9 5 3-5 3z"/>',
  revoke: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-1"/>',
  logout:
    '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  service:
    '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>',
  'service-o':
    '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>',
  wrench:
    '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  'guide-o': '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  replay: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  'coupon-o':
    '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M13 6v12" stroke-dasharray="2 2"/>',
  'balance-pay':
    '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><circle cx="16.5" cy="14" r="1"/>',
  'add-o': '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  'calendar-o':
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  'alarm-clock': '<circle cx="12" cy="13" r="7"/><path d="M12 10v3l2 1"/><path d="M5 4 2 7"/><path d="M19 4l3 3"/><path d="M7 20l-2 2"/><path d="M17 20l2 2"/>',
  logistics:
    '<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
  truck:
    '<rect x="2.5" y="6" width="9.5" height="10" rx="1.3"/><path d="M12 8.6h3.4a1 1 0 0 1 .8.4l3.1 4a1 1 0 0 1 .2.6V16h-7.5"/><circle cx="6.8" cy="17.7" r="2.3"/><circle cx="16.8" cy="17.7" r="2.3"/>',
  'map-marked':
    '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  'contact-o': '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  contact: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  'eye-o': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  'friends-o':
    '<circle cx="9" cy="8" r="3"/><path d="M2 20a7 7 0 0 1 14 0"/><path d="M16 5a3 3 0 0 1 0 6"/><path d="M22 20a6 6 0 0 0-5-5.9"/>',
  'orders-o':
    '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  ...TRACK_POINT_ICONS,
}

export const iconNames = Object.keys(ICONS)
