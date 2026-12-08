import { type FieldGroup, type RemovedField } from './types';

const TYPE_SIZE: Record<number, number> = {
  1: 1, // BYTE
  2: 1, // ASCII
  3: 2, // SHORT
  4: 4, // LONG
  5: 8, // RATIONAL
  6: 1, // SBYTE
  7: 1, // UNDEFINED
  8: 2, // SSHORT
  9: 4, // SLONG
  10: 8, // SRATIONAL
  11: 4, // FLOAT
  12: 8, // DOUBLE
};

interface TagDef {
  label: string;
  group: FieldGroup;
}

const TAGS: Record<number, TagDef> = {
  0x010e: { label: 'Image description', group: 'other' },
  0x010f: { label: 'Camera make', group: 'camera' },
  0x0110: { label: 'Camera model', group: 'camera' },
  0x0112: { label: 'Orientation', group: 'other' },
  0x011a: { label: 'X resolution', group: 'other' },
  0x011b: { label: 'Y resolution', group: 'other' },
  0x0128: { label: 'Resolution unit', group: 'other' },
  0x0131: { label: 'Software', group: 'software' },
  0x0132: { label: 'File date/time', group: 'time' },
  0x013b: { label: 'Artist', group: 'other' },
  0x8298: { label: 'Copyright', group: 'other' },
  0x829a: { label: 'Exposure time', group: 'camera' },
  0x829d: { label: 'Aperture', group: 'camera' },
  0x8822: { label: 'Exposure program', group: 'camera' },
  0x8827: { label: 'ISO speed', group: 'camera' },
  0x9003: { label: 'Date taken', group: 'time' },
  0x9004: { label: 'Date digitized', group: 'time' },
  0x9201: { label: 'Shutter speed', group: 'camera' },
  0x9202: { label: 'Aperture value', group: 'camera' },
  0x9207: { label: 'Metering mode', group: 'camera' },
  0x920a: { label: 'Focal length', group: 'camera' },
  0x9290: { label: 'Sub-second time', group: 'time' },
  0x9291: { label: 'Sub-second time original', group: 'time' },
  0xa002: { label: 'Pixel width', group: 'other' },
  0xa003: { label: 'Pixel height', group: 'other' },
  0xa402: { label: 'Exposure mode', group: 'camera' },
  0xa403: { label: 'White balance', group: 'camera' },
  0xa430: { label: 'Camera owner', group: 'other' },
  0xa431: { label: 'Body serial number', group: 'camera' },
  0xa433: { label: 'Lens make', group: 'camera' },
  0xa434: { label: 'Lens model', group: 'camera' },
  0xa435: { label: 'Lens serial number', group: 'camera' },
  0x927c: { label: 'Maker note', group: 'camera' },
};

const GPS_TAGS: Record<number, string> = {
  0x0000: 'GPS version',
  0x0001: 'GPS latitude ref',
  0x0002: 'GPS latitude',
  0x0003: 'GPS longitude ref',
  0x0004: 'GPS longitude',
  0x0005: 'GPS altitude ref',
  0x0006: 'GPS altitude',
  0x0007: 'GPS time stamp',
  0x0011: 'GPS image direction',
  0x001d: 'GPS date stamp',
  0x001f: 'GPS processing method',
};

type RawValue =
  | { kind: 'ascii'; text: string }
  | { kind: 'numbers'; numbers: number[] }
  | { kind: 'rationals'; numbers: number[] };

class TiffReader {
  dv: DataView;
  little = false;
  valid = false;

  constructor(bytes: Uint8Array) {
    this.dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (bytes.length < 8) return;
    const order = String.fromCharCode(bytes[0], bytes[1]);
    if (order !== 'II' && order !== 'MM') return;
    this.little = order === 'II';
    if (this.u16(2) !== 42) return;
    this.valid = true;
  }

  get length() {
    return this.dv.byteLength;
  }

  u16(offset: number) {
    return this.dv.getUint16(offset, this.little);
  }

  u32(offset: number) {
    return this.dv.getUint32(offset, this.little);
  }

  i32(offset: number) {
    return this.dv.getInt32(offset, this.little);
  }

  readIfd(offset: number): { tag: number; raw: RawValue }[] {
    const out: { tag: number; raw: RawValue }[] = [];
    if (offset <= 0 || offset + 2 > this.length) return out;
    const count = this.u16(offset);
    if (count === 0 || count > 512) return out;

    for (let i = 0; i < count; i += 1) {
      const entry = offset + 2 + i * 12;
      if (entry + 12 > this.length) break;
      const tag = this.u16(entry);
      const type = this.u16(entry + 2);
      const numValues = this.u32(entry + 4);
      const unit = TYPE_SIZE[type];
      if (!unit) continue;
      const byteLength = unit * numValues;
      if (byteLength <= 0 || byteLength > 4 * 1024 * 1024) continue;
      const valueOffset = byteLength <= 4 ? entry + 8 : this.u32(entry + 8);
      if (valueOffset < 0 || valueOffset + byteLength > this.length) continue;
      const raw = this.readValue(type, numValues, valueOffset);
      if (raw) out.push({ tag, raw });
    }
    return out;
  }

  readValue(type: number, count: number, offset: number): RawValue | null {
    if (type === 2) {
      let text = '';
      for (let i = 0; i < count; i += 1) {
        const code = this.dv.getUint8(offset + i);
        if (code === 0) break;
        text += String.fromCharCode(code);
      }
      text = text.trim();
      return text ? { kind: 'ascii', text } : null;
    }
    if (type === 5 || type === 10) {
      const numbers: number[] = [];
      for (let i = 0; i < count; i += 1) {
        const at = offset + i * 8;
        const num = type === 5 ? this.u32(at) : this.i32(at);
        const den = type === 5 ? this.u32(at + 4) : this.i32(at + 4);
        numbers.push(den === 0 ? 0 : num / den);
      }
      return { kind: 'rationals', numbers };
    }
    if (type === 3 || type === 4 || type === 8 || type === 9) {
      const numbers: number[] = [];
      const step = type === 3 || type === 8 ? 2 : 4;
      for (let i = 0; i < Math.min(count, 8); i += 1) {
        const at = offset + i * step;
        if (type === 3) numbers.push(this.u16(at));
        else if (type === 8) numbers.push(this.dv.getInt16(at, this.little));
        else if (type === 4) numbers.push(this.u32(at));
        else numbers.push(this.i32(at));
      }
      return { kind: 'numbers', numbers };
    }
    return null;
  }
}

function isPrintable(text: string) {
  return /[\x20-\x7e]{3,}/.test(text) && !/^[\s\0]+$/.test(text);
}

function trim(text: string, max = 160) {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max)}…` : clean;
}

function formatDecimal(numbers: number[]) {
  return numbers.map((n) => n.toFixed(2).replace(/\.00$/, '')).join(' / ');
}

function describeTag(tag: number, raw: RawValue): string | null {
  if (raw.kind === 'ascii') {
    return isPrintable(raw.text) ? trim(raw.text) : null;
  }
  const n = raw.numbers;
  if (!n.length) return null;

  if (tag === 0x829a) {
    const v = n[0];
    if (!v) return null;
    return v < 1 ? `1/${Math.round(1 / v)} s` : `${v} s`;
  }
  if (tag === 0x829d) return n[0] ? `f/${n[0].toFixed(1)}` : null;
  if (tag === 0x920a) return `${Number(n[0].toFixed(1))} mm`;
  if (tag === 0x8827) return `ISO ${n[0]}`;
  if (tag === 0x0112) {
    const map = ['Normal', 'Flipped H', 'Rotated 180', 'Flipped V'];
    return map[n[0]] ?? String(n[0]);
  }
  return formatDecimal(n);
}

function toDegrees(numbers: number[], ref: string): number | null {
  if (numbers.length < 3) return null;
  let value = numbers[0] + numbers[1] / 60 + numbers[2] / 3600;
  if (ref === 'S' || ref === 'W') value = -value;
  return value;
}

/**
 * Parses a TIFF structure that starts at byte 0 of `tiff`.
 * Returns human readable metadata fields.
 */
export function parseExifTiff(tiff: Uint8Array, source = 'EXIF'): RemovedField[] {
  const reader = new TiffReader(tiff);
  if (!reader.valid) return [];

  const fields: RemovedField[] = [];
  const seen = new Set<string>();

  const push = (group: FieldGroup, label: string, value: string) => {
    const key = `${label}=${value}`;
    if (!value || seen.has(key)) return;
    seen.add(key);
    fields.push({ group, label, value, source });
  };

  const ifd0Offset = reader.u32(4);
  const ifd0 = reader.readIfd(ifd0Offset);
  let exifOffset = 0;
  let gpsOffset = 0;

  for (const { tag, raw } of ifd0) {
    if (raw.kind === 'ascii') continue;
    if (tag === 0x8769) exifOffset = raw.numbers[0];
    if (tag === 0x8825) gpsOffset = raw.numbers[0];
  }

  const addMeta = (entries: { tag: number; raw: RawValue }[]) => {
    for (const { tag, raw } of entries) {
      const def = TAGS[tag];
      if (!def) continue;
      if (tag === 0x927c) {
        push('camera', 'Maker note', 'private manufacturer block');
        continue;
      }
      const value = describeTag(tag, raw);
      if (value) push(def.group, def.label, value);
    }
  };

  addMeta(ifd0.filter((e) => e.tag !== 0x8769 && e.tag !== 0x8825));

  if (exifOffset) {
    addMeta(reader.readIfd(exifOffset));
  }

  if (gpsOffset) {
    const gps = reader.readIfd(gpsOffset);
    const byTag = new Map(gps.map((e) => [e.tag, e.raw]));
    const latRaw = byTag.get(0x0002);
    const latRefRaw = byTag.get(0x0001);
    const lonRaw = byTag.get(0x0004);
    const lonRefRaw = byTag.get(0x0003);
    const latRef =
      latRefRaw && latRefRaw.kind === 'ascii' ? latRefRaw.text[0] : 'N';
    const lonRef =
      lonRefRaw && lonRefRaw.kind === 'ascii' ? lonRefRaw.text[0] : 'E';

    if (latRaw && latRaw.kind !== 'ascii' && lonRaw && lonRaw.kind !== 'ascii') {
      const lat = toDegrees(latRaw.numbers, latRef);
      const lon = toDegrees(lonRaw.numbers, lonRef);
      if (lat !== null && lon !== null) {
        push(
          'gps',
          'GPS position',
          `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? 'E' : 'W'}`,
        );
      }
    }

    const altitude = byTag.get(0x0006);
    if (altitude && altitude.kind !== 'ascii' && altitude.numbers[0]) {
      push('gps', 'GPS altitude', `${altitude.numbers[0].toFixed(1)} m`);
    }
    const gpsDate = byTag.get(0x001d);
    if (gpsDate && gpsDate.kind === 'ascii') {
      push('time', 'GPS date stamp', trim(gpsDate.text));
    }
    const direction = byTag.get(0x0011);
    if (direction && direction.kind !== 'ascii' && direction.numbers[0]) {
      push('gps', 'GPS image direction', `${direction.numbers[0].toFixed(1)}°`);
    }

    for (const { tag, raw } of gps) {
      if ([0x0001, 0x0002, 0x0003, 0x0004, 0x0005, 0x0006, 0x0011, 0x001d].includes(tag)) {
        continue;
      }
      const label = GPS_TAGS[tag];
      if (!label) continue;
      if (raw.kind === 'ascii') {
        if (isPrintable(raw.text)) push('gps', label, trim(raw.text));
      }
    }
  }

  return fields;
}

/** Parses an APP1 payload that begins with the "Exif\0\0" identifier. */
export function parseExifApp1(data: Uint8Array): RemovedField[] {
  if (data.length < 6) return [];
  const marker = String.fromCharCode(data[0], data[1], data[2], data[3]);
  if (marker !== 'Exif') return [];
  return parseExifTiff(data.subarray(6), 'EXIF');
}

const XMP_KEYS: {
  key: string;
  label: string;
  group: FieldGroup;
  kind?: 'date' | 'ai';
}[] = [
  { key: 'xmp:CreatorTool', label: 'Creator tool', group: 'software' },
  { key: 'tiff:Software', label: 'Software', group: 'software' },
  { key: 'photoshop:Credit', label: 'Credit', group: 'other' },
  { key: 'photoshop:Source', label: 'Source', group: 'other' },
  { key: 'Iptc4xmpExt:DigitalSourceType', label: 'Digital source type', group: 'ai', kind: 'ai' },
  { key: 'dc:creator', label: 'Author', group: 'other' },
  { key: 'dc:rights', label: 'Rights', group: 'other' },
  { key: 'dc:title', label: 'Title', group: 'other' },
  { key: 'dc:description', label: 'Description', group: 'other' },
  { key: 'xmp:CreateDate', label: 'Created', group: 'time' },
  { key: 'xmp:ModifyDate', label: 'Modified', group: 'time' },
  { key: 'xmpMM:DocumentID', label: 'Document ID', group: 'other' },
  { key: 'xmpMM:History', label: 'Edit history', group: 'other' },
  { key: 'crs:AlreadyApplied', label: 'Lightroom edits applied', group: 'software' },
];

function cleanXmlValue(value: string) {
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractXmpValue(xml: string, key: string): string | null {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const attr = new RegExp(`${escaped}\\s*=\\s*"([^"]*)"`, 'i').exec(xml);
  if (attr && attr[1].trim()) return attr[1];

  const element = new RegExp(
    `<${escaped}[^>]*>([\\s\\S]*?)</${escaped}>`,
    'i',
  ).exec(xml);
  if (element && element[1].trim()) return element[1];

  return null;
}

export function parseXmp(xml: string, source = 'XMP'): RemovedField[] {
  const fields: RemovedField[] = [];
  for (const def of XMP_KEYS) {
    const raw = extractXmpValue(xml, def.key);
    if (!raw) continue;
    let value = cleanXmlValue(raw);
    if (!value) continue;
    if (def.kind === 'ai' && /trainedAlgorithmicMedia|compositeWithTrainedAlgorithmicMedia/i.test(value)) {
      value = 'AI-generated content (trainedAlgorithmicMedia)';
    }
    fields.push({
      group: def.group,
      label: def.label,
      value: trim(value, 200),
      source,
    });
  }

  if (/c2pa|contentcredentials/i.test(xml) && !fields.some((f) => f.group === 'c2pa')) {
    fields.push({
      group: 'c2pa',
      label: 'C2PA reference',
      value: 'Content Credentials reference found in XMP',
      source,
    });
  }

  return fields;
}

/** Extracts readable ASCII runs from a binary block (used for IPTC / QuickTime atoms). */
export function printableStrings(bytes: Uint8Array, minLength = 4): string[] {
  const out: string[] = [];
  let current = '';
  for (let i = 0; i < bytes.length && out.length < 24; i += 1) {
    const code = bytes[i];
    if (code >= 0x20 && code <= 0x7e) {
      current += String.fromCharCode(code);
    } else {
      if (current.length >= minLength) out.push(current);
      current = '';
    }
  }
  if (current.length >= minLength) out.push(current);
  return out.filter((s) => !/^[\d\s./:-]+$/.test(s));
}
