import 'server-only';

export const MAX_CHAT_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

const BLOCKED_EXTENSIONS = new Set([
  'svg',
  'svgz',
  'html',
  'htm',
  'js',
  'mjs',
  'cjs',
  'ts',
  'tsx',
  'jsx',
  'exe',
  'bat',
  'cmd',
  'sh',
  'php',
  'phtml',
  'xml',
  'xhtml',
  'ps1',
  'msi',
  'dll',
  'jar',
]);

interface AllowedSpec {
  mime: string;
  safeExt: string;
  inlineImage: boolean;
}

const EXTENSION_ALLOWLIST: Record<string, AllowedSpec> = {
  png: { mime: 'image/png', safeExt: 'png', inlineImage: true },
  jpg: { mime: 'image/jpeg', safeExt: 'jpg', inlineImage: true },
  jpeg: { mime: 'image/jpeg', safeExt: 'jpg', inlineImage: true },
  webp: { mime: 'image/webp', safeExt: 'webp', inlineImage: true },
  gif: { mime: 'image/gif', safeExt: 'gif', inlineImage: true },
  pdf: { mime: 'application/pdf', safeExt: 'pdf', inlineImage: false },
  txt: { mime: 'text/plain', safeExt: 'txt', inlineImage: false },
  md: { mime: 'text/markdown', safeExt: 'md', inlineImage: false },
  zip: { mime: 'application/zip', safeExt: 'zip', inlineImage: false },
};

const INLINE_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

const ALLOWED_DOWNLOAD_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
  'text/markdown',
  'application/zip',
]);

export function resolveSafeDownloadMime(mime: string | null | undefined): string {
  if (!mime) {
    return 'application/octet-stream';
  }
  const normalized = mime.trim().toLowerCase();
  return ALLOWED_DOWNLOAD_MIMES.has(normalized)
    ? normalized
    : 'application/octet-stream';
}

export function isSafeInlineImageMime(mime: string | null | undefined): boolean {
  if (!mime) return false;
  return INLINE_IMAGE_MIMES.has(mime.trim().toLowerCase());
}

export function sanitizeDisplayFilename(rawName: string): string {
  const withoutPaths = rawName.replace(/^.*[\\/]/, '');
  const cleaned = withoutPaths
    .replace(/[\u0000-\u001f\u007f"<>:|?*\\]/g, '_')
    .trim();

  if (!cleaned) {
    return 'attachment';
  }
  if (cleaned.length <= 120) {
    return cleaned;
  }

  const lastDot = cleaned.lastIndexOf('.');
  if (lastDot > 0 && cleaned.length - lastDot <= 10) {
    const ext = cleaned.slice(lastDot);
    return `${cleaned.slice(0, 120 - ext.length)}${ext}`;
  }
  return cleaned.slice(0, 120);
}

function getExtension(filename: string): string {
  const base = filename.replace(/^.*[\\/]/, '').trim().toLowerCase();
  const lastDot = base.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === base.length - 1) {
    return '';
  }
  return base.slice(lastDot + 1);
}

function startsWithBytes(bytes: Uint8Array, expected: readonly number[]): boolean {
  if (bytes.length < expected.length) {
    return false;
  }
  for (let i = 0; i < expected.length; i += 1) {
    if (bytes[i] !== expected[i]) {
      return false;
    }
  }
  return true;
}

function verifyMagicBytes(bytes: Uint8Array, ext: string): boolean {
  switch (ext) {
    case 'png':
      return startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case 'jpg':
    case 'jpeg':
      return startsWithBytes(bytes, [0xff, 0xd8, 0xff]);
    case 'gif':
      return (
        startsWithBytes(bytes, [0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) ||
        startsWithBytes(bytes, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61])
      );
    case 'webp':
      return (
        bytes.length >= 12 &&
        startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46]) &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50
      );
    case 'pdf':
      return startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d]); // %PDF-
    case 'zip':
      return (
        startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04]) ||
        startsWithBytes(bytes, [0x50, 0x4b, 0x05, 0x06])
      );
    case 'txt':
    case 'md': {
      // Reject binary NUL bytes
      for (let i = 0; i < bytes.length; i += 1) {
        if (bytes[i] === 0x00) {
          return false;
        }
      }
      let decoded: string;
      try {
        decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      } catch {
        return false;
      }
      // Scan full decoded text (up to 10 MB cap) to avoid padding bypass past 8 KB.
      const lowerText = decoded.toLowerCase();
      if (
        lowerText.includes('<svg') ||
        lowerText.includes('<script') ||
        lowerText.includes('<!doctype html') ||
        lowerText.includes('<html') ||
        lowerText.includes('<iframe') ||
        lowerText.includes('<object') ||
        lowerText.includes('<embed') ||
        lowerText.includes('javascript:') ||
        lowerText.includes('vbscript:')
      ) {
        return false;
      }
      return true;
    }
    default:
      return false;
  }
}

export interface ValidatedChatUpload {
  bytes: Uint8Array;
  displayName: string;
  safeExt: string;
  mime: string;
  size: number;
  inlineImage: boolean;
}

export type FileValidationResult =
  | { ok: true; file: ValidatedChatUpload }
  | { ok: false; error: string; status: 400 | 413 | 415 };

export async function validateChatUpload(file: File): Promise<FileValidationResult> {
  if (!file || typeof file.arrayBuffer !== 'function') {
    return { ok: false, error: 'Missing file payload.', status: 400 };
  }

  if (file.size <= 0) {
    return { ok: false, error: 'Empty files are not allowed.', status: 400 };
  }

  if (file.size > MAX_CHAT_FILE_BYTES) {
    return {
      ok: false,
      error: 'File exceeds the 10 MB upload limit.',
      status: 413,
    };
  }

  const displayName = sanitizeDisplayFilename(file.name);
  const ext = getExtension(displayName);

  if (!ext || BLOCKED_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      error: 'This file type is blocked for security reasons.',
      status: 415,
    };
  }

  const spec = Object.hasOwn(EXTENSION_ALLOWLIST, ext)
    ? EXTENSION_ALLOWLIST[ext]
    : null;
  if (!spec) {
    return {
      ok: false,
      error: 'Unsupported file extension.',
      status: 415,
    };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength <= 0 || bytes.byteLength > MAX_CHAT_FILE_BYTES) {
    return {
      ok: false,
      error: 'Invalid file byte length.',
      status: 400,
    };
  }

  if (!verifyMagicBytes(bytes, ext)) {
    return {
      ok: false,
      error: 'File signature does not match the declared type.',
      status: 415,
    };
  }

  return {
    ok: true,
    file: {
      bytes,
      displayName,
      safeExt: spec.safeExt,
      mime: spec.mime,
      size: bytes.byteLength,
      inlineImage: spec.inlineImage,
    },
  };
}
