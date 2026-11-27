const EXTENSION_FOR_TYPE: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

// Android sends each file's name inside a multipart header, and the native network layer can
// drop the whole upload when that name holds accents, emoji, dashes like "–", quotes or slashes.
// The server never relies on the name, so send a plain ASCII version that keeps the extension.
export function safeUploadName(name: string, mimeType: string) {
  const plain = name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9._ -]+/g, '-')
    .replace(/(\s*-\s*){2,}/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim();
  const dot = plain.lastIndexOf('.');
  const base = (dot > 0 ? plain.slice(0, dot) : plain).replace(/^[-. ]+|[-. ]+$/g, '').slice(0, 80);
  const extension = (dot > 0 ? plain.slice(dot + 1) : '').replace(/[^A-Za-z0-9]/g, '').toLowerCase()
    || EXTENSION_FOR_TYPE[mimeType]
    || 'bin';
  return `${base || 'upload'}.${extension}`;
}
