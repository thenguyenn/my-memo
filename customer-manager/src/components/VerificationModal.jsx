import React, { useEffect, useRef, useState } from 'react';
import { useVerification } from '../context/VerificationContext';
import { loadGoogleScript } from './VaultLoginScreen';
import { VaultDialSvg } from './VaultUnlockOverlay';
import { CloseIcon, GoogleLogoIcon } from './Icons';

export function VerificationModal({ isOpen, onCancel }) {
  const { loginWithGoogle, googleClientId } = useVerification();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const tokenClientRef = useRef(null);

  const envClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  const clientId =
    googleClientId && !googleClientId.startsWith('GOCSPX-')
      ? googleClientId
      : !envClientId.startsWith('GOCSPX-')
        ? envClientId
        : '';

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = '';
      return undefined;
    }
    setError('');
    setBusy(false);
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    document.addEventListener('keydown', onKey);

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
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen, clientId, loginWithGoogle, onCancel]);

  if (!isOpen) return null;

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
    <div className="dialog-overlay dialog-overlay--vault" onClick={onCancel} role="dialog" aria-modal="true" aria-labelledby="vault-modal-title">
      <div className="verification-modal verification-modal--vault" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="vault-modal-close"
          onClick={onCancel}
          disabled={busy}
          aria-label="Đóng hộp thoại đăng nhập"
        >
          <CloseIcon size={18} />
        </button>

        <div className="verification-content">
          <div className="vault-modal-dial">
            <VaultDialSvg className="vault-dial-svg--modal" />
          </div>
          <h2 id="vault-modal-title" className="verification-title">Đăng nhập</h2>
          <p className="verification-subtitle">
            Xác thực tài khoản Google nội bộ để mở khóa toàn bộ công cụ vận hành bưu cục.
          </p>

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
          >
            <GoogleLogoIcon size={18} />
            <span>{busy ? 'Đang xác thực…' : 'Đăng nhập với Google'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
