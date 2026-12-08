export type FieldGroup =
  | 'gps'
  | 'camera'
  | 'time'
  | 'software'
  | 'ai'
  | 'c2pa'
  | 'other';

export const GROUP_LABELS: Record<FieldGroup, string> = {
  gps: 'Location (GPS)',
  camera: 'Camera & device',
  time: 'Timestamps',
  software: 'Software',
  ai: 'AI generated',
  c2pa: 'C2PA provenance',
  other: 'Other',
};

export const GROUP_ORDER: FieldGroup[] = [
  'gps',
  'camera',
  'time',
  'software',
  'ai',
  'c2pa',
  'other',
];

export interface RemovedField {
  group: FieldGroup;
  label: string;
  value: string;
  source: string;
}

export interface StripOutcome {
  bytes: Uint8Array;
  removed: RemovedField[];
  note?: string;
}

export type FormatKey = 'jpeg' | 'png' | 'webp' | 'mp4' | 'pdf';

export const FORMAT_LABELS: Record<FormatKey, string> = {
  jpeg: 'JPEG',
  png: 'PNG',
  webp: 'WebP',
  mp4: 'MP4 / MOV',
  pdf: 'PDF',
};

export const ACCEPTED_EXTENSIONS = [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.mp4',
  '.mov',
  '.m4v',
  '.pdf',
];
