import React, { useEffect, useRef, useState } from 'react';

const REEL_DIGITS = ['9', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const CELL_H = 26;

/**
 * Ổ khóa kim loại cơ khí có núm xoay mã số và móc khóa mở ra khi xác thực thành công.
 */
export function CombinationPadlockSvg({ status = 'locked', filledCount = 0, size = 86 }) {
  const dialAngle = status === 'unlocked' ? 360 : filledCount * 42;
  return (
    <div
      className={`otp-padlock otp-padlock--${status}`}
      style={{ width: size, height: Math.round(size * 1.08) }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 96 104" width="100%" height="100%" fill="none" className="otp-padlock-svg">
        <defs>
          <linearGradient id="shackleGrad" x1="22" y1="8" x2="74" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f3f5f8" />
            <stop offset="35%" stopColor="#b8c0ca" />
            <stop offset="68%" stopColor="#eef1f5" />
            <stop offset="100%" stopColor="#858f9c" />
          </linearGradient>
          <linearGradient id="bodyGrad" x1="14" y1="42" x2="82" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f4f6f9" />
            <stop offset="38%" stopColor="#d9dfe7" />
            <stop offset="72%" stopColor="#c1c9d4" />
            <stop offset="100%" stopColor="#9aa4b2" />
          </linearGradient>
          <linearGradient id="bodyTopHighlight" x1="16" y1="44" x2="80" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="brassRim" x1="30" y1="52" x2="66" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f5d487" />
            <stop offset="50%" stopColor="#c6953b" />
            <stop offset="100%" stopColor="#8b621c" />
          </linearGradient>
          <radialGradient id="dialFace" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#353b45" />
            <stop offset="70%" stopColor="#171b22" />
            <stop offset="100%" stopColor="#0d1015" />
          </radialGradient>
          <filter id="lockShadow" x="-15%" y="-10%" width="130%" height="135%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#0f172a" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Móc khóa (shackle) - trượt lên & xoay nhẹ khi mở */}
        <g className="otp-padlock-shackle">
          <path
            d="M30 46V30C30 19.5 38 11.5 48 11.5C58 11.5 66 19.5 66 30V46"
            stroke="url(#shackleGrad)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M30 46V30C30 19.5 38 11.5 48 11.5C58 11.5 66 19.5 66 30V46"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        {/* Thân ổ khóa */}
        <g filter="url(#lockShadow)">
          <rect x="14" y="42" width="68" height="52" rx="13" fill="url(#bodyGrad)" />
          <rect x="15" y="43" width="66" height="50" rx="12" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.2" />
          <rect x="17" y="44" width="62" height="10" rx="6" fill="url(#bodyTopHighlight)" />

          {/* Rãnh cắt hai bên thân */}
          <line x1="15" y1="53" x2="81" y2="53" stroke="#7c8796" strokeOpacity="0.28" strokeWidth="1" />

          {/* Vòng đồng thau quanh núm số */}
          <circle cx="48" cy="70" r="17.5" fill="url(#brassRim)" />
          <circle cx="48" cy="70" r="15" fill="url(#dialFace)" />

          {/* Tam giác chỉ thị đỉnh */}
          <polygon
            points="48,51.5 44.5,46.8 51.5,46.8"
            className="otp-padlock-pointer"
          />

          {/* Núm xoay số cơ khí */}
          <g
            className="otp-padlock-dial"
            style={{ transform: `rotate(${dialAngle}deg)` }}
          >
            {Array.from({ length: 12 }).map((_, idx) => {
              const deg = idx * 30;
              return (
                <line
                  key={deg}
                  x1="48"
                  y1="57"
                  x2="48"
                  y2={idx % 3 === 0 ? '60.5' : '59'}
                  stroke={idx % 3 === 0 ? '#f5d487' : '#94a3b8'}
                  strokeWidth={idx % 3 === 0 ? '1.6' : '1'}
                  strokeLinecap="round"
                  transform={`rotate(${deg} 48 70)`}
                />
              );
            })}
            <circle cx="48" cy="70" r="6.8" fill="#232933" stroke="#64748b" strokeWidth="1" />
            <circle cx="48" cy="70" r="2.6" className="otp-padlock-core-dot" />
          </g>
        </g>
      </svg>
    </div>
  );
}

/**
 * 1 bánh xe số (0-9) với hiệu ứng trục lăn kim loại quay dừng đúng số đã nhập.
 */
function TumblerWheel({
  index,
  digit,
  spinCycle,
  isFocused,
  status,
  disabled,
  inputRef,
  onChangeDigit,
  onKeyDown,
  onPaste,
  onFocus,
  onBlur,
}) {
  const isFilled = digit !== '';
  const numericVal = isFilled ? Number(digit) : 0;

  // Khi trống: căn vào ô chấm giữa (trên là 9, giữa là •, dưới là 0)
  // Khi đã nhập số d (0..9): quay sang vòng thứ 2 nếu spinCycle lẻ để luôn có chuyển động xoay rõ rệt
  const targetRow = isFilled ? 1 + numericVal + (spinCycle % 2 === 1 ? 10 : 0) : null;
  const offsetY = targetRow !== null ? -(targetRow * CELL_H - CELL_H) : 0;

  return (
    <div
      className={[
        'otp-wheel-wrap',
        isFocused && 'otp-wheel-wrap--focused',
        isFilled && 'otp-wheel-wrap--filled',
        status === 'unlocked' && 'otp-wheel-wrap--unlocked',
        status === 'error' && 'otp-wheel-wrap--error',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={() => inputRef.current?.focus()}
    >
      <div className="otp-wheel-shell">
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={2}
          value={digit}
          disabled={disabled}
          aria-label={`Chữ số thứ ${index + 1} trong mã xác thực 6 số`}
          className="otp-wheel-input"
          onChange={(e) => onChangeDigit(index, e.target.value)}
          onKeyDown={(e) => onKeyDown(index, e)}
          onPaste={onPaste}
          onFocus={() => onFocus(index)}
          onBlur={onBlur}
        />

        {!isFilled ? (
          <div className="otp-wheel-idle" aria-hidden="true">
            <span className="otp-wheel-ghost">9</span>
            <span className="otp-wheel-center-dot">•</span>
            <span className="otp-wheel-ghost">0</span>
          </div>
        ) : (
          <div
            className="otp-wheel-reel"
            style={{
              transform: `translateY(${offsetY}px)`,
              transitionDelay: `${index * 65}ms`,
            }}
            aria-hidden="true"
          >
            {REEL_DIGITS.map((num, idx) => {
              const isCenter = idx === targetRow;
              return (
                <span
                  key={idx}
                  className={`otp-wheel-digit${isCenter ? ' otp-wheel-digit--active' : ''}`}
                >
                  {num}
                </span>
              );
            })}
          </div>
        )}

        <div className="otp-wheel-gloss" aria-hidden="true" />
      </div>

      <span className="otp-wheel-indicator" aria-hidden="true" />
    </div>
  );
}

/**
 * Hàng 6 ô khóa xoay 0–9 hỗ trợ gõ, dán 6 số, Backspace và phím mũi tên.
 */
export function OtpCombinationLock({
  value = ['', '', '', '', '', ''],
  status = 'locked', // 'locked' | 'verifying' | 'unlocked' | 'error'
  disabled = false,
  onChange,
  onComplete,
}) {
  const [focusedIdx, setFocusedIdx] = useState(-1);
  const [spinCycles, setSpinCycles] = useState([0, 0, 0, 0, 0, 0]);
  const inputRefs = useRef([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const updateDigits = (nextDigits, spunIndices = []) => {
    if (spunIndices.length > 0) {
      setSpinCycles((prev) => {
        const next = [...prev];
        spunIndices.forEach((idx) => {
          next[idx] = (next[idx] || 0) + 1;
        });
        return next;
      });
    }
    onChange(nextDigits);
    if (nextDigits.every((d) => /^\d$/.test(d))) {
      onComplete?.(nextDigits.join(''));
    }
  };

  const handleDigitChange = (idx, raw) => {
    if (disabled) return;
    const digitsOnly = String(raw || '').replace(/\D/g, '');
    if (!digitsOnly) {
      const next = [...value];
      next[idx] = '';
      updateDigits(next);
      return;
    }

    if (digitsOnly.length >= 6) {
      const six = digitsOnly.slice(0, 6).split('');
      updateDigits(six, [0, 1, 2, 3, 4, 5]);
      inputRefs.current[5]?.focus();
      return;
    }

    const picked = digitsOnly.slice(-1);
    const next = [...value];
    next[idx] = picked;
    updateDigits(next, [idx]);

    if (idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx, e) => {
    if (disabled) return;
    if (e.key === 'Backspace') {
      if (value[idx]) {
        const next = [...value];
        next[idx] = '';
        updateDigits(next);
      } else if (idx > 0) {
        const next = [...value];
        next[idx - 1] = '';
        updateDigits(next);
        inputRefs.current[idx - 1]?.focus();
      }
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < 5) {
      e.preventDefault();
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    if (disabled) return;
    const text = (e.clipboardData?.getData('text') || '').replace(/\D/g, '');
    if (!text) return;
    e.preventDefault();
    const chars = text.slice(0, 6).split('');
    const next = [...value];
    const spun = [];
    chars.forEach((c, i) => {
      next[i] = c;
      spun.push(i);
    });
    updateDigits(next, spun);
    const focusTarget = Math.min(chars.length, 5);
    inputRefs.current[focusTarget]?.focus();
  };

  return (
    <div
      className={`otp-wheels-row${status === 'error' ? ' otp-wheels-row--shake' : ''}`}
      role="group"
      aria-label="Nhập mã xác thực 6 chữ số"
    >
      {value.map((digit, idx) => (
        <TumblerWheel
          key={idx}
          index={idx}
          digit={digit}
          spinCycle={spinCycles[idx]}
          isFocused={focusedIdx === idx}
          status={status}
          disabled={disabled}
          inputRef={(el) => {
            inputRefs.current[idx] = el;
          }}
          onChangeDigit={handleDigitChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onFocus={setFocusedIdx}
          onBlur={() => setFocusedIdx(-1)}
        />
      ))}
    </div>
  );
}
