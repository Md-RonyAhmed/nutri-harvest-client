const cloudName = (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? '').trim();

/**
 * Resolves a media path or Cloudinary URL with f_auto,q_auto optimization.
 * Brand assets (/images/nutriharvest-logo.jpg, /images/nutriharvest-banner-ref.jpg)
 * are served directly from local /images/ to avoid unnecessary external 404s.
 */
export function getMediaUrl(pathOrUrl?: string): string {
  if (!pathOrUrl) return '/images/nutriharvest-logo.jpg';

  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    if (pathOrUrl.includes('res.cloudinary.com') && pathOrUrl.includes('/upload/')) {
      if (!pathOrUrl.includes('f_auto') && !pathOrUrl.includes('q_auto')) {
        return pathOrUrl.replace('/upload/', '/upload/f_auto,q_auto/');
      }
    }
    return pathOrUrl;
  }

  // Keep local brand/banner assets served from Next.js public/images/
  if (!pathOrUrl.startsWith('/images/products/')) {
    return pathOrUrl;
  }

  if (!cloudName) return pathOrUrl;
  const cleanNoExt = pathOrUrl.replace(/^\/+/, '').replace(/\.[^.]+$/, '');
  return `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto/nutriharvest/${cleanNoExt}`;
}
