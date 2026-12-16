import crypto from 'node:crypto';
import { cleanText, db, requireAuth, send } from '../../lib/api-core.js';

const QR_MEDIA_BUCKET = 'qr-media';
const MAX_IMAGE_BYTES = 3.5 * 1024 * 1024; // 3.5 MB (safe under Vercel 4.5 MB JSON body limit)

const ALLOWED_MIME = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

function detectImageType(buffer) {
  if (!buffer || buffer.length < 12) return null;
  // PNG signature: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mimeType: 'image/png', ext: 'png' };
  }
  // JPEG signature: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: 'image/jpeg', ext: 'jpg' };
  }
  return null;
}

async function ensurePublicBucket(supabase) {
  const { error: createErr } = await supabase.storage.createBucket(QR_MEDIA_BUCKET, {
    public: true,
    fileSizeLimit: 5 * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png'],
  });
  if (createErr && !/already exists|duplicate/i.test(createErr.message || '')) {
    // Try ensuring bucket is public if it already existed with another error message
    await supabase.storage
      .updateBucket(QR_MEDIA_BUCKET, {
        public: true,
        fileSizeLimit: 5 * 1024 * 1024,
        allowedMimeTypes: ['image/jpeg', 'image/png'],
      })
      .catch(() => null);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Method not allowed' });
  }

  const user = requireAuth(req, res);
  if (!user) return;

  try {
    const rawBase64 = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64.trim() : '';
    const requestedMime = cleanText(req.body?.mimeType, 40).toLowerCase();
    const rawName = cleanText(req.body?.fileName, 160) || 'image';

    if (!rawBase64) {
      return send(res, 400, { error: 'Thiếu dữ liệu ảnh tải lên.' });
    }

    const stripped = rawBase64.replace(/^data:image\/[a-z0-9.+-]+;base64,/i, '');
    if (!/^[A-Za-z0-9+/=\r\n]+$/.test(stripped)) {
      return send(res, 400, { error: 'Dữ liệu ảnh không hợp lệ.' });
    }

    const buffer = Buffer.from(stripped, 'base64');
    if (!buffer.length) {
      return send(res, 400, { error: 'Tệp ảnh rỗng.' });
    }
    if (buffer.length > MAX_IMAGE_BYTES) {
      return send(res, 413, {
        error: 'Ảnh vượt quá giới hạn 3.5 MB sau khi nén. Vui lòng chọn ảnh nhẹ hơn.',
      });
    }

    const detected = detectImageType(buffer);
    if (!detected || !ALLOWED_MIME[detected.mimeType]) {
      return send(res, 400, {
        error: 'Chỉ hỗ trợ ảnh định dạng JPG hoặc PNG hợp lệ.',
      });
    }

    if (requestedMime && requestedMime !== detected.mimeType && !(requestedMime === 'image/jpg' && detected.mimeType === 'image/jpeg')) {
      // Trust verified binary signature
    }

    const supabase = db();
    await ensurePublicBucket(supabase);

    const today = new Date().toISOString().slice(0, 10);
    const uid = crypto.randomBytes(6).toString('hex');
    const objectPath = `${today}/${Date.now()}-${uid}.${detected.ext}`;

    const { error: uploadErr } = await supabase.storage
      .from(QR_MEDIA_BUCKET)
      .upload(objectPath, buffer, {
        contentType: detected.mimeType,
        cacheControl: '31536000',
        upsert: false,
      });

    if (uploadErr) {
      console.error('qr-media upload error:', uploadErr.message);
      return send(res, 500, { error: 'Không thể lưu ảnh lên Supabase Storage. Vui lòng thử lại.' });
    }

    const { data: pubData } = supabase.storage.from(QR_MEDIA_BUCKET).getPublicUrl(objectPath);
    const publicUrl = pubData?.publicUrl || '';
    if (!publicUrl) {
      return send(res, 500, { error: 'Đã lưu ảnh nhưng không lấy được đường dẫn công khai.' });
    }

    return send(res, 201, {
      url: publicUrl,
      path: objectPath,
      fileName: rawName,
      mimeType: detected.mimeType,
      size: buffer.length,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('qr-media API error:', error.message);
    return send(res, 500, { error: error.message || 'Lỗi máy chủ khi tải ảnh tạo mã QR.' });
  }
}
