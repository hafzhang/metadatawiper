import { parseExifApp1, parseXmp, printableStrings } from './exif';
import { type RemovedField, type StripOutcome } from './types';
import { concatBytes, decodeLatin1, u16be } from './util';

const XMP_PREFIX = 'http://ns.adobe.com/xap/1.0/';

function isC2paPayload(data: Uint8Array): boolean {
  const head = decodeLatin1(data.subarray(0, Math.min(data.length, 64)));
  return /jumb|c2pa|contentcredentials/i.test(head);
}

function shouldDrop(marker: number, data: Uint8Array): boolean {
  if (marker === 0xe1) return true; // APP1: EXIF / XMP
  if (marker === 0xeb) return true; // APP11: JUMBF / C2PA
  if (marker === 0xed) return true; // APP13: IPTC / Photoshop
  if (marker === 0xfe) return true; // COM comment
  if (marker === 0xe2) {
    // Keep the ICC colour profile, drop everything else (MPF etc.)
    return decodeLatin1(data.subarray(0, 12)) !== 'ICC_PROFILE\0';
  }
  return false;
}

function collectSegmentFields(
  marker: number,
  data: Uint8Array,
  push: (field: RemovedField) => void,
) {
  if (marker === 0xe1) {
    const head = decodeLatin1(data.subarray(0, 6));
    if (head.startsWith('Exif')) {
      for (const field of parseExifApp1(data)) push(field);
      return;
    }
    const text = decodeLatin1(data);
    if (text.startsWith(XMP_PREFIX)) {
      const xml = text.slice(XMP_PREFIX.length + 1);
      const fields = parseXmp(xml, 'XMP');
      if (fields.length) {
        for (const field of fields) push(field);
      } else {
        push({
          group: 'other',
          label: 'XMP packet',
          value: 'Adobe XMP metadata block',
          source: 'XMP',
        });
      }
      return;
    }
    push({
      group: 'other',
      label: 'APP1 block',
      value: `${data.length} bytes of unidentified application data`,
      source: 'JPEG APP1',
    });
    return;
  }

  if (marker === 0xeb) {
    push({
      group: 'c2pa',
      label: 'C2PA manifest',
      value: isC2paPayload(data)
        ? 'Signed Content Credentials (JUMBF)'
        : `${data.length} bytes of JUMBF data`,
      source: 'JPEG APP11',
    });
    return;
  }

  if (marker === 0xed) {
    const text = decodeLatin1(data.subarray(0, Math.min(data.length, 4096)));
    const caption = /Photoshop 3\.0/.test(text) ? 'Photoshop / IPTC block' : 'IPTC block';
    push({
      group: 'other',
      label: 'IPTC metadata',
      value: caption,
      source: 'JPEG APP13',
    });
    const strings = printableStrings(data, 6).filter(
      (s) => !/Photoshop 3\.0|8BIM|IPTC|^\d+$/.test(s),
    );
    for (const value of strings.slice(0, 6)) {
      push({
        group: 'other',
        label: 'IPTC field',
        value: value.slice(0, 120),
        source: 'JPEG APP13',
      });
    }
    return;
  }

  if (marker === 0xfe) {
    const text = decodeLatin1(data).replace(/\0/g, '').trim();
    if (text) {
      push({
        group: 'other',
        label: 'Comment',
        value: text.slice(0, 200),
        source: 'JPEG COM',
      });
    }
  }
}

export function scanJpeg(bytes: Uint8Array): RemovedField[] {
  const fields: RemovedField[] = [];
  const seen = new Set<string>();
  const push = (field: RemovedField) => {
    const key = `${field.label}|${field.value}`;
    if (seen.has(key)) return;
    seen.add(key);
    fields.push(field);
  };

  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) break;
    let marker = bytes[offset + 1];
    if (marker === 0xff) {
      offset += 1;
      continue;
    }
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    if (marker === 0xda || marker === 0xd9) break;
    const length = u16be(bytes, offset + 2);
    if (length < 2) break;
    const end = offset + 2 + length;
    if (end > bytes.length) break;
    collectSegmentFields(marker, bytes.subarray(offset + 4, end), push);
    offset = end;
  }

  return fields;
}

export function stripJpeg(bytes: Uint8Array): StripOutcome {
  const removed = scanJpeg(bytes);
  const parts: Uint8Array[] = [bytes.subarray(0, 2)];
  let offset = 2;

  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) break;
    const marker = bytes[offset + 1];
    if (marker === 0xff) {
      offset += 1;
      continue;
    }
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      parts.push(bytes.subarray(offset, offset + 2));
      offset += 2;
      continue;
    }
    if (marker === 0xda) {
      parts.push(bytes.subarray(offset));
      return { bytes: concatBytes(parts), removed };
    }
    if (marker === 0xd9) {
      parts.push(bytes.subarray(offset, offset + 2));
      offset += 2;
      break;
    }
    const length = u16be(bytes, offset + 2);
    if (length < 2) break;
    const end = offset + 2 + length;
    if (end > bytes.length) break;
    const data = bytes.subarray(offset + 4, end);
    if (!shouldDrop(marker, data)) parts.push(bytes.subarray(offset, end));
    offset = end;
  }

  if (offset < bytes.length) parts.push(bytes.subarray(offset));
  return { bytes: concatBytes(parts), removed };
}
