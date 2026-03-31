import type { MBReleaseSearchResult, MBReleaseDetail, MBTrack } from './types';

let lastRequestTime = 0;

async function rateLimitedFetch(url: string): Promise<Response> {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < 1100) {
    await new Promise((r) => setTimeout(r, 1100 - elapsed));
  }
  lastRequestTime = Date.now();
  return fetch(url);
}

export async function searchReleases(
  query: string,
  limit = 10,
): Promise<MBReleaseSearchResult[]> {
  const url = `/api/mb/release?query=${encodeURIComponent(query)}&fmt=json&limit=${limit}`;
  const res = await rateLimitedFetch(url);
  if (!res.ok) throw new Error(`MusicBrainz search failed: ${res.status}`);

  const data = await res.json();
  const releases: unknown[] = data.releases ?? [];

  return releases.map((r: any) => ({
    id: r.id,
    title: r.title ?? '',
    artistCredit: (r['artist-credit'] ?? [])
      .map((ac: any) => (ac.name ?? '') + (ac.joinphrase ?? ''))
      .join(''),
    date: r.date ?? '',
    country: r.country ?? '',
    trackCount: r['track-count'] ?? 0,
    primaryType: r['release-group']?.['primary-type'] ?? '',
  }));
}

export async function fetchReleaseTracks(
  releaseId: string,
): Promise<MBReleaseDetail> {
  const url = `/api/mb/release/${releaseId}?inc=recordings+artist-credits+genres+release-groups&fmt=json`;
  const res = await rateLimitedFetch(url);
  if (!res.ok) throw new Error(`MusicBrainz lookup failed: ${res.status}`);

  const r = await res.json();

  const artistCredit = (r['artist-credit'] ?? [])
    .map((ac: any) => (ac.name ?? '') + (ac.joinphrase ?? ''))
    .join('');

  const genres: string[] = (r['release-group']?.genres ?? [])
    .sort((a: any, b: any) => (b.count ?? 0) - (a.count ?? 0))
    .map((g: any) => g.name ?? '');

  const tracks: MBTrack[] = (r.media ?? []).flatMap((m: any) =>
    (m.tracks ?? []).map((t: any) => ({
      position: t.position ?? 0,
      title: t.title ?? '',
      artistCredit: (t['artist-credit'] ?? [])
        .map((ac: any) => (ac.name ?? '') + (ac.joinphrase ?? ''))
        .join(''),
    })),
  );

  return {
    id: r.id,
    title: r.title ?? '',
    artistCredit,
    date: r.date ?? '',
    genres,
    tracks,
  };
}
