import { parseExifTiff, parseXmp } from './exif';
import { type RemovedField, type StripOutcome } from './types';
import { concatBytes, decodeLatin1, u32le, writeU32le } from './util';

const DROP_TYPES = new Set(['EXIF', 'XMP ', 'C2PA', 'c2pa']);

interface WebpChunk {
  type: string;
  start: number;
  dataStart: number;
  dataEnd: number;
  end: number;
}

function readChunks(bytes: Uint8Array): WebpChunk[] {
  const chunks: WebpChunk[] = [];
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const type = decodeLatin1(bytes.subarray(offset, offset + 4));
    const size = u32le(bytes, offset + 4);
    const dataStart = offset + 8;
    const dataEnd = dataStart + size;
    if (size < 0 || dataEnd > bytes.length) break;
    const padded = size % 2 === 0 ? dataEnd : dataEnd + 1;
    chunks.push({ type, start: offset, dataStart, dataEnd, end: padded });
    offset = padded;
    if (type === 'ANMF' && chunks.length > 4096) break;
  }
  return chunks;
}

export function scanWebp(bytes: Uint8Array): RemovedField[] {
  const fields: RemovedField[] = [];

  for (const chunk of readChunks(bytes)) {
    const data = bytes.subarray(chunk.dataStart, chunk.dataEnd);

    if (chunk.type === 'EXIF') {
      let tiff = data;
      if (decodeLatin1(data.subarray(0, 4)) === 'Exif') tiff = data.subarray(6);
      const parsed = parseExifTiff(tiff, 'WebP EXIF');
      if (parsed.length) fields.push(...parsed);
      else
        fields.push({
          group: 'other',
          label: 'EXIF block',
          value: 'unreadable EXIF chunk',
          source: 'WebP EXIF',
        });
      continue;
    }

    if (chunk.type === 'XMP ') {
      const xml = decodeLatin1(data);
      const parsed = parseXmp(xml, 'WebP XMP');
      if (parsed.length) fields.push(...parsed);
      else
        fields.push({
          group: 'other',
          label: 'XMP packet',
          value: 'Adobe XMP metadata block',
          source: 'WebP XMP',
        });
      continue;
    }

    if (chunk.type === 'C2PA' || chunk.type === 'c2pa') {
      fields.push({
        group: 'c2pa',
        label: 'C2PA manifest',
        value: 'Signed Content Credentials (JUMBF)',
        source: 'WebP C2PA',
      });
    }
  }

  return fields;
}

export function stripWebp(bytes: Uint8Array): StripOutcome {
  const removed = scanWebp(bytes);
  const parts: Uint8Array[] = [];

  for (const chunk of readChunks(bytes)) {
    if (DROP_TYPES.has(chunk.type)) continue;
    const raw = bytes.subarray(chunk.start, chunk.end);
    if (chunk.type === 'VP8X') {
      // Clear the EXIF (0x08) and XMP (0x04) feature flags.
      const copy = new Uint8Array(raw);
      copy[8] &= ~0x0c;
      parts.push(copy);
      continue;
    }
    parts.push(raw);
  }

  const body = concatBytes(parts);
  const out = new Uint8Array(12 + body.length);
  out.set([0x52, 0x49, 0x46, 0x46], 0); // "RIFF"
  writeU32le(out, 4, 4 + body.length);
  out.set([0x57, 0x45, 0x42, 0x50], 8); // "WEBP"
  out.set(body, 12);

  return { bytes: out, removed };
}
