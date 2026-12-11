const MAX_DIMENSION = 1200;

/**
 * Resizes an image File/Blob so its longest side is at most maxDim px.
 * Returns a Blob (JPEG/PNG) suitable for fast, low-memory WASM inference on mobile.
 */
const resizeImageBeforeRemoval = (fileOrBlob, maxDim = MAX_DIMENSION) => {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(fileOrBlob);
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        let { width, height } = img;
        if (width <= maxDim && height <= maxDim) {
          URL.revokeObjectURL(objectUrl);
          resolve(fileOrBlob);
          return;
        }

        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (resizedBlob) => {
            URL.revokeObjectURL(objectUrl);
            if (resizedBlob) {
              resolve(resizedBlob);
            } else {
              reject(new Error('Failed to resize image.'));
            }
          },
          'image/png',
          0.95
        );
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read image file.'));
    };

    img.src = objectUrl;
  });
};

/**
 * Removes image background in the browser using @imgly/background-removal (dynamic import).
 * @param {File|Blob} file - Image file/blob
 * @param {(info: { percent: number, stage: string, isModelDownload: boolean }) => void} onProgress
 * @returns {Promise<Blob>} Transparent PNG Blob
 */
export const removeImageBackground = async (file, onProgress) => {
  if (onProgress) {
    onProgress({ percent: 5, stage: 'Resizing image for mobile speed...', isModelDownload: false });
  }

  const preparedBlob = await resizeImageBeforeRemoval(file, MAX_DIMENSION);

  if (onProgress) {
    onProgress({ percent: 10, stage: 'Loading AI background remover...', isModelDownload: true });
  }

  // Dynamic import ensures @imgly/background-removal is never bundled into the user storefront
  const { removeBackground } = await import('@imgly/background-removal');

  const resultBlob = await removeBackground(preparedBlob, {
    model: 'isnet_quint8',
    output: {
      format: 'image/png',
      quality: 0.92,
      type: 'foreground',
    },
    progress: (key, current, total) => {
      if (!onProgress) return;
      const isFetch = typeof key === 'string' && key.startsWith('fetch:');
      const ratio = total > 0 ? Math.min(1, current / total) : 0;
      const percent = isFetch
        ? Math.round(10 + ratio * 60)
        : Math.round(70 + ratio * 28);
      onProgress({
        percent,
        stage: isFetch ? 'Downloading AI model...' : 'Removing background...',
        isModelDownload: isFetch,
      });
    },
  });

  if (onProgress) {
    onProgress({ percent: 100, stage: 'Done!', isModelDownload: false });
  }

  return resultBlob;
};
