import { useDropzone } from 'react-dropzone';
import type { TrackRecord } from '../lib/types';
import { TrackCard } from './TrackCard';

const PAD_COUNT = 16;

type TrackListProps = {
  tracks: TrackRecord[];
  selectedTrackId: string | null;
  onSelectTrack: (trackId: string) => void;
  onDropFiles: (files: File[]) => void;
  isDropDisabled: boolean;
};

export function TrackList({
  tracks,
  selectedTrackId,
  onSelectTrack,
  onDropFiles,
  isDropDisabled,
}: TrackListProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'audio/mpeg': ['.mp3'] },
    disabled: isDropDisabled,
    noKeyboard: false,
    noClick: true, // clicks handled by empty pads
    onDrop: (acceptedFiles, fileRejections) => {
      onDropFiles([...acceptedFiles, ...fileRejections.map((r) => r.file)]);
    },
  });

  const emptySlots = Math.max(0, PAD_COUNT - tracks.length);

  return (
    <section {...getRootProps()} className="outline-none">
      <input {...getInputProps()} />

      {/* Bank label */}
      <div className="mb-3 flex items-center justify-between">
        <p className="faceplate-label" style={{ color: isDragActive ? '#7ab8d4' : undefined }}>
          {isDragActive ? '>> Drop to load <<' : `Bank A · ${tracks.length} / ${PAD_COUNT} loaded`}
        </p>
        <p className="faceplate-label">Tap pad to edit</p>
      </div>

      <div
        className="grid grid-cols-4 gap-3"
        style={isDragActive ? { outline: '2px dashed #7ab8d4', outlineOffset: '6px', borderRadius: '8px' } : undefined}
      >
        {/* Loaded track pads */}
        {tracks.map((track, index) => (
          <TrackCard
            key={track.id}
            track={track}
            index={index}
            isSelected={track.id === selectedTrackId}
            onSelect={() => onSelectTrack(track.id)}
          />
        ))}

        {/* Empty / unloaded pads */}
        {Array.from({ length: emptySlots }).map((_, i) => (
          <EmptyPad key={`empty-${i}`} number={tracks.length + i + 1} />
        ))}
      </div>
    </section>
  );
}

function EmptyPad({ number }: { number: number }) {
  return (
    <div className="mpc-pad mpc-pad-empty">
      <span className="pad-number">{String(number).padStart(2, '0')}</span>
      <div
        style={{
          width: '40%',
          aspectRatio: '1',
          borderRadius: '50%',
          background: '#141416',
          boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.7)',
        }}
      />
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.52rem',
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: '#2a2a2e',
        }}
      >
        — empty —
      </span>
    </div>
  );
}
