/**
 * Registry of file kinds ZARF Akustik accepts. Each kind declares its MIME types,
 * extensions and a magic-byte matcher. Adding a kind = adding one entry (OCP).
 *
 * Deliberately NOT accepted: SVG/HTML (script injection), Office files and
 * archives (macro/zip-bomb risk), executables.
 */

export type FileKindId =
  | 'jpeg'
  | 'png'
  | 'webp'
  | 'heic'
  | 'pdf'
  | 'mp4'
  | 'mov'
  | 'm4a'
  | 'mp3'
  | 'wav'
  | 'dwg';

export type FileCategory = 'image' | 'video' | 'audio' | 'document' | 'drawing';

export interface FileKind {
  readonly id: FileKindId;
  readonly category: FileCategory;
  readonly mimeTypes: readonly string[];
  readonly extensions: readonly string[];
  /** Only images get an inline preview in the browser. */
  readonly previewable: boolean;
  readonly matches: (head: Uint8Array) => boolean;
}

/** Number of leading bytes needed to identify every kind. */
export const SNIFF_BYTES = 32;

const ascii = (head: Uint8Array, offset: number, text: string): boolean =>
  text.split('').every((ch, i) => head[offset + i] === ch.charCodeAt(0));

const bytes = (head: Uint8Array, offset: number, values: readonly number[]): boolean =>
  values.every((value, i) => head[offset + i] === value);

/** ISO-BMFF ("ftyp") brand at offset 8, used by HEIC/MP4/MOV/M4A. */
const ftypBrand = (head: Uint8Array): string | null =>
  ascii(head, 4, 'ftyp') ? String.fromCharCode(...head.slice(8, 12)) : null;

const brandIn =
  (...brands: string[]) =>
  (head: Uint8Array): boolean => {
    const brand = ftypBrand(head);
    return brand !== null && brands.includes(brand);
  };

export const FILE_KINDS: Readonly<Record<FileKindId, FileKind>> = {
  jpeg: {
    id: 'jpeg',
    category: 'image',
    mimeTypes: ['image/jpeg'],
    extensions: ['jpg', 'jpeg'],
    previewable: true,
    matches: (h) => bytes(h, 0, [0xff, 0xd8, 0xff]),
  },
  png: {
    id: 'png',
    category: 'image',
    mimeTypes: ['image/png'],
    extensions: ['png'],
    previewable: true,
    matches: (h) => bytes(h, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  },
  webp: {
    id: 'webp',
    category: 'image',
    mimeTypes: ['image/webp'],
    extensions: ['webp'],
    previewable: true,
    matches: (h) => ascii(h, 0, 'RIFF') && ascii(h, 8, 'WEBP'),
  },
  heic: {
    id: 'heic',
    category: 'image',
    // Several OSes report an empty type for HEIC.
    mimeTypes: ['image/heic', 'image/heif', ''],
    extensions: ['heic', 'heif'],
    // Most browsers cannot render HEIC.
    previewable: false,
    matches: brandIn('heic', 'heix', 'hevc', 'heim', 'heis', 'mif1', 'msf1'),
  },
  pdf: {
    id: 'pdf',
    category: 'document',
    mimeTypes: ['application/pdf'],
    extensions: ['pdf'],
    previewable: false,
    matches: (h) => ascii(h, 0, '%PDF-'),
  },
  mp4: {
    id: 'mp4',
    category: 'video',
    mimeTypes: ['video/mp4'],
    extensions: ['mp4'],
    previewable: false,
    matches: brandIn('isom', 'iso2', 'mp41', 'mp42', 'avc1', 'dash', 'MSNV'),
  },
  mov: {
    id: 'mov',
    category: 'video',
    mimeTypes: ['video/quicktime'],
    extensions: ['mov'],
    previewable: false,
    matches: brandIn('qt  '),
  },
  m4a: {
    id: 'm4a',
    category: 'audio',
    mimeTypes: ['audio/mp4', 'audio/x-m4a', 'audio/m4a'],
    extensions: ['m4a'],
    previewable: false,
    matches: brandIn('M4A '),
  },
  mp3: {
    id: 'mp3',
    category: 'audio',
    mimeTypes: ['audio/mpeg', 'audio/mp3'],
    extensions: ['mp3'],
    previewable: false,
    matches: (h) => ascii(h, 0, 'ID3') || (h[0] === 0xff && ((h[1] ?? 0) & 0xe0) === 0xe0),
  },
  wav: {
    id: 'wav',
    category: 'audio',
    mimeTypes: ['audio/wav', 'audio/x-wav', 'audio/wave'],
    extensions: ['wav'],
    previewable: false,
    matches: (h) => ascii(h, 0, 'RIFF') && ascii(h, 8, 'WAVE'),
  },
  dwg: {
    id: 'dwg',
    category: 'drawing',
    // Browsers usually report an empty or generic type for DWG.
    mimeTypes: ['image/vnd.dwg', 'application/acad', 'application/x-dwg', 'application/octet-stream', ''],
    extensions: ['dwg'],
    previewable: false,
    // "AC10" + two version digits (e.g. AC1032).
    matches: (h) => ascii(h, 0, 'AC10') && [4, 5].every((i) => (h[i] ?? 0) >= 0x30 && (h[i] ?? 0) <= 0x39),
  },
};

/** Identifies a file from its first bytes. Returns null for unknown/unsupported content. */
export function sniffKind(head: Uint8Array, candidates: readonly FileKindId[]): FileKindId | null {
  for (const id of candidates) {
    if (FILE_KINDS[id].matches(head)) return id;
  }
  return null;
}

export function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  return dot > 0 ? fileName.slice(dot + 1).toLowerCase() : '';
}
