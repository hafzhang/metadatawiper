import { parseXmp } from './exif';
import { type FieldGroup, type RemovedField, type StripOutcome } from './types';
import { indexOfBytes } from './util';

const INFO_LABELS: Record<string, { label: string; group: FieldGroup }> = {
  Title: { label: 'Document title', group: 'other' },
  Author: { label: 'Author', group: 'other' },
  Subject: { label: 'Subject', group: 'other' },
  Keywords: { label: 'Keywords', group: 'other' },
  Creator: { label: 'Creator application', group: 'software' },
  Producer: { label: 'Producer', group: 'software' },
  CreationDate: { label: 'Created', group: 'time' },
  ModDate: { label: 'Last modified', group: 'time' },
  Trapped: { label: 'Trapped', group: 'other' },
};

function prettyPdfDate(raw: string): string {
  const match = /^D:(\d{4})(\d{2})?(\d{2})?(\d{2})?(\d{2})?(\d{2})?/.exec(raw);
  if (!match) return raw;
  const [, year, month, day, hour, minute, second] = match;
  const date = [year, month, day].filter(Boolean).join('-');
  const time = [hour, minute, second].filter(Boolean).join(':');
  return time ? `${date} ${time}` : date;
}

async function processPdf(
  bytes: Uint8Array,
  shouldStrip: boolean,
): Promise<{ fields: RemovedField[]; bytes?: Uint8Array }> {
  const pdfLib = await import('pdf-lib');
  const { PDFDocument, PDFName, PDFString, PDFHexString, PDFArray, PDFNumber, PDFRef, PDFDict } =
    pdfLib;

  const doc = await PDFDocument.load(bytes, {
    updateMetadata: false,
    ignoreEncryption: true,
  });

  if (doc.isEncrypted) {
    throw new Error(
      'This PDF is encrypted. Remove the password protection first, then try again.',
    );
  }

  const fields: RemovedField[] = [];
  const context = doc.context;
  const infoObject = context.trailerInfo.Info
    ? context.lookup(context.trailerInfo.Info)
    : undefined;
  const info = infoObject instanceof PDFDict ? infoObject : undefined;

  if (info) {
    for (const [key, value] of info.entries()) {
      const name = key.asString();
      const label = INFO_LABELS[name];
      let text = '';

      if (value instanceof PDFString || value instanceof PDFHexString) {
        text = value.decodeText();
      } else if (value instanceof PDFName) {
        text = value.asString();
      } else if (value instanceof PDFArray) {
        text = Array.from({ length: value.size() }, (_, index) => {
          const item = value.get(index);
          return item instanceof PDFString || item instanceof PDFHexString
            ? item.decodeText()
            : '';
        })
          .filter(Boolean)
          .join(', ');
      } else if (value instanceof PDFNumber) {
        text = String(value.asNumber());
      }

      text = text.replace(/^\(|\)$/g, '').trim();
      if (!text) continue;
      if (/Date$/.test(name)) text = prettyPdfDate(text);

      fields.push({
        group: label?.group ?? 'other',
        label: label?.label ?? name,
        value: text.slice(0, 200),
        source: 'PDF Info dictionary',
      });
    }
  }

  const catalog = doc.catalog;
  const metaRef = catalog.get(PDFName.of('Metadata'));

  if (metaRef) {
    const metaObject = context.lookup(metaRef);
    const contents = (metaObject as { contents?: Uint8Array } | undefined)?.contents;
    let described = false;
    if (contents && contents.length) {
      const xml = new TextDecoder('utf-8', { fatal: false }).decode(contents);
      const parsed = parseXmp(xml, 'PDF XMP');
      if (parsed.length) {
        fields.push(...parsed);
        described = true;
      }
    }
    if (!described) {
      fields.push({
        group: 'other',
        label: 'XMP metadata stream',
        value: 'Document XMP packet (author, tool, timestamps)',
        source: 'PDF XMP',
      });
    }
  }

  if (indexOfBytes(bytes, 'c2pa') >= 0) {
    fields.push({
      group: 'c2pa',
      label: 'C2PA manifest',
      value: 'Content Credentials reference found in this PDF',
      source: 'PDF',
    });
  }

  if (!shouldStrip) return { fields };

  if (info) {
    for (const key of info.keys()) {
      info.delete(key);
    }
  }

  if (metaRef) {
    catalog.delete(PDFName.of('Metadata'));
    if (metaRef instanceof PDFRef) {
      context.delete(metaRef);
    }
  }

  const out = await doc.save({ useObjectStreams: true, addDefaultPage: false });
  return { fields, bytes: out };
}

export async function scanPdf(bytes: Uint8Array): Promise<RemovedField[]> {
  const { fields } = await processPdf(bytes, false);
  return fields;
}

export async function stripPdf(bytes: Uint8Array): Promise<StripOutcome> {
  const { fields, bytes: cleaned } = await processPdf(bytes, true);
  return {
    bytes: cleaned ?? bytes,
    removed: fields,
    note: 'The PDF Info dictionary and the XMP metadata stream were both deleted.',
  };
}
