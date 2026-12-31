import { createHashWithMd5 } from '~/lib/utils/hash-file-md5';
import { api } from '~/trpc/react';

interface CloudinaryUploadResult {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
  format: string;
  created_at: string;
  bytes: number;
}

interface UploadSettings {
  folder?: string;
  publicId?: string;
  tags?: string[];
  transformation?: string;
}

export interface UploadedImage {
  publicId: string;
  url: string;
  width: number;
  height: number;
  format: string;
  file?: File;
}

export interface OptimizeOptions {
  width?: number;
  height?: number;
  fit?: 'fill' | 'scale' | 'crop' | 'thumb' | 'pad';
}

export type TRPCUtils = ReturnType<typeof api.useUtils>;

export async function uploadToCloudinary(file: File, settings: UploadSettings = {}): Promise<CloudinaryUploadResult> {
  const formData = new FormData();

  formData.append('file', file);
  formData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!);
  if (settings.folder) {
    formData.append('folder', settings.folder);
  }
  if (settings.publicId) {
    formData.append('public_id', settings.publicId);
  }
  if (settings.tags && settings.tags.length > 0) {
    formData.append('tags', settings.tags.join(','));
  }

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formData
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Upload failed');
    }

    const result = await response.json();
    return {
      public_id: result.public_id,
      secure_url: result.secure_url,
      width: result.width,
      height: result.height,
      format: result.format,
      created_at: result.created_at,
      bytes: result.bytes
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw error;
  }
}

export async function uploadMultipleToCloudinary(
  payload: {
    file: File;
    settings: UploadSettings;
  }[]
): Promise<CloudinaryUploadResult[]> {
  const uploadPromises = payload.map(p => uploadToCloudinary(p.file, p.settings));
  return Promise.all(uploadPromises);
}

export const getOptimizedUrl = (url: string, settings: OptimizeOptions = {}): string => {
  if (!url || !url.includes('cloudinary.com')) return url;

  let transformParams = 'f_auto,q_auto';

  if (settings.width) transformParams += `,w_${settings.width}`;
  if (settings.height) transformParams += `,h_${settings.height}`;
  if (settings.fit) transformParams += `,c_${settings.fit}`;

  return url.replace('/upload/', `/upload/${transformParams}/`);
};

export const handleUploadFromClient = async (
  acceptedFiles: File | null | undefined,
  utils: TRPCUtils,
  settings: UploadSettings
): Promise<UploadedImage> => {
  if (!acceptedFiles || !(acceptedFiles instanceof File)) {
    throw new Error('Upload đã xảy ra lỗi. Xem chi tiết trong console.');
  }

  try {
    const hash = await createHashWithMd5(acceptedFiles);
    const publicId = settings.folder ? `${settings.folder}/${hash}` : hash;
    const { exists, image } = await utils.Images.checkExisting.fetch({ publicId });

    if (exists && image) {
      return {
        publicId: image.publicId,
        url: image.url,
        width: image.width || 0,
        height: image.height || 0,
        format: image.format || ''
      };
    }

    const cloudinaryResults = await uploadToCloudinary(acceptedFiles, {
      ...settings,
      publicId: hash
    });

    return {
      publicId: cloudinaryResults.public_id,
      url: cloudinaryResults.secure_url,
      width: cloudinaryResults.width,
      height: cloudinaryResults.height,
      format: cloudinaryResults.format
    };
  } catch (error) {
    console.error('Upload process failed:', error);
    alert('Upload đã xảy ra lỗi. Xem chi tiết trong console.');
    throw error;
  }
};

export async function uploadMultipleToCloudinaryFromClient(
  payload: {
    file: File;
    settings: UploadSettings;
  }[],
  utils: TRPCUtils
): Promise<(UploadedImage | undefined)[]> {
  const uploadPromises = payload.map(p => handleUploadFromClient(p.file, utils, p.settings));
  return Promise.all(uploadPromises);
}
