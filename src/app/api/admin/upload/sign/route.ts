import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { createSignedUploadParams, isCloudinaryUploadConfigured } from '@/lib/cloudinary';

export async function POST() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isCloudinaryUploadConfigured()) {
    return NextResponse.json(
      { error: 'Cloudinary credentials are not configured on the server.' },
      { status: 503 }
    );
  }

  try {
    const params = createSignedUploadParams('nutriharvest/products');
    return NextResponse.json(params);
  } catch (error) {
    console.error('Upload sign error:', error instanceof Error ? error.message : 'Unknown');
    return NextResponse.json({ error: 'Failed to generate upload signature.' }, { status: 500 });
  }
}
