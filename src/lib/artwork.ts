import type { ArtworkValue } from './types';

function buildPreviewUrl(data: Uint8Array, mimeType: string) {
  const bytes = new Uint8Array(data);
  return URL.createObjectURL(new Blob([bytes.buffer], { type: mimeType }));
}

function pickUiPreviewMimeType(mimeType: string) {
  if (mimeType === 'image/png' || mimeType === 'image/webp') {
    return mimeType;
  }

  return 'image/jpeg';
}

function supportsUiPreviewGeneration() {
  return (
    typeof document !== 'undefined' &&
    typeof Image !== 'undefined' &&
    typeof HTMLCanvasElement !== 'undefined'
  );
}

function waitForImageLoad(image: HTMLImageElement) {
  if (image.complete && image.naturalWidth > 0) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error('Could not decode artwork image.'));
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string) {
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, 0.82);
  });
}

async function buildUiPreviewUrl(artwork: Exclude<ArtworkValue, null>, maxSize: number) {
  if (!supportsUiPreviewGeneration()) {
    return artwork.previewUrl;
  }

  const image = new Image();
  image.decoding = 'async';
  image.src = artwork.previewUrl;
  await waitForImageLoad(image);

  const longestSide = Math.max(image.naturalWidth, image.naturalHeight);
  if (longestSide <= maxSize) {
    return artwork.previewUrl;
  }

  const scale = maxSize / longestSide;
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  if (!context) {
    return artwork.previewUrl;
  }

  context.drawImage(image, 0, 0, width, height);

  const blob = await canvasToBlob(canvas, pickUiPreviewMimeType(artwork.mimeType));
  if (!blob) {
    return artwork.previewUrl;
  }

  return URL.createObjectURL(blob);
}

export function makeArtworkValue(data: Uint8Array, mimeType: string): ArtworkValue {
  const previewUrl = buildPreviewUrl(data, mimeType);

  return {
    mimeType,
    data,
    previewUrl,
    uiPreviewUrl: previewUrl,
  };
}

export async function fileToArtworkValue(file: File): Promise<ArtworkValue> {
  const arrayBuffer = await file.arrayBuffer();
  const artwork = makeArtworkValue(new Uint8Array(arrayBuffer), file.type);
  return prepareArtworkValueForUi(artwork);
}

export function cloneArtworkValue(artwork: ArtworkValue): ArtworkValue {
  if (!artwork) {
    return null;
  }

  return makeArtworkValue(new Uint8Array(artwork.data), artwork.mimeType);
}

export async function prepareArtworkValueForUi(artwork: ArtworkValue, maxSize = 160) {
  if (!artwork || artwork.uiPreviewUrl !== artwork.previewUrl) {
    return artwork;
  }

  try {
    const uiPreviewUrl = await buildUiPreviewUrl(artwork, maxSize);
    artwork.uiPreviewUrl = uiPreviewUrl;
  } catch {
    artwork.uiPreviewUrl = artwork.previewUrl;
  }

  return artwork;
}

export function revokeArtworkValue(artwork: ArtworkValue) {
  if (!artwork) {
    return;
  }

  if (artwork.previewUrl) {
    URL.revokeObjectURL(artwork.previewUrl);
  }

  if (artwork.uiPreviewUrl && artwork.uiPreviewUrl !== artwork.previewUrl) {
    URL.revokeObjectURL(artwork.uiPreviewUrl);
  }
}
