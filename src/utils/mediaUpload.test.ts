import { describe, expect, it } from 'vitest';
import {
  extractInlineImageMimeAndData,
  getMediaBadgeLabel,
  isSupportedImageFile,
} from './mediaUpload';

describe('mediaUpload utilities', () => {
  it('accepts GIF, PNG, JPG, and WebP files and rejects unsupported types', () => {
    expect(isSupportedImageFile({ type: 'image/gif', name: 'tadka.gif' })).toBe(true);
    expect(isSupportedImageFile({ type: 'image/png', name: 'dosa.png' })).toBe(true);
    expect(isSupportedImageFile({ type: '', name: 'chutney.GIF' })).toBe(true);
    expect(isSupportedImageFile({ type: 'application/pdf', name: 'recipe.pdf' })).toBe(false);
    expect(isSupportedImageFile({ type: 'video/mp4', name: 'clip.mp4' })).toBe(false);
  });

  it('detects GIF and PNG badges accurately', () => {
    expect(getMediaBadgeLabel('data:image/gif;base64,R0lGODlh')).toBe('GIF');
    expect(getMediaBadgeLabel('data:image/png;base64,iVBORw0K')).toBe('PNG');
    expect(getMediaBadgeLabel('https://example.com/photo.jpg')).toBe('IMG');
    expect(getMediaBadgeLabel(undefined)).toBeNull();
  });

  it('extracts exact mimeType and base64 payload for Gemini Vision', () => {
    const gifRes = extractInlineImageMimeAndData('data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==');
    expect(gifRes.mimeType).toBe('image/gif');
    expect(gifRes.data.startsWith('R0lGOD')).toBe(true);

    const pngRes = extractInlineImageMimeAndData('data:image/png;base64,iVBORw0KGgo=');
    expect(pngRes.mimeType).toBe('image/png');
    expect(pngRes.data).toBe('iVBORw0KGgo=');
  });
});
