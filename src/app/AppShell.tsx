import { ActionButtons } from '../components/ActionButtons';
import { BrandHeader } from '../components/BrandHeader';
import { ChassisScrews } from '../components/ChassisScrews';
import { ChassisSticker } from '../components/ChassisSticker';
import { DecorControls } from '../components/DecorControls';
import { InlineNotice } from '../components/InlineNotice';
import { LcdStatus } from '../components/LcdStatus';
import { TrackDisplay } from '../components/TrackDisplay';
import { TrackEditor } from '../components/TrackEditor';
import { TrackList } from '../components/TrackList';
import { EMPTY_EDITABLE_FIELDS } from '../lib/metadata';
import { useTrackStore } from '../lib/useTrackStore';
import { useKnob } from '../lib/useKnob';
import { useAudioEngine } from '../lib/useAudioEngine';
import { useCallback, useMemo, useRef, useState } from 'react';
import type { BatchDefaults, CatalogTerminalHandle, DisplayMode } from '../lib/types';

export function AppShell() {
  const brandKnob = useKnob(0);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('main');
  const catalogRef = useRef<CatalogTerminalHandle>(null);
  const { engine, playbackState, isRecording, currentTime, duration } = useAudioEngine();
  const [playingPadIds, setPlayingPadIds] = useState<Set<string>>(new Set());
  const {
    clearDefaultCover,
    defaultCoverName,
    defaults,
    handleClearBatch,
    handleClearTrackField,
    handleDefaultCoverChange,
    handleDefaultTextChange,
    mergeBatchDefaults,
    applyCatalogMetadata,
    handleDropFiles,
    handleExport,
    handleResetTrack,
    handleSelectTrack,
    handleTrackCoverChange,
    handleTrackTextChange,
    isExporting,
    isParsing,
    notices,
    selectedTrack,
    selectedTrackId,
    tracks,
  } = useTrackStore();

  const handleCatalogApply = useCallback(
    (newDefaults: Partial<BatchDefaults>, titleMap: Map<string, string>) => {
      applyCatalogMetadata(newDefaults, titleMap);
      setDisplayMode('main');
    },
    [applyCatalogMetadata],
  );

  const handleCatalogExit = useCallback(() => {
    setDisplayMode('main');
  }, []);

  const isPerformanceMode = displayMode === 'performance';

  const handleTransport = useCallback(
    (action: 'rec' | 'stop' | 'play') => {
      if (!isPerformanceMode) return;
      switch (action) {
        case 'play':
          if (playbackState === 'playing') {
            engine.pause();
          } else {
            engine.play();
          }
          break;
        case 'stop':
          engine.stopMain();
          if (isRecording) engine.stopRecording();
          break;
        case 'rec':
          if (isRecording) {
            engine.stopRecording();
          } else {
            engine.startRecording();
          }
          break;
      }
    },
    [engine, playbackState, isRecording, isPerformanceMode],
  );

  const handlePadTrigger = useCallback(
    (trackId: string) => {
      if (!isPerformanceMode) return;
      const track = tracks.find((t) => t.id === trackId);
      if (!track) return;
      engine.triggerPad(trackId, track.file);
      setPlayingPadIds((prev) => new Set(prev).add(trackId));
      setTimeout(() => {
        setPlayingPadIds((prev) => {
          if (!engine.isPadPlaying(trackId)) {
            const next = new Set(prev);
            next.delete(trackId);
            return next;
          }
          return prev;
        });
      }, 500);
    },
    [engine, tracks, isPerformanceMode],
  );

  const playingPadIdsSet = useMemo(() => playingPadIds, [playingPadIds]);

  return (
    <div className="mpc-chassis">
      <ChassisScrews />
      <ChassisSticker
        text="RIP J DILLA"
        style={{ bottom: '14px', left: '24px', transform: 'rotate(1.8deg)' }}
      />

      <div className="panel flex flex-col" style={{ padding: '12px 14px', overflowX: 'hidden', overflowY: 'auto', minHeight: 0, gap: '10px' }}>
        <BrandHeader knobAngle={brandKnob.angle} onKnobMouseDown={brandKnob.onMouseDown} />
        <LcdStatus isParsing={isParsing} trackCount={tracks.length} />
        <DecorControls
          displayMode={displayMode}
          onDisplayModeChange={setDisplayMode}
          onDpadPress={(dir) => catalogRef.current?.handleDpad(dir)}
          onTransport={handleTransport}
        />
        <ActionButtons
          hasTrack={tracks.length > 0}
          isExporting={isExporting}
          onClear={handleClearBatch}
          onExport={handleExport}
        />
      </div>

      <TrackDisplay
        track={selectedTrack}
        tracks={tracks}
        displayMode={displayMode}
        onCatalogApply={handleCatalogApply}
        onCatalogExit={handleCatalogExit}
        catalogRef={catalogRef}
        engine={engine}
        playbackState={playbackState}
        isRecording={isRecording}
        currentTime={currentTime}
        duration={duration}
      />

      <div className="section-panel flex flex-col" style={{ padding: '14px', overflow: 'hidden', minHeight: 0 }}>
        {notices.length > 0 && (
          <div className="flex flex-col gap-1" style={{ marginBottom: '8px', flexShrink: 0 }}>
            {notices.map((notice, i) => (
              <InlineNotice key={`${notice.message}-${i}`} notice={notice} />
            ))}
          </div>
        )}
        <TrackList
          tracks={tracks}
          selectedTrackId={selectedTrackId}
          onSelectTrack={handleSelectTrack}
          onDropFiles={handleDropFiles}
          isDropDisabled={isParsing || isExporting}
          isPerformanceMode={isPerformanceMode}
          playingPadIds={playingPadIdsSet}
          onPadTrigger={handlePadTrigger}
        />
      </div>

      <TrackEditor
        hasTrack={selectedTrack !== null}
        trackTitle={
          selectedTrack?.effective.title ||
          selectedTrack?.original.fileName.replace(/\.mp3$/i, '') ||
          ''
        }
        fileName={selectedTrack?.original.fileName ?? ''}
        effective={selectedTrack?.effective ?? EMPTY_EDITABLE_FIELDS}
        overrides={selectedTrack?.overrides ?? {}}
        onTextChange={(key, value) =>
          selectedTrack && handleTrackTextChange(selectedTrack.id, key, value)
        }
        onClearField={(key) => selectedTrack && handleClearTrackField(selectedTrack.id, key)}
        onCoverChange={(file) => selectedTrack && handleTrackCoverChange(selectedTrack.id, file)}
        onResetTrack={() => selectedTrack && handleResetTrack(selectedTrack.id)}
        defaults={defaults}
        coverName={defaultCoverName}
        onDefaultTextChange={handleDefaultTextChange}
        onDefaultCoverChange={handleDefaultCoverChange}
        onClearDefaultCover={clearDefaultCover}
      />
    </div>
  );
}
