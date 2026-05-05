import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { AudioEngine, getAudioEngine } from './audioEngine';

type EngineSnapshot = {
  playbackState: 'stopped' | 'playing' | 'paused';
  isRecording: boolean;
  currentTime: number;
  duration: number;
};

function takeSnapshot(engine: AudioEngine): EngineSnapshot {
  return {
    playbackState: engine.playbackState,
    isRecording: engine.isRecording,
    currentTime: engine.currentTime,
    duration: engine.duration,
  };
}

/**
 * React hook that exposes the AudioEngine singleton with reactive state.
 * Re-renders on engine state changes + a 60 fps animation tick while playing.
 */
export function useAudioEngine() {
  const engine = useRef(getAudioEngine()).current;
  const snapshotRef = useRef<EngineSnapshot>(takeSnapshot(engine));
  const rafRef = useRef<number>(0);
  const listenersRef = useRef(new Set<() => void>());

  const refresh = useCallback(() => {
    snapshotRef.current = takeSnapshot(engine);
    listenersRef.current.forEach((fn) => fn());
  }, [engine]);

  useEffect(() => {
    const unsub = engine.subscribe(refresh);

    const tick = () => {
      if (engine.playbackState === 'playing') {
        refresh();
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      unsub();
      cancelAnimationFrame(rafRef.current);
    };
  }, [engine, refresh]);

  const snapshot = useSyncExternalStore(
    useCallback(
      (onStoreChange: () => void) => {
        listenersRef.current.add(onStoreChange);
        return () => listenersRef.current.delete(onStoreChange);
      },
      [],
    ),
    () => snapshotRef.current,
  );

  return {
    engine,
    ...snapshot,
  };
}
