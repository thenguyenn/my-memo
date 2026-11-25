import React, { useEffect, useRef, useState } from 'react';
import { useVerification } from '../context/VerificationContext';
import { VaultDialSvg } from './VaultUnlockOverlay';
import { GoogleLogoIcon, LockIcon, ShieldCheckIcon } from './Icons';

const GSI_SRC = 'https://accounts.google.com/gsi/client';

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

export function VaultLoginScreen({
  title = 'Đăng nhập không gian vận hành',
  description = 'Sử dụng tài khoản Google đã được cấp quyền để mở khóa các nghiệp vụ bưu cục J&T Express.',
  ownerOnly = false,
}) {
  const { loginWithGoogle, googleClientId } = useVerification();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [hoverCta, setHoverCta] = useState(false);
  const tokenClientRef = useRef(null);

  const envClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  const clientId =
    googleClientId && !googleClientId.startsWith('GOCSPX-')
      ? googleClientId
      : !envClientId.startsWith('GOCSPX-')
        ? envClientId
        : '';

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
              setBusy(true);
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
                await loginWithGoogle({
                  googleAccessToken: tokenResponse.access_token,
                  userInfo,
                });
              } catch (err) {
                setError(err.message || 'Đăng nhập bằng Google thất bại.');
              } finally {
                setBusy(false);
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
  }, [clientId, loginWithGoogle]);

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

  return (
    <section className="vault-gate" aria-label="Cổng đăng nhập The Nguyen">
      <div className={`vault-card ${hoverCta ? 'vault-card--armed' : ''} ${busy ? 'vault-card--busy' : ''}`}>
        <div className="vault-card-visual">
          <VaultDialSvg className="vault-dial-svg--gate" />
        </div>

        <div className="vault-card-body">
          <div className="vault-brand-row">
            <span className="vault-brand-name">The Nguyen</span>
            <span className="vault-env-chip">
              {ownerOnly ? <LockIcon size={13} /> : <ShieldCheckIcon size={13} />}
              <span>{ownerOnly ? 'Chủ trang web' : 'Nội bộ J&T'}</span>
            </span>
          </div>

          <h1 className="vault-title">{title}</h1>
          <p className="vault-desc">{description}</p>

          {!clientId && (
            <div className="vault-alert" role="alert">
              Cần cấu hình biến môi trường <strong>VITE_GOOGLE_CLIENT_ID</strong> và <strong>GOOGLE_CLIENT_ID</strong> để kích hoạt đăng nhập Google.
            </div>
          )}

          {error && (
            <div className="vault-alert" role="alert">
              {error}
            </div>
          )}

          <button
            type="button"
            className="vault-google-btn"
            onClick={handlePopupLogin}
            disabled={busy}
            onMouseEnter={() => setHoverCta(true)}
            onMouseLeave={() => setHoverCta(false)}
          >
            <GoogleLogoIcon size={18} />
            <span>{busy ? 'Đang xác thực tài khoản…' : 'Đăng nhập với Google'}</span>
          </button>

          <p className="vault-footnote">
            Phiên làm việc được bảo vệ bằng xác thực Google OAuth &amp; danh sách tài khoản nội bộ.
          </p>
        </div>
      </div>
    </section>
  );
}
