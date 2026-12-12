const UTM_STORAGE_KEY = 'nutriharvest_utm_params';
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'] as const;

export type UtmParams = Partial<Record<(typeof UTM_KEYS)[number], string>>;

export function captureUtmParams(): void {
  if (typeof window === 'undefined') return;
  try {
    const search = new URLSearchParams(window.location.search);
    const collected: UtmParams = {};
    let hasNew = false;

    for (const key of UTM_KEYS) {
      const value = search.get(key)?.trim();
      if (value) {
        collected[key] = value.slice(0, 120);
        hasNew = true;
      }
    }

    if (hasNew) {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(collected));
    }
  } catch {
    // Ignore storage errors in restricted in-app browsers
  }
}

export function getStoredUtmParams(): UtmParams {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as UtmParams;
  } catch {
    return {};
  }
}

export function formatUtmReference(utm: UtmParams): string | null {
  const parts: string[] = [];
  if (utm.utm_source) parts.push(`src:${utm.utm_source}`);
  if (utm.utm_campaign) parts.push(`cmp:${utm.utm_campaign}`);
  if (utm.utm_content) parts.push(`cnt:${utm.utm_content}`);
  return parts.length > 0 ? parts.join(' | ') : null;
}
