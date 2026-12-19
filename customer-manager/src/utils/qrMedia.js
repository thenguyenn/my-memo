const MAX_DIRECT_BYTES = 2.5 * 1024 * 1024; // 2.5 MB -> ~3.3 MB base64 JSON, safe under Vercel 4.5 MB limit
const MAX_DIMENSION = 2200;
const HISTORY_KEY = 'the-nguyen-qr-history-v1';
const MAX_HISTORY = 8;

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Không thể đọc dữ liệu ảnh.'));
    reader.readAsDataURL(blob);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không thể giải mã tệp ảnh. Vui lòng thử ảnh JPG hoặc PNG khác.'));
    img.src = src;
  });
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Không thể chuyển đổi ảnh.'));
        else resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

/**
 * Chuẩn hóa file ảnh (từ input, kéo-thả hoặc Ctrl+V) thành JPG/PNG hợp lệ
 * và tối ưu dung lượng nếu vượt ngưỡng upload serverless.
 */
export async function prepareImageForUpload(file, { fromPaste = false } = {}) {
  if (!file) throw new Error('Không tìm thấy tệp ảnh.');

  const rawType = (file.type || '').toLowerCase();
  const rawName = file.name || (fromPaste ? `anh-dan-${Date.now()}.png` : `anh-${Date.now()}.png`);
  const lowerName = rawName.toLowerCase();

  const isJpeg = rawType === 'image/jpeg' || rawType === 'image/jpg' || /\.jpe?g$/i.test(lowerName);
  const isPng = rawType === 'image/png' || /\.png$/i.test(lowerName);
  const isOtherImage = rawType.startsWith('image/');

  if (!isJpeg && !isPng && !(fromPaste && isOtherImage)) {
    throw new Error('Chỉ hỗ trợ ảnh định dạng JPG hoặc PNG.');
  }

  let targetBlob = file;
  let mimeType = isJpeg ? 'image/jpeg' : 'image/png';
  let compressed = false;

  // Nếu ảnh dán từ clipboard là định dạng khác (vd WebP/BMP) hoặc dung lượng > 2.5MB -> chuẩn hóa qua canvas
  const needsCanvas = (!isJpeg && !isPng) || file.size > MAX_DIRECT_BYTES;

  if (needsCanvas) {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await loadImage(objectUrl);
      let width = img.naturalWidth || img.width;
      let height = img.naturalHeight || img.height;

      if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
        const scale = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (!isJpeg && !isPng) {
        // Ảnh clipboard không phải JPG/PNG -> xuất PNG trước; nếu quá lớn chuyển sang JPEG
        ctx.drawImage(img, 0, 0, width, height);
        const pngBlob = await canvasToBlob(canvas, 'image/png');
        if (pngBlob.size <= MAX_DIRECT_BYTES) {
          targetBlob = pngBlob;
          mimeType = 'image/png';
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          targetBlob = await canvasToBlob(canvas, 'image/jpeg', 0.88);
          mimeType = 'image/jpeg';
          compressed = true;
        }
      } else {
        // Nén JPEG để giảm dung lượng mà vẫn sắc nét
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.88;
        let outBlob = await canvasToBlob(canvas, 'image/jpeg', quality);
        while (outBlob.size > MAX_DIRECT_BYTES && quality > 0.55) {
          quality -= 0.1;
          outBlob = await canvasToBlob(canvas, 'image/jpeg', quality);
        }
        targetBlob = outBlob;
        mimeType = 'image/jpeg';
        compressed = true;
      }
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  if (targetBlob.size > 3.4 * 1024 * 1024) {
    throw new Error('Ảnh quá lớn (> 3.4 MB sau khi nén). Vui lòng chọn ảnh có độ phân giải thấp hơn.');
  }

  const dataUrl = await readAsDataUrl(targetBlob);
  const commaIdx = dataUrl.indexOf(',');
  const dataBase64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;

  return {
    fileName: rawName,
    mimeType,
    size: targetBlob.size,
    originalSize: file.size,
    compressed,
    dataBase64,
    previewUrl: dataUrl,
  };
}

export function loadQrHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY) : [];
  } catch {
    return [];
  }
}

export function pushQrHistory(entry) {
  if (!entry?.payload) return loadQrHistory();
  const list = loadQrHistory().filter((item) => item.payload !== entry.payload);
  const sanitized = {
    type: entry.type || 'text',
    payload: entry.payload,
    label: entry.label || '',
    thumbUrl: entry.thumbUrl || '',
    bankMeta: entry.bankMeta || null,
    createdAt: entry.createdAt || new Date().toISOString(),
  };
  const next = [sanitized, ...list].slice(0, MAX_HISTORY);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
  return next;
}

export function clearQrHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Bỏ qua
  }
  return [];
}
