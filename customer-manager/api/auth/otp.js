import crypto from 'node:crypto';
import { createTokens, send, setRefreshCookie } from '../../lib/api-core.js';
import {
  hashOtpCode,
  issueAndSendOtp,
  resolveAllowedUser,
  verifyOtpChallenge,
} from '../../lib/otp-mailer.js';

/**
 * POST /api/auth/otp
 * action = 'send'   : Body { action: 'send', email }
 * action = 'verify' : Body { action: 'verify', email, code, challengeToken }
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Method not allowed' });
  }

  try {
    const { action, email, code, challengeToken } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return send(res, 400, { error: 'Vui lòng nhập địa chỉ Gmail hợp lệ.' });
    }

    if (action === 'send') {
      const check = await resolveAllowedUser(cleanEmail);
      if (!check.allowed) {
        return send(res, check.status || 403, { error: check.error });
      }

      const payload = await issueAndSendOtp(check.user);
      return send(res, 200, payload);
    }

    if (action === 'verify') {
      const cleanCode = String(code || '').replace(/\D/g, '');
      if (cleanCode.length !== 6) {
        return send(res, 400, { error: 'Vui lòng nhập đủ 6 chữ số mã xác thực.' });
      }

      const challenge = verifyOtpChallenge(challengeToken);
      if (!challenge || challenge.email !== cleanEmail) {
        return send(res, 400, {
          error: 'Mã xác thực đã hết hạn hoặc không hợp lệ. Vui lòng gửi lại mã mới.',
        });
      }

      const incomingHash = hashOtpCode(cleanEmail, cleanCode);
      const a = Buffer.from(incomingHash);
      const b = Buffer.from(String(challenge.codeHash || ''));
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return send(res, 400, {
          error: 'Mã xác thực không chính xác. Vui lòng kiểm tra lại.',
        });
      }

      const check = await resolveAllowedUser(cleanEmail, {
        sub: challenge.sub,
        name: challenge.name,
        picture: challenge.picture,
      });
      if (!check.allowed) {
        return send(res, check.status || 403, { error: check.error });
      }

      const { accessToken, refreshToken, user, expiresIn } = createTokens(check.user);
      setRefreshCookie(res, refreshToken);

      return send(res, 200, {
        accessToken,
        expiresIn,
        user,
      });
    }

    return send(res, 400, { error: 'Hành động OTP không hợp lệ.' });
  } catch (error) {
    console.error('auth/otp error:', error.message);
    return send(res, 500, { error: error.message || 'Không thể xử lý xác thực qua email.' });
  }
}
