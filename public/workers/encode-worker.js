'use client';

self.onmessage = async ({ data: { i, bitmap, width, height } }) => {
  try {
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext('2d', { alpha: false });
    context.drawImage(bitmap, 0, 0, width, height);
    const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.88 });
    self.postMessage({ i, blob });
  } catch (error) {
    self.postMessage({ err: error.message || String(error) });
  } finally {
    bitmap.close();
  }
};
