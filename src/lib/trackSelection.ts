import { useSyncExternalStore } from 'react';

type Listener = () => void;

let selectedTrackId: string | null = null;
const listeners = new Set<Listener>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

export function subscribeTrackSelection(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSelectedTrackId() {
  return selectedTrackId;
}

export function setSelectedTrackId(
  next: string | null | ((current: string | null) => string | null),
) {
  const resolved = typeof next === 'function' ? next(selectedTrackId) : next;
  if (resolved === selectedTrackId) {
    return;
  }

  selectedTrackId = resolved;
  emitChange();
}

export function clearSelectedTrack() {
  setSelectedTrackId(null);
}

export function toggleSelectedTrack(trackId: string) {
  setSelectedTrackId((current) => (current === trackId ? null : trackId));
}

export function useSelectedTrackId() {
  return useSyncExternalStore(
    subscribeTrackSelection,
    getSelectedTrackId,
    getSelectedTrackId,
  );
}

export function useIsTrackSelected(trackId: string) {
  return useSyncExternalStore(
    subscribeTrackSelection,
    () => selectedTrackId === trackId,
    () => false,
  );
}
