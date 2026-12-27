/**
 * Client-side image optimization helper.
 * Compresses raster images (PNG/JPG/JPEG/WEBP) cleanly to WebP (max 2200px wide)
 * before uploading to Supabase Storage, without visibly reducing editorial quality.
 */
export async function optimizeImageFile(file: File): Promise<{
  file: File;
  width: number | null;
  height: number | null;
}> {
  const optimizableTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!optimizableTypes.includes(file.type)) {
    return { file, width: null, height: null };
  }

  // Skip tiny images (< 180 KB) to avoid pointless re-encoding
  if (file.size < 180 * 1024 && file.type === 'image/webp') {
    return { file, width: null, height: null };
  }

  return new Promise((resolve) => {
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      const maxDimension = 2200;
      let targetWidth = img.naturalWidth;
      let targetHeight = img.naturalHeight;

      if (targetWidth > maxDimension || targetHeight > maxDimension) {
        if (targetWidth >= targetHeight) {
          targetHeight = Math.round((targetHeight * maxDimension) / targetWidth);
          targetWidth = maxDimension;
        } else {
          targetWidth = Math.round((targetWidth * maxDimension) / targetHeight);
          targetHeight = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        URL.revokeObjectURL(objectUrl);
        resolve({ file, width: img.naturalWidth, height: img.naturalHeight });
        return;
      }

      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      URL.revokeObjectURL(objectUrl);

      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve({ file, width: targetWidth, height: targetHeight });
            return;
          }

          const baseName = file.name.replace(/\.[^.]+$/, '');
          const optimizedFile = new File([blob], `${baseName}.webp`, {
            type: 'image/webp',
            lastModified: Date.now(),
          });
          resolve({ file: optimizedFile, width: targetWidth, height: targetHeight });
        },
        'image/webp',
        0.88
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ file, width: null, height: null });
    };

    img.src = objectUrl;
  });
}
