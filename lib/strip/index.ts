import { scanJpeg, stripJpeg } from './jpeg';
import { scanPng, stripPng } from './png';
import { scanWebp, stripWebp } from './webp';
import { scanMp4, stripMp4 } from './mp4';
import { scanPdf, stripPdf } from './pdf';
import type { FormatKey, RemovedField } from './types';
import { readAscii } from './util';

export async function detectFormat(file: File): Promise<FormatKey | null> {
  const head = new Uint8Array(await file.slice(0, 24).arrayBuffer());

  if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) {
    return 'jpeg';
  }
  if (
    head.length >= 8 &&
    head[0] === 0x89 &&
    readAscii(head, 1, 3) === 'PNG'
  ) {
    return 'png';
  }
  if (head.length >= 12 && readAscii(head, 0, 4) === 'RIFF' && readAscii(head, 8, 4) === 'WEBP') {
    return 'webp';
  }
  if (head.length >= 8 && readAscii(head, 4, 4) === 'ftyp') {
    return 'mp4';
  }
  if (head.length >= 4 && readAscii(head, 0, 4) === '%PDF') {
    return 'pdf';
  }
  return null;
}

export interface ScanResult {
  format: FormatKey;
  fields: RemovedField[];
}

export async function scanFile(file: File): Promise<ScanResult> {
  const format = await detectFormat(file);
  if (!format) {
    throw new Error(`Unsupported file: ${file.name}. Use JPG, PNG, WebP, MP4, MOV or PDF.`);
  }
  const bytes = new Uint8Array(await file.arrayBuffer());

  switch (format) {
    case 'jpeg':
      return { format, fields: scanJpeg(bytes) };
    case 'png':
      return { format, fields: scanPng(bytes) };
    case 'webp':
      return { format, fields: scanWebp(bytes) };
    case 'mp4':
      return { format, fields: scanMp4(bytes) };
    case 'pdf':
      return { format, fields: await scanPdf(bytes) };
    default:
      return { format, fields: [] };
  }
}

export interface StripFileResult {
  format: FormatKey;
  bytes: Uint8Array;
  removed: RemovedField[];
  note?: string;
}

export async function stripFile(file: File): Promise<StripFileResult> {
  const format = await detectFormat(file);
  if (!format) {
    throw new Error(`Unsupported file: ${file.name}. Use JPG, PNG, WebP, MP4, MOV or PDF.`);
  }
  const bytes = new Uint8Array(await file.arrayBuffer());

  switch (format) {
    case 'jpeg': {
      const out = stripJpeg(bytes);
      return { format, ...out };
    }
    case 'png': {
      const out = stripPng(bytes);
      return { format, ...out };
    }
    case 'webp': {
      const out = stripWebp(bytes);
      return { format, ...out };
    }
    case 'mp4': {
      const out = stripMp4(bytes);
      return { format, ...out };
    }
    case 'pdf': {
      const out = await stripPdf(bytes);
      return { format, ...out };
    }
    default:
      return { format, bytes, removed: [] };
  }
}

export function cleanFileName(name: string): string {
  const dot = name.lastIndexOf('.');
  if (dot <= 0) return `${name}-clean`;
  return `${name.slice(0, dot)}-clean${name.slice(dot)}`;
}

export { FORMAT_LABELS, ACCEPTED_EXTENSIONS, GROUP_LABELS, GROUP_ORDER } from './types';
export type { FormatKey, RemovedField, FieldGroup } from './types';
