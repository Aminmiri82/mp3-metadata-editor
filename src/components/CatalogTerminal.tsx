import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import type {
  BatchDefaults,
  CatalogTerminalHandle,
  MBReleaseDetail,
  MBReleaseSearchResult,
  TrackRecord,
} from '../lib/types';
import { searchReleases, fetchReleaseTracks } from '../lib/musicbrainz';
import { matchTracksToFiles } from '../lib/fuzzyMatch';

type Phase =
  | 'query'
  | 'searching'
  | 'results'
  | 'loading-tracks'
  | 'tracks'
  | 'confirm'
  | 'applying'
  | 'done';

type TermLine = { text: string; style: 'label' | 'value' | 'dim' | 'warn' };

type CatalogTerminalProps = {
  tracks: TrackRecord[];
  onApply: (defaults: Partial<BatchDefaults>, titleMap: Map<string, string>) => void;
  onExit: () => void;
};

export const CatalogTerminal = forwardRef<CatalogTerminalHandle, CatalogTerminalProps>(
  function CatalogTerminal({ tracks, onApply, onExit }, ref) {
    const [phase, setPhase] = useState<Phase>('query');
    const [queryText, setQueryText] = useState('');
    const [searchResults, setSearchResults] = useState<MBReleaseSearchResult[]>([]);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [releaseDetail, setReleaseDetail] = useState<MBReleaseDetail | null>(null);
    const [lines, setLines] = useState<TermLine[]>([
      { text: '> Enter album name:', style: 'label' },
    ]);
    const [confirmInput, setConfirmInput] = useState('');

    const inputRef = useRef<HTMLInputElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-focus hidden input
    useEffect(() => {
      inputRef.current?.focus();
    }, [phase]);

    // Auto-scroll to bottom when new content appears
    useEffect(() => {
      const el = scrollRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    }, [lines, phase]);

    const appendLines = useCallback((newLines: TermLine[]) => {
      setLines((prev) => [...prev, ...newLines]);
    }, []);

    // ── Search ────────────────────────────────────────
    const doSearch = useCallback(
      async (q: string) => {
        setPhase('searching');
        appendLines([
          { text: `  "${q}"`, style: 'value' },
          { text: 'Searching MusicBrainz...', style: 'dim' },
        ]);

        try {
          const results = await searchReleases(q);
          if (results.length === 0) {
            appendLines([
              { text: 'No results found.', style: 'dim' },
              { text: '> Enter album name:', style: 'label' },
            ]);
            setPhase('query');
            return;
          }
          setSearchResults(results);
          setSelectedIndex(0);
          setPhase('results');
          appendLines([
            { text: `Found ${results.length} releases:`, style: 'label' },
          ]);
        } catch (err: any) {
          appendLines([
            { text: `ERR: ${err.message}`, style: 'warn' },
            { text: '> Enter album name:', style: 'label' },
          ]);
          setPhase('query');
        }
      },
      [appendLines],
    );

    // ── Fetch tracks ──────────────────────────────────
    const doFetchTracks = useCallback(
      async (release: MBReleaseSearchResult) => {
        setPhase('loading-tracks');
        appendLines([
          { text: `Loading "${release.title}"...`, style: 'dim' },
        ]);

        try {
          const detail = await fetchReleaseTracks(release.id);
          setReleaseDetail(detail);
          setSelectedIndex(0);
          setPhase('tracks');
          appendLines([
            { text: `${detail.title} \u2014 ${detail.artistCredit}`, style: 'value' },
            { text: `${detail.tracks.length} tracks:`, style: 'label' },
          ]);
        } catch (err: any) {
          appendLines([{ text: `ERR: ${err.message}`, style: 'warn' }]);
          setPhase('results');
        }
      },
      [appendLines],
    );

    // ── Apply metadata ────────────────────────────────
    const pendingApply = useRef<{ defaults: Partial<BatchDefaults>; titleMap: Map<string, string> } | null>(null);

    const doApply = useCallback(() => {
      if (!releaseDetail) return;
      setPhase('applying');

      const defaults: Partial<BatchDefaults> = {
        album: releaseDetail.title,
        artist: releaseDetail.artistCredit,
        albumArtist: releaseDetail.artistCredit,
      };
      if (releaseDetail.date) {
        defaults.year = releaseDetail.date.slice(0, 4);
      }
      if (releaseDetail.genres.length > 0) {
        defaults.genre = releaseDetail.genres[0];
      }

      const titleMap = matchTracksToFiles(
        tracks.map((t) => ({ id: t.id, fileName: t.original.fileName })),
        releaseDetail.tracks.map((t) => t.title),
      );

      // Build all lines upfront, stagger them visually
      const allLines: TermLine[] = [
        { text: `> Writing metadata...`, style: 'dim' },
        { text: `  album    : ${defaults.album}`, style: 'value' },
        { text: `  artist   : ${defaults.artist}`, style: 'value' },
        ...(defaults.year ? [{ text: `  year     : ${defaults.year}`, style: 'value' as const }] : []),
        ...(defaults.genre ? [{ text: `  genre    : ${defaults.genre}`, style: 'value' as const }] : []),
        { text: `  titles   : ${titleMap.size} matched`, style: 'value' },
        { text: '', style: 'dim' },
        { text: 'OK.', style: 'value' },
      ];

      // Store for after animation completes
      pendingApply.current = { defaults, titleMap };

      // Reveal lines one at a time
      setLines([allLines[0]]);
      let i = 1;
      const interval = setInterval(() => {
        if (i < allLines.length) {
          const line = allLines[i];
          setLines((prev) => [...prev, line]);
          i++;
        } else {
          clearInterval(interval);
          // Let "OK." render, then hand off
          setTimeout(() => {
            const pending = pendingApply.current;
            if (pending) {
              pendingApply.current = null;
              onApply(pending.defaults, pending.titleMap);
            }
          }, 400);
        }
      }, 80);
    }, [releaseDetail, tracks, onApply]);

    // ── Initiate apply (with mismatch check) ──────────
    const initiateApply = useCallback(() => {
      if (!releaseDetail) return;
      const fileCount = tracks.length;
      const trackCount = releaseDetail.tracks.length;

      if (fileCount !== trackCount) {
        setPhase('confirm');
        setConfirmInput('');
        setLines([
          { text: `Track count mismatch: ${fileCount} loaded | ${trackCount} in catalog`, style: 'label' },
          { text: 'Continue anyway? (y/n):', style: 'label' },
        ]);
      } else {
        doApply();
      }
    }, [releaseDetail, tracks, appendLines, doApply]);

    // ── D-pad / keyboard handler ──────────────────────
    const handleDirection = useCallback(
      (dir: 'up' | 'down' | 'left' | 'right' | 'ok') => {
        if (phase === 'query') {
          if (dir === 'ok' && queryText.trim()) {
            doSearch(queryText.trim());
          }
          return;
        }

        if (phase === 'results') {
          if (dir === 'up') {
            setSelectedIndex((i) => Math.max(0, i - 1));
          } else if (dir === 'down') {
            setSelectedIndex((i) => Math.min(searchResults.length - 1, i + 1));
          } else if (dir === 'ok') {
            const sel = searchResults[selectedIndex];
            if (sel) doFetchTracks(sel);
          } else if (dir === 'left') {
            setPhase('query');
            setSearchResults([]);
            setQueryText('');
            setLines([{ text: '> Enter album name:', style: 'label' }]);
          }
          return;
        }

        if (phase === 'tracks') {
          if (!releaseDetail) return;
          if (dir === 'up') {
            setSelectedIndex((i) => Math.max(0, i - 1));
          } else if (dir === 'down') {
            setSelectedIndex((i) => Math.min(releaseDetail.tracks.length - 1, i + 1));
          } else if (dir === 'ok') {
            initiateApply();
          } else if (dir === 'left') {
            setPhase('results');
            setReleaseDetail(null);
            setSelectedIndex(0);
          }
          return;
        }
      },
      [phase, queryText, searchResults, selectedIndex, releaseDetail, doSearch, doFetchTracks, initiateApply],
    );

    useImperativeHandle(ref, () => ({ handleDpad: handleDirection }), [handleDirection]);

    // ── Keyboard input ────────────────────────────────
    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        // Confirm phase: only y/n keys
        if (phase === 'confirm') {
          const k = e.key.toLowerCase();
          if (k === 'y') {
            setConfirmInput('y');
            appendLines([{ text: '> y', style: 'value' }]);
            doApply();
          } else if (k === 'n') {
            setConfirmInput('n');
            appendLines([
              { text: '> n', style: 'value' },
              { text: 'Aborted.', style: 'dim' },
            ]);
            setPhase('tracks');
          }
          return;
        }

        if (phase === 'query') {
          if (e.key === 'Enter' && queryText.trim()) {
            doSearch(queryText.trim());
          } else if (e.key === 'Backspace') {
            setQueryText((q) => q.slice(0, -1));
          } else if (e.key.length === 1) {
            setQueryText((q) => q + e.key);
          }
          return;
        }

        const dirMap: Record<string, 'up' | 'down' | 'left' | 'right' | 'ok'> = {
          ArrowUp: 'up',
          ArrowDown: 'down',
          ArrowLeft: 'left',
          Enter: 'ok',
        };
        const dir = dirMap[e.key];
        if (dir) handleDirection(dir);
      },
      [phase, queryText, confirmInput, doSearch, handleDirection, doApply, appendLines],
    );

    // ── Render helpers ────────────────────────────────
    const lineClass = (style: TermLine['style']) => {
      switch (style) {
        case 'value':
          return 'lcd-value';
        case 'dim':
          return 'lcd-value-dim';
        case 'warn':
          return 'lcd-value lcd-line-warn';
        default:
          return 'lcd-label';
      }
    };

    return (
      <div
        style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative', zIndex: 4 }}
        onClick={() => inputRef.current?.focus()}
      >
        {/* Hidden input for keyboard capture */}
        <input
          ref={inputRef}
          style={{ position: 'absolute', opacity: 0, width: 0, height: 0, pointerEvents: 'none' }}
          onKeyDown={handleKeyDown}
          aria-label="Catalog terminal input"
        />

        {/* Terminal area — keyboard/dpad scroll only */}
        <div
          ref={scrollRef}
          onWheel={(e) => e.preventDefault()}
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            padding: '8px 0',
            scrollbarWidth: 'none',
          }}
        >
          {/* History lines */}
          {lines.map((line, i) => (
            <div key={i} className={`lcd-line ${lineClass(line.style)}`}>
              {line.text}
            </div>
          ))}

          {/* Query input line */}
          {phase === 'query' && (
            <div className="lcd-line lcd-value">
              {'> '}{queryText}<span className="lcd-cursor">{'\u2588'}</span>
            </div>
          )}

          {/* Searching indicator */}
          {phase === 'searching' && (
            <div className="lcd-line lcd-value-dim">...</div>
          )}

          {/* Results list */}
          {phase === 'results' &&
            searchResults.map((r, i) => (
              <div
                key={r.id}
                className={`lcd-line ${i === selectedIndex ? 'lcd-value lcd-line-selected' : 'lcd-label'}`}
                ref={(el) => {
                  if (i === selectedIndex && el) {
                    el.scrollIntoView({ block: 'nearest' });
                  }
                }}
              >
                {i === selectedIndex ? '[x]' : '[ ]'} {r.title} \u2014 {r.artistCredit}{' '}
                {r.date ? `(${r.date.slice(0, 4)})` : ''} [{r.trackCount}trk]
              </div>
            ))}

          {/* Loading tracks indicator */}
          {phase === 'loading-tracks' && (
            <div className="lcd-line lcd-value-dim">Loading...</div>
          )}

          {/* Track listing */}
          {phase === 'tracks' &&
            releaseDetail?.tracks.map((t, i) => (
              <div
                key={i}
                className={`lcd-line ${i === selectedIndex ? 'lcd-value lcd-line-selected' : 'lcd-label'}`}
                ref={(el) => {
                  if (i === selectedIndex && el) {
                    el.scrollIntoView({ block: 'nearest' });
                  }
                }}
              >
                {String(t.position).padStart(2, '0')}. {t.title}
              </div>
            ))}

          {/* Confirm prompt cursor */}
          {phase === 'confirm' && !confirmInput && (
            <div className="lcd-line lcd-value">
              {'> '}<span className="lcd-cursor">{'\u2588'}</span>
            </div>
          )}
        </div>

        {/* Hint bar */}
        <div className="lcd-hint" style={{ flexShrink: 0, borderTop: '1px solid #0e1e0e' }}>
          {phase === 'query' && 'TYPE TO SEARCH  |  ENTER TO SUBMIT'}
          {phase === 'searching' && 'SEARCHING...'}
          {phase === 'results' && '\u2190 BACK    \u2191\u2193 SELECT    OK CONFIRM'}
          {phase === 'loading-tracks' && 'LOADING...'}
          {phase === 'tracks' && '\u2190 BACK    \u2191\u2193 BROWSE    OK APPLY'}
          {phase === 'confirm' && ''}
          {phase === 'applying' && 'WRITING...'}
          {phase === 'done' && 'DONE'}
        </div>
      </div>
    );
  },
);
