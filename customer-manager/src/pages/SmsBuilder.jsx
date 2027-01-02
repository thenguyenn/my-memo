import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  filterWaybillProducts,
  groupWaybillsByCustomer,
  parseDeliveryWaybillFile,
} from '../utils/deliveryWaybillParser';
import {
  ANDROID_AVATAR_COLORS,
  ANDROID_PRESETS,
  clampInt,
  cloneAndroidPresetState,
  cloneDefaultSmsState,
  createMessageId,
  exportSmsPngBlob,
  exportSmsPngDataUrl,
  formatVietnamPhoneDisplay,
  formatVietnamPhoneLocal,
  getAndroidPalette,
  getContactInitial,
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
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FileSpreadsheetIcon,
  ImageIcon,
  MessageSquareIcon,
  MoonIcon,
  PlusIcon,
  RotateCcwIcon,
  SearchIcon,
  SlidersIcon,
  SunIcon,
  TrashIcon,
  UploadIcon,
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

function AndroidStatusBar({
  statusTime,
  signalBars,
  networkType,
  battery,
  batteryMode,
  androidStyle,
  show144Hz,
  showAlarm,
  netSpeed,
  showVoLte,
  onSelectStatusBar,
}) {
  const pct = clampInt(battery, 0, 100, 67);
  const netParts = String(netSpeed || '').trim().split(/\s+/).filter(Boolean);
  const batStateClass =
    batteryMode === 'charging'
      ? 'is-charging'
      : batteryMode === 'low-power'
        ? 'is-low-power'
        : pct <= 20
          ? 'is-critical'
          : androidStyle === 'indigo'
            ? 'is-filled'
            : 'is-outline';

  return (
    <div
      className="and-status-bar"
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
      <div className="and-status-left">
        <span className="and-status-time">{statusTime || '19:37'}</span>
        {show144Hz && (
          <span className="and-hz-badge" aria-hidden="true">
            <span className="and-hz-num">144</span>
            <span className="and-hz-unit">HZ</span>
          </span>
        )}
      </div>

      <div className="and-status-right" aria-hidden="true">
        {showAlarm && (
          <svg className="and-alarm-svg" viewBox="0 0 16 16" width="12" height="12" fill="none">
            <circle cx="8" cy="8.6" r="4.8" stroke="currentColor" strokeWidth="1.35" />
            <path
              d="M8 6.1v2.6l1.8 1.1M3.2 4.3 5 2.7M12.8 4.3 11 2.7"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}

        {netParts.length > 0 && (
          <span className="and-net-speed">
            <span className="and-net-speed-top">{netParts[0]}</span>
            {netParts.length > 1 && (
              <span className="and-net-speed-bot">{netParts.slice(1).join(' ')}</span>
            )}
          </span>
        )}

        {networkType === 'wifi' ? (
          <svg className="and-wifi-svg" viewBox="0 0 18 14" width="14" height="11" fill="none">
            <path
              d="M1.8 5.2C5.8 1.6 12.2 1.6 16.2 5.2"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M4.5 7.9C7.1 5.6 10.9 5.6 13.5 7.9"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M7.1 10.5C8.2 9.5 9.8 9.5 10.9 10.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="9" cy="12.5" r="1.25" fill="currentColor" />
          </svg>
        ) : (
          <span className="and-net-text">{networkType}</span>
        )}

        {showVoLte &&
          (androidStyle === 'indigo' ? (
            <span className="and-volte-stacked">
              <span>Vo</span>
              <span>LTE</span>
            </span>
          ) : (
            <span className="and-volte-inline">VoLTE</span>
          ))}

        <span className="and-signal-bars">
          {[1, 2, 3, 4].map((level) => (
            <span
              key={level}
              className={`and-signal-bar and-signal-bar--${level}${
                level <= signalBars ? ' is-active' : ''
              }`}
            />
          ))}
        </span>

        <span className={`and-battery ${batStateClass}`}>
          <span className="and-battery-body">
            {batStateClass !== 'is-outline' && (
              <span className="and-battery-fill" style={{ width: `${Math.max(16, pct)}%` }} />
            )}
            <span className="and-battery-num">{pct}</span>
          </span>
          <span className="and-battery-nub" />
        </span>
      </div>
    </div>
  );
}

function AndroidHeader({
  phoneNumber,
  avatarMode,
  avatarInitials,
  avatarImage,
  avatarColor,
  showMenuDot,
  onSelectPhone,
}) {
  const initialChar = getContactInitial(phoneNumber, avatarInitials);
  return (
    <div className="and-nav-header">
      <span className="and-back-btn" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
          <path
            d="M19 12H5m6.5-6.5L5 12l6.5 6.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      <button
        type="button"
        className="and-contact-btn"
        onClick={onSelectPhone}
        title="Nhấn để chỉnh tên liên hệ hoặc số điện thoại"
      >
        <span
          className="and-avatar"
          style={{ backgroundColor: avatarColor || '#F26494' }}
        >
          {avatarMode === 'image' && avatarImage ? (
            <img src={avatarImage} alt="" className="and-avatar-img" />
          ) : avatarMode === 'initials' ? (
            <span className="and-avatar-initial">{initialChar}</span>
          ) : (
            <svg
              className="and-avatar-silhouette"
              viewBox="0 0 38 38"
              width="38"
              height="38"
              aria-hidden="true"
            >
              <circle cx="19" cy="14.8" r="6" fill="currentColor" />
              <path
                d="M7.6 31.2c0-5 5.1-8.6 11.4-8.6s11.4 3.6 11.4 8.6V34H7.6v-2.8Z"
                fill="currentColor"
              />
            </svg>
          )}
        </span>

        <span className="and-contact-name">{phoneNumber.trim() || '0867 461 524'}</span>
      </button>

      <div className="and-header-actions" aria-hidden="true">
        <span className="and-header-icon">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z" />
          </svg>
        </span>
        <span className="and-header-icon and-menu-icon">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <circle cx="12" cy="5.5" r="1.9" />
            <circle cx="12" cy="12" r="1.9" />
            <circle cx="12" cy="18.5" r="1.9" />
          </svg>
          {showMenuDot && <span className="and-menu-dot" />}
        </span>
      </div>
    </div>
  );
}

function AndroidComposerBar({ placeholder, actionIcon }) {
  return (
    <div className="and-composer-bar" aria-hidden="true">
      <div className="and-composer-pill">
        <span className="and-composer-plus">
          <svg viewBox="0 0 26 26" width="24" height="24" fill="none">
            <path
              d="M21.4 10.6A9.2 9.2 0 1 1 14.8 4"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
            />
            <path
              d="M12.5 8.8v8.4M8.3 13h8.4"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
            />
            <path
              d="M20 2.4c0 2 .9 2.9 2.9 2.9-2 0-2.9.9-2.9 2.9 0-2-.9-2.9-2.9-2.9 2 0 2.9-.9 2.9-2.9Z"
              fill="currentColor"
            />
          </svg>
        </span>

        <span className="and-composer-placeholder">
          {(placeholder || 'Tin nhắn văn bản').trim()}
        </span>

        <span className="and-composer-right-icons">
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none">
            <circle cx="12" cy="12" r="8.8" stroke="currentColor" strokeWidth="1.65" />
            <circle cx="9" cy="10" r="1.2" fill="currentColor" />
            <circle cx="15" cy="10" r="1.2" fill="currentColor" />
            <path
              d="M8.5 14.3c.8 1.5 2.1 2.2 3.5 2.2s2.7-.7 3.5-2.2"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
            />
          </svg>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
            <rect x="3.5" y="4.5" width="17" height="15" rx="2.6" stroke="currentColor" strokeWidth="1.65" />
            <circle cx="8.8" cy="9.4" r="1.35" fill="currentColor" />
            <path
              d="M6.2 16.5 10.1 12l2.8 3 2.4-2.4 2.7 3.9"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>

      <span className="and-action-btn">
        {actionIcon === 'mic' ? (
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none">
            <rect x="8.8" y="3.5" width="6.4" height="10.8" rx="3.2" stroke="currentColor" strokeWidth="1.75" />
            <path
              d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0M12 17.8V21M8.8 21h6.4"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none">
            <path
              d="M4 9.7v4.6M8 6.5v11M12 4v16M16 6.5v11M20 9.7v4.6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        )}
      </span>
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

  // Workspace tab & preview density state
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'waybill'
  const [compactPreview, setCompactPreview] = useState(false);

  // Delivery waybill Excel lookup state (filter product names by waybill code / keyword)
  const [waybillData, setWaybillData] = useState(null);
  const [waybillLoading, setWaybillLoading] = useState(false);
  const [waybillError, setWaybillError] = useState('');
  const [waybillQuery, setWaybillQuery] = useState('');
  const [waybillDragOver, setWaybillDragOver] = useState(false);
  const [copiedWaybillCode, setCopiedWaybillCode] = useState('');
  const [activeWaybillCode, setActiveWaybillCode] = useState('');
  const [appliedWaybillCodes, setAppliedWaybillCodes] = useState(() => new Set());

  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState(null);

  const phoneInputRef = useRef(null);
  const timeInputRef = useRef(null);
  const avatarFileRef = useRef(null);
  const waybillFileRef = useRef(null);
  const msgTextareaRefs = useRef({});
  const noticeTimerRef = useRef(null);
  const copiedWaybillTimerRef = useRef(null);

  // Persist draft automatically
  useEffect(() => {
    saveSmsState(state);
  }, [state]);

  useEffect(() => () => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    if (copiedWaybillTimerRef.current) clearTimeout(copiedWaybillTimerRef.current);
  }, []);

  const waybillFilterResult = useMemo(
    () => filterWaybillProducts(waybillData, waybillQuery),
    [waybillData, waybillQuery]
  );

  const groupedWaybillRows = useMemo(
    () => groupWaybillsByCustomer(waybillFilterResult.matched),
    [waybillFilterResult.matched]
  );

  const multiCustomerCount = useMemo(
    () => groupedWaybillRows.filter((g) => g.isMulti).length,
    [groupedWaybillRows]
  );

  const visibleWaybillRows = useMemo(
    () => groupedWaybillRows.slice(0, 200),
    [groupedWaybillRows]
  );

  const handleWaybillFileUpload = async (file) => {
    if (!file) return;
    setWaybillLoading(true);
    setWaybillError('');
    try {
      const parsed = await parseDeliveryWaybillFile(file);
      setWaybillData(parsed);
      flashNotice(
        'success',
        `Đã nạp ${parsed.totalRows.toLocaleString('vi-VN')} vận đơn từ "${parsed.fileName}".`
      );
    } catch (err) {
      setWaybillError(err?.message || 'Không thể đọc file vận đơn phát.');
    } finally {
      setWaybillLoading(false);
    }
  };

  const handleClearWaybillFile = () => {
    setWaybillData(null);
    setWaybillQuery('');
    setWaybillError('');
    setCopiedWaybillCode('');
    setActiveWaybillCode('');
    setAppliedWaybillCodes(new Set());
  };

  const handleCopyProductName = async (entry) => {
    const text = entry.isMulti ? entry.codes.join(', ') : entry.tenSanPham || '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedWaybillCode(entry.key);
      if (copiedWaybillTimerRef.current) clearTimeout(copiedWaybillTimerRef.current);
      copiedWaybillTimerRef.current = setTimeout(() => setCopiedWaybillCode(''), 1800);
    } catch {
      flashNotice('error', entry.isMulti ? 'Không thể sao chép mã vận đơn.' : 'Không thể sao chép tên sản phẩm.');
    }
  };

  const handleCreateMessageFromWaybill = (entry) => {
    if (!entry?.codes?.length) return;
    const isMulti = entry.isMulti;
    const codesText =
      entry.codes.length === 2
        ? `${entry.codes[0]} và ${entry.codes[1]}`
        : entry.codes.join(', ');
    const product = String(entry.tenSanPham || '').trim();
    const text = isMulti
      ? `Mình có ${entry.codes.length} đơn hàng mã là ${codesText}`
      : product
        ? `Mình có đơn hàng ${product} mã là ${entry.codes[0]}`
        : `Mình có đơn hàng mã là ${entry.codes[0]}`;

    setQuickMvd(entry.codes[0]);

    if (!state.messages.length) {
      const newId = createMessageId();
      const firstTs =
        state.platform === 'android'
          ? `Hôm nay • ${getCurrentTimeHHMM()}`
          : `${getCurrentTimeHHMM()}, Hôm nay`;
      setState((prev) => ({
        ...prev,
        messages: [
          {
            id: newId,
            side: 'outgoing',
            text,
            timestamp: firstTs,
            status: 'none',
            readTime: '',
          },
        ],
      }));
      setSelectedMsgId(newId);
    } else {
      const hasSelected = state.messages.some((m) => m.id === selectedMsgId);
      const targetId = hasSelected
        ? selectedMsgId
        : (state.messages.find((m) => m.side === 'outgoing') || state.messages[0]).id;
      setState((prev) => ({
        ...prev,
        messages: prev.messages.map((m) => (m.id === targetId ? { ...m, text } : m)),
      }));
      setSelectedMsgId(targetId);
    }

    setActiveWaybillCode(entry.key);
    setAppliedWaybillCodes((prev) => {
      const next = new Set(prev);
      for (const code of entry.codes) next.add(code);
      return next;
    });
    flashNotice(
      'success',
      isMulti
        ? `Đã điền tin nhắn gộp ${entry.codes.length} đơn (${entry.codes.join(', ')}).`
        : `Đã điền tin nhắn cho mã ${entry.codes[0]}.`
    );
  };

  const handleCopyFilteredWaybills = async () => {
    if (!groupedWaybillRows.length) return;
    const lines = groupedWaybillRows.map((entry) =>
      entry.isMulti
        ? `${entry.codes.join(', ')}\tKhách có ${entry.codes.length} đơn`
        : `${entry.codes[0]}\t${entry.tenSanPham || 'Chưa có tên sản phẩm'}`
    );
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      flashNotice(
        'success',
        `Đã sao chép ${lines.length} dòng từ danh sách đang lọc.`
      );
    } catch {
      flashNotice('error', 'Không thể sao chép danh sách sản phẩm.');
    }
  };

  const flashNotice = useCallback((type, text) => {
    setNotice({ type, text });
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 3500);
  }, []);

  const updateField = useCallback((key, value) => {
    setState((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handlePlatformChange = (nextPlatform) => {
    if (nextPlatform === state.platform) return;
    setState((prev) => {
      if (nextPlatform === 'android') {
        const style = prev.androidStyle === 'indigo' ? 'indigo' : 'teal';
        const isIosDefaultService =
          prev.serviceLabel === 'Tin nhắn văn bản • SMS' || prev.serviceLabel === 'iMessage';
        const isIosDefaultPlaceholder =
          prev.composerPlaceholder === 'Tin nhắn văn bản • SMS' ||
          prev.composerPlaceholder === 'iMessage' ||
          !prev.composerPlaceholder.trim();
        return {
          ...prev,
          platform: 'android',
          phoneTheme: 'dark',
          batteryMode: prev.batteryMode === 'low-power' ? 'normal' : prev.batteryMode,
          serviceLabel: isIosDefaultService ? '' : prev.serviceLabel,
          composerPlaceholder: isIosDefaultPlaceholder
            ? 'Tin nhắn văn bản'
            : prev.composerPlaceholder,
          androidAvatarColor:
            prev.androidAvatarColor || (style === 'indigo' ? '#EE6358' : '#F26494'),
          androidActionIcon: style === 'indigo' ? 'mic' : 'waveform',
        };
      }

      const nextIosLabel = prev.channel === 'imessage' ? 'iMessage' : 'Tin nhắn văn bản • SMS';
      const isAndroidDefaultService =
        !prev.serviceLabel.trim() || prev.serviceLabel.startsWith('Đang nhắn tin với ');
      const isAndroidDefaultPlaceholder =
        prev.composerPlaceholder === 'Tin nhắn văn bản' || !prev.composerPlaceholder.trim();
      return {
        ...prev,
        platform: 'ios',
        phoneTheme: 'light',
        serviceLabel: isAndroidDefaultService ? nextIosLabel : prev.serviceLabel,
        composerPlaceholder: isAndroidDefaultPlaceholder
          ? nextIosLabel
          : prev.composerPlaceholder,
      };
    });
  };

  const handleAndroidStyleChange = (nextStyle) => {
    setState((prev) => {
      const isIndigo = nextStyle === 'indigo';
      const isDefaultAvatarColor =
        !prev.androidAvatarColor ||
        prev.androidAvatarColor === '#F26494' ||
        prev.androidAvatarColor === '#EE6358';
      return {
        ...prev,
        platform: 'android',
        androidStyle: isIndigo ? 'indigo' : 'teal',
        phoneTheme: 'dark',
        androidAvatarColor: isDefaultAvatarColor
          ? isIndigo
            ? '#EE6358'
            : '#F26494'
          : prev.androidAvatarColor,
        androidActionIcon: isIndigo ? 'mic' : 'waveform',
        androidShow144Hz: !isIndigo,
        androidShowAlarm: !isIndigo,
        androidNetSpeed: isIndigo ? '' : prev.androidNetSpeed || '4.27 KB/s',
      };
    });
  };

  const handleApplyAndroidPreset = (style) => {
    const fresh = cloneAndroidPresetState(style);
    setState(fresh);
    setSelectedMsgId(fresh.messages[0]?.id || '');
    setQuickMvd(style === 'teal' ? '857688521597' : '862929961292');
    const label = ANDROID_PRESETS[style]?.label || 'Android';
    flashNotice('info', `Đã nạp dữ liệu ${label}.`);
  };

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
    const formatted =
      state.platform === 'android'
        ? formatVietnamPhoneLocal(state.phoneNumber)
        : formatVietnamPhoneDisplay(state.phoneNumber);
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
    const firstTs =
      state.platform === 'android'
        ? `Hôm nay • ${getCurrentTimeHHMM()}`
        : `${getCurrentTimeHHMM()}, Hôm nay`;
    const newMsg = {
      id: createMessageId(),
      side: tpl.side,
      text,
      timestamp: state.messages.length === 0 ? firstTs : '',
      status: state.platform === 'android' ? 'none' : tpl.status,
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
    if (state.platform === 'android') {
      const style = state.androidStyle === 'indigo' ? 'indigo' : 'teal';
      const fresh = cloneAndroidPresetState(style);
      setState(fresh);
      setSelectedMsgId(fresh.messages[0]?.id || '');
      setQuickMvd(style === 'teal' ? '857688521597' : '862929961292');
      flashNotice(
        'info',
        `Đã khôi phục nội dung về đúng mẫu ${ANDROID_PRESETS[style].label}.`
      );
      return;
    }
    const fresh = cloneDefaultSmsState();
    setState(fresh);
    setSelectedMsgId(fresh.messages[0]?.id || '');
    setQuickMvd('862929961292');
    flashNotice('info', 'Đã khôi phục toàn bộ nội dung về đúng mẫu gốc iPhone.');
  };

  const handleDownloadPng = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const dataUrl = await exportSmsPngDataUrl(state, { scale: 3 });
      const phoneSlug = (state.phoneNumber || 'tin-nhan')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\dA-Za-z]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .toLowerCase()
        .slice(0, 24);
      const osSlug = state.platform === 'android' ? 'android' : 'iphone';
      triggerDownloadDataUrl(dataUrl, `tin-nhan-${osSlug}-${phoneSlug || 'mau'}.png`);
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
    setActiveTab('chat');
    setSelectedMsgId(id);
    requestAnimationFrame(() => {
      const el = msgTextareaRefs.current[id];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
    });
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
  const isAndroid = state.platform === 'android';
  const androidPalette = isAndroid
    ? getAndroidPalette(state.androidStyle, state.phoneTheme)
    : null;

  return (
    <main className="app-shell">
      <section className="page-heading">
        <div>
          <h1>Trình tạo Tin nhắn</h1>
          <p className="muted">
            Soạn hội thoại iPhone / Android, tra cứu tên sản phẩm từ file vận đơn phát và xuất ảnh PNG 3×.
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
          {/* 1. Platform, Recipient & Status bar */}
          <div className="sms-block">
            <div className="qr-section-head">
              <h2>Giao diện &amp; Người nhận</h2>
              <div className="qr-segmented" role="tablist" aria-label="Chọn giao diện điện thoại">
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isAndroid}
                  className={`qr-seg-btn${!isAndroid ? ' active' : ''}`}
                  onClick={() => handlePlatformChange('ios')}
                >
                  iPhone
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isAndroid}
                  className={`qr-seg-btn${isAndroid ? ' active' : ''}`}
                  onClick={() => handlePlatformChange('android')}
                >
                  Android
                </button>
              </div>
            </div>

            {!isAndroid ? (
              <div className="sms-submode-bar">
                <span className="sms-submode-label">Kênh iPhone</span>
                <div className="qr-segmented" role="tablist" aria-label="Loại kênh tin nhắn iPhone">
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
            ) : (
              <div className="sms-android-mode-box">
                <div className="sms-submode-bar">
                  <span className="sms-submode-label">Giao diện Android</span>
                  <div className="qr-segmented" role="tablist" aria-label="Chọn mẫu giao diện Android">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={state.androidStyle === 'teal'}
                      className={`qr-seg-btn${state.androidStyle === 'teal' ? ' active' : ''}`}
                      onClick={() => handleAndroidStyleChange('teal')}
                    >
                      <span className="sms-style-swatch sms-style-swatch--teal" aria-hidden="true" />
                      <span>Mẫu 1 · Xanh ngọc</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={state.androidStyle === 'indigo'}
                      className={`qr-seg-btn${state.androidStyle === 'indigo' ? ' active' : ''}`}
                      onClick={() => handleAndroidStyleChange('indigo')}
                    >
                      <span className="sms-style-swatch sms-style-swatch--indigo" aria-hidden="true" />
                      <span>Mẫu 2 · Xanh tím</span>
                    </button>
                  </div>
                </div>

                <div className="sms-preset-strip">
                  <span className="sms-preset-strip-label">Nạp sẵn nội dung:</span>
                  <div className="sms-preset-btns">
                    <button
                      type="button"
                      className={`qr-mini-btn${
                        state.androidStyle === 'teal' && state.phoneNumber === 'Nguyệt Số Nhà 19'
                          ? ' is-active-preset'
                          : ''
                      }`}
                      onClick={() => handleApplyAndroidPreset('teal')}
                      title="Nạp đầy đủ mẫu 1 (Nguyệt Số Nhà 19 · giao diện Xanh ngọc)"
                    >
                      Mẫu 1
                    </button>
                    <button
                      type="button"
                      className={`qr-mini-btn${
                        state.androidStyle === 'indigo' && state.phoneNumber === '0867 461 524'
                          ? ' is-active-preset'
                          : ''
                      }`}
                      onClick={() => handleApplyAndroidPreset('indigo')}
                      title="Nạp đầy đủ mẫu 2 (0867 461 524 · giao diện Xanh tím)"
                    >
                      Mẫu 2
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="sms-top-grid">
              <div className="qr-field">
                <label htmlFor="sms-phone-input">Số điện thoại / Tên liên hệ</label>
                <div className="sms-input-action-row">
                  <input
                    ref={phoneInputRef}
                    id="sms-phone-input"
                    type="text"
                    className={isAndroid ? '' : 'sms-mono-input'}
                    value={state.phoneNumber}
                    onChange={(e) => updateField('phoneNumber', e.target.value)}
                    placeholder={isAndroid ? 'Nguyệt Số Nhà 19 hoặc 0867 461 524' : '+84 82 7133858'}
                  />
                  <button
                    type="button"
                    className="qr-mini-btn"
                    onClick={handleFormatPhone}
                    title={
                      isAndroid
                        ? 'Định dạng nhanh về chuẩn 0XXX XXX XXX'
                        : 'Định dạng nhanh về chuẩn +84 XX XXXXXXX'
                    }
                  >
                    {isAndroid ? 'Chuẩn 0xxx' : 'Chuẩn +84'}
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

            <div className="sms-advanced-toggle-row">
              <button
                type="button"
                className={`sms-advanced-toggle${showAdvanced ? ' is-open' : ''}`}
                onClick={() => setShowAdvanced((v) => !v)}
                aria-expanded={showAdvanced}
              >
                <SlidersIcon size={14} />
                <span>Cài đặt máy &amp; nâng cao</span>
                <span className="sms-device-summary-chip">
                  Pin {state.battery}% · {state.signalBars} vạch ·{' '}
                  {state.networkType === 'wifi' ? 'Wi-Fi' : state.networkType}
                </span>
              </button>
            </div>

            {showAdvanced && (
              <div className="sms-advanced-box">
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
                        {isAndroid ? 'Biểu tượng người' : 'Mặc định iOS'}
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={state.avatarMode === 'initials'}
                        className={`qr-ecc-btn${state.avatarMode === 'initials' ? ' active' : ''}`}
                        onClick={() => updateField('avatarMode', 'initials')}
                      >
                        {isAndroid ? 'Chữ cái đầu' : 'Chữ viết tắt'}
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
                        maxLength={isAndroid ? 1 : 2}
                        className="sms-initials-input"
                        value={state.avatarInitials}
                        onChange={(e) => updateField('avatarInitials', e.target.value)}
                        aria-label="Ký tự viết tắt ảnh đại diện"
                        placeholder={isAndroid ? 'N' : 'KH'}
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

                {isAndroid && (
                  <>
                    <div className="sms-avatar-config">
                      <span className="qr-field-label">Màu nền Avatar</span>
                      <div className="sms-color-swatches" role="radiogroup" aria-label="Chọn màu nền avatar Android">
                        {ANDROID_AVATAR_COLORS.map((col) => (
                          <button
                            key={col.id}
                            type="button"
                            role="radio"
                            aria-checked={state.androidAvatarColor === col.id}
                            aria-label={col.label}
                            title={col.label}
                            className={`sms-color-dot${
                              state.androidAvatarColor === col.id ? ' active' : ''
                            }`}
                            style={{ backgroundColor: col.id }}
                            onClick={() => updateField('androidAvatarColor', col.id)}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="sms-avatar-config">
                      <span className="qr-field-label">Nút ghi âm bên phải</span>
                      <div className="qr-ecc-pills" role="radiogroup" aria-label="Biểu tượng nút bên phải ô nhập Android">
                        <button
                          type="button"
                          role="radio"
                          aria-checked={state.androidActionIcon === 'waveform'}
                          className={`qr-ecc-btn${
                            state.androidActionIcon === 'waveform' ? ' active' : ''
                          }`}
                          onClick={() => updateField('androidActionIcon', 'waveform')}
                        >
                          Sóng âm (Mẫu 1)
                        </button>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={state.androidActionIcon === 'mic'}
                          className={`qr-ecc-btn${
                            state.androidActionIcon === 'mic' ? ' active' : ''
                          }`}
                          onClick={() => updateField('androidActionIcon', 'mic')}
                        >
                          Micro (Mẫu 2)
                        </button>
                      </div>
                    </div>

                    <div className="qr-field">
                      <label htmlFor="sms-net-speed-input">Tốc độ mạng thanh trạng thái (để trống nếu ẩn)</label>
                      <input
                        id="sms-net-speed-input"
                        type="text"
                        className="sms-mono-input"
                        value={state.androidNetSpeed}
                        onChange={(e) => updateField('androidNetSpeed', e.target.value)}
                        placeholder="VD: 4.27 KB/s"
                      />
                    </div>
                  </>
                )}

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
                    <span>{isAndroid ? 'Hiện thanh điều hướng đáy Android' : 'Hiện thanh ngang đáy iPhone'}</span>
                  </label>
                  {isAndroid && (
                    <>
                      <label className="qr-check-inline">
                        <input
                          type="checkbox"
                          checked={state.androidShowVoLte}
                          onChange={(e) => updateField('androidShowVoLte', e.target.checked)}
                        />
                        <span>Hiện VoLTE</span>
                      </label>
                      <label className="qr-check-inline">
                        <input
                          type="checkbox"
                          checked={state.androidShow144Hz}
                          onChange={(e) => updateField('androidShow144Hz', e.target.checked)}
                        />
                        <span>Hiện 144Hz</span>
                      </label>
                      <label className="qr-check-inline">
                        <input
                          type="checkbox"
                          checked={state.androidShowAlarm}
                          onChange={(e) => updateField('androidShowAlarm', e.target.checked)}
                        />
                        <span>Hiện icon báo thức</span>
                      </label>
                      <label className="qr-check-inline">
                        <input
                          type="checkbox"
                          checked={state.androidShowMenuDot}
                          onChange={(e) => updateField('androidShowMenuDot', e.target.checked)}
                        />
                        <span>Chấm đỏ menu ⋮</span>
                      </label>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Workspace Mode Switcher: Conversation Editor vs Delivery Waybill Lookup */}
          <div className="sms-workspace-tabs" role="tablist" aria-label="Chế độ làm việc trang Tin nhắn">
            <button
              type="button"
              role="tab"
              id="sms-tab-chat"
              aria-selected={activeTab === 'chat'}
              aria-controls="sms-panel-chat"
              className={`sms-workspace-tab${activeTab === 'chat' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('chat')}
            >
              <MessageSquareIcon size={14} />
              <span>Hội thoại &amp; Mẫu</span>
              <span className="sms-tab-badge">{state.messages.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              id="sms-tab-waybill"
              aria-selected={activeTab === 'waybill'}
              aria-controls="sms-panel-waybill"
              className={`sms-workspace-tab${activeTab === 'waybill' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('waybill')}
            >
              <FileSpreadsheetIcon size={14} />
              <span>Vận đơn phát</span>
              <span className={`sms-tab-badge${waybillData ? ' is-loaded' : ''}`}>
                {waybillData ? `${waybillData.totalRows.toLocaleString('vi-VN')} đơn` : 'Excel'}
              </span>
            </button>
          </div>

          {activeTab === 'waybill' && (
          <div
            className="sms-block"
            role="tabpanel"
            id="sms-panel-waybill"
            aria-labelledby="sms-tab-waybill"
          >
            <div className="qr-section-head">
              <h2>Tra cứu tên sản phẩm từ file vận đơn phát</h2>
              <div className="sms-wb-head-actions">
                <input
                  ref={waybillFileRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleWaybillFileUpload(file);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  className="qr-mini-btn"
                  onClick={() => waybillFileRef.current?.click()}
                  disabled={waybillLoading}
                >
                  <UploadIcon size={13} />
                  <span>{waybillData ? 'Đổi file' : 'Tải file Excel'}</span>
                </button>
                {waybillData && (
                  <button
                    type="button"
                    className="qr-inline-clear"
                    onClick={handleClearWaybillFile}
                    title="Xóa file vận đơn phát đang tải"
                  >
                    <TrashIcon size={13} />
                    <span>Xóa file</span>
                  </button>
                )}
              </div>
            </div>

            {!waybillData ? (
              <div
                className={`sms-wb-dropzone${waybillDragOver ? ' is-dragover' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => waybillFileRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    waybillFileRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setWaybillDragOver(true);
                }}
                onDragLeave={() => setWaybillDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setWaybillDragOver(false);
                  const file = e.dataTransfer?.files?.[0];
                  if (file) handleWaybillFileUpload(file);
                }}
              >
                <FileSpreadsheetIcon size={20} className="sms-wb-drop-icon" />
                <div className="sms-wb-drop-copy">
                  <strong>
                    {waybillLoading
                      ? 'Đang đọc file vận đơn phát…'
                      : 'Tải lên hoặc kéo thả file vận đơn phát (.xlsx, .xls, .csv)'}
                  </strong>
                  <span>
                    Dán danh sách mã vận đơn để lọc tên sản phẩm và bấm Tạo tin nhắn trực tiếp lên khung xem trước.
                  </span>
                </div>
              </div>
            ) : (
              <div className="sms-wb-panel">
                <div className="sms-wb-file-bar">
                  <span className="sms-wb-file-pill" title={waybillData.fileName}>
                    <FileSpreadsheetIcon size={14} />
                    <span className="sms-wb-file-name">{waybillData.fileName}</span>
                    <span className="sms-wb-file-count">
                      {waybillData.totalRows.toLocaleString('vi-VN')} đơn
                    </span>
                  </span>
                  {appliedWaybillCodes.size > 0 && (
                    <span className="sms-wb-stat-pill is-match">
                      Đã điền {appliedWaybillCodes.size} mã
                    </span>
                  )}
                  {!waybillData.hasProductCol && (
                    <span className="sms-wb-warn-badge">
                      Không thấy cột Tên hàng hóa trong file
                    </span>
                  )}
                </div>

                <div className="sms-wb-search-wrap">
                  <label htmlFor="sms-waybill-filter" className="sms-wb-search-label">
                    <SearchIcon size={13} />
                    <span>Dán danh sách mã vận đơn (mỗi dòng 1 mã) hoặc nhập từ khóa sản phẩm</span>
                  </label>
                  <textarea
                    id="sms-waybill-filter"
                    className="sms-wb-textarea"
                    rows={3}
                    value={waybillQuery}
                    onChange={(e) => setWaybillQuery(e.target.value)}
                    placeholder={'VD:\n863001480270\n862932390818\nhoặc nhập tên sản phẩm để tìm…'}
                  />
                </div>

                <div className="sms-wb-meta-row">
                  <div className="sms-wb-stats">
                    {waybillFilterResult.mode === 'codes' ? (
                      <>
                        <span className="sms-wb-stat-pill is-match">
                          Khớp {waybillFilterResult.matched.length} / {waybillFilterResult.requestedCount} mã
                        </span>
                        {waybillFilterResult.missingCodes.length > 0 && (
                          <span className="sms-wb-stat-pill is-miss">
                            Thiếu {waybillFilterResult.missingCodes.length} mã
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="sms-wb-stat-pill">
                        Hiển thị {waybillFilterResult.matched.length.toLocaleString('vi-VN')} /{' '}
                        {waybillData.totalRows.toLocaleString('vi-VN')} đơn
                      </span>
                    )}
                    {multiCustomerCount > 0 && (
                      <span className="sms-wb-stat-pill is-multi">
                        Gộp {multiCustomerCount} khách từ 2 đơn
                      </span>
                    )}
                  </div>

                  <div className="sms-wb-meta-actions">
                    {waybillQuery.trim() && (
                      <button
                        type="button"
                        className="qr-mini-btn"
                        onClick={() => setWaybillQuery('')}
                      >
                        Xóa lọc
                      </button>
                    )}
                    <button
                      type="button"
                      className="qr-mini-btn"
                      onClick={handleCopyFilteredWaybills}
                      disabled={waybillFilterResult.matched.length === 0}
                      title="Sao chép danh sách Mã vận đơn và Tên sản phẩm đang lọc"
                    >
                      <CopyIcon size={12} />
                      <span>Copy MVĐ + Tên SP</span>
                    </button>
                    {activeWaybillCode && (
                      <button
                        type="button"
                        className="qr-mini-btn"
                        onClick={() => setActiveTab('chat')}
                        title="Chuyển sang tab Hội thoại để chỉnh sửa thêm"
                      >
                        <span>Sửa hội thoại</span>
                      </button>
                    )}
                  </div>
                </div>

                {waybillFilterResult.missingCodes.length > 0 && (
                  <div className="sms-wb-missing-box">
                    <strong>Mã chưa có trong file:</strong>{' '}
                    <span>{waybillFilterResult.missingCodes.join(', ')}</span>
                  </div>
                )}

                {visibleWaybillRows.length === 0 ? (
                  <div className="sms-empty-list">
                    Không có vận đơn nào khớp với bộ lọc hiện tại.
                  </div>
                ) : (
                  <div className="sms-wb-table-wrap">
                    <table className="sms-wb-table">
                      <thead>
                        <tr>
                          <th>Mã vận đơn</th>
                          <th>Tên sản phẩm</th>
                          <th className="sms-wb-col-act">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleWaybillRows.map((entry) => {
                          const isCopied = copiedWaybillCode === entry.key;
                          const isActive = activeWaybillCode === entry.key;
                          const isApplied = entry.codes.every((c) => appliedWaybillCodes.has(c));
                          return (
                            <tr
                              key={entry.key}
                              className={[
                                isActive && 'is-active-row',
                                entry.isMulti && 'is-multi-row',
                              ]
                                .filter(Boolean)
                                .join(' ')}
                            >
                              <td className="sms-wb-code-cell">
                                <div className="sms-wb-code-stack">
                                  {entry.codes.map((code, codeIdx) => (
                                    <span key={code} className="sms-wb-code-line">
                                      {codeIdx === 0 && isApplied && (
                                        <span
                                          className="sms-wb-done-dot"
                                          title="Đã tạo tin nhắn"
                                          aria-label="Đã xử lý"
                                        />
                                      )}
                                      <span className="sms-wb-code">{code}</span>
                                    </span>
                                  ))}
                                </div>
                                {entry.nguoiNhan && (
                                  <span className="sms-wb-sub">{entry.nguoiNhan}</span>
                                )}
                              </td>
                              <td className="sms-wb-product-cell">
                                {entry.isMulti ? (
                                  <span className="sms-wb-multi-badge">
                                    Khách có {entry.codes.length} đơn · gộp mã
                                  </span>
                                ) : entry.tenSanPham ? (
                                  <span>{entry.tenSanPham}</span>
                                ) : (
                                  <span className="sms-wb-empty-val">Chưa có tên hàng</span>
                                )}
                              </td>
                              <td className="sms-wb-col-act">
                                <div className="sms-wb-act-group">
                                  <button
                                    type="button"
                                    className={`sms-wb-copy-btn${isCopied ? ' is-copied' : ''}`}
                                    onClick={() => handleCopyProductName(entry)}
                                    disabled={!entry.isMulti && !entry.tenSanPham}
                                    title={
                                      entry.isMulti
                                        ? 'Sao chép tất cả mã vận đơn của khách này'
                                        : 'Sao chép tên sản phẩm'
                                    }
                                  >
                                    {isCopied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
                                    <span>
                                      {isCopied
                                        ? 'Đã copy'
                                        : entry.isMulti
                                          ? 'Copy mã'
                                          : 'Copy SP'}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    className={`sms-wb-create-btn${isActive ? ' is-current' : ''}`}
                                    onClick={() => handleCreateMessageFromWaybill(entry)}
                                    title={
                                      entry.isMulti
                                        ? `Điền nhanh ${entry.codes.length} mã vận đơn (không hiện tên SP)`
                                        : 'Điền nhanh: Mình có đơn hàng (tên SP) mã là (MVĐ)'
                                    }
                                  >
                                    {isActive ? (
                                      <CheckIcon size={12} />
                                    ) : (
                                      <MessageSquareIcon size={12} />
                                    )}
                                    <span>{isActive ? 'Đang hiện' : 'Tạo tin nhắn'}</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    {groupedWaybillRows.length > visibleWaybillRows.length && (
                      <div className="sms-wb-more-note">
                        Đang hiển thị {visibleWaybillRows.length} /{' '}
                        {groupedWaybillRows.length.toLocaleString('vi-VN')} nhóm khách đầu tiên.
                        Dán danh sách mã vận đơn để lọc chính xác.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {waybillError && (
              <div className="sms-wb-error" role="alert">
                {waybillError}
              </div>
            )}
          </div>
          )}

          {activeTab === 'chat' && (
          <div
            className="sms-chat-tab-body"
            role="tabpanel"
            id="sms-panel-chat"
            aria-labelledby="sms-tab-chat"
          >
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
          </div>
          )}
        </section>

        {/* ───────── RIGHT COLUMN: STICKY LIVE PHONE PREVIEW ───────── */}
        <section className="panel sms-preview-panel" aria-label="Xem trước màn hình tin nhắn">
          <div className="qr-section-head">
            <h2>Xem trước trực tiếp</h2>
            <div className="sms-preview-tools">
              <span className="qr-summary-pill">
                {isAndroid
                  ? `Android · ${state.androidStyle === 'indigo' ? 'Mẫu 2' : 'Mẫu 1'}`
                  : `iPhone · ${state.channel === 'imessage' ? 'iMessage' : 'SMS'}`}
              </span>
              <button
                type="button"
                className="qr-mini-btn"
                onClick={() => setCompactPreview((v) => !v)}
                aria-pressed={compactPreview}
                title={compactPreview ? 'Xem đúng tỷ lệ 100%' : 'Thu gọn vừa màn hình laptop'}
              >
                <span>{compactPreview ? '100%' : 'Vừa khung'}</span>
              </button>
              <button
                type="button"
                className="qr-mini-btn"
                onClick={() => updateField('phoneTheme', isPhoneDark ? 'light' : 'dark')}
                title={isPhoneDark ? 'Đổi màn hình máy sang Sáng' : 'Đổi màn hình máy sang Tối'}
              >
                {isPhoneDark ? <SunIcon size={13} /> : <MoonIcon size={13} />}
                <span>{isPhoneDark ? 'Sáng' : 'Tối'}</span>
              </button>
            </div>
          </div>

          <div className={`sms-preview-stage${compactPreview ? ' is-compact' : ''}`}>
            {isAndroid ? (
              <div
                className={`and-phone-screen and-phone-screen--${state.androidStyle}${
                  isPhoneDark ? ' is-dark' : ' is-light'
                }`}
                style={{
                  '--and-header-bg': androidPalette.headerBg,
                  '--and-sheet-bg': androidPalette.sheetBg,
                  '--and-status-text': androidPalette.statusText,
                  '--and-header-text': androidPalette.headerText,
                  '--and-header-icon': androidPalette.headerIcon,
                  '--and-ts-text': androidPalette.timestampText,
                  '--and-service-text': androidPalette.serviceText,
                  '--and-out-bg': androidPalette.outgoingBg,
                  '--and-out-text': androidPalette.outgoingText,
                  '--and-in-bg': androidPalette.incomingBg,
                  '--and-in-text': androidPalette.incomingText,
                  '--and-in-link': androidPalette.incomingLink,
                  '--and-danger': androidPalette.danger,
                  '--and-composer-bg': androidPalette.composerBg,
                  '--and-composer-placeholder': androidPalette.composerPlaceholder,
                  '--and-composer-icon': androidPalette.composerIcon,
                  '--and-action-bg': androidPalette.actionBtnBg,
                  '--and-action-icon': androidPalette.actionBtnIcon,
                  '--and-menu-dot': androidPalette.menuDot,
                  '--and-avatar-fg': androidPalette.avatarFg,
                }}
              >
                <AndroidStatusBar
                  statusTime={state.statusTime}
                  signalBars={state.signalBars}
                  networkType={state.networkType}
                  battery={state.battery}
                  batteryMode={state.batteryMode}
                  androidStyle={state.androidStyle}
                  show144Hz={state.androidShow144Hz}
                  showAlarm={state.androidShowAlarm}
                  netSpeed={state.androidNetSpeed}
                  showVoLte={state.androidShowVoLte}
                  onSelectStatusBar={focusTimeInput}
                />

                <AndroidHeader
                  phoneNumber={state.phoneNumber}
                  avatarMode={state.avatarMode}
                  avatarInitials={state.avatarInitials}
                  avatarImage={state.avatarImage}
                  avatarColor={state.androidAvatarColor || androidPalette.defaultAvatarBg}
                  showMenuDot={state.androidShowMenuDot}
                  onSelectPhone={focusPhoneInput}
                />

                <div className="and-chat-sheet">
                  <div className="and-thread">
                    {state.messages.length === 0 && state.serviceLabel.trim() && (
                      <div className="and-service-label">{state.serviceLabel.trim()}</div>
                    )}

                    {state.messages.map((msg, index) => {
                      const isFailed = msg.side === 'outgoing' && msg.status === 'failed';
                      const statusCaption = getStatusCaption(msg);
                      const prev = state.messages[index - 1];
                      const next = state.messages[index + 1];
                      const tsText = msg.timestamp.trim();
                      const isGroupedWithPrev = Boolean(
                        prev &&
                          prev.side === msg.side &&
                          !tsText &&
                          (!prev.status || prev.status === 'none')
                      );
                      const isGroupedWithNext = Boolean(
                        next &&
                          next.side === msg.side &&
                          !next.timestamp.trim() &&
                          (!msg.status || msg.status === 'none')
                      );

                      return (
                        <React.Fragment key={msg.id}>
                          {tsText && (
                            <div className={`and-timestamp${index > 0 ? ' has-top-gap' : ''}`}>
                              {tsText}
                            </div>
                          )}

                          {index === 0 && state.serviceLabel.trim() && (
                            <div className="and-service-label">{state.serviceLabel.trim()}</div>
                          )}

                          <div
                            className={[
                              'and-msg-group',
                              `and-msg-group--${msg.side}`,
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
                            <div className="and-bubble-row">
                              <div
                                className={[
                                  'and-bubble',
                                  `and-bubble--${msg.side}`,
                                  isGroupedWithPrev && 'is-grouped-prev',
                                  isGroupedWithNext && 'is-grouped-next',
                                  isFailed && 'is-failed',
                                ]
                                  .filter(Boolean)
                                  .join(' ')}
                              >
                                <SmsBubbleText
                                  text={msg.text}
                                  autoUnderline={state.autoUnderlineNumbers}
                                />
                              </div>

                              {isFailed && (
                                <span className="and-error-mark" aria-label="Chưa gửi được">
                                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.7" />
                                    <rect x="11.1" y="6.6" width="1.8" height="7" rx="0.9" fill="currentColor" />
                                    <circle cx="12" cy="16.4" r="1.15" fill="currentColor" />
                                  </svg>
                                </span>
                              )}
                            </div>

                            {statusCaption && (
                              <div
                                className={`and-status-caption${isFailed ? ' is-failed' : ''}`}
                              >
                                {statusCaption}
                              </div>
                            )}
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>

                  <AndroidComposerBar
                    placeholder={state.composerPlaceholder}
                    actionIcon={state.androidActionIcon}
                  />

                  {state.showHomeIndicator && (
                    <div className="and-home-indicator-wrap" aria-hidden="true">
                      <span className="and-home-indicator" />
                    </div>
                  )}
                </div>
              </div>
            ) : (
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
            )}
          </div>

          <div className="sms-preview-footer">
            <p className="sms-preview-tip">
              Nhấn trực tiếp vào giờ, SĐT hoặc bong bóng tin nhắn để chỉnh sửa nhanh.
            </p>
            <div className="sms-preview-export-bar">
              <button
                type="button"
                className="ghost qr-action-btn"
                onClick={handleCopyPng}
                disabled={exporting}
              >
                <CopyIcon size={14} />
                <span>Sao chép ảnh</span>
              </button>
              <button
                type="button"
                className="primary qr-action-btn"
                onClick={handleDownloadPng}
                disabled={exporting}
              >
                <DownloadIcon size={14} />
                <span>{exporting ? 'Đang xuất…' : 'Tải PNG 3×'}</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
