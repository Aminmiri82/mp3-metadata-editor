import { useState, useEffect } from 'react';
import { MasterMode, type MasterModeProps } from './MasterMode';
import { ProgramMode, type ProgramModeProps } from './ProgramMode';
import { sfxClick } from '../lib/useSfx';
import { useEasterEggs } from '../lib/easterEggs';
type TrackEditorProps = ProgramModeProps & MasterModeProps;

export function TrackEditor({
  hasTrack,
  trackTitle,
  fileName,
  effective,
  overrides,
  onTextChange,
  onClearField,
  onCoverChange,
  onResetTrack,
  defaults,
  coverName,
  onDefaultTextChange,
  onDefaultCoverChange,
  onClearDefaultCover,
}: TrackEditorProps) {
  const [mode, setMode] = useState<'program' | 'master'>('program');
  const { setProgramModeActive, setHasSelectedTrack } = useEasterEggs();

  useEffect(() => {
    setProgramModeActive(mode === 'program');
  }, [mode, setProgramModeActive]);

  useEffect(() => {
    setHasSelectedTrack(hasTrack);
  }, [hasTrack, setHasSelectedTrack]);

  return (
    <div className="editor-panel flex flex-col gap-2 overflow-hidden" style={{ padding: '10px 14px 12px', minHeight: 0 }}>
      {/* ── Mode Toggle ── */}
      <div className="flex gap-2 shrink-0">
        <button
          type="button"
          data-testid="mode-program"
          onClick={() => { sfxClick(); setMode('program'); }}
          className="flex-1 flex items-center justify-center gap-2 rounded border font-bold transition-all duration-100"
          style={{
            padding: '7px 8px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.58rem',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            ...(mode === 'program'
              ? {
                  background: '#1e1e14',
                  borderColor: '#c4a44a',
                  color: '#c4a44a',
                  boxShadow:
                    'inset 0 2px 6px rgba(0,0,0,0.4), 0 0 12px rgba(196,164,74,0.12)',
                }
              : {
                  background: '#1a1a1e',
                  borderColor: '#2a2a2e',
                  color: '#4a4840',
                  boxShadow:
                    'inset 0 1px 0 rgba(255,255,255,0.04), inset 0 -2px 0 rgba(0,0,0,0.3), 0 3px 8px rgba(0,0,0,0.4)',
                }),
          }}
        >
          <span className={`led ${mode === 'program' ? 'led-amber' : 'led-dim'}`} />
          Program
        </button>
        <button
          type="button"
          data-testid="mode-master"
          onClick={() => { sfxClick(); setMode('master'); }}
          className="flex-1 flex items-center justify-center gap-2 rounded border font-bold transition-all duration-100"
          style={{
            padding: '7px 8px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.58rem',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            ...(mode === 'master'
              ? {
                  background: '#0e1e2e',
                  borderColor: '#7ab8d4',
                  color: '#7ab8d4',
                  boxShadow:
                    'inset 0 2px 6px rgba(0,0,0,0.4), 0 0 12px rgba(122,184,212,0.12)',
                }
              : {
                  background: '#1a1a1e',
                  borderColor: '#2a2a2e',
                  color: '#4a4840',
                  boxShadow:
                    'inset 0 1px 0 rgba(255,255,255,0.04), inset 0 -2px 0 rgba(0,0,0,0.3), 0 3px 8px rgba(0,0,0,0.4)',
                }),
          }}
        >
          <span className={`led ${mode === 'master' ? 'led-cyan' : 'led-dim'}`} />
          Master
        </button>
      </div>

      {/* ── Panel content ── */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#3a3a40 transparent', minHeight: 0, padding: '4px 4px 0', margin: '-4px -4px 0' }}>
        {mode === 'program' ? (
          <ProgramMode
            hasTrack={hasTrack}
            trackTitle={trackTitle}
            fileName={fileName}
            effective={effective}
            overrides={overrides}
            onTextChange={onTextChange}
            onClearField={onClearField}
            onCoverChange={onCoverChange}
            onResetTrack={onResetTrack}
          />
        ) : (
          <MasterMode
            defaults={defaults}
            coverName={coverName}
            onDefaultTextChange={onDefaultTextChange}
            onDefaultCoverChange={onDefaultCoverChange}
            onClearDefaultCover={onClearDefaultCover}
          />
        )}
      </div>
    </div>
  );
}
