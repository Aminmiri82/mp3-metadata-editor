import { useDropzone } from 'react-dropzone';
import type { TrackRecord } from '../lib/types';
import { EmptyPad } from './EmptyPad';
import { TrackCard } from './TrackCard';

const PAD_COUNT = 16;

type TrackListProps = {
  tracks: TrackRecord[];
  selectedTrackId: string | null;
  onSelectTrack: (trackId: string) => void;
  onDropFiles: (files: File[]) => void;
  isDropDisabled: boolean;
  isPerformanceMode?: boolean;
  playingPadIds?: Set<string>;
  onPadTrigger?: (trackId: string) => void;
};

export function TrackList({
  tracks,
  selectedTrackId,
  onSelectTrack,
  onDropFiles,
  isDropDisabled,
  isPerformanceMode,
  playingPadIds,
  onPadTrigger,
}: TrackListProps) {
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: { 'audio/mpeg': ['.mp3'] },
    disabled: isDropDisabled,
    noKeyboard: false,
    noClick: true,
    onDrop: (acceptedFiles, fileRejections) => {
      onDropFiles([...acceptedFiles, ...fileRejections.map((r) => r.file)]);
    },
  });

  // Show all loaded tracks + fill empty slots up to 16 minimum
  const totalSlots = Math.max(PAD_COUNT, tracks.length);
  const emptySlots = totalSlots - tracks.length;
  const hasOverflow = tracks.length > PAD_COUNT;

  return (
    <section {...getRootProps()} className="outline-none flex flex-col gap-2 h-full min-h-0">
      <input {...getInputProps()} />

      {/* Bank label */}
      <div className="flex items-center justify-between flex-shrink-0">
        <p className="faceplate-label" style={{ color: isDragActive ? '#7ab8d4' : isPerformanceMode ? '#4a8a6a' : undefined }}>
          {isDragActive
            ? '>> Drop to load <<'
            : isPerformanceMode
            ? `Song Mode · ${tracks.length} sample${tracks.length !== 1 ? 's' : ''}`
            : hasOverflow
            ? `Bank A · ${tracks.length} tracks`
            : `Bank A · ${tracks.length} / ${PAD_COUNT}`}
        </p>
        <p className="faceplate-label">
          {isPerformanceMode ? (
            <span style={{ color: '#4a8a6a' }}>Tap pad to play</span>
          ) : hasOverflow ? (
            <span style={{ color: '#c4a44a' }}>scroll ↕</span>
          ) : (
            'Tap pad to edit'
          )}
        </p>
      </div>

      {/* Scrollable grid */}
      <div
        className="flex-1 min-h-0"
        style={{
          overflowY: 'auto',
          scrollbarWidth: 'thin',
          scrollbarColor: '#3a3a40 transparent',
          padding: '4px 4px 4px 4px',
          margin: '-4px -4px -4px -4px',
          ...(isDragActive
            ? { outline: '2px dashed #7ab8d4', outlineOffset: '6px', borderRadius: '8px' }
            : {}),
        }}
      >
        <div
          className="grid grid-cols-4 gap-2"
          style={{
            gridTemplateRows: hasOverflow ? undefined : 'repeat(4, 1fr)',
            height: hasOverflow ? undefined : '100%',
          }}
        >
          {tracks.map((track, index) => (
            <TrackCard
              key={track.id}
              track={track}
              index={index}
              isSelected={track.id === selectedTrackId}
              onSelect={() => onSelectTrack(track.id)}
              isPerformanceMode={isPerformanceMode}
              isPadPlaying={playingPadIds?.has(track.id)}
              onPadTrigger={() => onPadTrigger?.(track.id)}
            />
          ))}

          {Array.from({ length: emptySlots }).map((_, i) => (
            <EmptyPad
              key={`empty-${i}`}
              number={tracks.length + i + 1}
              onOpen={open}
              disabled={isDropDisabled}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
