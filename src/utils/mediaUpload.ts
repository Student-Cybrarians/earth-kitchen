export const ACCEPTED_IMAGE_MIME_TYPES = [
  'image/gif',
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;

export const ACCEPTED_IMAGE_INPUT = 'image/gif,image/png,image/jpeg,image/webp,.gif,.png';
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB limit for smooth offline GIF/PNG playback

export function isSupportedImageFile(file: Pick<File, 'type' | 'name'>): boolean {
  const mime = (file.type || '').toLowerCase();
  if ((ACCEPTED_IMAGE_MIME_TYPES as readonly string[]).includes(mime)) {
    return true;
  }
  const lowerName = (file.name || '').toLowerCase();
  return (
    lowerName.endsWith('.gif') ||
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg') ||
    lowerName.endsWith('.webp')
  );
}

export function getMediaBadgeLabel(dataUrlOrUrl?: string): 'GIF' | 'PNG' | 'IMG' | null {
  if (!dataUrlOrUrl) return null;
  const lower = dataUrlOrUrl.toLowerCase();
  if (lower.startsWith('data:image/gif') || lower.includes('.gif')) return 'GIF';
  if (lower.startsWith('data:image/png') || lower.includes('.png')) return 'PNG';
  return 'IMG';
}

export function extractInlineImageMimeAndData(dataUrl: string): {
  mimeType: string;
  data: string;
} {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/s);
  if (match) {
    return {
      mimeType: match[1].toLowerCase(),
      data: match[2],
    };
  }
  return {
    mimeType: 'image/png',
    data: dataUrl.replace(/^data:image\/\w+;base64,/, ''),
  };
}

export async function readImageFileAsDataUrl(file: File): Promise<string> {
  if (!isSupportedImageFile(file)) {
    throw new Error('Unsupported image format. Please choose a GIF, PNG, JPG, or WebP image.');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image is larger than 5 MB. Please choose a smaller GIF or PNG file.');
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}
