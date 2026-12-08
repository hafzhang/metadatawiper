import { parseExifTiff } from './exif';
import { type RemovedField, type StripOutcome } from './types';
import { concatBytes, decodeLatin1, u32be } from './util';

const DROP_TYPES = new Set(['eXIf', 'tEXt', 'zTXt', 'iTXt', 'tIME', 'caBX', 'c2pa']);
const AI_KEYS = new Set([
  'parameters',
  'workflow',
  'prompt',
  'negative_prompt',
  'sd-metadata',
  'invokeai_metadata',
  'description',
]);

interface PngChunk {
  type: string;
  start: number;
  dataStart: number;
  dataEnd: number;
  end: number;
}

function readChunks(bytes: Uint8Array): PngChunk[] {
  const chunks: PngChunk[] = [];
  let offset = 8;
  while (offset + 12 <= bytes.length) {
    const length = u32be(bytes, offset);
    if (length < 0 || offset + 12 + length > bytes.length) break;
    const type = decodeLatin1(bytes.subarray(offset + 4, offset + 8));
    chunks.push({
      type,
      start: offset,
      dataStart: offset + 8,
      dataEnd: offset + 8 + length,
      end: offset + 12 + length,
    });
    offset += 12 + length;
    if (type === 'IEND') break;
  }
  return chunks;
}

function truncate(text: string, max = 180) {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max)}…` : clean;
}

function looksAi(keyword: string, text: string): boolean {
  return (
    AI_KEYS.has(keyword.toLowerCase()) ||
    /stable diffusion|midjourney|dall[·-]?e|comfyui|novelai|firefly|flux/i.test(text) ||
    /(^|\n)\s*steps:\s*\d+/i.test(text)
  );
}

function textChunkField(keyword: string, text: string, source: string): RemovedField {
  if (looksAi(keyword, text)) {
    return {
      group: 'ai',
      label: `Generation data (${keyword || 'text'})`,
      value: truncate(text),
      source,
    };
  }
  if (/^software$/i.test(keyword)) {
    return { group: 'software', label: 'Software', value: truncate(text, 80), source };
  }
  return {
    group: 'other',
    label: keyword || 'Text chunk',
    value: truncate(text),
    source,
  };
}

export function scanPng(bytes: Uint8Array): RemovedField[] {
  const fields: RemovedField[] = [];

  for (const chunk of readChunks(bytes)) {
    const data = bytes.subarray(chunk.dataStart, chunk.dataEnd);

    if (chunk.type === 'tEXt') {
      const zero = data.indexOf(0);
      const keyword = decodeLatin1(data.subarray(0, zero < 0 ? data.length : zero));
      const value = decodeLatin1(data.subarray(zero + 1));
      if (value.trim()) fields.push(textChunkField(keyword, value, 'PNG tEXt'));
      continue;
    }

    if (chunk.type === 'zTXt') {
      const zero = data.indexOf(0);
      const keyword = decodeLatin1(data.subarray(0, zero < 0 ? data.length : zero));
      fields.push({
        group: looksAi(keyword, '') ? 'ai' : 'other',
        label: `${keyword || 'Compressed text'} (compressed)`,
        value: 'compressed text chunk',
        source: 'PNG zTXt',
      });
      continue;
    }

    if (chunk.type === 'iTXt') {
      const zero = data.indexOf(0);
      const keyword = decodeLatin1(data.subarray(0, zero < 0 ? data.length : zero));
      const rest = data.subarray(zero + 3);
      const langEnd = rest.indexOf(0);
      const afterLang = rest.subarray(langEnd + 1);
      const translatedEnd = afterLang.indexOf(0);
      const text = decodeLatin1(afterLang.subarray(translatedEnd + 1));
      if (text.trim()) {
        fields.push(textChunkField(keyword, text, 'PNG iTXt'));
      } else {
        fields.push({
          group: 'other',
          label: `${keyword || 'iTXt'} (compressed)`,
          value: 'international text chunk',
          source: 'PNG iTXt',
        });
      }
      continue;
    }

    if (chunk.type === 'eXIf') {
      let tiff = data;
      if (decodeLatin1(data.subarray(0, 4)) === 'Exif') tiff = data.subarray(6);
      const parsed = parseExifTiff(tiff, 'PNG eXIf');
      if (parsed.length) {
        fields.push(...parsed);
      } else {
        fields.push({
          group: 'other',
          label: 'EXIF block',
          value: 'unreadable EXIF chunk',
          source: 'PNG eXIf',
        });
      }
      continue;
    }

    if (chunk.type === 'tIME') {
      const year = (data[0] << 8) | data[1];
      fields.push({
        group: 'time',
        label: 'Last modified',
        value: `${year}-${String(data[2]).padStart(2, '0')}-${String(data[3]).padStart(2, '0')} ${String(data[4]).padStart(2, '0')}:${String(data[5]).padStart(2, '0')}:${String(data[6]).padStart(2, '0')}`,
        source: 'PNG tIME',
      });
      continue;
    }

    if (chunk.type === 'caBX' || chunk.type === 'c2pa') {
      fields.push({
        group: 'c2pa',
        label: 'C2PA manifest',
        value: 'Signed Content Credentials (JUMBF)',
        source: `PNG ${chunk.type}`,
      });
    }
  }

  return fields;
}

export function stripPng(bytes: Uint8Array): StripOutcome {
  const removed = scanPng(bytes);
  const parts: Uint8Array[] = [bytes.subarray(0, 8)];

  for (const chunk of readChunks(bytes)) {
    if (DROP_TYPES.has(chunk.type)) continue;
    parts.push(bytes.subarray(chunk.start, chunk.end));
  }

  return { bytes: concatBytes(parts), removed };
}
