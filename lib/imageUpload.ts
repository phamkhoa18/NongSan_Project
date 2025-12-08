/**
 * Helper function to upload image to Image Server
 */

const IMAGE_SERVER_URL = process.env.IMAGE_SERVER_URL || 'http://13.213.48.10:7777';

/**
 * Convert Image Server URL to proxy URL for Next.js Image component
 * This bypasses the private IP restriction
 */
export function getImageProxyUrl(imageUrl: string): string {
  // If already a proxy URL, return as is
  if (imageUrl.includes('/api/image-proxy')) {
    return imageUrl;
  }

  // If it's from Image Server, convert to proxy URL
  if (
    imageUrl.startsWith(IMAGE_SERVER_URL) ||
    imageUrl.startsWith('http://localhost:3001') ||
    imageUrl.startsWith('http://127.0.0.1:3001') ||
    imageUrl.startsWith('http://13.213.48.10:7777')
  ) {
    return `/api/image-proxy?url=${encodeURIComponent(imageUrl)}`;
  }

  // Otherwise return as is
  return imageUrl;
}

export interface ImageUploadResponse {
  success: boolean;
  data?: {
    original: string;
    optimized: string;
    thumbnail: string;
    filename: string;
    originalName: string;
    size: number;
    mimetype: string;
  };
  message?: string;
  error?: string;
}

/**
 * Upload a single image to Image Server (Server-side)
 * @param file - File object from Next.js request
 * @param originalName - Original filename
 * @returns Promise with upload response
 */
export async function uploadImageToServer(
  file: File,
  originalName?: string
): Promise<ImageUploadResponse> {
  try {
    // Validate file type
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'image/gif',
      'image/svg+xml',
      'image/x-icon',
      'image/bmp',
      'image/tiff',
    ];
    
    if (!allowedTypes.includes(file.type)) {
      return {
        success: false,
        error: 'Chỉ chấp nhận file ảnh (JPEG, PNG, WebP, GIF, SVG, ICO, BMP, TIFF)',
      };
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return {
        success: false,
        error: 'File không được vượt quá 10MB',
      };
    }

    // Convert File to Blob for upload
    // In Next.js server-side, we can use the File directly with FormData
    const formData = new FormData();
    formData.append('image', file, originalName || file.name);

    // Upload to Image Server
    const response = await fetch(`${IMAGE_SERVER_URL}/api/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: errorData.message || `Upload failed with status ${response.status}`,
      };
    }

    const result = await response.json();

    if (result.success) {
      return {
        success: true,
        data: result.data,
        message: result.message || 'Upload thành công',
      };
    } else {
      return {
        success: false,
        error: result.message || 'Upload thất bại',
      };
    }
  } catch (error: any) {
    console.error('Error uploading image to server:', error);
    return {
      success: false,
      error: error.message || 'Lỗi khi upload ảnh',
    };
  }
}

/**
 * Upload multiple images to Image Server
 * @param files - Array of File objects to upload
 * @returns Promise with upload response
 */
export async function uploadMultipleImagesToServer(
  files: File[]
): Promise<ImageUploadResponse & { data?: ImageUploadResponse['data'][] }> {
  try {
    // Validate all files
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'image/gif',
      'image/svg+xml',
      'image/x-icon',
      'image/bmp',
      'image/tiff',
    ];

    const maxSize = 10 * 1024 * 1024; // 10MB

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        return {
          success: false,
          error: 'Chỉ chấp nhận file ảnh (JPEG, PNG, WebP, GIF, SVG, ICO, BMP, TIFF)',
        };
      }
      if (file.size > maxSize) {
        return {
          success: false,
          error: 'File không được vượt quá 10MB',
        };
      }
    }

    // Create FormData
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('images', file);
    });

    // Upload to Image Server
    const response = await fetch(`${IMAGE_SERVER_URL}/api/upload/multiple`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: errorData.message || `Upload failed with status ${response.status}`,
      };
    }

    const result = await response.json();

    if (result.success) {
      return {
        success: true,
        data: result.data,
        message: result.message || 'Upload thành công',
      };
    } else {
      return {
        success: false,
        error: result.message || 'Upload thất bại',
      };
    }
  } catch (error: any) {
    console.error('Error uploading images to server:', error);
    return {
      success: false,
      error: error.message || 'Lỗi khi upload ảnh',
    };
  }
}

