import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useVerification } from '../context/VerificationContext';
import { api } from '../services/api';
import { CombinationPadlockSvg, OtpCombinationLock } from './OtpCombinationLock';
import {
  ArrowLeftIcon,
  BrandLogoMark,
  GoogleLogoIcon,
  LockIcon,
  MailIcon,
  ShieldCheckIcon,
} from './Icons';

const GSI_SRC = 'https://accounts.google.com/gsi/client';
const RESEND_COOLDOWN = 60;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function loadGoogleScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts) {
      resolve(window.google);
      return;
    }
    const existing = document.querySelector(`script[src="${GSI_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google));
      existing.addEventListener('error', () => reject(new Error('Không tải được thư viện Google Sign-In.')));
      return;
    }
    const s = document.createElement('script');
    s.src = GSI_SRC;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve(window.google);
    s.onerror = () => reject(new Error('Không tải được thư viện Google Sign-In.'));
    document.head.appendChild(s);
  });
}

function fmtCountdown(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function LoginAuthPanel({
  title = 'Đăng nhập không gian vận hành',
  description = 'Nhập Gmail đã được cấp quyền hoặc đăng nhập với Google — hệ thống sẽ tự động gửi mã 6 chữ số về Gmail.',
  ownerOnly = false,
  compact = false,
}) {
  const { loginWithGoogle, commitSession, googleClientId } = useVerification();

  const [step, setStep] = useState('email'); // 'email' | 'otp'
  const [email, setEmail] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [devCode, setDevCode] = useState('');
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [lockStatus, setLockStatus] = useState('locked'); // 'locked' | 'verifying' | 'unlocked' | 'error'
  const [cooldown, setCooldown] = useState(0);

  const [error, setError] = useState('');
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [resending, setResending] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const tokenClientRef = useRef(null);
  const unlockTimerRef = useRef(null);
  const lastAttemptedEmailRef = useRef('');
  const requestSeqRef = useRef(0);

  const envClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  const clientId =
    googleClientId && !googleClientId.startsWith('GOCSPX-')
      ? googleClientId
      : !envClientId.startsWith('GOCSPX-')
        ? envClientId
        : '';

  const openOtpChallenge = useCallback((res, fallbackEmail = '') => {
    const resolvedEmail = (res?.email || fallbackEmail || '').trim().toLowerCase();
    if (resolvedEmail) setEmail(resolvedEmail);
    setChallengeToken(res?.challengeToken || '');
    setMaskedEmail(res?.maskedEmail || resolvedEmail);
    setDevCode(res?.devCode || '');
    setDigits(['', '', '', '', '', '']);
    setLockStatus('locked');
    setError('');
    setStep('otp');
    setCooldown(RESEND_COOLDOWN);
  }, []);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const id = setInterval(() => {
      setCooldown((c) => (c > 1 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  // Tự động kiểm tra Gmail hợp lệ và gửi mã OTP ngay khi người dùng nhập xong
  const triggerEmailAutoCheck = useCallback(
    async (rawEmail, { force = false } = {}) => {
      const clean = String(rawEmail || '').trim().toLowerCase();
      if (!EMAIL_REGEX.test(clean)) return;
      if (!force && lastAttemptedEmailRef.current === clean) return;

      lastAttemptedEmailRef.current = clean;
      const seq = ++requestSeqRef.current;
      setCheckingEmail(true);
      setError('');

      try {
        const res = await api.sendEmailOtp(clean);
        if (seq !== requestSeqRef.current) return;
        openOtpChallenge(res, clean);
      } catch (err) {
        if (seq !== requestSeqRef.current) return;
        setError(err.message || 'Email không hợp lệ hoặc chưa được cấp quyền.');
      } finally {
        if (seq === requestSeqRef.current) {
          setCheckingEmail(false);
        }
      }
    },
    [openOtpChallenge]
  );

  useEffect(() => {
    if (step !== 'email' || googleBusy) return undefined;
    const clean = email.trim().toLowerCase();
    if (!clean || !EMAIL_REGEX.test(clean)) {
      setCheckingEmail(false);
      return undefined;
    }
    if (lastAttemptedEmailRef.current === clean) return undefined;

    const timer = setTimeout(() => {
      triggerEmailAutoCheck(clean);
    }, 650);

    return () => clearTimeout(timer);
  }, [email, step, googleBusy, triggerEmailAutoCheck]);

  // Đăng nhập Google -> vẫn yêu cầu gửi và nhập mã OTP về Gmail vừa đăng nhập
  useEffect(() => {
    let cancelled = false;
    if (clientId) {
      loadGoogleScript()
        .then((google) => {
          if (cancelled || !google?.accounts?.oauth2) return;
          tokenClientRef.current = google.accounts.oauth2.initTokenClient({
            client_id: clientId,
            scope: 'openid email profile',
            callback: async (tokenResponse) => {
              if (tokenResponse?.error) {
                setError(`Lỗi từ Google: ${tokenResponse.error}`);
                return;
              }
              if (!tokenResponse?.access_token) return;
              setGoogleBusy(true);
              setError('');
              try {
                let userInfo = null;
                try {
                  const uRes = await fetch(
                    `https://www.googleapis.com/oauth2/v3/userinfo?access_token=${encodeURIComponent(tokenResponse.access_token)}`
                  );
                  if (uRes.ok) userInfo = await uRes.json();
                } catch {
                  // Bỏ qua nếu trình duyệt không gọi trực tiếp được
                }
                const res = await loginWithGoogle({
                  googleAccessToken: tokenResponse.access_token,
                  userInfo,
                });
                if (res?.requiresOtp) {
                  openOtpChallenge(res, res.email || userInfo?.email || '');
                }
              } catch (err) {
                setError(err.message || 'Đăng nhập bằng Google thất bại.');
              } finally {
                setGoogleBusy(false);
              }
            },
          });
        })
        .catch((err) => {
          if (!cancelled) setError(err.message);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [clientId, loginWithGoogle, openOtpChallenge]);

  const handleResendOtp = async () => {
    const clean = email.trim().toLowerCase();
    if (!clean || resending || cooldown > 0) return;
    setResending(true);
    setError('');
    try {
      const res = await api.sendEmailOtp(clean);
      openOtpChallenge(res, clean);
    } catch (err) {
      setError(err.message || 'Không gửi lại được mã xác thực.');
    } finally {
      setResending(false);
    }
  };

  const handleVerifyCode = useCallback(
    async (fullCode) => {
      if (lockStatus === 'verifying' || lockStatus === 'unlocked') return;
      setLockStatus('verifying');
      setError('');
      try {
        const data = await api.verifyEmailOtp({
          email: email.trim().toLowerCase(),
          code: fullCode,
          challengeToken,
        });
        setLockStatus('unlocked');
        unlockTimerRef.current = setTimeout(() => {
          commitSession(data, { triggerVaultOverlay: false });
        }, 1050);
      } catch (err) {
        setLockStatus('error');
        setError(err.message || 'Mã xác thực không chính xác.');
        setTimeout(() => {
          setLockStatus((cur) => (cur === 'error' ? 'locked' : cur));
        }, 700);
      }
    },
    [challengeToken, commitSession, email, lockStatus]
  );

  const handleFillDevCode = () => {
    if (!devCode || devCode.length !== 6) return;
    const arr = devCode.split('');
    setDigits(arr);
    handleVerifyCode(devCode);
  };

  const handlePopupLogin = () => {
    if (!clientId) {
      setError('Chưa cấu hình VITE_GOOGLE_CLIENT_ID trong file .env.');
      return;
    }
    if (tokenClientRef.current) {
      tokenClientRef.current.requestAccessToken({ prompt: 'select_account' });
    } else {
      setError('Đang tải dịch vụ Google, vui lòng thử lại sau giây lát.');
    }
  };

  const filledCount = digits.filter(Boolean).length;
  const ringProgress = cooldown > 0 ? ((RESEND_COOLDOWN - cooldown) / RESEND_COOLDOWN) * 100 : 100;

  return (
    <div className={`otp-auth-card${compact ? ' otp-auth-card--compact' : ''}`}>
      <div className="otp-auth-brand">
        <span className="otp-auth-brand-lockup">
          <BrandLogoMark size={26} />
          <span className="otp-auth-brand-name">The Nguyen</span>
        </span>
        <span className="otp-auth-chip">
          {ownerOnly ? <LockIcon size={12} /> : <ShieldCheckIcon size={12} />}
          <span>{ownerOnly ? 'Chủ trang web' : 'Nội bộ J&T'}</span>
        </span>
      </div>

      <CombinationPadlockSvg
        status={lockStatus}
        filledCount={step === 'otp' ? filledCount : 0}
        size={compact ? 74 : 88}
      />

      {step === 'email' ? (
        <>
          <h1 className="otp-auth-title">{title}</h1>
          <p className="otp-auth-desc">{description}</p>

          <form
            className="otp-email-form"
            onSubmit={(e) => {
              e.preventDefault();
              triggerEmailAutoCheck(email, { force: true });
            }}
          >
            <label className={`otp-input-wrap${checkingEmail ? ' otp-input-wrap--checking' : ''}`}>
              <MailIcon size={16} className="otp-input-icon" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  const val = e.target.value;
                  setEmail(val);
                  lastAttemptedEmailRef.current = '';
                  if (error) setError('');
                }}
                placeholder="Nhập Gmail được cấp quyền…"
                autoComplete="email"
                disabled={googleBusy}
              />
              {checkingEmail && <span className="otp-input-spinner" aria-hidden="true" />}
            </label>

            <p className="otp-auto-hint">
              {checkingEmail
                ? 'Đang kiểm tra quyền truy cập và gửi mã OTP về Gmail…'
                : 'Hệ thống tự động xác nhận Gmail hợp lệ và gửi mã 6 chữ số.'}
            </p>

            {error && (
              <div className="otp-alert" role="alert">
                {error}
              </div>
            )}
          </form>

          <div className="otp-divider">
            <span>hoặc</span>
          </div>

          <button
            type="button"
            className="otp-google-btn"
            onClick={handlePopupLogin}
            disabled={checkingEmail || googleBusy}
          >
            <GoogleLogoIcon size={18} />
            <span>{googleBusy ? 'Đang xác thực Google & gửi mã OTP…' : 'Đăng nhập với Google'}</span>
          </button>

          {!clientId && (
            <p className="otp-footnote">
              Cần cấu hình <strong>VITE_GOOGLE_CLIENT_ID</strong> để bật đăng nhập Google.
            </p>
          )}
        </>
      ) : (
        <>
          <h1 className="otp-auth-title">
            {lockStatus === 'unlocked' ? 'Đã mở khóa thành công' : 'Nhập mã bảo mật'}
          </h1>
          <p className="otp-auth-desc">
            {lockStatus === 'unlocked' ? (
              'Mã chính xác — đang mở không gian vận hành…'
            ) : (
              <>
                Chúng tôi đã gửi mã 6 chữ số đến <strong>{maskedEmail}</strong>.
              </>
            )}
          </p>

          {devCode && lockStatus !== 'unlocked' && (
            <div className="otp-dev-banner">
              <span>
                Chế độ thử nghiệm (chưa cấu hình SMTP): mã là{' '}
                <strong>{devCode.slice(0, 3)} {devCode.slice(3)}</strong>
              </span>
              <button type="button" className="otp-dev-fill-btn" onClick={handleFillDevCode}>
                Điền mã
              </button>
            </div>
          )}

          <OtpCombinationLock
            value={digits}
            status={lockStatus}
            disabled={lockStatus === 'verifying' || lockStatus === 'unlocked'}
            onChange={(next) => {
              setDigits(next);
              if (error) setError('');
            }}
            onComplete={handleVerifyCode}
          />

          {error && (
            <div className="otp-alert" role="alert">
              {error}
            </div>
          )}

          <div className="otp-resend-row">
            <button
              type="button"
              className="otp-resend-pill"
              disabled={cooldown > 0 || resending || lockStatus === 'unlocked'}
              onClick={handleResendOtp}
            >
              {cooldown > 0 && (
                <svg className="otp-countdown-ring" width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.2" />
                  <circle
                    cx="10"
                    cy="10"
                    r="8"
                    fill="none"
                    stroke="var(--accent-warm)"
                    strokeWidth="2.2"
                    strokeDasharray={`${2 * Math.PI * 8}`}
                    strokeDashoffset={`${2 * Math.PI * 8 * (1 - ringProgress / 100)}`}
                    transform="rotate(-90 10 10)"
                  />
                </svg>
              )}
              <span>
                {resending
                  ? 'Đang gửi lại…'
                  : cooldown > 0
                    ? `Gửi lại mã sau ${fmtCountdown(cooldown)}`
                    : 'Gửi lại mã mới'}
              </span>
            </button>

            <button
              type="button"
              className="otp-back-link"
              disabled={lockStatus === 'unlocked'}
              onClick={() => {
                setStep('email');
                setError('');
                setLockStatus('locked');
                setDigits(['', '', '', '', '', '']);
                lastAttemptedEmailRef.current = '';
              }}
            >
              <ArrowLeftIcon size={14} />
              <span>Đổi Gmail khác</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function VaultLoginScreen(props) {
  return (
    <section className="otp-login-stage" aria-label="Cổng đăng nhập The Nguyen">
      <LoginAuthPanel {...props} />
    </section>
  );
}
