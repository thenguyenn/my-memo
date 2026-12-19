import jsQR from 'jsqr';

/**
 * Bộ giải mã QR nhiều lớp từ ảnh chụp màn hình điện thoại (Ctrl+V hoặc tải file).
 * Ưu tiên BarcodeDetector native (đọc tốt QR có logo ngân hàng ở giữa),
 * sau đó dùng jsQR với nhiều vùng crop và tăng tương phản cho ảnh nén Zalo / Dark Mode.
 */

function loadImageFromUrl(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không thể đọc ảnh để quét mã QR.'));
    img.src = url;
  });
}

function drawRegionToCanvas(img, { sx = 0, sy = 0, sw, sh, maxEdge = 1200, highContrast = false }) {
  const srcW = sw || img.naturalWidth || img.width;
  const srcH = sh || img.naturalHeight || img.height;
  if (srcW <= 0 || srcH <= 0) return null;

  const scale = Math.min(1, maxEdge / Math.max(srcW, srcH));
  const outW = Math.max(1, Math.round(srcW * scale));
  const outH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  // Tô nền trắng để PNG có nền trong suốt không bị đen khi đọc QR
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outW, outH);
  ctx.drawImage(img, sx, sy, srcW, srcH, 0, 0, outW, outH);

  if (highContrast) {
    const imageData = ctx.getImageData(0, 0, outW, outH);
    const data = imageData.data;
    // Tăng độ tương phản tuyến tính nhẹ quanh ngưỡng xám để cứu ảnh nén mờ
    for (let i = 0; i < data.length; i += 4) {
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const stretched = lum < 128 ? Math.max(0, (lum - 30) * 1.45) : Math.min(255, 128 + (lum - 128) * 1.55);
      data[i] = stretched;
      data[i + 1] = stretched;
      data[i + 2] = stretched;
    }
    ctx.putImageData(imageData, 0, 0);
  }

  return canvas;
}

function scanCanvasWithJsQr(canvas) {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const { width, height } = canvas;
  const imgData = ctx.getImageData(0, 0, width, height);
  const result = jsQR(imgData.data, width, height, {
    inversionAttempts: 'attemptBoth',
  });
  const text = result?.data ? String(result.data).trim() : '';
  return text || null;
}

async function createNativeQrDetector() {
  if (typeof window === 'undefined' || !('BarcodeDetector' in window)) {
    return null;
  }
  try {
    if (typeof window.BarcodeDetector.getSupportedFormats === 'function') {
      const formats = await window.BarcodeDetector.getSupportedFormats();
      if (!Array.isArray(formats) || !formats.includes('qr_code')) {
        return null;
      }
    }
    return new window.BarcodeDetector({ formats: ['qr_code'] });
  } catch {
    return null;
  }
}

async function scanWithNative(detector, source) {
  if (!detector || !source) return null;
  try {
    const found = await detector.detect(source);
    if (Array.isArray(found) && found.length > 0) {
      const text = String(found[0]?.rawValue || '').trim();
      if (text) return text;
    }
  } catch {
    // Bỏ qua lỗi trình duyệt rồi chuyển sang jsQR
  }
  return null;
}

/**
 * Thử quét mã QR có trong một tệp ảnh (JPG, PNG, WebP, ảnh dán clipboard).
 * Trả về `{ decodedText, method }` nếu tìm thấy, hoặc `null` nếu ảnh không chứa mã QR.
 */
export async function decodeQrFromFile(file) {
  if (!file) return null;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageFromUrl(objectUrl);
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) return null;

    // 1. Pass 0: Native BarcodeDetector (rất mạnh với ảnh app ngân hàng có logo ở tâm QR)
    const detector = await createNativeQrDetector();
    if (detector) {
      const direct = await scanWithNative(detector, img);
      if (direct) return { decodedText: direct, method: 'native-full' };
    }

    // 2. Pass 1: jsQR toàn ảnh ở độ phân giải tối ưu (1200px)
    const fullCanvas = drawRegionToCanvas(img, { sx: 0, sy: 0, sw: w, sh: h, maxEdge: 1200 });
    const fullRes = scanCanvasWithJsQr(fullCanvas);
    if (fullRes) return { decodedText: fullRes, method: 'jsqr-full' };

    // 3. Pass 2: Cắt các vùng trọng tâm phổ biến trên ảnh chụp màn hình điện thoại
    const isPortraitPhone = h / w >= 1.3;
    const cropSpecs = isPortraitPhone
      ? [
          // Ảnh màn hình dọc app ngân hàng: QR thường nằm vùng giữa hơi lệch lên trên
          { sx: w * 0.04, sy: h * 0.12, sw: w * 0.92, sh: h * 0.68, maxEdge: 1200 },
          // Vùng trung tâm chặt hơn
          { sx: w * 0.1, sy: h * 0.2, sw: w * 0.8, sh: h * 0.55, maxEdge: 1200 },
          // Nửa dưới (khi có header ngân hàng lớn hoặc tin nhắn Zalo)
          { sx: w * 0.05, sy: h * 0.32, sw: w * 0.9, sh: h * 0.62, maxEdge: 1200 },
        ]
      : [
          // Ảnh ngang / ảnh vuông có khung viền xung quanh
          { sx: w * 0.1, sy: h * 0.1, sw: w * 0.8, sh: h * 0.8, maxEdge: 1200 },
          { sx: w * 0.2, sy: h * 0.15, sw: w * 0.6, sh: h * 0.7, maxEdge: 1200 },
        ];

    for (let i = 0; i < cropSpecs.length; i++) {
      const cropCanvas = drawRegionToCanvas(img, cropSpecs[i]);
      if (detector) {
        const nativeCrop = await scanWithNative(detector, cropCanvas);
        if (nativeCrop) return { decodedText: nativeCrop, method: `native-crop-${i}` };
      }
      const jsQrCrop = scanCanvasWithJsQr(cropCanvas);
      if (jsQrCrop) return { decodedText: jsQrCrop, method: `jsqr-crop-${i}` };
    }

    // 4. Pass 3: Tăng tương phản + độ phân giải cao hơn (cứu ảnh nén mờ từ Zalo)
    const contrastCanvas = drawRegionToCanvas(img, {
      sx: 0,
      sy: 0,
      sw: w,
      sh: h,
      maxEdge: 1800,
      highContrast: true,
    });
    const contrastRes = scanCanvasWithJsQr(contrastCanvas);
    if (contrastRes) return { decodedText: contrastRes, method: 'jsqr-contrast' };

    if (isPortraitPhone) {
      const centerContrast = drawRegionToCanvas(img, {
        sx: w * 0.05,
        sy: h * 0.14,
        sw: w * 0.9,
        sh: h * 0.65,
        maxEdge: 1500,
        highContrast: true,
      });
      const centerContrastRes = scanCanvasWithJsQr(centerContrast);
      if (centerContrastRes) return { decodedText: centerContrastRes, method: 'jsqr-center-contrast' };
    }

    return null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
