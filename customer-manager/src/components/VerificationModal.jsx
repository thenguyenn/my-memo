import React, { useEffect } from 'react';
import { LoginAuthPanel } from './VaultLoginScreen';
import { CloseIcon } from './Icons';

export function VerificationModal({ isOpen, onCancel }) {
  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = '';
      return undefined;
    }
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="dialog-overlay dialog-overlay--otp"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-label="Đăng nhập The Nguyen"
    >
      <div className="otp-modal-shell" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="otp-modal-close"
          onClick={onCancel}
          aria-label="Đóng hộp thoại đăng nhập"
        >
          <CloseIcon size={18} />
        </button>

        <LoginAuthPanel
          compact
          title="Đăng nhập"
          description="Nhận mã xác thực 6 chữ số qua email hoặc dùng tài khoản Google nội bộ."
        />
      </div>
    </div>
  );
}
