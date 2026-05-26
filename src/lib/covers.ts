// Fetches book covers from Open Library (free, no auth, CORS-enabled).
// Cached in localStorage per story id to avoid repeated network calls.

const CACHE_PREFIX = "cover:";
const NONE = "__none__";

type CacheValue = string; // URL or NONE

function readCache(id: string): CacheValue | null {
  try {
    return localStorage.getItem(CACHE_PREFIX + id);
  } catch {
    return null;
  }
}

function writeCache(id: string, value: CacheValue) {
  try {
    localStorage.setItem(CACHE_PREFIX + id, value);
  } catch {
    /* ignore quota errors */
  }
}

export async function fetchCover(
  title: string,
  author: string,
): Promise<string | null> {
  const url = `https://openlibrary.org/search.json?title=${encodeURIComponent(
    title,
  )}&author=${encodeURIComponent(author)}&limit=3`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      docs?: Array<{ cover_i?: number; cover_edition_key?: string }>;
    };
    const hit = data.docs?.find((d) => d.cover_i) ?? data.docs?.[0];
    if (hit?.cover_i) {
      return `https://covers.openlibrary.org/b/id/${hit.cover_i}-L.jpg`;
    }
    if (hit?.cover_edition_key) {
      return `https://covers.openlibrary.org/b/olid/${hit.cover_edition_key}-L.jpg`;
    }
    return null;
  } catch {
    return null;
  }
}

export async function resolveCover(
  id: string,
  title: string,
  author: string,
): Promise<string | null> {
  const cached = readCache(id);
  if (cached === NONE) return null;
  if (cached) return cached;
  const found = await fetchCover(title, author);
  writeCache(id, found ?? NONE);
  return found;
}

export function getCachedCover(id: string): string | null {
  const cached = readCache(id);
  if (!cached || cached === NONE) return null;
  return cached;
}
