import { parseXmp, printableStrings } from './exif';
import { type FieldGroup, type RemovedField, type StripOutcome } from './types';
import { decodeLatin1, indexOfBytes, u32be, writeU32be } from './util';

interface Box {
  type: string;
  start: number;
  headerSize: number;
  size: number;
  end: number;
}

function readBoxes(bytes: Uint8Array, start: number, end: number): Box[] {
  const boxes: Box[] = [];
  let offset = start;
  let guard = 0;

  while (offset + 8 <= end && guard < 10000) {
    guard += 1;
    let size = u32be(bytes, offset);
    const type = decodeLatin1(bytes.subarray(offset + 4, offset + 8));
    let headerSize = 8;

    if (size === 1) {
      if (offset + 16 > end) break;
      size = u32be(bytes, offset + 8) * 2 ** 32 + u32be(bytes, offset + 12);
      headerSize = 16;
    } else if (size === 0) {
      size = end - offset;
    }

    if (size < headerSize || offset + size > end) break;
    boxes.push({ type, start: offset, headerSize, size, end: offset + size });
    offset += size;
  }

  return boxes;
}

const USER_DATA_LABELS: Record<string, { label: string; group: FieldGroup }> = {
  '©xyz': { label: 'GPS location', group: 'gps' },
  '©day': { label: 'Creation date', group: 'time' },
  '©too': { label: 'Encoder', group: 'software' },
  '©mak': { label: 'Device make', group: 'camera' },
  '©mod': { label: 'Device model', group: 'camera' },
  '©swr': { label: 'Software', group: 'software' },
  '©enc': { label: 'Encoded by', group: 'software' },
  '©nam': { label: 'Title', group: 'other' },
  '©cmt': { label: 'Comment', group: 'other' },
  '©des': { label: 'Description', group: 'other' },
  '©aut': { label: 'Author', group: 'other' },
  '©wrt': { label: 'Composer', group: 'other' },
  '©cpy': { label: 'Copyright', group: 'other' },
  '©src': { label: 'Source', group: 'other' },
  '©inf': { label: 'Information', group: 'other' },
  '©ART': { label: 'Artist', group: 'other' },
  '©alb': { label: 'Album', group: 'other' },
  '©gen': { label: 'Genre', group: 'other' },
  '©grp': { label: 'Grouping', group: 'other' },
  '©lyr': { label: 'Lyrics', group: 'other' },
  aART: { label: 'Album artist', group: 'other' },
  trkn: { label: 'Track number', group: 'other' },
  XMP_: { label: 'XMP packet', group: 'other' },
  meta: { label: 'iTunes metadata block', group: 'other' },
};

function userDataText(data: Uint8Array): string {
  if (data.length > 4) {
    const declared = (data[0] << 8) | data[1];
    if (declared > 0 && declared === data.length - 4) {
      return new TextDecoder('utf-8', { fatal: false })
        .decode(data.subarray(4))
        .replace(/\0/g, '')
        .trim();
    }
  }
  return printableStrings(data, 3).join(' ').slice(0, 200);
}

function findUdta(bytes: Uint8Array): Box[] {
  const tops = readBoxes(bytes, 0, bytes.length);
  const moov = tops.find((box) => box.type === 'moov');
  const found: Box[] = [];
  if (!moov) return found;

  const children = readBoxes(bytes, moov.start + moov.headerSize, moov.end);
  for (const child of children) {
    if (child.type === 'udta') found.push(child);
    if (child.type === 'trak') {
      for (const trakChild of readBoxes(bytes, child.start + child.headerSize, child.end)) {
        if (trakChild.type === 'udta') found.push(trakChild);
      }
    }
  }
  return found;
}

function isC2paBox(bytes: Uint8Array, box: Box): boolean {
  if (box.type !== 'uuid') return false;
  const payload = bytes.subarray(box.start + box.headerSize, Math.min(box.end, box.start + box.headerSize + 128));
  return indexOfBytes(payload, 'c2pa') >= 0 || indexOfBytes(payload, 'jumb') >= 0;
}

export function scanMp4(bytes: Uint8Array): RemovedField[] {
  const fields: RemovedField[] = [];
  const seen = new Set<string>();
  const push = (field: RemovedField) => {
    const key = `${field.label}|${field.value}`;
    if (seen.has(key)) return;
    seen.add(key);
    fields.push(field);
  };

  for (const udta of findUdta(bytes)) {
    const children = readBoxes(bytes, udta.start + udta.headerSize, udta.end);
    if (!children.length) {
      push({
        group: 'other',
        label: 'User data atom',
        value: `${udta.size} bytes of container metadata`,
        source: 'MP4 udta',
      });
      continue;
    }
    for (const child of children) {
      const data = bytes.subarray(child.start + child.headerSize, child.end);
      const known = USER_DATA_LABELS[child.type];
      if (child.type === 'XMP_') {
        const parsed = parseXmp(decodeLatin1(data), 'MP4 XMP');
        if (parsed.length) parsed.forEach(push);
        else
          push({
            group: 'other',
            label: 'XMP packet',
            value: 'Adobe XMP metadata block',
            source: 'MP4 XMP',
          });
        continue;
      }
      if (child.type === 'meta') {
        push({
          group: 'other',
          label: 'iTunes metadata',
          value: `${child.size} bytes of tags (title, artist, encoder, artwork…)`,
          source: 'MP4 meta',
        });
        continue;
      }
      const text = userDataText(data);
      if (known) {
        push({
          group: known.group,
          label: known.label,
          value: text || (child.type === '©xyz' ? 'ISO 6709 GPS string' : 'present'),
          source: `MP4 ${child.type.trim()}`,
        });
      } else if (/^©/.test(child.type) || /^[a-zA-Z]{4}$/.test(child.type)) {
        push({
          group: 'other',
          label: `Atom ${child.type.trim()}`,
          value: text || `${child.size} bytes`,
          source: 'MP4 udta',
        });
      }
    }
  }

  const tops = readBoxes(bytes, 0, bytes.length);
  for (const box of tops) {
    if (isC2paBox(bytes, box)) {
      push({
        group: 'c2pa',
        label: 'C2PA manifest',
        value: 'Signed Content Credentials (uuid box)',
        source: 'MP4 uuid',
      });
    }
  }

  return fields;
}

/**
 * Neutralises metadata boxes in place: the box is rewritten as a `free` box of
 * identical size with zeroed payload. Byte offsets never move, so `stco`/`co64`
 * chunk offsets stay valid and the video stream is untouched.
 */
export function stripMp4(bytes: Uint8Array): StripOutcome {
  const removed = scanMp4(bytes);
  const out = new Uint8Array(bytes);
  let touched = 0;

  const neutralise = (box: Box) => {
    if (box.size > 0xffffffff) return;
    writeU32be(out, box.start, box.size);
    out[box.start + 4] = 0x66; // f
    out[box.start + 5] = 0x72; // r
    out[box.start + 6] = 0x65; // e
    out[box.start + 7] = 0x65; // e
    out.fill(0, box.start + 8, box.end);
    touched += 1;
  };

  for (const udta of findUdta(bytes)) neutralise(udta);

  const tops = readBoxes(bytes, 0, bytes.length);
  for (const box of tops) {
    if (isC2paBox(bytes, box)) neutralise(box);
  }

  return {
    bytes: out,
    removed,
    note:
      touched > 0
        ? 'Metadata boxes were neutralised in place — file size and every video frame stay byte-identical.'
        : 'No container metadata box was found; the file is already clean.',
  };
}
