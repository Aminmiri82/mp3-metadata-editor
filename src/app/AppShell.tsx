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
import { DustOverlay } from '../components/DustOverlay';
import { EasterEggProvider } from '../lib/easterEggs';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useSelectedTrackId } from '../lib/trackSelection';
import type { BatchDefaults, CatalogTerminalHandle, DisplayMode, TrackRecord } from '../lib/types';

type SelectedTrackPanelProps = {
  tracks: TrackRecord[];
  displayMode: DisplayMode;
  onCatalogApply: (defaults: Partial<BatchDefaults>, titleMap: Map<string, string>) => void;
  onCatalogExit: () => void;
  catalogRef: React.RefObject<CatalogTerminalHandle | null>;
};

function SelectedTrackDisplayPanel({
  tracks,
  displayMode,
  onCatalogApply,
  onCatalogExit,
  catalogRef,
}: SelectedTrackPanelProps) {
  const selectedTrackId = useSelectedTrackId();
  const selectedTrack = useMemo(
    () => tracks.find((track) => track.id === selectedTrackId) ?? null,
    [selectedTrackId, tracks],
  );

  return (
    <TrackDisplay
      track={selectedTrack}
      tracks={tracks}
      displayMode={displayMode}
      onCatalogApply={onCatalogApply}
      onCatalogExit={onCatalogExit}
      catalogRef={catalogRef}
    />
  );
}

type SelectedTrackEditorPanelProps = {
  tracks: TrackRecord[];
  defaults: ReturnType<typeof useTrackStore>['defaults'];
  defaultCoverName: string;
  clearDefaultCover: () => void;
  handleClearTrackField: ReturnType<typeof useTrackStore>['handleClearTrackField'];
  handleTrackCoverChange: ReturnType<typeof useTrackStore>['handleTrackCoverChange'];
  handleTrackTextChange: ReturnType<typeof useTrackStore>['handleTrackTextChange'];
  handleResetTrack: ReturnType<typeof useTrackStore>['handleResetTrack'];
  handleDefaultTextChange: ReturnType<typeof useTrackStore>['handleDefaultTextChange'];
  handleDefaultCoverChange: ReturnType<typeof useTrackStore>['handleDefaultCoverChange'];
};

function SelectedTrackEditorPanel({
  tracks,
  defaults,
  defaultCoverName,
  clearDefaultCover,
  handleClearTrackField,
  handleTrackCoverChange,
  handleTrackTextChange,
  handleResetTrack,
  handleDefaultTextChange,
  handleDefaultCoverChange,
}: SelectedTrackEditorPanelProps) {
  const selectedTrackId = useSelectedTrackId();
  const selectedTrack = useMemo(
    () => tracks.find((track) => track.id === selectedTrackId) ?? null,
    [selectedTrackId, tracks],
  );

  return (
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
  );
}

export function AppShell() {
  const brandKnob = useKnob(0);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('main');
  const catalogRef = useRef<CatalogTerminalHandle>(null);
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

  const handleCatalogDpad = useCallback((dir: 'up' | 'down' | 'left' | 'right' | 'ok') => {
    catalogRef.current?.handleDpad(dir);
  }, []);

  return (
    <div className="mpc-chassis">
      <EasterEggProvider>
      <ChassisScrews />
      <DustOverlay />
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
          onDpadPress={handleCatalogDpad}
        />
        <ActionButtons
          hasTrack={tracks.length > 0}
          isExporting={isExporting}
          onClear={handleClearBatch}
          onExport={handleExport}
        />
      </div>

      <SelectedTrackDisplayPanel
        tracks={tracks}
        displayMode={displayMode}
        onCatalogApply={handleCatalogApply}
        onCatalogExit={handleCatalogExit}
        catalogRef={catalogRef}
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
          onSelectTrack={handleSelectTrack}
          onDropFiles={handleDropFiles}
          isDropDisabled={isParsing || isExporting}
        />
      </div>

      <SelectedTrackEditorPanel
        tracks={tracks}
        defaults={defaults}
        defaultCoverName={defaultCoverName}
        clearDefaultCover={clearDefaultCover}
        handleClearTrackField={handleClearTrackField}
        handleTrackCoverChange={handleTrackCoverChange}
        handleTrackTextChange={handleTrackTextChange}
        handleResetTrack={handleResetTrack}
        handleDefaultTextChange={handleDefaultTextChange}
        handleDefaultCoverChange={handleDefaultCoverChange}
      />
      </EasterEggProvider>
    </div>
  );
}
