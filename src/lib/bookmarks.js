const BASE62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * @typedef {{ url: string, slug: string }} Bookmark
 */

export function normalizeBookmarkUrl(value) {
  const input = value.trim();
  if (!input) throw new Error('Enter a URL to save.');

  let candidate = input;
  if (candidate.startsWith('//')) {
    candidate = `https:${candidate}`;
  } else if (!/^https?:\/\//i.test(candidate)) {
    if (/^[a-z][a-z\d+.-]*:/i.test(candidate)) {
      throw new Error('Enter a valid HTTP or HTTPS URL.');
    }
    candidate = `https://${candidate}`;
  }

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Enter a valid URL.');
  }

  if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) {
    throw new Error('Enter a valid HTTP or HTTPS URL.');
  }

  return parsed.href;
}

export function parseBookmarks(value) {
  if (typeof value !== 'string' || value.length === 0) return [];

  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry) => {
      if (
        entry === null
        || typeof entry !== 'object'
        || typeof entry.url !== 'string'
        || typeof entry.slug !== 'string'
        || !/^mona-[0-9a-zA-Z]{4}$/.test(entry.slug)
      ) {
        return [];
      }

      try {
        const url = normalizeBookmarkUrl(entry.url);
        if (url !== entry.url) return [];
        return [{ url, slug: entry.slug }];
      } catch {
        return [];
      }
    });
  } catch {
    return [];
  }
}

export function formatBookmark({ url, slug }) {
  return `${url} :: ${slug}`;
}

export function createSlug(existing = new Set(), random = Math.random) {
  for (let attempt = 0; attempt < 16; attempt += 1) {
    let suffix = '';
    for (let index = 0; index < 4; index += 1) {
      suffix += BASE62[Math.floor(random() * BASE62.length)];
    }
    const slug = `mona-${suffix}`;
    if (!existing.has(slug)) return slug;
  }

  let suffix = 0;
  let slug;
  do {
    slug = `mona-${encodeBase62(suffix).padStart(4, '0')}`;
    suffix += 1;
  } while (existing.has(slug));
  return slug;
}

function encodeBase62(value) {
  if (value === 0) return '0';
  let encoded = '';
  while (value > 0) {
    encoded = BASE62[value % BASE62.length] + encoded;
    value = Math.floor(value / BASE62.length);
  }
  return encoded;
}
