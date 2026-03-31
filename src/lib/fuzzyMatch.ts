const NOISE_TOKENS = new Set([
  'mp3skull', 'mp3download', 'mp3juices', 'mp3clan', 'mp3goo',
  'downloadming', 'pagalworld', 'djmaza', 'songspk', 'freshmaza',
  'www', 'com', 'net', 'org', 'http', 'https',
]);

function normalizeFileName(name: string): string {
  let s = name
    .replace(/\.mp3$/i, '')
    .replace(/^[\d]+[\s._-]+/, '')   // strip leading track numbers
    .replace(/[_-]/g, ' ')
    .toLowerCase();

  // strip noise tokens
  s = s
    .split(/\s+/)
    .filter((t) => !NOISE_TOKENS.has(t))
    .join(' ');

  return s.replace(/\s+/g, ' ').trim();
}

function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/\s+/g, ' ').trim();
}

function tokenize(s: string): Set<string> {
  return new Set(s.split(/\s+/).filter(Boolean));
}

function tokenScore(a: Set<string>, b: Set<string>): number {
  let overlap = 0;
  for (const t of a) {
    if (b.has(t)) overlap++;
  }
  const maxLen = Math.max(a.size, b.size);
  return maxLen === 0 ? 0 : overlap / maxLen;
}

export function matchTracksToFiles(
  files: { id: string; fileName: string }[],
  trackTitles: string[],
): Map<string, string> {
  const result = new Map<string, string>();
  if (files.length === 0 || trackTitles.length === 0) return result;

  const normFiles = files.map((f, i) => ({
    id: f.id,
    index: i,
    tokens: tokenize(normalizeFileName(f.fileName)),
  }));

  const normTracks = trackTitles.map((t, i) => ({
    title: t,
    index: i,
    tokens: tokenize(normalizeTitle(t)),
  }));

  // score every pair
  const pairs: { fileIdx: number; trackIdx: number; score: number; posDiff: number }[] = [];
  for (let fi = 0; fi < normFiles.length; fi++) {
    for (let ti = 0; ti < normTracks.length; ti++) {
      const score = tokenScore(normFiles[fi].tokens, normTracks[ti].tokens);
      if (score > 0) {
        pairs.push({
          fileIdx: fi,
          trackIdx: ti,
          score,
          posDiff: Math.abs(fi - ti),
        });
      }
    }
  }

  // sort: highest score first, tie-break by positional proximity
  pairs.sort((a, b) => b.score - a.score || a.posDiff - b.posDiff);

  const usedFiles = new Set<number>();
  const usedTracks = new Set<number>();

  for (const p of pairs) {
    if (usedFiles.has(p.fileIdx) || usedTracks.has(p.trackIdx)) continue;
    usedFiles.add(p.fileIdx);
    usedTracks.add(p.trackIdx);
    result.set(normFiles[p.fileIdx].id, normTracks[p.trackIdx].title);
  }

  return result;
}
