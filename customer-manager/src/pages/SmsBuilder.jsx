import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  clampInt,
  cloneDefaultSmsState,
  createMessageId,
  exportSmsPngBlob,
  exportSmsPngDataUrl,
  formatVietnamPhoneDisplay,
  getCurrentTimeHHMM,
  getStatusCaption,
  isTailMessage,
  loadSavedSmsState,
  saveSmsState,
  SMS_TEMPLATES,
  STATUS_OPTIONS,
  tokenizeSmsLine,
  triggerDownloadDataUrl,
} from '../utils/smsExport';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckCircleIcon,
  CopyIcon,
  DownloadIcon,
  ImageIcon,
  MoonIcon,
  PlusIcon,
  RotateCcwIcon,
  SlidersIcon,
  SunIcon,
  TrashIcon,
} from '../components/Icons';

function SmsBubbleText({ text, autoUnderline }) {
  const lines = String(text || '').split('\n');
  return (
    <>
      {lines.map((line, lineIdx) => {
        const tokens = tokenizeSmsLine(line, autoUnderline);
        return (
          <React.Fragment key={lineIdx}>
            {lineIdx > 0 && <br />}
            {line === '' ? (
              '\u00A0'
            ) : (
              tokens.map((tok, tokIdx) =>
                tok.underline ? (
                  <span key={tokIdx} className="ios-bubble-link">
                    {tok.text}
                  </span>
                ) : (
                  <React.Fragment key={tokIdx}>{tok.text}</React.Fragment>
                )
              )
            )}
          </React.Fragment>
        );
      })}
    </>
  );
}

function IosStatusBar({
  statusTime,
  signalBars,
  networkType,
  battery,
  batteryMode,
  onSelectStatusBar,
}) {
  const pct = clampInt(battery, 0, 100, 80);
  const batteryClass =
    batteryMode === 'low-power'
      ? 'ios-battery--low'
      : batteryMode === 'charging'
        ? 'ios-battery--charging'
        : pct <= 20
          ? 'ios-battery--critical'
          : 'ios-battery--normal';

  return (
    <div
      className="ios-status-bar"
      onClick={onSelectStatusBar}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectStatusBar();
        }
      }}
      title="Nhấn để chỉnh giờ và thanh trạng thái"
    >
      <span className="ios-status-time">{statusTime || '18:40'}</span>

      <div className="ios-status-right" aria-hidden="true">
        <span className="ios-signal-bars">
          {[1, 2, 3, 4].map((level) => (
            <span
              key={level}
              className={`ios-signal-bar ios-signal-bar--${level}${
                level <= signalBars ? ' is-active' : ''
              }`}
            />
          ))}
        </span>

        {networkType === 'wifi' ? (
          <svg className="ios-wifi-svg" viewBox="0 0 18 14" width="16" height="12">
            <path
              d="M1.5 4.8C5.6 1.1 12.4 1.1 16.5 4.8"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d="M4.2 7.6C6.9 5.1 11.1 5.1 13.8 7.6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d="M6.9 10.3C8.1 9.2 9.9 9.2 11.1 10.3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <circle cx="9" cy="12.5" r="1.3" fill="currentColor" />
          </svg>
        ) : (
          <span className="ios-net-badge">{networkType}</span>
        )}

        <span className={`ios-battery ${batteryClass}`}>
          <span className="ios-battery-body">
            <span className="ios-battery-fill" style={{ width: `${Math.max(14, pct)}%` }} />
            <span className="ios-battery-num">{pct}</span>
          </span>
          <span className="ios-battery-nub" />
        </span>
      </div>
    </div>
  );
}

function IosHeader({
  phoneNumber,
  avatarMode,
  avatarInitials,
  avatarImage,
  onSelectPhone,
}) {
  return (
    <div className="ios-nav-header">
      <div className="ios-back-btn" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
          <path
            d="M14.5 5.5 8 12l6.5 6.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <button
        type="button"
        className="ios-contact-center"
        onClick={onSelectPhone}
        title="Nhấn để chỉnh số điện thoại hoặc tên liên hệ"
      >
        <span className="ios-avatar">
          {avatarMode === 'image' && avatarImage ? (
            <img src={avatarImage} alt="" className="ios-avatar-img" />
          ) : avatarMode === 'initials' && avatarInitials.trim() ? (
            <span className="ios-avatar-initials">
              {avatarInitials.trim().slice(0, 2).toUpperCase()}
            </span>
          ) : (
            <svg
              className="ios-avatar-silhouette"
              viewBox="0 0 64 64"
              width="64"
              height="64"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="ios-av-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A6B3CE" />
                  <stop offset="55%" stopColor="#8998BE" />
                  <stop offset="100%" stopColor="#7C8BB4" />
                </linearGradient>
                <clipPath id="ios-av-clip">
                  <circle cx="32" cy="32" r="31.2" />
                </clipPath>
              </defs>
              <g clipPath="url(#ios-av-clip)">
                <rect x="0" y="0" width="64" height="64" fill="url(#ios-av-grad)" />
                <circle cx="32" cy="22.8" r="11.2" fill="#FFFFFF" />
                <ellipse cx="32" cy="57.2" rx="23.5" ry="19.2" fill="#FFFFFF" />
              </g>
              <circle
                cx="32"
                cy="32"
                r="31.2"
                fill="none"
                stroke="#8594BA"
                strokeWidth="1.5"
              />
            </svg>
          )}
        </span>

        <span className="ios-phone-pill">
          <span className="ios-phone-text">{phoneNumber.trim() || '+84 82 7133858'}</span>
          <svg
            className="ios-phone-chevron"
            viewBox="0 0 12 12"
            width="10"
            height="10"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4.2 2.4 7.8 6 4.2 9.6"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>
    </div>
  );
}

export function SmsBuilder() {
  const [state, setState] = useState(() => loadSavedSmsState());
  const [selectedMsgId, setSelectedMsgId] = useState(() => loadSavedSmsState().messages[0]?.id || '');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [quickMvd, setQuickMvd] = useState('862929961292');

  // New message quick composer state
  const [draftSide, setDraftSide] = useState('incoming');
  const [draftText, setDraftText] = useState('');
  const [draftTimestamp, setDraftTimestamp] = useState('');

  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState(null);

  const phoneInputRef = useRef(null);
  const timeInputRef = useRef(null);
  const avatarFileRef = useRef(null);
  const msgTextareaRefs = useRef({});
  const noticeTimerRef = useRef(null);

  // Persist draft automatically
  useEffect(() => {
    saveSmsState(state);
  }, [state]);

  useEffect(() => () => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
  }, []);

  const flashNotice = useCallback((type, text) => {
    setNotice({ type, text });
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 3500);
  }, []);

  const updateField = useCallback((key, value) => {
    setState((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleChannelChange = (nextChannel) => {
    setState((prev) => {
      const isDefaultService =
        prev.serviceLabel === 'Tin nhắn văn bản • SMS' ||
        prev.serviceLabel === 'iMessage' ||
        !prev.serviceLabel.trim();
      const isDefaultPlaceholder =
        prev.composerPlaceholder === 'Tin nhắn văn bản • SMS' ||
        prev.composerPlaceholder === 'iMessage' ||
        !prev.composerPlaceholder.trim();

      const nextLabel = nextChannel === 'imessage' ? 'iMessage' : 'Tin nhắn văn bản • SMS';
      return {
        ...prev,
        channel: nextChannel,
        serviceLabel: isDefaultService ? nextLabel : prev.serviceLabel,
        composerPlaceholder: isDefaultPlaceholder ? nextLabel : prev.composerPlaceholder,
      };
    });
  };

  const handleFormatPhone = () => {
    const formatted = formatVietnamPhoneDisplay(state.phoneNumber);
    if (formatted) {
      updateField('phoneNumber', formatted);
    }
  };

  const handleUpdateMessage = (id, patch) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const handleMoveMessage = (index, delta) => {
    setState((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.messages.length) return prev;
      const next = [...prev.messages];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, messages: next };
    });
  };

  const handleDuplicateMessage = (msg) => {
    const copy = {
      ...msg,
      id: createMessageId(),
      timestamp: '',
    };
    setState((prev) => {
      const idx = prev.messages.findIndex((m) => m.id === msg.id);
      const next = [...prev.messages];
      next.splice(idx + 1, 0, copy);
      return { ...prev, messages: next };
    });
    setSelectedMsgId(copy.id);
  };

  const handleDeleteMessage = (id) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== id),
    }));
  };

  const handleAddDraftMessage = (e) => {
    if (e) e.preventDefault();
    const text = draftText.trim();
    if (!text) return;
    const newMsg = {
      id: createMessageId(),
      side: draftSide,
      text,
      timestamp: draftTimestamp.trim(),
      status: 'none',
      readTime: '',
    };
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, newMsg],
    }));
    setSelectedMsgId(newMsg.id);
    setDraftText('');
    setDraftTimestamp('');
    // Flip default side after adding for fast 2-way dialogue entry
    setDraftSide((s) => (s === 'outgoing' ? 'incoming' : 'outgoing'));
  };

  const handleInsertTemplate = (tpl) => {
    const mvd = quickMvd.trim() || '862929961292';
    const text = tpl.text.replace(/\{MVD\}/g, mvd);
    const newMsg = {
      id: createMessageId(),
      side: tpl.side,
      text,
      timestamp: state.messages.length === 0 ? `${getCurrentTimeHHMM()}, Hôm nay` : '',
      status: tpl.status,
      readTime: '',
    };
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, newMsg],
    }));
    setSelectedMsgId(newMsg.id);
    flashNotice('info', `Đã chèn mẫu "${tpl.label}".`);
  };

  const handleApplyMvdToSelected = () => {
    const mvd = quickMvd.trim();
    if (!mvd) return;
    const targetId = selectedMsgId || state.messages[0]?.id;
    if (!targetId) return;
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => {
        if (m.id !== targetId) return m;
        // Replace first 9-15 digit tracking number (excluding 19001088)
        const updated = m.text.replace(/\b(?!19001088\b)\d{9,16}\b/, mvd);
        return { ...m, text: updated };
      }),
    }));
    flashNotice('success', `Đã cập nhật mã vận đơn ${mvd} vào tin nhắn đang chọn.`);
  };

  const handleAvatarUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setState((prev) => ({
          ...prev,
          avatarMode: 'image',
          avatarImage: reader.result,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetSample = () => {
    const fresh = cloneDefaultSmsState();
    setState(fresh);
    setSelectedMsgId(fresh.messages[0]?.id || '');
    setQuickMvd('862929961292');
    flashNotice('info', 'Đã khôi phục toàn bộ nội dung về đúng mẫu ban đầu.');
  };

  const handleDownloadPng = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const dataUrl = await exportSmsPngDataUrl(state, { scale: 3 });
      const phoneSlug = (state.phoneNumber || 'tin-nhan')
        .replace(/[^\dA-Za-z]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 24);
      triggerDownloadDataUrl(dataUrl, `tin-nhan-${phoneSlug || 'mau'}.png`);
      flashNotice('success', 'Đã tải ảnh màn hình tin nhắn PNG độ nét cao (3×).');
    } catch (err) {
      flashNotice('error', err?.message || 'Không thể xuất ảnh PNG.');
    } finally {
      setExporting(false);
    }
  };

  const handleCopyPng = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const blob = await exportSmsPngBlob(state, { scale: 3 });
      if (navigator.clipboard?.write && window.ClipboardItem) {
        await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
        flashNotice('success', 'Đã sao chép ảnh tin nhắn vào bộ nhớ tạm — có thể dán trực tiếp (Ctrl+V).');
      } else {
        const dataUrl = await exportSmsPngDataUrl(state, { scale: 3 });
        triggerDownloadDataUrl(dataUrl, 'tin-nhan.png');
        flashNotice('info', 'Trình duyệt không hỗ trợ copy ảnh trực tiếp — đã tải file PNG.');
      }
    } catch {
      flashNotice('error', 'Không thể sao chép ảnh. Hãy dùng nút Tải ảnh PNG.');
    } finally {
      setExporting(false);
    }
  };

  const focusMessageEditor = (id) => {
    setSelectedMsgId(id);
    const el = msgTextareaRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus();
    }
  };

  const focusPhoneInput = () => {
    phoneInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    phoneInputRef.current?.focus();
    phoneInputRef.current?.select();
  };

  const focusTimeInput = () => {
    timeInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    timeInputRef.current?.focus();
    timeInputRef.current?.select();
  };

  const isPhoneDark = state.phoneTheme === 'dark';

  return (
    <main className="app-shell">
      <section className="page-heading">
        <div>
          <h1>Trình tạo Tin nhắn</h1>
          <p className="muted">
            Chỉnh sửa số điện thoại, nội dung trao đổi 2 phía, thời gian gửi, trạng thái và xuất ảnh màn hình PNG sắc nét.
          </p>
        </div>

        <div className="qr-head-actions">
          <button
            type="button"
            className="ghost qr-action-btn"
            onClick={handleResetSample}
            disabled={exporting}
          >
            <RotateCcwIcon size={15} />
            <span>Mẫu gốc</span>
          </button>
          <button
            type="button"
            className="ghost qr-action-btn"
            onClick={handleCopyPng}
            disabled={exporting}
          >
            <CopyIcon size={15} />
            <span>Sao chép ảnh</span>
          </button>
          <button
            type="button"
            className="primary qr-action-btn"
            onClick={handleDownloadPng}
            disabled={exporting}
          >
            <DownloadIcon size={15} />
            <span>{exporting ? 'Đang xuất…' : 'Tải ảnh PNG'}</span>
          </button>
        </div>
      </section>

      {notice && (
        <div
          className={`qr-notice qr-notice--${notice.type}`}
          role="status"
          aria-live="polite"
        >
          <CheckCircleIcon size={16} />
          <span>{notice.text}</span>
        </div>
      )}

      <div className="sms-workbench">
        {/* ───────── LEFT COLUMN: EDITOR CONTROLS ───────── */}
        <section className="panel sms-editor-panel" aria-label="Cấu hình và soạn nội dung tin nhắn">
          {/* 1. Recipient & Status bar */}
          <div className="sms-block">
            <div className="qr-section-head">
              <h2>Người nhận &amp; Thanh trạng thái</h2>
              <div className="qr-segmented" role="tablist" aria-label="Loại kênh tin nhắn">
                <button
                  type="button"
                  role="tab"
                  aria-selected={state.channel === 'sms'}
                  className={`qr-seg-btn${state.channel === 'sms' ? ' active' : ''}`}
                  onClick={() => handleChannelChange('sms')}
                >
                  SMS (Xanh lá)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={state.channel === 'imessage'}
                  className={`qr-seg-btn${state.channel === 'imessage' ? ' active' : ''}`}
                  onClick={() => handleChannelChange('imessage')}
                >
                  iMessage (Xanh dương)
                </button>
              </div>
            </div>

            <div className="sms-top-grid">
              <div className="qr-field">
                <label htmlFor="sms-phone-input">Số điện thoại / Tên liên hệ</label>
                <div className="sms-input-action-row">
                  <input
                    ref={phoneInputRef}
                    id="sms-phone-input"
                    type="text"
                    className="sms-mono-input"
                    value={state.phoneNumber}
                    onChange={(e) => updateField('phoneNumber', e.target.value)}
                    placeholder="+84 82 7133858"
                  />
                  <button
                    type="button"
                    className="qr-mini-btn"
                    onClick={handleFormatPhone}
                    title="Định dạng nhanh về chuẩn +84 XX XXXXXXX"
                  >
                    Chuẩn +84
                  </button>
                </div>
              </div>

              <div className="qr-field">
                <label htmlFor="sms-status-time">Giờ điện thoại</label>
                <div className="sms-input-action-row">
                  <input
                    ref={timeInputRef}
                    id="sms-status-time"
                    type="text"
                    className="sms-mono-input"
                    value={state.statusTime}
                    onChange={(e) => updateField('statusTime', e.target.value)}
                    placeholder="18:40"
                    maxLength={10}
                  />
                  <button
                    type="button"
                    className="qr-mini-btn"
                    onClick={() => updateField('statusTime', getCurrentTimeHHMM())}
                    title="Lấy giờ hiện tại của máy tính"
                  >
                    Hiện tại
                  </button>
                </div>
              </div>
            </div>

            {/* Compact phone chrome bar */}
            <div className="sms-chrome-grid">
              <div className="qr-field">
                <label htmlFor="sms-battery-num">Pin (%)</label>
                <input
                  id="sms-battery-num"
                  type="number"
                  min={1}
                  max={100}
                  className="sms-mono-input"
                  value={state.battery}
                  onChange={(e) =>
                    updateField('battery', clampInt(e.target.value, 1, 100, 80))
                  }
                />
              </div>

              <div className="qr-field">
                <label htmlFor="sms-battery-mode">Màu pin</label>
                <select
                  id="sms-battery-mode"
                  value={state.batteryMode}
                  onChange={(e) => updateField('batteryMode', e.target.value)}
                >
                  <option value="low-power">Vàng (Tiết kiệm pin)</option>
                  <option value="normal">Đen / Trắng</option>
                  <option value="charging">Xanh (Đang sạc)</option>
                </select>
              </div>

              <div className="qr-field">
                <label htmlFor="sms-signal-select">Cột sóng</label>
                <select
                  id="sms-signal-select"
                  value={state.signalBars}
                  onChange={(e) => updateField('signalBars', Number(e.target.value))}
                >
                  <option value={4}>4 vạch (Đầy)</option>
                  <option value={3}>3 vạch</option>
                  <option value={2}>2 vạch</option>
                  <option value={1}>1 vạch</option>
                  <option value={0}>Không sóng</option>
                </select>
              </div>

              <div className="qr-field">
                <label htmlFor="sms-net-select">Mạng</label>
                <select
                  id="sms-net-select"
                  value={state.networkType}
                  onChange={(e) => updateField('networkType', e.target.value)}
                >
                  <option value="wifi">Wi-Fi</option>
                  <option value="5G">5G</option>
                  <option value="4G">4G</option>
                  <option value="LTE">LTE</option>
                </select>
              </div>
            </div>

            <div className="sms-advanced-toggle-row">
              <button
                type="button"
                className="sms-advanced-toggle"
                onClick={() => setShowAdvanced((v) => !v)}
                aria-expanded={showAdvanced}
              >
                <SlidersIcon size={14} />
                <span>
                  {showAdvanced
                    ? 'Ẩn tùy chỉnh nâng cao'
                    : 'Tùy chỉnh nâng cao (Avatar, nhãn SMS, gạch chân số…)'}
                </span>
              </button>
            </div>

            {showAdvanced && (
              <div className="sms-advanced-box">
                <div className="qr-field-grid">
                  <div className="qr-field">
                    <label htmlFor="sms-service-label">Nhãn đầu hội thoại</label>
                    <input
                      id="sms-service-label"
                      type="text"
                      value={state.serviceLabel}
                      onChange={(e) => updateField('serviceLabel', e.target.value)}
                      placeholder="Tin nhắn văn bản • SMS"
                    />
                  </div>
                  <div className="qr-field">
                    <label htmlFor="sms-placeholder-input">Chữ gợi ý ô nhập đáy</label>
                    <input
                      id="sms-placeholder-input"
                      type="text"
                      value={state.composerPlaceholder}
                      onChange={(e) => updateField('composerPlaceholder', e.target.value)}
                      placeholder="Tin nhắn văn bản • SMS"
                    />
                  </div>
                </div>

                <div className="sms-avatar-config">
                  <span className="qr-field-label">Ảnh đại diện</span>
                  <div className="sms-avatar-controls">
                    <div className="qr-ecc-pills" role="radiogroup" aria-label="Kiểu ảnh đại diện">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={state.avatarMode === 'silhouette'}
                        className={`qr-ecc-btn${state.avatarMode === 'silhouette' ? ' active' : ''}`}
                        onClick={() => updateField('avatarMode', 'silhouette')}
                      >
                        Mặc định iOS
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={state.avatarMode === 'initials'}
                        className={`qr-ecc-btn${state.avatarMode === 'initials' ? ' active' : ''}`}
                        onClick={() => updateField('avatarMode', 'initials')}
                      >
                        Chữ viết tắt
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={state.avatarMode === 'image'}
                        className={`qr-ecc-btn${state.avatarMode === 'image' ? ' active' : ''}`}
                        onClick={() => avatarFileRef.current?.click()}
                      >
                        <ImageIcon size={13} />
                        <span>Tải ảnh</span>
                      </button>
                    </div>

                    {state.avatarMode === 'initials' && (
                      <input
                        type="text"
                        maxLength={2}
                        className="sms-initials-input"
                        value={state.avatarInitials}
                        onChange={(e) => updateField('avatarInitials', e.target.value)}
                        aria-label="Ký tự viết tắt ảnh đại diện"
                        placeholder="KH"
                      />
                    )}

                    <input
                      ref={avatarFileRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleAvatarUpload(file);
                        e.target.value = '';
                      }}
                    />
                  </div>
                </div>

                <div className="sms-checkbox-row">
                  <label className="qr-check-inline">
                    <input
                      type="checkbox"
                      checked={state.autoUnderlineNumbers}
                      onChange={(e) => updateField('autoUnderlineNumbers', e.target.checked)}
                    />
                    <span>Tự động gạch chân mã vận đơn / số điện thoại</span>
                  </label>
                  <label className="qr-check-inline">
                    <input
                      type="checkbox"
                      checked={state.showHomeIndicator}
                      onChange={(e) => updateField('showHomeIndicator', e.target.checked)}
                    />
                    <span>Hiện thanh ngang đáy iPhone</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          <div className="qr-divider" />

          {/* 2. Quick templates & MVD helper */}
          <div className="sms-block">
            <div className="qr-section-head">
              <h2>Mẫu nhanh &amp; Mã vận đơn</h2>
              <div className="sms-mvd-quick">
                <input
                  type="text"
                  className="sms-mono-input sms-mvd-input"
                  value={quickMvd}
                  onChange={(e) => setQuickMvd(e.target.value)}
                  placeholder="Mã vận đơn…"
                  aria-label="Mã vận đơn chèn nhanh"
                />
                <button
                  type="button"
                  className="qr-mini-btn"
                  onClick={handleApplyMvdToSelected}
                  disabled={!state.messages.length || !quickMvd.trim()}
                  title="Thay mã vận đơn trong tin nhắn đang chọn"
                >
                  Đổi MVĐ
                </button>
              </div>
            </div>

            <div className="sms-template-chips">
              {SMS_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className={`sms-template-chip sms-template-chip--${tpl.side}`}
                  onClick={() => handleInsertTemplate(tpl)}
                  title={`Chèn mẫu: ${tpl.text}`}
                >
                  <PlusIcon size={12} />
                  <span>{tpl.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="qr-divider" />

          {/* 3. Message list (2 sides) */}
          <div className="sms-block">
            <div className="qr-section-head">
              <h2>Nội dung hội thoại ({state.messages.length})</h2>
              {state.messages.length > 0 && (
                <button
                  type="button"
                  className="qr-inline-clear"
                  onClick={() => setState((prev) => ({ ...prev, messages: [] }))}
                >
                  <TrashIcon size={13} />
                  <span>Xóa tất cả</span>
                </button>
              )}
            </div>

            {state.messages.length === 0 ? (
              <div className="sms-empty-list">
                Chưa có tin nhắn nào. Hãy dùng khung bên dưới hoặc bấm một mẫu nhanh ở trên để thêm tin nhắn.
              </div>
            ) : (
              <div className="sms-msg-list">
                {state.messages.map((msg, idx) => {
                  const isSelected = msg.id === selectedMsgId;
                  return (
                    <div
                      key={msg.id}
                      className={`sms-msg-card sms-msg-card--${msg.side}${
                        isSelected ? ' is-selected' : ''
                      }`}
                      onClick={() => setSelectedMsgId(msg.id)}
                    >
                      <div className="sms-msg-card-top">
                        <div className="sms-side-switch" role="group" aria-label="Phía gửi tin nhắn">
                          <button
                            type="button"
                            className={`sms-side-btn${msg.side === 'outgoing' ? ' active is-out' : ''}`}
                            aria-pressed={msg.side === 'outgoing'}
                            onClick={() => handleUpdateMessage(msg.id, { side: 'outgoing' })}
                          >
                            Gửi đi (Phải)
                          </button>
                          <button
                            type="button"
                            className={`sms-side-btn${msg.side === 'incoming' ? ' active is-in' : ''}`}
                            aria-pressed={msg.side === 'incoming'}
                            onClick={() =>
                              handleUpdateMessage(msg.id, { side: 'incoming', status: 'none' })
                            }
                          >
                            Nhận về (Trái)
                          </button>
                        </div>

                        <div className="sms-msg-card-actions">
                          <button
                            type="button"
                            className="sms-icon-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveMessage(idx, -1);
                            }}
                            disabled={idx === 0}
                            aria-label="Đưa tin nhắn lên trên"
                            title="Lên trên"
                          >
                            <ArrowUpIcon size={14} />
                          </button>
                          <button
                            type="button"
                            className="sms-icon-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveMessage(idx, 1);
                            }}
                            disabled={idx === state.messages.length - 1}
                            aria-label="Đưa tin nhắn xuống dưới"
                            title="Xuống dưới"
                          >
                            <ArrowDownIcon size={14} />
                          </button>
                          <button
                            type="button"
                            className="sms-icon-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDuplicateMessage(msg);
                            }}
                            aria-label="Nhân bản tin nhắn"
                            title="Nhân bản"
                          >
                            <CopyIcon size={13} />
                          </button>
                          <button
                            type="button"
                            className="sms-icon-btn sms-icon-btn--danger"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteMessage(msg.id);
                            }}
                            aria-label="Xóa tin nhắn này"
                            title="Xóa tin nhắn"
                          >
                            <TrashIcon size={13} />
                          </button>
                        </div>
                      </div>

                      <textarea
                        ref={(el) => {
                          if (el) msgTextareaRefs.current[msg.id] = el;
                          else delete msgTextareaRefs.current[msg.id];
                        }}
                        className="sms-msg-textarea"
                        rows={3}
                        value={msg.text}
                        onFocus={() => setSelectedMsgId(msg.id)}
                        onChange={(e) => handleUpdateMessage(msg.id, { text: e.target.value })}
                        placeholder="Nhập nội dung tin nhắn…"
                        aria-label={`Nội dung tin nhắn thứ ${idx + 1}`}
                      />

                      <div className="sms-msg-card-foot">
                        <div className="sms-foot-field">
                          <label htmlFor={`ts-${msg.id}`}>Thời gian gửi</label>
                          <input
                            id={`ts-${msg.id}`}
                            type="text"
                            value={msg.timestamp}
                            onChange={(e) =>
                              handleUpdateMessage(msg.id, { timestamp: e.target.value })
                            }
                            placeholder="VD: 21:05, Hôm qua (để trống nếu ẩn)"
                          />
                        </div>

                        {msg.side === 'outgoing' && (
                          <div className="sms-foot-field sms-foot-field--status">
                            <label htmlFor={`st-${msg.id}`}>Trạng thái</label>
                            <div className="sms-status-inline">
                              <select
                                id={`st-${msg.id}`}
                                value={msg.status}
                                onChange={(e) =>
                                  handleUpdateMessage(msg.id, { status: e.target.value })
                                }
                              >
                                {STATUS_OPTIONS.map((opt) => (
                                  <option key={opt.id} value={opt.id}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                              {msg.status === 'read' && (
                                <input
                                  type="text"
                                  className="sms-read-time-input"
                                  value={msg.readTime}
                                  onChange={(e) =>
                                    handleUpdateMessage(msg.id, { readTime: e.target.value })
                                  }
                                  placeholder="21:06"
                                  aria-label="Giờ đã đọc"
                                />
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Add new message composer */}
            <form className="sms-add-box" onSubmit={handleAddDraftMessage}>
              <div className="sms-add-head">
                <span className="qr-field-label">Thêm tin nhắn mới</span>
                <div className="sms-side-switch" role="group" aria-label="Chọn phía thêm tin nhắn mới">
                  <button
                    type="button"
                    className={`sms-side-btn${draftSide === 'outgoing' ? ' active is-out' : ''}`}
                    aria-pressed={draftSide === 'outgoing'}
                    onClick={() => setDraftSide('outgoing')}
                  >
                    Gửi đi (Phải)
                  </button>
                  <button
                    type="button"
                    className={`sms-side-btn${draftSide === 'incoming' ? ' active is-in' : ''}`}
                    aria-pressed={draftSide === 'incoming'}
                    onClick={() => setDraftSide('incoming')}
                  >
                    Nhận về (Trái)
                  </button>
                </div>
              </div>

              <textarea
                className="sms-add-textarea"
                rows={2}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    handleAddDraftMessage(e);
                  }
                }}
                placeholder={
                  draftSide === 'outgoing'
                    ? 'Nhập tin nhắn gửi đi (Ctrl+Enter để thêm nhanh)…'
                    : 'Nhập tin nhắn phản hồi từ khách hàng (Ctrl+Enter để thêm nhanh)…'
                }
              />

              <div className="sms-add-foot">
                <input
                  type="text"
                  className="sms-add-ts"
                  value={draftTimestamp}
                  onChange={(e) => setDraftTimestamp(e.target.value)}
                  placeholder="Mốc thời gian (tùy chọn, VD: Hôm nay 09:30)"
                  aria-label="Mốc thời gian tin nhắn mới"
                />
                <button
                  type="submit"
                  className="primary qr-action-btn"
                  disabled={!draftText.trim()}
                >
                  <PlusIcon size={15} />
                  <span>Thêm tin nhắn</span>
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* ───────── RIGHT COLUMN: STICKY LIVE IOS SMS PREVIEW ───────── */}
        <section className="panel sms-preview-panel" aria-label="Xem trước màn hình tin nhắn">
          <div className="qr-section-head">
            <h2>Xem trước trực tiếp</h2>
            <div className="sms-preview-tools">
              <span className="qr-summary-pill">
                {state.channel === 'imessage' ? 'iMessage' : 'SMS'} · 390×844
              </span>
              <button
                type="button"
                className="qr-mini-btn"
                onClick={() => updateField('phoneTheme', isPhoneDark ? 'light' : 'dark')}
                title={isPhoneDark ? 'Đổi màn hình máy sang Sáng' : 'Đổi màn hình máy sang Tối'}
              >
                {isPhoneDark ? <SunIcon size={13} /> : <MoonIcon size={13} />}
                <span>{isPhoneDark ? 'Nền sáng' : 'Nền tối'}</span>
              </button>
            </div>
          </div>

          <div className="sms-preview-stage">
            <div
              className={`ios-phone-screen${isPhoneDark ? ' is-dark' : ''}${
                state.channel === 'imessage' ? ' is-imessage' : ' is-sms'
              }`}
            >
              <IosStatusBar
                statusTime={state.statusTime}
                signalBars={state.signalBars}
                networkType={state.networkType}
                battery={state.battery}
                batteryMode={state.batteryMode}
                onSelectStatusBar={focusTimeInput}
              />

              <IosHeader
                phoneNumber={state.phoneNumber}
                avatarMode={state.avatarMode}
                avatarInitials={state.avatarInitials}
                avatarImage={state.avatarImage}
                onSelectPhone={focusPhoneInput}
              />

              <div className="ios-thread">
                {state.serviceLabel.trim() && (
                  <div className="ios-service-label">{state.serviceLabel.trim()}</div>
                )}

                {state.messages.map((msg, index) => {
                  const tail = isTailMessage(state.messages, index);
                  const isFailed = msg.side === 'outgoing' && msg.status === 'failed';
                  const statusCaption = getStatusCaption(msg);
                  const prev = state.messages[index - 1];
                  const isGroupedWithPrev =
                    prev &&
                    prev.side === msg.side &&
                    !msg.timestamp.trim() &&
                    (!prev.status || prev.status === 'none');

                  return (
                    <React.Fragment key={msg.id}>
                      {msg.timestamp.trim() && (
                        <div className={`ios-timestamp${index > 0 ? ' has-top-gap' : ''}`}>
                          {msg.timestamp.trim()}
                        </div>
                      )}

                      <div
                        className={[
                          'ios-msg-group',
                          `ios-msg-group--${msg.side}`,
                          isGroupedWithPrev && 'is-tight',
                          msg.id === selectedMsgId && 'is-selected',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onClick={() => focusMessageEditor(msg.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            focusMessageEditor(msg.id);
                          }
                        }}
                        title="Nhấn để chỉnh sửa tin nhắn này"
                      >
                        <div className="ios-bubble-row">
                          <div
                            className={`ios-bubble ios-bubble--${msg.side}${
                              tail ? ' has-tail' : ''
                            }${isFailed ? ' is-failed' : ''}`}
                          >
                            <SmsBubbleText
                              text={msg.text}
                              autoUnderline={state.autoUnderlineNumbers}
                            />
                            {tail && (
                              <svg
                                className={`ios-tail ios-tail--${msg.side}`}
                                viewBox="0 0 16 18"
                                width="16"
                                height="18"
                                aria-hidden="true"
                              >
                                {msg.side === 'outgoing' ? (
                                  <path
                                    d="M0 0h7v9c0 3.8 1.9 6.6 5.4 8.2-4.6-.4-8.4-2.1-10.9-4.5L0 11V0Z"
                                    fill="currentColor"
                                  />
                                ) : (
                                  <path
                                    d="M16 0H9v9c0 3.8-1.9 6.6-5.4 8.2 4.6-.4 8.4-2.1 10.9-4.5L16 11V0Z"
                                    fill="currentColor"
                                  />
                                )}
                              </svg>
                            )}
                          </div>

                          {isFailed && (
                            <span className="ios-error-mark" aria-label="Chưa gửi được">
                              <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.65" />
                                <rect x="11.1" y="6.6" width="1.8" height="7" rx="0.9" fill="currentColor" />
                                <circle cx="12" cy="16.4" r="1.15" fill="currentColor" />
                              </svg>
                            </span>
                          )}
                        </div>

                        {statusCaption && (
                          <div
                            className={`ios-status-caption${
                              isFailed ? ' is-failed' : ''
                            }`}
                          >
                            {statusCaption}
                          </div>
                        )}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>

              <div className="ios-composer-bar" aria-hidden="true">
                <span className="ios-composer-plus">
                  <svg viewBox="0 0 24 24" width="19" height="19" fill="none">
                    <path
                      d="M12 5v14M5 12h14"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <div className="ios-composer-pill">
                  <span className="ios-composer-placeholder">
                    {state.composerPlaceholder || 'Tin nhắn văn bản • SMS'}
                  </span>
                  <svg
                    className="ios-waveform-svg"
                    viewBox="0 0 22 18"
                    width="20"
                    height="16"
                    fill="none"
                  >
                    <path
                      d="M3 6.5v5M7 3.5v11M11 1.5v15M15 4v10M19 6.5v5"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>

              {state.showHomeIndicator && (
                <div className="ios-home-indicator-wrap" aria-hidden="true">
                  <span className="ios-home-indicator" />
                </div>
              )}
            </div>
          </div>

          <p className="sms-preview-tip">
            Nhấn trực tiếp vào giờ, số điện thoại hoặc bong bóng tin nhắn trên màn hình xem trước để nhảy nhanh đến ô chỉnh sửa.
          </p>
        </section>
      </div>
    </main>
  );
}
