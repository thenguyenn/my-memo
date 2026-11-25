import React, { useEffect, useState } from 'react';
import { useVerification } from '../context/VerificationContext';

const DIAL_TICKS = Array.from({ length: 36 }, (_, i) => i * 10);
const DIAL_NUMS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90];

export function VaultDialSvg({ className = '', unlocked = false }) {
  return (
    <svg
      className={`vault-dial-svg ${unlocked ? 'is-unlocked' : ''} ${className}`}
      viewBox="0 0 220 220"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="vaultSteelBody" cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#2c3e48" />
          <stop offset="55%" stopColor="#162128" />
          <stop offset="100%" stopColor="#0d1419" />
        </radialGradient>
        <linearGradient id="vaultRim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5a7280" />
          <stop offset="50%" stopColor="#24333c" />
          <stop offset="100%" stopColor="#425864" />
        </linearGradient>
        <linearGradient id="vaultHandle" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#94aab6" />
          <stop offset="100%" stopColor="#475b66" />
        </linearGradient>
      </defs>

      {/* Outer casing */}
      <circle cx="110" cy="110" r="102" fill="url(#vaultSteelBody)" stroke="url(#vaultRim)" strokeWidth="4" />
      <circle
        cx="110"
        cy="110"
        r="92"
        fill="none"
        className="vault-led-ring"
        strokeWidth="2.5"
      />

      {/* 12-o'clock alignment notch */}
      <polygon points="110,16 105,27 115,27" className="vault-notch" />

      {/* Rotating combination dial ring */}
      <g className="vault-dial-ring">
        <circle cx="110" cy="110" r="80" fill="#10191f" stroke="#2d3f4a" strokeWidth="1.5" />
        {DIAL_TICKS.map((deg) => {
          const major = deg % 30 === 0;
          return (
            <line
              key={deg}
              x1="110"
              y1={major ? 34 : 37}
              x2="110"
              y2="44"
              stroke={major ? '#cbd5e1' : '#586d7a'}
              strokeWidth={major ? 1.8 : 1.1}
              transform={`rotate(${deg} 110 110)`}
            />
          );
        })}
        {DIAL_NUMS.map((num, idx) => {
          const deg = idx * 36;
          return (
            <text
              key={num}
              x="110"
              y="56"
              textAnchor="middle"
              fill="#94a8b5"
              fontSize="9"
              fontWeight="600"
              fontFamily="var(--mono)"
              transform={`rotate(${deg} 110 110)`}
            >
              {String(num).padStart(2, '0')}
            </text>
          );
        })}
      </g>

      {/* Inner 3-spoke mechanical handle */}
      <g className="vault-handle">
        <circle cx="110" cy="110" r="44" fill="#18242b" stroke="#3c505c" strokeWidth="2" />
        <line x1="110" y1="70" x2="110" y2="110" stroke="url(#vaultHandle)" strokeWidth="7" strokeLinecap="round" />
        <line x1="110" y1="110" x2="144" y2="130" stroke="url(#vaultHandle)" strokeWidth="7" strokeLinecap="round" />
        <line x1="110" y1="110" x2="76" y2="130" stroke="url(#vaultHandle)" strokeWidth="7" strokeLinecap="round" />
        <circle cx="110" cy="110" r="14" fill="#23333d" stroke="#7c96a4" strokeWidth="2.2" />
        <circle cx="110" cy="110" r="5" className="vault-core-led" />
      </g>
    </svg>
  );
}

export function VaultUnlockOverlay() {
  const { vaultUnlocking, finishVaultUnlock, user } = useVerification();
  const [phase, setPhase] = useState('turning'); // 'turning' | 'unlocked' | 'opening'

  useEffect(() => {
    if (!vaultUnlocking) {
      setPhase('turning');
      return undefined;
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const onKey = (e) => {
      if (e.key === 'Escape') finishVaultUnlock();
    };
    window.addEventListener('keydown', onKey);

    if (reducedMotion) {
      setPhase('unlocked');
      const tDone = setTimeout(() => finishVaultUnlock(), 380);
      return () => {
        window.removeEventListener('keydown', onKey);
        clearTimeout(tDone);
      };
    }

    setPhase('turning');
    const tUnlock = setTimeout(() => setPhase('unlocked'), 1120);
    const tOpen = setTimeout(() => setPhase('opening'), 1450);
    const tDone = setTimeout(() => finishVaultUnlock(), 2120);

    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(tUnlock);
      clearTimeout(tOpen);
      clearTimeout(tDone);
    };
  }, [vaultUnlocking, finishVaultUnlock]);

  if (!vaultUnlocking) return null;

  const displayName = user?.name || user?.email || 'Nhân viên';

  return (
    <div
      className={`vault-overlay vault-overlay--${phase}`}
      role="status"
      aria-live="polite"
      aria-label="Đang mở khóa không gian làm việc"
    >
      <div className="vault-doors" aria-hidden="true">
        <div className="vault-door vault-door--left">
          <span className="vault-bolt vault-bolt--tl" />
          <span className="vault-bolt vault-bolt--bl" />
        </div>
        <div className="vault-door vault-door--right">
          <span className="vault-bolt vault-bolt--tr" />
          <span className="vault-bolt vault-bolt--br" />
        </div>
      </div>

      <div className="vault-center-unit">
        <VaultDialSvg unlocked={phase !== 'turning'} className="vault-dial-svg--active" />
        <div className="vault-status-pill">
          <span className={`vault-status-dot ${phase !== 'turning' ? 'is-green' : ''}`} />
          <span>
            {phase === 'turning'
              ? 'Đang mở chốt bảo mật…'
              : `Đã mở khóa · Chào ${displayName}`}
          </span>
        </div>
      </div>

      <button
        type="button"
        className="vault-skip-btn"
        onClick={finishVaultUnlock}
      >
        Bỏ qua (Esc)
      </button>
    </div>
  );
}
