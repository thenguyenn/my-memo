import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { loadUsersWithLock } from '../api/users/index.js';

export const OTP_TTL_SEC = 5 * 60; // 5 phút

const checkIsOwner = (email) =>
  String(email || '').trim().toLowerCase() === 'nguyenbathe2711@gmail.com';

function getOtpSecret() {
  return (
    process.env.OTP_SECRET ||
    process.env.JWT_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'my-memo-default-otp-secret'
  );
}

function b64uEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function b64uDecode(str) {
  const pad = 4 - (str.length % 4 || 4);
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + (pad < 4 ? '='.repeat(pad) : '');
  return Buffer.from(b64, 'base64').toString('utf8');
}

export function hashOtpCode(email, code) {
  return crypto
    .createHmac('sha256', getOtpSecret())
    .update(`${String(email).trim().toLowerCase()}:${code}`)
    .digest('hex');
}

export function signOtpChallenge(payload) {
  const body = b64uEncode(JSON.stringify(payload));
  const sig = b64uEncode(
    crypto.createHmac('sha256', getOtpSecret()).update(body).digest()
  );
  return `${body}.${sig}`;
}

export function verifyOtpChallenge(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = b64uEncode(
    crypto.createHmac('sha256', getOtpSecret()).update(body).digest()
  );
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(b64uDecode(body));
    if (!parsed.exp || parsed.exp <= Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function maskEmail(email) {
  const [local, domain] = String(email || '').split('@');
  if (!domain) return email;
  if (local.length <= 2) return `${local[0] || '*'}***@${domain}`;
  return `${local.slice(0, 2)}${'•'.repeat(Math.min(5, Math.max(2, local.length - 3)))}${local.slice(-1)}@${domain}`;
}

export function isValidGmailFormat(email) {
  const clean = String(email || '').trim().toLowerCase();
  return /^[^\s@]+@gmail\.com$/.test(clean);
}

/**
 * Kiểm tra email hợp lệ và có nằm trong danh sách Gmail được cấp quyền (chưa bị khóa) hay không.
 */
export async function resolveAllowedUser(cleanEmail, profileOverride = null) {
  const email = String(cleanEmail || '').trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { allowed: false, status: 400, error: 'Địa chỉ email không đúng định dạng.' };
  }

  if (checkIsOwner(email)) {
    return {
      allowed: true,
      user: {
        sub: profileOverride?.sub || email,
        email,
        name: profileOverride?.name || 'Nguyễn Bá Thế (Chủ trang web)',
        picture: profileOverride?.picture || '',
      },
    };
  }

  const list = await loadUsersWithLock();
  const found = list.find((u) => u.email.toLowerCase() === email);
  if (!found) {
    return {
      allowed: false,
      status: 403,
      error: `Email ${email} chưa được cấp quyền truy cập. Vui lòng liên hệ chủ trang web (nguyenbathe2711@gmail.com).`,
    };
  }
  if (found.locked) {
    return {
      allowed: false,
      status: 403,
      error: `Tài khoản ${email} đã bị khóa quyền truy cập. Vui lòng liên hệ chủ trang web (nguyenbathe2711@gmail.com).`,
    };
  }

  return {
    allowed: true,
    user: {
      sub: profileOverride?.sub || email,
      email,
      name: profileOverride?.name || found.name || email.split('@')[0],
      picture: profileOverride?.picture || '',
    },
  };
}

function buildOtpHtml(code) {
  const formatted = `${code.slice(0, 3)} ${code.slice(3)}`;
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 460px; margin: 0 auto; padding: 28px 24px; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 16px;">
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
        <strong style="font-size: 16px; color: #14171f;">The Nguyen</strong>
        <span style="font-size: 11px; color: #e04332; background: #fef1ef; padding: 2px 8px; border-radius: 999px; font-weight: 600;">Nội bộ J&amp;T</span>
      </div>
      <h2 style="margin: 0 0 8px; font-size: 19px; color: #14171f;">Mã xác thực đăng nhập</h2>
      <p style="margin: 0 0 20px; font-size: 14px; color: #4b5563; line-height: 1.6;">
        Nhập mã 6 chữ số bên dưới vào ổ khóa để mở không gian vận hành bưu cục. Mã có hiệu lực trong <strong>5 phút</strong>.
      </p>
      <div style="text-align: center; padding: 18px; background: #f2f3f5; border-radius: 12px; letter-spacing: 8px; font-size: 32px; font-weight: 700; color: #14171f; font-family: 'JetBrains Mono', ui-monospace, monospace;">
        ${formatted}
      </div>
      <p style="margin: 20px 0 0; font-size: 12px; color: #6b7280; line-height: 1.5;">
        Nếu bạn không yêu cầu đăng nhập, vui lòng bỏ qua email này.
      </p>
    </div>
  `;
}

async function sendViaSmtp(to, code) {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!user || !pass) return { sent: false, reason: 'no_smtp' };

  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? String(process.env.SMTP_SECURE).toLowerCase() === 'true'
      : port === 465;
  const from = (process.env.SMTP_FROM || `The Nguyen <${user}>`).trim();
  const formatted = `${code.slice(0, 3)} ${code.slice(3)}`;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to,
    subject: `Mã xác thực The Nguyen: ${formatted}`,
    text: `Mã xác thực đăng nhập The Nguyen của bạn là: ${formatted}. Mã có hiệu lực trong 5 phút.`,
    html: buildOtpHtml(code),
  });

  return { sent: true, provider: 'smtp' };
}

function formatSmtpError(err) {
  const code = err?.code || '';
  const responseCode = err?.responseCode;
  const msg = String(err?.message || '');
  if (code === 'EAUTH' || responseCode === 535 || /535[- ]5\.7\.8|BadCredentials/i.test(msg)) {
    return new Error(
      'Không gửi được mã OTP qua Gmail SMTP: SMTP_USER hoặc Mật khẩu ứng dụng (SMTP_PASS) không hợp lệ hoặc đã bị thu hồi (535). Vui lòng tạo App Password mới trong Google Account và cập nhật SMTP_PASS.'
    );
  }
  return new Error(`Không gửi được mã OTP qua Gmail SMTP: ${msg || 'Lỗi kết nối máy chủ thư.'}`);
}

async function sendViaResend(to, code) {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) return { sent: false, reason: 'no_resend' };

  const from = (process.env.EMAIL_FROM || 'The Nguyen <onboarding@resend.dev>').trim();
  const formatted = `${code.slice(0, 3)} ${code.slice(3)}`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `Mã xác thực The Nguyen: ${formatted}`,
      html: buildOtpHtml(code),
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Không gửi được email xác thực (${res.status}). ${detail}`);
  }
  return { sent: true, provider: 'resend' };
}

/**
 * Tạo mã 6 số, ký challengeToken và gửi qua SMTP Gmail (ưu tiên) hoặc Resend.
 */
export async function issueAndSendOtp(userProfile) {
  const cleanEmail = String(userProfile.email || '').trim().toLowerCase();
  const otpCode = String(crypto.randomInt(100000, 1000000));
  const exp = Math.floor(Date.now() / 1000) + OTP_TTL_SEC;

  const challengeToken = signOtpChallenge({
    email: cleanEmail,
    name: userProfile.name || '',
    picture: userProfile.picture || '',
    sub: userProfile.sub || cleanEmail,
    codeHash: hashOtpCode(cleanEmail, otpCode),
    exp,
  });

  let deliveryResult = { sent: false };
  let smtpError = null;
  try {
    deliveryResult = await sendViaSmtp(cleanEmail, otpCode);
  } catch (err) {
    smtpError = err;
    console.error('SMTP OTP send failed:', err?.message || err);
  }

  if (!deliveryResult.sent) {
    const resendResult = await sendViaResend(cleanEmail, otpCode);
    if (resendResult.sent) {
      deliveryResult = resendResult;
    } else if (smtpError) {
      throw formatSmtpError(smtpError);
    }
  }

  const isDev = process.env.NODE_ENV !== 'production';
  if (!deliveryResult.sent && !isDev) {
    throw new Error(
      'Máy chủ chưa cấu hình SMTP_USER / SMTP_PASS (Gmail App Password) để gửi mã OTP.'
    );
  }

  return {
    requiresOtp: true,
    sent: true,
    email: cleanEmail,
    maskedEmail: maskEmail(cleanEmail),
    challengeToken,
    expiresInSec: OTP_TTL_SEC,
    delivery: deliveryResult.sent ? deliveryResult.provider : 'dev-preview',
    ...(deliveryResult.sent ? {} : { devCode: otpCode }),
  };
}
