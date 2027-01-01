export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  format: string;
  bytes: number;
  originalFilename: string;
}

/**
 * Uploads a PDF or supporting document to Cloudinary.
 * Uses signed upload via /api/cloudinary-sign when available,
 * or falls back to an unsigned preset if configured.
 */
export async function uploadPdfToCloudinary(
  file: Blob | File,
  folder = 'aiher-studentconnect/pdfs',
  filename = 'document.pdf'
): Promise<CloudinaryUploadResult> {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  if (!cloudName) {
    throw new Error('VITE_CLOUDINARY_CLOUD_NAME is not configured.');
  }

  const formData = new FormData();
  formData.append('file', file, filename);
  formData.append('folder', folder);

  // Request a short-lived signature from our Vercel Function
  const signRes = await fetch('/api/cloudinary-sign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folder }),
  });

  if (signRes.ok) {
    const { signature, timestamp, apiKey } = (await signRes.json()) as {
      signature: string;
      timestamp: number;
      apiKey: string;
    };
    formData.append('api_key', apiKey);
    formData.append('timestamp', String(timestamp));
    formData.append('signature', signature);
  } else {
    const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
    if (!preset) {
      throw new Error('Cloudinary signing failed and no upload preset is configured.');
    }
    formData.append('upload_preset', preset);
  }

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!uploadRes.ok) {
    const errText = await uploadRes.text();
    throw new Error(`Cloudinary upload failed: ${errText}`);
  }

  const data = (await uploadRes.json()) as {
    secure_url: string;
    public_id: string;
    format: string;
    bytes: number;
    original_filename: string;
  };

  return {
    secureUrl: data.secure_url,
    publicId: data.public_id,
    format: data.format,
    bytes: data.bytes,
    originalFilename: data.original_filename || filename,
  };
}
