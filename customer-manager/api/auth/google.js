import { send } from '../../lib/api-core.js';
import { issueAndSendOtp, resolveAllowedUser } from '../../lib/otp-mailer.js';

/**
 * POST /api/auth/google
 * Body: { credential?: string, googleAccessToken?: string, userInfo?: object }
 * Bước 1: Xác thực tài khoản Google và kiểm tra email trong danh sách được cấp quyền (và chưa bị khóa).
 * Bước 2: Gửi mã OTP 6 chữ số về đúng Gmail vừa đăng nhập qua SMTP để mở khóa 2 lớp.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Method not allowed' });
  }

  try {
    const { credential, googleAccessToken, userInfo } = req.body || {};
    let googleUser = null;

    if (credential) {
      const verifyUrl = `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`;
      const r = await fetch(verifyUrl);
      if (!r.ok) {
        return send(res, 400, { error: 'Token Google không hợp lệ hoặc đã hết hạn.' });
      }
      const info = await r.json();
      const expectedClientId = String(process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '').trim();
      if (expectedClientId && info.aud && info.aud !== expectedClientId) {
        return send(res, 400, { error: 'Google Client ID không khớp cấu hình hệ thống.' });
      }
      googleUser = {
        sub: info.sub,
        email: info.email,
        name: info.name || info.email,
        picture: info.picture || '',
      };
    } else if (googleAccessToken) {
      let info = null;
      const r = await fetch(
        `https://www.googleapis.com/oauth2/v3/userinfo?access_token=${encodeURIComponent(googleAccessToken)}`
      );
      if (r.ok) {
        info = await r.json();
      } else {
        const r2 = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(googleAccessToken)}`
        );
        if (r2.ok) info = await r2.json();
      }
      const email = info?.email || userInfo?.email;
      if (!info || !email) {
        return send(res, 400, { error: 'Access Token Google không hợp lệ hoặc đã hết hạn.' });
      }
      googleUser = {
        sub: info.sub || userInfo?.sub || email,
        email,
        name: info.name || userInfo?.name || email.split('@')[0],
        picture: info.picture || userInfo?.picture || '',
      };
    } else {
      return send(res, 400, { error: 'Thiếu thông tin xác thực từ Google.' });
    }

    const check = await resolveAllowedUser(googleUser.email, googleUser);
    if (!check.allowed) {
      return send(res, check.status || 403, { error: check.error });
    }

    const otpChallenge = await issueAndSendOtp(check.user);
    return send(res, 200, otpChallenge);
  } catch (error) {
    console.error('auth/google error:', error.message);
    return send(res, 500, { error: error.message || 'Không thể đăng nhập bằng Google. Vui lòng thử lại.' });
  }
}
