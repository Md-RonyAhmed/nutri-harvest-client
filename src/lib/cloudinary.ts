import { v2 as cloudinary } from 'cloudinary';

function getCloudinaryConfig() {
  const cloudName = (
    process.env.CLOUDINARY_CLOUD_NAME ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
    ''
  ).trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

  return { cloudName, apiKey, apiSecret };
}

export function isCloudinaryUploadConfigured(): boolean {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  return Boolean(cloudName && apiKey && apiSecret);
}

export function createSignedUploadParams(folder = 'nutriharvest/products') {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary upload credentials are not configured.');
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  const timestamp = Math.round(Date.now() / 1000);
  const paramsToSign = {
    folder,
    timestamp,
  };

  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

  return {
    cloudName,
    apiKey,
    timestamp,
    signature,
    folder,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
  };
}

export function buildOptimizedCloudinaryUrl(publicId: string, width?: number): string {
  const { cloudName } = getCloudinaryConfig();
  if (!cloudName) return publicId;
  const transforms = width ? `f_auto,q_auto,w_${width},c_limit` : 'f_auto,q_auto';
  return `https://res.cloudinary.com/${cloudName}/image/upload/${transforms}/${publicId.replace(/^\/+/, '')}`;
}
