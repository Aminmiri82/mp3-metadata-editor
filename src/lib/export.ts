import JSZip from 'jszip';
import MP3Tag from 'mp3tag.js';
import type { MP3TagTags } from 'mp3tag.js/types/tags';
import type { ExportResult, TrackRecord } from './types';
import { mapWithConcurrency } from './concurrency';

function buildTagPayload(track: TrackRecord): MP3TagTags {
  const { effective } = track;
  const v2: NonNullable<MP3TagTags['v2']> = {};

  const payload: MP3TagTags = {
    title: effective.title,
    artist: effective.artist,
    album: effective.album,
    year: effective.year,
    genre: effective.genre,
    track: effective.trackNumber,
    comment: effective.comment,
    v2
  };

  if (effective.albumArtist) {
    v2.TPE2 = effective.albumArtist;
  }

  if (effective.discNumber) {
    v2.TPOS = effective.discNumber;
  }

  if (effective.comment) {
    v2.COMM = [
      {
        language: 'eng',
        descriptor: '',
        text: effective.comment
      }
    ];
  }

  if (effective.coverArt) {
    v2.APIC = [
      {
        format: effective.coverArt.mimeType,
        type: 3,
        description: 'Cover',
        data: Array.from(effective.coverArt.data)
      }
    ];
  }

  return payload;
}

export async function writeTrackToBuffer(track: TrackRecord) {
  const inputBuffer = await track.file.arrayBuffer();
  const mp3tag = new MP3Tag(inputBuffer, false);

  mp3tag.remove();
  mp3tag.tags = buildTagPayload(track);
  const output = mp3tag.save({
    id3v1: {
      include: false,
      encoding: 'utf-8'
    },
    id3v2: {
      include: true,
      version: 4,
      padding: 1024,
      encoding: 'utf-8',
      unsupported: false,
      unsynch: false
    }
  });

  if (mp3tag.error) {
    throw new Error(mp3tag.error);
  }

  return output instanceof Uint8Array ? output : new Uint8Array(output);
}

function buildZipName() {
  const date = new Date();
  const isoDate = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
  return `edited-mp3s-${isoDate}.zip`;
}

export async function exportTracksToZip(tracks: TrackRecord[]): Promise<ExportResult> {
  const zip = new JSZip();
  const rendered = await mapWithConcurrency(tracks, 2, async (track) => ({
    fileName: track.original.fileName,
    buffer: await writeTrackToBuffer(track)
  }));

  rendered.forEach(({ fileName, buffer }) => {
    zip.file(fileName, buffer);
  });

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/zip',
    compression: 'DEFLATE',
    compressionOptions: {
      level: 6
    }
  });

  return {
    blob,
    fileName: buildZipName(),
    trackCount: tracks.length
  };
}
