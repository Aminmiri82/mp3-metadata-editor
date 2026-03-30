import type { ArtworkValue } from './types';

function buildPreviewUrl(data: Uint8Array, mimeType: string) {
  const buffer = new Uint8Array(Array.from(data));
  return URL.createObjectURL(new Blob([buffer as unknown as BlobPart], { type: mimeType }));
}

export function makeArtworkValue(data: Uint8Array, mimeType: string): ArtworkValue {
  return {
    mimeType,
    data,
    previewUrl: buildPreviewUrl(data, mimeType)
  };
}

export async function fileToArtworkValue(file: File): Promise<ArtworkValue> {
  const arrayBuffer = await file.arrayBuffer();
  return makeArtworkValue(new Uint8Array(arrayBuffer), file.type);
}

export function cloneArtworkValue(artwork: ArtworkValue): ArtworkValue {
  if (!artwork) {
    return null;
  }

  return makeArtworkValue(new Uint8Array(artwork.data), artwork.mimeType);
}

export function revokeArtworkValue(artwork: ArtworkValue) {
  if (artwork?.previewUrl) {
    URL.revokeObjectURL(artwork.previewUrl);
  }
}
