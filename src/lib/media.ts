const cloudName = (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? '').trim();

/**
 * Resolves a media path to Cloudinary Free Tier CDN when NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME is configured,
 * using automatic format & quality optimization (f_auto,q_auto). Falls back to local /images/ path otherwise.
 */
export function getMediaUrl(localPath: string): string {
  if (!cloudName) return localPath;
  const cleanPath = localPath.replace(/^\/+/, '');
  return `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto/nutriharvest/${cleanPath}`;
}
