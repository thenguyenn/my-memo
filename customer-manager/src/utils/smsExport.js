/**
 * SMS Mockup Helpers & High-DPI PNG Canvas Renderer
 * Shared between SmsBuilder live preview and PNG/clipboard export so both match 1:1.
 */

export const SMS_STORAGE_KEY = 'the-nguyen-sms-builder-v1';

export const PHONE_BASE_WIDTH = 390;
export const PHONE_BASE_HEIGHT = 844;

export const DEFAULT_SMS_STATE = {
  platform: 'ios', // 'ios' | 'android'
  androidStyle: 'teal', // 'teal' (Mẫu 1 Xanh ngọc) | 'indigo' (Mẫu 2 Xanh tím)
  phoneNumber: '+84 82 7133858',
  statusTime: '18:40',
  battery: 80,
  batteryMode: 'low-power', // 'low-power' | 'normal' | 'charging'
  signalBars: 4, // 0..4
  networkType: 'wifi', // 'wifi' | '5G' | '4G' | 'LTE'
  channel: 'sms', // 'sms' | 'imessage'
  serviceLabel: 'Tin nhắn văn bản • SMS',
  composerPlaceholder: 'Tin nhắn văn bản • SMS',
  phoneTheme: 'light', // 'light' | 'dark'
  autoUnderlineNumbers: true,
  showHomeIndicator: false,
  avatarMode: 'silhouette', // 'silhouette' | 'initials' | 'image'
  avatarInitials: 'KH',
  avatarImage: '',
  // Android-specific appearance & status bar extras
  androidAvatarColor: '#F26494',
  androidActionIcon: 'waveform', // 'waveform' | 'mic'
  androidShowVoLte: true,
  androidShow144Hz: true,
  androidShowAlarm: true,
  androidNetSpeed: '4.27 KB/s',
  androidShowMenuDot: true,
  messages: [
    {
      id: 'msg-default-1',
      side: 'outgoing', // 'outgoing' | 'incoming'
      text: 'Bưu tá liên hệ chưa thành công đơn hàng 862929961292 Mọi vấn đề phát sinh, bạn vui lòng liên hệ 19001088. J&T xin cảm ơn!',
      timestamp: '21:05, Hôm qua',
      status: 'failed', // 'none' | 'sent' | 'delivered' | 'read' | 'failed'
      readTime: '',
    },
  ],
};

export const ANDROID_AVATAR_COLORS = [
  { id: '#F26494', label: 'Hồng' },
  { id: '#EE6358', label: 'Đỏ san hô' },
  { id: '#26A69A', label: 'Xanh ngọc' },
  { id: '#5C8DF6', label: 'Xanh dương' },
  { id: '#9575CD', label: 'Tím nhạt' },
  { id: '#F5A623', label: 'Vàng cam' },
];

export const ANDROID_PRESETS = {
  teal: {
    id: 'teal',
    label: 'Mẫu 1 · Xanh ngọc',
    shortLabel: 'Mẫu 1 (Nguyệt Số Nhà 19)',
    state: {
      platform: 'android',
      androidStyle: 'teal',
      phoneTheme: 'dark',
      phoneNumber: 'Nguyệt Số Nhà 19',
      statusTime: '19:37',
      battery: 30,
      batteryMode: 'normal',
      signalBars: 4,
      networkType: 'wifi',
      channel: 'sms',
      serviceLabel: 'Đang nhắn tin với Nguyệt Số (SMS/MMS)',
      composerPlaceholder: 'Tin nhắn văn bản',
      autoUnderlineNumbers: true,
      showHomeIndicator: false,
      avatarMode: 'initials',
      avatarInitials: 'N',
      avatarImage: '',
      androidAvatarColor: '#F26494',
      androidActionIcon: 'waveform',
      androidShowVoLte: true,
      androidShow144Hz: true,
      androidShowAlarm: true,
      androidNetSpeed: '4.27 KB/s',
      androidShowMenuDot: true,
      messages: [
        {
          id: 'msg-and-teal-1',
          side: 'outgoing',
          text: 'Đơn hàng có mã vận đơn : 857688521597. Ngày 08/11/2026 nhân viên đã giao cho anh chi. Anh /chị đã nhận được hàng chưa ạ',
          timestamp: '14:25',
          status: 'none',
          readTime: '',
        },
        {
          id: 'msg-and-teal-2',
          side: 'outgoing',
          text: 'Đơn hàng có mã vận đơn : 857688521597. Ngày 08/11/2026 nhân viên đã giao cho anh chi. Anh /chị đã nhận được hàng chưa ạ',
          timestamp: '19:36',
          status: 'none',
          readTime: '',
        },
        {
          id: 'msg-and-teal-3',
          side: 'incoming',
          text: 'Mk đã nhận rồi nhé',
          timestamp: '',
          status: 'none',
          readTime: '',
        },
      ],
    },
  },
  indigo: {
    id: 'indigo',
    label: 'Mẫu 2 · Xanh tím',
    shortLabel: 'Mẫu 2 (0867 461 524)',
    state: {
      platform: 'android',
      androidStyle: 'indigo',
      phoneTheme: 'dark',
      phoneNumber: '0867 461 524',
      statusTime: '8:12',
      battery: 67,
      batteryMode: 'normal',
      signalBars: 4,
      networkType: 'wifi',
      channel: 'sms',
      serviceLabel: '',
      composerPlaceholder: 'Tin nhắn văn bản',
      autoUnderlineNumbers: true,
      showHomeIndicator: false,
      avatarMode: 'silhouette',
      avatarInitials: '',
      avatarImage: '',
      androidAvatarColor: '#EE6358',
      androidActionIcon: 'mic',
      androidShowVoLte: true,
      androidShow144Hz: false,
      androidShowAlarm: false,
      androidNetSpeed: '',
      androidShowMenuDot: true,
      messages: [
        {
          id: 'msg-and-indigo-1',
          side: 'outgoing',
          text: 'Bưu tá liên hệ chưa thành công đơn hàng 18 .Mọi vấn đề phát sinh, bạn vui lòng liên hệ 19001088. J&T xin cảm ơn!',
          timestamp: 'Ngày hôm qua • 20:32',
          status: 'none',
          readTime: '',
        },
      ],
    },
  },
};

export function cloneAndroidPresetState(style = 'teal') {
  const preset = ANDROID_PRESETS[style] || ANDROID_PRESETS.teal;
  return {
    ...DEFAULT_SMS_STATE,
    ...preset.state,
    messages: preset.state.messages.map((m) => ({ ...m })),
  };
}

export function getContactInitial(phoneNumber, avatarInitials) {
  const custom = String(avatarInitials || '').trim();
  if (custom) return custom.slice(0, 1).toUpperCase();
  const name = String(phoneNumber || '').trim();
  const match = name.match(/[A-Za-zÀ-ỹ]/);
  return match ? match[0].toUpperCase() : 'K';
}

export function formatVietnamPhoneLocal(raw) {
  const cleaned = String(raw || '').replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  let digits = cleaned;
  if (digits.startsWith('+84')) {
    digits = `0${digits.slice(3)}`;
  } else if (digits.startsWith('84') && digits.length >= 10) {
    digits = `0${digits.slice(2)}`;
  }
  digits = digits.replace(/\D/g, '');
  if (digits.length === 10 && digits.startsWith('0')) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 9) {
    return `0${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  return raw.trim();
}

export const SMS_TEMPLATES = [
  {
    id: 'jt-failed-contact',
    label: 'Bưu tá gọi không được',
    side: 'outgoing',
    status: 'failed',
    text: 'Bưu tá liên hệ chưa thành công đơn hàng {MVD} Mọi vấn đề phát sinh, bạn vui lòng liên hệ 19001088. J&T xin cảm ơn!',
  },
  {
    id: 'jt-delivered-ask',
    label: 'Hỏi xác nhận đã giao',
    side: 'outgoing',
    status: 'none',
    text: 'Đơn hàng có mã vận đơn : {MVD}. Ngày 08/11/2026 nhân viên đã giao cho anh chi. Anh /chị đã nhận được hàng chưa ạ',
  },
  {
    id: 'customer-received',
    label: 'Khách xác nhận đã nhận',
    side: 'incoming',
    status: 'none',
    text: 'Mk đã nhận rồi nhé',
  },
  {
    id: 'jt-delivery-notice',
    label: 'Thông báo giao hàng',
    side: 'outgoing',
    status: 'delivered',
    text: 'Chào anh/chị, bưu tá J&T chuẩn bị giao đơn hàng {MVD}. Anh/chị vui lòng để ý điện thoại giúp em nhé!',
  },
  {
    id: 'customer-reschedule',
    label: 'Khách hẹn giao lại',
    side: 'incoming',
    status: 'none',
    text: 'Hiện tại mình đang bận không nghe máy được, bưu tá hẹn giao lại giúp mình vào chiều nay nhé.',
  },
  {
    id: 'jt-confirm-ok',
    label: 'Xác nhận hẹn giao',
    side: 'outgoing',
    status: 'delivered',
    text: 'Dạ vâng, em đã ghi nhận lịch hẹn giao lại đơn {MVD} vào chiều nay. Cảm ơn anh/chị!',
  },
];

export const STATUS_OPTIONS = [
  { id: 'none', label: 'Không hiện' },
  { id: 'failed', label: 'Chưa gửi được (!)' },
  { id: 'sent', label: 'Đã gửi' },
  { id: 'delivered', label: 'Đã chuyển' },
  { id: 'read', label: 'Đã đọc' },
];

export function createMessageId() {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getCurrentTimeHHMM() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function formatVietnamPhoneDisplay(raw) {
  const cleaned = String(raw || '').replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  let digits = cleaned;
  if (digits.startsWith('+84')) {
    digits = digits.slice(3);
  } else if (digits.startsWith('84') && digits.length >= 10) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  digits = digits.replace(/\D/g, '');
  if (digits.length === 9) {
    return `+84 ${digits.slice(0, 2)} ${digits.slice(2)}`;
  }
  if (digits.length === 10) {
    return `+84 ${digits.slice(0, 3)} ${digits.slice(3)}`;
  }
  return raw.trim();
}

export function loadSavedSmsState() {
  try {
    const raw = localStorage.getItem(SMS_STORAGE_KEY);
    if (!raw) return cloneDefaultSmsState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return cloneDefaultSmsState();
    const messages = Array.isArray(parsed.messages)
      ? parsed.messages.map((m, idx) => ({
          id: m?.id || `msg-loaded-${idx}`,
          side: m?.side === 'incoming' ? 'incoming' : 'outgoing',
          text: typeof m?.text === 'string' ? m.text : '',
          timestamp: typeof m?.timestamp === 'string' ? m.timestamp : '',
          status: ['none', 'sent', 'delivered', 'read', 'failed'].includes(m?.status)
            ? m.status
            : 'none',
          readTime: typeof m?.readTime === 'string' ? m.readTime : '',
        }))
      : cloneDefaultSmsState().messages;

    return {
      ...DEFAULT_SMS_STATE,
      ...parsed,
      platform: parsed.platform === 'android' ? 'android' : 'ios',
      androidStyle: parsed.androidStyle === 'indigo' ? 'indigo' : 'teal',
      androidActionIcon: parsed.androidActionIcon === 'mic' ? 'mic' : 'waveform',
      battery: clampInt(parsed.battery, 0, 100, DEFAULT_SMS_STATE.battery),
      signalBars: clampInt(parsed.signalBars, 0, 4, DEFAULT_SMS_STATE.signalBars),
      messages,
    };
  } catch {
    return cloneDefaultSmsState();
  }
}

export function saveSmsState(state) {
  try {
    localStorage.setItem(SMS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors (e.g. large avatar image)
  }
}

export function cloneDefaultSmsState() {
  return {
    ...DEFAULT_SMS_STATE,
    messages: DEFAULT_SMS_STATE.messages.map((m) => ({ ...m })),
  };
}

export function clampInt(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

/**
 * Splits a single line of text into runs, marking tracking codes / phone numbers / URLs
 * as underlined when autoUnderline is enabled (matching iOS Data Detectors).
 */
const LINK_OR_NUMBER_RE =
  /(https?:\/\/[^\s]+|\+?\d[\d\s.-]{6,}\d|\b\d{7,18}\b)/g;

export function tokenizeSmsLine(line, autoUnderline = true) {
  if (!autoUnderline || !line) {
    return [{ text: line, underline: false }];
  }
  const tokens = [];
  let lastIndex = 0;
  LINK_OR_NUMBER_RE.lastIndex = 0;
  let match;
  while ((match = LINK_OR_NUMBER_RE.exec(line)) !== null) {
    const start = match.index;
    const raw = match[0];
    // Trim trailing punctuation like '.' or ',' from matched numeric sequences
    const trimmed = raw.replace(/[.,;:!?]+$/, '');
    const digitCount = (trimmed.match(/\d/g) || []).length;
    const isUrl = /^https?:\/\//i.test(trimmed);
    if (!isUrl && digitCount < 7) {
      continue;
    }
    if (start > lastIndex) {
      tokens.push({ text: line.slice(lastIndex, start), underline: false });
    }
    tokens.push({ text: trimmed, underline: true });
    lastIndex = start + trimmed.length;
  }
  if (lastIndex < line.length) {
    tokens.push({ text: line.slice(lastIndex), underline: false });
  }
  return tokens.length ? tokens : [{ text: line, underline: false }];
}

export function getStatusCaption(msg) {
  if (!msg || msg.side !== 'outgoing') return '';
  switch (msg.status) {
    case 'failed':
      return 'Chưa gửi được';
    case 'sent':
      return 'Đã gửi';
    case 'delivered':
      return 'Đã chuyển';
    case 'read':
      return msg.readTime?.trim() ? `Đã đọc ${msg.readTime.trim()}` : 'Đã đọc';
    default:
      return '';
  }
}

/**
 * Determines whether message at index `i` is the last bubble in a consecutive same-side group
 * (and therefore displays the curved iOS speech tail).
 */
export function isTailMessage(messages, index) {
  const cur = messages[index];
  if (!cur) return false;
  const next = messages[index + 1];
  if (!next) return true;
  if (next.side !== cur.side) return true;
  if (next.timestamp && next.timestamp.trim()) return true;
  if (cur.status && cur.status !== 'none') return true;
  return false;
}

/* =========================================================================
   HIGH-DPI CANVAS RENDERER (1:1 WITH IOS SMS PREVIEW)
   ========================================================================= */

const IOS_FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Be Vietnam Pro", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

function getPalette(phoneTheme, channel) {
  const dark = phoneTheme === 'dark';
  return {
    dark,
    bg: dark ? '#000000' : '#FFFFFF',
    textPrimary: dark ? '#FFFFFF' : '#000000',
    textMuted: dark ? '#8E8E93' : '#8E8E93',
    pillBg: dark ? '#1C1C1E' : '#FFFFFF',
    pillBorder: dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.06)',
    pillShadow: dark ? 'rgba(0,0,0,0.45)' : 'rgba(15,23,42,0.10)',
    outgoingBg: channel === 'imessage' ? '#007AFF' : '#34C759',
    outgoingText: '#FFFFFF',
    incomingBg: dark ? '#262629' : '#E9E9EB',
    incomingText: dark ? '#FFFFFF' : '#000000',
    incomingLink: dark ? '#4DA3FF' : '#007AFF',
    danger: '#E13946',
    composerBg: dark ? '#1C1C1E' : '#F8F8FA',
    composerBorder: dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)',
    composerPlaceholder: dark ? '#8E8E93' : '#A1A1A6',
    chevronMuted: dark ? '#8E8E93' : '#A1A1A6',
  };
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/**
 * Wraps tokenized text lines inside a max width and returns visual lines of styled runs.
 */
function layoutMessageText(ctx, text, maxWidth, autoUnderline) {
  const paragraphs = String(text || '').split('\n');
  const visualLines = [];

  for (const para of paragraphs) {
    if (!para) {
      visualLines.push([{ text: '', underline: false, width: 0 }]);
      continue;
    }

    // Split paragraph into word/space chunks preserving underline status
    const rawTokens = tokenizeSmsLine(para, autoUnderline);
    const pieces = [];
    for (const tok of rawTokens) {
      const parts = tok.text.split(/(\s+)/);
      for (const p of parts) {
        if (!p) continue;
        pieces.push({ text: p, underline: tok.underline });
      }
    }

    let currentLine = [];
    let currentWidth = 0;

    const pushCurrentLine = () => {
      // Trim trailing whitespace run for clean bubble edges
      while (currentLine.length > 0 && /^\s+$/.test(currentLine[currentLine.length - 1].text)) {
        currentLine.pop();
      }
      visualLines.push(currentLine);
      currentLine = [];
      currentWidth = 0;
    };

    for (const piece of pieces) {
      const w = ctx.measureText(piece.text).width;

      // Skip leading spaces on a fresh wrapped line
      if (currentLine.length === 0 && /^\s+$/.test(piece.text)) {
        continue;
      }

      if (currentWidth + w <= maxWidth || currentLine.length === 0) {
        // If single piece exceeds maxWidth, break by character
        if (w > maxWidth && currentLine.length === 0) {
          let chunk = '';
          for (const ch of piece.text) {
            const test = chunk + ch;
            if (ctx.measureText(test).width > maxWidth && chunk) {
              visualLines.push([
                { text: chunk, underline: piece.underline, width: ctx.measureText(chunk).width },
              ]);
              chunk = ch;
            } else {
              chunk = test;
            }
          }
          if (chunk) {
            const cw = ctx.measureText(chunk).width;
            currentLine.push({ text: chunk, underline: piece.underline, width: cw });
            currentWidth = cw;
          }
        } else {
          currentLine.push({ text: piece.text, underline: piece.underline, width: w });
          currentWidth += w;
        }
      } else {
        pushCurrentLine();
        if (/^\s+$/.test(piece.text)) continue;
        if (w > maxWidth) {
          let chunk = '';
          for (const ch of piece.text) {
            const test = chunk + ch;
            if (ctx.measureText(test).width > maxWidth && chunk) {
              visualLines.push([
                { text: chunk, underline: piece.underline, width: ctx.measureText(chunk).width },
              ]);
              chunk = ch;
            } else {
              chunk = test;
            }
          }
          if (chunk) {
            const cw = ctx.measureText(chunk).width;
            currentLine.push({ text: chunk, underline: piece.underline, width: cw });
            currentWidth = cw;
          }
        } else {
          currentLine.push({ text: piece.text, underline: piece.underline, width: w });
          currentWidth = w;
        }
      }
    }

    if (currentLine.length > 0) {
      pushCurrentLine();
    }
  }

  if (visualLines.length === 0) {
    visualLines.push([{ text: ' ', underline: false, width: 4 }]);
  }

  let maxLineWidth = 0;
  for (const line of visualLines) {
    const lineW = line.reduce((sum, run) => sum + run.width, 0);
    if (lineW > maxLineWidth) maxLineWidth = lineW;
  }

  return { lines: visualLines, maxLineWidth };
}

function drawBubbleTail(ctx, x, y, w, h, side, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  if (side === 'outgoing') {
    // Bottom-right curved iOS tail
    const bx = x + w;
    const by = y + h;
    ctx.moveTo(bx - 16, by);
    ctx.bezierCurveTo(bx - 6, by, bx + 1, by + 2, bx + 6, by + 5);
    ctx.bezierCurveTo(bx + 2, by + 1, bx, by - 5, bx, by - 14);
    ctx.lineTo(bx - 16, by - 14);
    ctx.closePath();
  } else {
    // Bottom-left curved iOS tail
    const bx = x;
    const by = y + h;
    ctx.moveTo(bx + 16, by);
    ctx.bezierCurveTo(bx + 6, by, bx - 1, by + 2, bx - 6, by + 5);
    ctx.bezierCurveTo(bx - 2, by + 1, bx, by - 5, bx, by - 14);
    ctx.lineTo(bx + 16, by - 14);
    ctx.closePath();
  }
  ctx.fill();
  ctx.restore();
}

function drawStatusBar(ctx, state, palette) {
  // Time on left
  ctx.save();
  ctx.fillStyle = palette.textPrimary;
  ctx.font = `600 15.5px ${IOS_FONT_STACK}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(state.statusTime || '18:40', 36, 28);

  // Right icons: Signal + Network + Battery
  const rightEdge = PHONE_BASE_WIDTH - 22;

  // Battery pill (width 26, height 13) + nub
  const batW = 26;
  const batH = 13.5;
  const batX = rightEdge - batW - 2;
  const batY = 28 - batH / 2;
  const pct = clampInt(state.battery, 0, 100, 80);

  let batFill = palette.dark ? '#FFFFFF' : '#000000';
  let batText = palette.dark ? '#000000' : '#FFFFFF';
  if (state.batteryMode === 'low-power') {
    batFill = '#FFCC00';
    batText = '#000000';
  } else if (state.batteryMode === 'charging') {
    batFill = '#34C759';
    batText = '#FFFFFF';
  } else if (pct <= 20) {
    batFill = '#FF3B30';
    batText = '#FFFFFF';
  }

  // Outer track
  drawRoundedRectPath(ctx, batX, batY, batW, batH, 4);
  ctx.fillStyle = palette.dark ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.22)';
  ctx.fill();

  // Filled portion
  const fillW = Math.max(4, Math.round((batW * pct) / 100));
  ctx.save();
  drawRoundedRectPath(ctx, batX, batY, batW, batH, 4);
  ctx.clip();
  ctx.fillStyle = batFill;
  ctx.fillRect(batX, batY, fillW, batH);
  ctx.restore();

  // Battery nub
  ctx.fillStyle = palette.dark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.35)';
  drawRoundedRectPath(ctx, batX + batW + 1.5, batY + 4, 2, batH - 8, 1);
  ctx.fill();

  // Battery number inside
  ctx.fillStyle = batText;
  ctx.font = `700 9.5px ${IOS_FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(pct), batX + batW / 2, batY + batH / 2 + 0.5);

  // Network indicator (Wi-Fi or 5G/4G/LTE)
  const netRight = batX - 7;
  if (state.networkType === 'wifi') {
    const cx = netRight - 8;
    const cy = 33.5;
    ctx.strokeStyle = palette.textPrimary;
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.75;
    for (const r of [10, 6.8, 3.8]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI * 0.78, -Math.PI * 0.22);
      ctx.stroke();
    }
    ctx.fillStyle = palette.textPrimary;
    ctx.beginPath();
    ctx.arc(cx, cy - 0.5, 1.35, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = palette.textPrimary;
    ctx.font = `700 11px ${IOS_FONT_STACK}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.networkType, netRight, 28.5);
  }

  // Signal bars (4 bars)
  const sigRight = state.networkType === 'wifi' ? netRight - 22 : netRight - 26;
  const bars = clampInt(state.signalBars, 0, 4, 4);
  const barHeights = [4.5, 6.8, 9.2, 11.5];
  const barW = 2.8;
  const barGap = 1.8;
  const sigBaseY = 33.8;
  for (let i = 0; i < 4; i++) {
    const bx = sigRight - (4 - i) * (barW + barGap);
    const bh = barHeights[i];
    drawRoundedRectPath(ctx, bx, sigBaseY - bh, barW, bh, 1.2);
    ctx.fillStyle =
      i < bars
        ? palette.textPrimary
        : palette.dark
          ? 'rgba(255,255,255,0.28)'
          : 'rgba(0,0,0,0.22)';
    ctx.fill();
  }

  ctx.restore();
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function drawHeader(ctx, state, palette) {
  ctx.save();

  // Left circular frosted back button
  const backCx = 39;
  const backCy = 70;
  const backR = 22;
  ctx.save();
  ctx.shadowColor = palette.pillShadow;
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = palette.pillBg;
  ctx.beginPath();
  ctx.arc(backCx, backCy, backR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = palette.pillBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(backCx, backCy, backR, 0, Math.PI * 2);
  ctx.stroke();

  // Back chevron '<'
  ctx.strokeStyle = palette.textPrimary;
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(backCx + 3.5, backCy - 7.5);
  ctx.lineTo(backCx - 4, backCy);
  ctx.lineTo(backCx + 3.5, backCy + 7.5);
  ctx.stroke();

  // Center Avatar (diameter 64)
  const avCx = PHONE_BASE_WIDTH / 2;
  const avCy = 79;
  const avR = 32;

  ctx.save();
  ctx.beginPath();
  ctx.arc(avCx, avCy, avR, 0, Math.PI * 2);
  ctx.clip();

  if (state.avatarMode === 'image' && state.avatarImage) {
    try {
      const img = await loadImageElement(state.avatarImage);
      const scale = Math.max((avR * 2) / img.width, (avR * 2) / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, avCx - dw / 2, avCy - dh / 2, dw, dh);
    } catch {
      drawDefaultAvatarFill(ctx, avCx, avCy, avR, state.avatarMode, state.avatarInitials);
    }
  } else {
    drawDefaultAvatarFill(ctx, avCx, avCy, avR, state.avatarMode, state.avatarInitials);
  }
  ctx.restore();

  // Subtle crisp rim around avatar (wraps bottom white shoulders cleanly against white bg)
  ctx.strokeStyle = palette.dark ? 'rgba(255,255,255,0.22)' : '#8594BA';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(avCx, avCy, avR - 0.75, 0, Math.PI * 2);
  ctx.stroke();

  // Phone number pill cleanly below avatar (no overlap cutting the circle)
  const label = (state.phoneNumber || '+84 82 7133858').trim();
  ctx.font = `700 16px ${IOS_FONT_STACK}`;
  const textW = ctx.measureText(label).width;
  const pillH = 36;
  const pillW = Math.min(PHONE_BASE_WIDTH - 48, Math.max(124, textW + 46));
  const pillX = (PHONE_BASE_WIDTH - pillW) / 2;
  const pillY = 113;

  ctx.save();
  ctx.shadowColor = palette.pillShadow;
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
  ctx.fillStyle = palette.pillBg;
  ctx.fill();
  ctx.restore();

  drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
  ctx.strokeStyle = palette.pillBorder;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = palette.textPrimary;
  ctx.font = `700 16px ${IOS_FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, avCx - 5, pillY + pillH / 2 + 0.5, pillW - 34);

  // Small chevron '>' right of text
  const chevX = Math.min(pillX + pillW - 14, avCx + textW / 2 + 4);
  const chevY = pillY + pillH / 2 + 0.5;
  ctx.strokeStyle = palette.chevronMuted;
  ctx.lineWidth = 1.65;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(chevX - 2.2, chevY - 4);
  ctx.lineTo(chevX + 2.2, chevY);
  ctx.lineTo(chevX - 2.2, chevY + 4);
  ctx.stroke();

  ctx.restore();
}

function drawDefaultAvatarFill(ctx, cx, cy, r, mode, initials) {
  const grad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  grad.addColorStop(0, '#A6B3CE');
  grad.addColorStop(0.55, '#8998BE');
  grad.addColorStop(1, '#7C8BB4');
  ctx.fillStyle = grad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  if (mode === 'initials' && initials?.trim()) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 23px ${IOS_FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials.trim().slice(0, 2).toUpperCase(), cx, cy + 1);
    return;
  }

  // White person silhouette (head + full circular-clipped shoulder dome matching iOS)
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy - 9.2, 11.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(cx, cy + 25.2, 23.5, 19.2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawComposerBar(ctx, state, palette, totalHeight) {
  ctx.save();
  const barY = totalHeight - (state.showHomeIndicator ? 74 : 60);

  // Left circular '+' button
  const plusCx = 44;
  const plusCy = barY + 20;
  const plusR = 20;

  ctx.save();
  ctx.shadowColor = palette.pillShadow;
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = palette.pillBg;
  ctx.beginPath();
  ctx.arc(plusCx, plusCy, plusR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = palette.composerBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(plusCx, plusCy, plusR, 0, Math.PI * 2);
  ctx.stroke();

  // Plus cross
  ctx.strokeStyle = palette.textPrimary;
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(plusCx - 7, plusCy);
  ctx.lineTo(plusCx + 7, plusCy);
  ctx.moveTo(plusCx, plusCy - 7);
  ctx.lineTo(plusCx, plusCy + 7);
  ctx.stroke();

  // Input pill
  const pillX = 76;
  const pillY = barY;
  const pillW = PHONE_BASE_WIDTH - pillX - 24;
  const pillH = 40;

  ctx.save();
  ctx.shadowColor = palette.pillShadow;
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
  ctx.fillStyle = palette.pillBg;
  ctx.fill();
  ctx.restore();

  drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
  ctx.strokeStyle = palette.composerBorder;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Placeholder text
  ctx.fillStyle = palette.composerPlaceholder;
  ctx.font = `400 15.5px ${IOS_FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const placeholder = state.composerPlaceholder || 'Tin nhắn văn bản • SMS';
  ctx.fillText(placeholder, pillX + 16, pillY + pillH / 2 + 0.5, pillW - 56);

  // Waveform icon on right inside pill
  const waveCx = pillX + pillW - 22;
  const waveCy = pillY + pillH / 2;
  const waveHeights = [5, 11, 16, 10, 5];
  ctx.strokeStyle = palette.textMuted;
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  waveHeights.forEach((h, idx) => {
    const x = waveCx + (idx - 2) * 4;
    ctx.beginPath();
    ctx.moveTo(x, waveCy - h / 2);
    ctx.lineTo(x, waveCy + h / 2);
    ctx.stroke();
  });

  // Optional Home Indicator
  if (state.showHomeIndicator) {
    const indW = 134;
    const indH = 5;
    drawRoundedRectPath(
      ctx,
      (PHONE_BASE_WIDTH - indW) / 2,
      totalHeight - 13,
      indW,
      indH,
      2.5
    );
    ctx.fillStyle = palette.textPrimary;
    ctx.fill();
  }

  ctx.restore();
}

function drawErrorExclamation(ctx, cx, cy, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.arc(cx, cy, 10.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = color;
  // Vertical line
  drawRoundedRectPath(ctx, cx - 0.9, cy - 5.5, 1.8, 7.2, 0.9);
  ctx.fill();
  // Bottom dot
  ctx.beginPath();
  ctx.arc(cx, cy + 4.3, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* =========================================================================
   ANDROID GOOGLE MESSAGES (MATERIAL YOU) HIGH-DPI CANVAS RENDERER
   Supports both reference styles:
   - 'teal'   (Mẫu 1: Dark Teal / Mint outgoing bubble + waveform action button)
   - 'indigo' (Mẫu 2: Dark Slate / Periwinkle outgoing bubble + mic action button)
   ========================================================================= */

const ANDROID_FONT_STACK =
  '"Google Sans Text", "Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif';

export function getAndroidPalette(androidStyle, phoneTheme) {
  const isIndigo = androidStyle === 'indigo';
  const dark = phoneTheme !== 'light';

  if (isIndigo) {
    if (!dark) {
      return {
        dark: false,
        style: 'indigo',
        headerBg: '#EEF1F8',
        sheetBg: '#FAFBFD',
        statusText: '#1F2430',
        headerText: '#141926',
        headerIcon: '#333A4D',
        timestampText: '#646C7E',
        serviceText: '#555E70',
        outgoingBg: '#2B5CE6',
        outgoingText: '#FFFFFF',
        incomingBg: '#E8ECF4',
        incomingText: '#141926',
        incomingLink: '#2B5CE6',
        danger: '#D93025',
        composerBg: '#ECEFF6',
        composerPlaceholder: '#666E80',
        composerIcon: '#454C5E',
        actionBtnBg: '#D8DDF5',
        actionBtnIcon: '#232B52',
        menuDot: '#EF5B64',
        avatarFg: '#FFFFFF',
        defaultAvatarBg: '#EE6358',
      };
    }
    return {
      dark: true,
      style: 'indigo',
      headerBg: '#1B1C22',
      sheetBg: '#111318',
      statusText: '#E2E4EC',
      headerText: '#ECEEF5',
      headerIcon: '#DDE0EA',
      timestampText: '#A4A9B6',
      serviceText: '#B7BCC8',
      outgoingBg: '#B0C6FF',
      outgoingText: '#0D1B38',
      incomingBg: '#1E2028',
      incomingText: '#E4E7F0',
      incomingLink: '#96B4FF',
      danger: '#F26B6B',
      composerBg: '#1D1F26',
      composerPlaceholder: '#C1C5D1',
      composerIcon: '#C4C8D4',
      actionBtnBg: '#413E59',
      actionBtnIcon: '#DAD7F0',
      menuDot: '#EF6270',
      avatarFg: '#191B22',
      defaultAvatarBg: '#EE6358',
    };
  }

  // Default: 'teal' (Mẫu 1 — Xanh ngọc)
  if (!dark) {
    return {
      dark: false,
      style: 'teal',
      headerBg: '#E9F5F2',
      sheetBg: '#F6FBFA',
      statusText: '#142B27',
      headerText: '#0E2420',
      headerIcon: '#27443F',
      timestampText: '#56716C',
      serviceText: '#496560',
      outgoingBg: '#006A60',
      outgoingText: '#FFFFFF',
      incomingBg: '#E1EFEC',
      incomingText: '#0E2420',
      incomingLink: '#006A60',
      danger: '#D93025',
      composerBg: '#E5F2EF',
      composerPlaceholder: '#57726D',
      composerIcon: '#33534D',
      actionBtnBg: '#BCECE4',
      actionBtnIcon: '#003731',
      menuDot: '#EF5350',
      avatarFg: '#FFFFFF',
      defaultAvatarBg: '#F26494',
    };
  }
  return {
    dark: true,
    style: 'teal',
    headerBg: '#0A221E',
    sheetBg: '#061B17',
    statusText: '#DCE8E5',
    headerText: '#E4EFEA',
    headerIcon: '#D3E4E0',
    timestampText: '#9BB5B0',
    serviceText: '#B9CFCA',
    outgoingBg: '#B5F5EC',
    outgoingText: '#00201D',
    incomingBg: '#0E2D28',
    incomingText: '#DBEBE8',
    incomingLink: '#7FE6D8',
    danger: '#F26B6B',
    composerBg: '#0D2925',
    composerPlaceholder: '#9DB6B1',
    composerIcon: '#B9CFCA',
    actionBtnBg: '#23524B',
    actionBtnIcon: '#BCECE4',
    menuDot: '#EF5350',
    avatarFg: '#141718',
    defaultAvatarBg: '#F26494',
  };
}

function drawCustomRoundedRectPath(ctx, x, y, w, h, tl, tr, br, bl) {
  const maxR = Math.min(w / 2, h / 2);
  const rTL = Math.min(tl, maxR);
  const rTR = Math.min(tr, maxR);
  const rBR = Math.min(br, maxR);
  const rBL = Math.min(bl, maxR);
  ctx.beginPath();
  ctx.moveTo(x + rTL, y);
  ctx.lineTo(x + w - rTR, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rTR);
  ctx.lineTo(x + w, y + h - rBR);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rBR, y + h);
  ctx.lineTo(x + rBL, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rBL);
  ctx.lineTo(x, y + rTL);
  ctx.quadraticCurveTo(x, y, x + rTL, y);
  ctx.closePath();
}

function truncateCanvasText(ctx, text, maxWidth) {
  if (!text) return '';
  if (ctx.measureText(text).width <= maxWidth) return text;
  const ell = '…';
  const ellW = ctx.measureText(ell).width;
  let out = text;
  while (out.length > 0 && ctx.measureText(out).width + ellW > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out.trimEnd()}${ell}`;
}

function drawAndroidStatusBar(ctx, state, palette) {
  ctx.save();
  const midY = 17;

  // Left: Time + optional 144Hz badge
  ctx.fillStyle = palette.statusText;
  ctx.font = `500 13.5px ${ANDROID_FONT_STACK}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const timeText = state.statusTime || '19:37';
  ctx.fillText(timeText, 18, midY);

  if (state.androidShow144Hz) {
    const timeW = ctx.measureText(timeText).width;
    const hzX = 18 + timeW + 6;
    ctx.save();
    ctx.fillStyle = palette.statusText;
    ctx.globalAlpha = 0.88;
    ctx.font = `italic 700 11px ${ANDROID_FONT_STACK}`;
    ctx.fillText('144', hzX, midY + 0.3);
    const numW = ctx.measureText('144').width;
    ctx.font = `700 5.5px ${ANDROID_FONT_STACK}`;
    ctx.fillText('HZ', hzX + numW + 1, midY + 2.2);
    ctx.restore();
  }

  // Right cluster drawn from right edge inward
  let cursorX = PHONE_BASE_WIDTH - 16;

  // 1. Battery pill
  const batW = 24;
  const batH = 12.5;
  const nubW = 2;
  const batX = cursorX - nubW - batW;
  const batY = midY - batH / 2;
  const pct = clampInt(state.battery, 0, 100, 67);

  if (state.batteryMode === 'low-power' || state.batteryMode === 'charging' || pct <= 20) {
    const fillCol =
      state.batteryMode === 'charging'
        ? '#34C759'
        : state.batteryMode === 'low-power'
          ? '#F5B731'
          : '#F25555';
    const numCol = state.batteryMode === 'low-power' ? '#121417' : '#FFFFFF';
    drawRoundedRectPath(ctx, batX, batY, batW, batH, 3);
    ctx.fillStyle = palette.dark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.16)';
    ctx.fill();
    ctx.save();
    drawRoundedRectPath(ctx, batX, batY, batW, batH, 3);
    ctx.clip();
    ctx.fillStyle = fillCol;
    ctx.fillRect(batX, batY, Math.max(4, Math.round((batW * pct) / 100)), batH);
    ctx.restore();
    ctx.fillStyle = numCol;
  } else if (palette.style === 'indigo') {
    // Indigo sample: filled light-gray bar with dark percentage number
    drawRoundedRectPath(ctx, batX, batY, batW, batH, 3);
    ctx.fillStyle = palette.dark ? 'rgba(255,255,255,0.26)' : 'rgba(0,0,0,0.16)';
    ctx.fill();
    ctx.save();
    drawRoundedRectPath(ctx, batX, batY, batW, batH, 3);
    ctx.clip();
    ctx.fillStyle = palette.dark ? '#D6D9E2' : '#232836';
    ctx.fillRect(batX, batY, Math.max(5, Math.round((batW * pct) / 100)), batH);
    ctx.restore();
    ctx.fillStyle = palette.dark ? '#111318' : '#FFFFFF';
  } else {
    // Teal sample: clean outlined rounded battery with number inside
    drawRoundedRectPath(ctx, batX, batY, batW, batH, 3);
    ctx.strokeStyle = palette.statusText;
    ctx.globalAlpha = 0.86;
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = palette.statusText;
  }

  // Battery nub
  ctx.save();
  ctx.fillStyle = palette.statusText;
  ctx.globalAlpha = 0.72;
  drawRoundedRectPath(ctx, batX + batW + 0.8, batY + 3.8, 1.8, batH - 7.6, 0.9);
  ctx.fill();
  ctx.restore();

  // Battery percentage text
  ctx.font = `700 8.8px ${ANDROID_FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(pct), batX + batW / 2, midY + 0.5);

  cursorX = batX - 7;

  // 2. Signal bars (4 slim ascending bars)
  const bars = clampInt(state.signalBars, 0, 4, 4);
  const barHeights = [4, 6.2, 8.6, 11];
  const barW = 2.3;
  const barGap = 1.6;
  const sigBaseY = midY + 5.5;
  const sigTotalW = 4 * barW + 3 * barGap;
  for (let i = 0; i < 4; i++) {
    const bx = cursorX - sigTotalW + i * (barW + barGap);
    const bh = barHeights[i];
    drawRoundedRectPath(ctx, bx, sigBaseY - bh, barW, bh, 0.9);
    ctx.fillStyle = palette.statusText;
    ctx.globalAlpha = i < bars ? 0.92 : 0.25;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  cursorX -= sigTotalW + 7;

  // 3. VoLTE indicator
  if (state.androidShowVoLte) {
    ctx.fillStyle = palette.statusText;
    ctx.globalAlpha = 0.88;
    if (palette.style === 'indigo') {
      ctx.textAlign = 'right';
      ctx.font = `700 6.5px ${ANDROID_FONT_STACK}`;
      ctx.fillText('Vo', cursorX - 2, midY - 2.6);
      ctx.fillText('LTE', cursorX, midY + 3.6);
      cursorX -= 18;
    } else {
      ctx.textAlign = 'right';
      ctx.font = `600 9.5px ${ANDROID_FONT_STACK}`;
      ctx.fillText('VoLTE', cursorX, midY + 0.4);
      cursorX -= ctx.measureText('VoLTE').width + 7;
    }
    ctx.globalAlpha = 1;
  }

  // 4. Network (Wi-Fi or 5G/4G/LTE)
  if (state.networkType === 'wifi') {
    const cx = cursorX - 7;
    const cy = midY + 5.2;
    ctx.strokeStyle = palette.statusText;
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.45;
    for (const r of [8.8, 5.9, 3.2]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI * 0.77, -Math.PI * 0.23);
      ctx.stroke();
    }
    ctx.fillStyle = palette.statusText;
    ctx.beginPath();
    ctx.arc(cx, cy - 0.5, 1.15, 0, Math.PI * 2);
    ctx.fill();
    cursorX -= 19;
  } else {
    ctx.fillStyle = palette.statusText;
    ctx.font = `700 10px ${ANDROID_FONT_STACK}`;
    ctx.textAlign = 'right';
    ctx.fillText(state.networkType, cursorX, midY + 0.5);
    cursorX -= ctx.measureText(state.networkType).width + 7;
  }

  // 5. Net speed (e.g. '4.27 KB/s')
  const netSpeed = String(state.androidNetSpeed || '').trim();
  if (netSpeed) {
    const parts = netSpeed.split(/\s+/);
    const topStr = parts[0] || netSpeed;
    const botStr = parts.slice(1).join(' ');
    ctx.fillStyle = palette.statusText;
    ctx.globalAlpha = 0.85;
    ctx.textAlign = 'right';
    if (botStr) {
      ctx.font = `600 7.4px ${ANDROID_FONT_STACK}`;
      ctx.fillText(topStr, cursorX, midY - 2.6);
      ctx.font = `600 6.5px ${ANDROID_FONT_STACK}`;
      ctx.fillText(botStr, cursorX, midY + 3.8);
      const speedW = Math.max(ctx.measureText(topStr).width, ctx.measureText(botStr).width);
      cursorX -= speedW + 7;
    } else {
      ctx.font = `600 8px ${ANDROID_FONT_STACK}`;
      ctx.fillText(topStr, cursorX, midY + 0.5);
      cursorX -= ctx.measureText(topStr).width + 7;
    }
    ctx.globalAlpha = 1;
  }

  // 6. Optional Alarm icon
  if (state.androidShowAlarm) {
    const ax = cursorX - 6;
    const ay = midY + 0.4;
    ctx.strokeStyle = palette.statusText;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(ax, ay, 4.4, 0, Math.PI * 2);
    ctx.stroke();
    // Hands
    ctx.beginPath();
    ctx.moveTo(ax, ay - 2.3);
    ctx.lineTo(ax, ay + 0.3);
    ctx.lineTo(ax + 1.8, ay + 1.3);
    ctx.stroke();
    // Top bells
    ctx.beginPath();
    ctx.moveTo(ax - 4.4, ay - 3.6);
    ctx.lineTo(ax - 2.6, ay - 5.1);
    ctx.moveTo(ax + 4.4, ay - 3.6);
    ctx.lineTo(ax + 2.6, ay - 5.1);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

async function drawAndroidHeader(ctx, state, palette) {
  ctx.save();
  const cy = 60;

  // Back arrow '←'
  ctx.strokeStyle = palette.headerIcon;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(35, cy);
  ctx.lineTo(19, cy);
  ctx.moveTo(25.5, cy - 6.5);
  ctx.lineTo(19, cy);
  ctx.lineTo(25.5, cy + 6.5);
  ctx.stroke();

  // Avatar circle (38x38)
  const avCx = 66;
  const avR = 19;
  const avatarBg = state.androidAvatarColor || palette.defaultAvatarBg;

  ctx.save();
  ctx.beginPath();
  ctx.arc(avCx, cy, avR, 0, Math.PI * 2);
  ctx.clip();

  if (state.avatarMode === 'image' && state.avatarImage) {
    try {
      const img = await loadImageElement(state.avatarImage);
      const scale = Math.max((avR * 2) / img.width, (avR * 2) / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, avCx - dw / 2, cy - dh / 2, dw, dh);
    } catch {
      drawAndroidAvatarFill(ctx, avCx, cy, avR, avatarBg, state, palette);
    }
  } else {
    drawAndroidAvatarFill(ctx, avCx, cy, avR, avatarBg, state, palette);
  }
  ctx.restore();

  // Contact name / phone number
  const contactLabel = (state.phoneNumber || '0867 461 524').trim();
  ctx.fillStyle = palette.headerText;
  ctx.font = `400 18.5px ${ANDROID_FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const displayLabel = truncateCanvasText(ctx, contactLabel, 198);
  ctx.fillText(displayLabel, 96, cy + 0.5);

  // Right icon 1: Phone handset (filled Material icon)
  ctx.save();
  ctx.translate(310, cy - 10);
  ctx.scale(20 / 24, 20 / 24);
  ctx.fillStyle = palette.headerIcon;
  const phonePath = new Path2D(
    'M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z'
  );
  ctx.fill(phonePath);
  ctx.restore();

  // Right icon 2: Three vertical dots menu '⋮'
  const dotX = 362;
  ctx.fillStyle = palette.headerIcon;
  for (const dy of [-6.5, 0, 6.5]) {
    ctx.beginPath();
    ctx.arc(dotX, cy + dy, 1.85, 0, Math.PI * 2);
    ctx.fill();
  }

  // Notification dot on menu
  if (state.androidShowMenuDot) {
    ctx.fillStyle = palette.menuDot;
    ctx.beginPath();
    ctx.arc(dotX + 6.5, cy - 9.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawAndroidAvatarFill(ctx, cx, cy, r, bg, state, palette) {
  ctx.fillStyle = bg;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  if (state.avatarMode === 'initials') {
    const ch = getContactInitial(state.phoneNumber, state.avatarInitials);
    ctx.fillStyle = palette.avatarFg;
    ctx.font = `500 18.5px ${ANDROID_FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, cx, cy + 1);
    return;
  }

  // Material person silhouette inside colored circle (matches Mẫu 2)
  ctx.fillStyle = palette.avatarFg;
  ctx.beginPath();
  ctx.arc(cx, cy - 4.2, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(cx, cy + 12.2, 11.4, 8.6, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(cx + 11.4, cy + 15);
  ctx.lineTo(cx - 11.4, cy + 15);
  ctx.closePath();
  ctx.fill();
}

function drawAndroidComposerBar(ctx, state, palette, totalHeight) {
  ctx.save();
  const barY = totalHeight - (state.showHomeIndicator ? 70 : 58);
  const pillH = 46;
  const btnD = 46;
  const gap = 8;
  const sidePad = 12;

  // Input pill
  const pillX = sidePad;
  const pillW = PHONE_BASE_WIDTH - sidePad * 2 - btnD - gap;
  drawRoundedRectPath(ctx, pillX, barY, pillW, pillH, pillH / 2);
  ctx.fillStyle = palette.composerBg;
  ctx.fill();

  const midY = barY + pillH / 2;

  // Left icon: Circle '+' with top-right sparkle (Google Messages)
  const plusCx = pillX + 23;
  ctx.strokeStyle = palette.composerIcon;
  ctx.lineWidth = 1.65;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(plusCx, midY, 9.2, -0.35, Math.PI * 1.42);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(plusCx - 4.2, midY);
  ctx.lineTo(plusCx + 4.2, midY);
  ctx.moveTo(plusCx, midY - 4.2);
  ctx.lineTo(plusCx, midY + 4.2);
  ctx.stroke();

  // Tiny 4-point sparkle at top-right of '+' circle
  const spX = plusCx + 7.2;
  const spY = midY - 7.2;
  ctx.fillStyle = palette.composerIcon;
  ctx.beginPath();
  ctx.moveTo(spX, spY - 3.6);
  ctx.quadraticCurveTo(spX, spY, spX + 3.6, spY);
  ctx.quadraticCurveTo(spX, spY, spX, spY + 3.6);
  ctx.quadraticCurveTo(spX, spY, spX - 3.6, spY);
  ctx.quadraticCurveTo(spX, spY, spX, spY - 3.6);
  ctx.fill();

  // Placeholder text
  ctx.fillStyle = palette.composerPlaceholder;
  ctx.font = `400 15.5px ${ANDROID_FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const placeholder = (state.composerPlaceholder || 'Tin nhắn văn bản').trim();
  const displayPlaceholder = truncateCanvasText(ctx, placeholder, pillW - 122);
  ctx.fillText(displayPlaceholder, pillX + 44, midY + 0.5);

  // Right icon 1 inside pill: Smiley emoji outline
  const emojiCx = pillX + pillW - 56;
  ctx.strokeStyle = palette.composerIcon;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(emojiCx, midY, 8.8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = palette.composerIcon;
  ctx.beginPath();
  ctx.arc(emojiCx - 3, midY - 2, 1.15, 0, Math.PI * 2);
  ctx.arc(emojiCx + 3, midY - 2, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(emojiCx, midY + 0.4, 4.5, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();

  // Right icon 2 inside pill: Gallery image outline
  const galX = pillX + pillW - 31;
  const galY = midY - 7.5;
  drawRoundedRectPath(ctx, galX, galY, 16.5, 15, 2.5);
  ctx.strokeStyle = palette.composerIcon;
  ctx.lineWidth = 1.55;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(galX + 2.5, galY + 12.2);
  ctx.lineTo(galX + 6.4, galY + 7.6);
  ctx.lineTo(galX + 9.2, galY + 10.6);
  ctx.lineTo(galX + 11.6, galY + 8.2);
  ctx.lineTo(galX + 14.2, galY + 12.2);
  ctx.stroke();
  ctx.fillStyle = palette.composerIcon;
  ctx.beginPath();
  ctx.arc(galX + 5.2, galY + 4.8, 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Right circular action button (Waveform in Mẫu 1, Microphone in Mẫu 2)
  const btnCx = PHONE_BASE_WIDTH - sidePad - btnD / 2;
  ctx.fillStyle = palette.actionBtnBg;
  ctx.beginPath();
  ctx.arc(btnCx, midY, btnD / 2, 0, Math.PI * 2);
  ctx.fill();

  if (state.androidActionIcon === 'mic') {
    // Material Microphone outline
    ctx.strokeStyle = palette.actionBtnIcon;
    ctx.lineWidth = 1.75;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    drawRoundedRectPath(ctx, btnCx - 3.6, midY - 9, 7.2, 11.2, 3.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(btnCx, midY - 1.2, 6.6, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(btnCx, midY + 5.4);
    ctx.lineTo(btnCx, midY + 9);
    ctx.moveTo(btnCx - 3.6, midY + 9);
    ctx.lineTo(btnCx + 3.6, midY + 9);
    ctx.stroke();
  } else {
    // 5-bar voice waveform (Mẫu 1)
    const waveHeights = [4.5, 11, 16, 11, 4.5];
    ctx.strokeStyle = palette.actionBtnIcon;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    waveHeights.forEach((h, idx) => {
      const wx = btnCx + (idx - 2) * 4.4;
      ctx.beginPath();
      ctx.moveTo(wx, midY - h / 2);
      ctx.lineTo(wx, midY + h / 2);
      ctx.stroke();
    });
  }

  // Optional Android gesture bar
  if (state.showHomeIndicator) {
    const indW = 108;
    const indH = 4;
    drawRoundedRectPath(
      ctx,
      (PHONE_BASE_WIDTH - indW) / 2,
      totalHeight - 10,
      indW,
      indH,
      2
    );
    ctx.fillStyle = palette.statusText;
    ctx.globalAlpha = 0.72;
    ctx.fill();
  }

  ctx.restore();
}

async function renderAndroidSmsToCanvas(state, { scale = 3 } = {}) {
  const palette = getAndroidPalette(state.androidStyle, state.phoneTheme);

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  mctx.font = `400 16px ${ANDROID_FONT_STACK}`;

  const bubblePadX = 16;
  const bubblePadY = 11;
  const lineHeight = 22.5;
  const maxBubbleTextW = 262;
  const serviceText = (state.serviceLabel || '').trim();
  const messages = state.messages || [];

  // Pre-compute relative vertical positions starting from y = 0
  let relY = 0;
  let serviceRelY = null;
  const laidOut = [];

  if (messages.length === 0 && serviceText) {
    serviceRelY = 10;
    relY = 30;
  }

  messages.forEach((msg, index) => {
    const ts = (msg.timestamp || '').trim();
    let tsRelY = null;
    if (ts) {
      if (index > 0) relY += 16;
      tsRelY = relY + 7;
      relY += 22;
    }

    // Place service label right below first message's timestamp (matches Image 1)
    if (index === 0 && serviceText) {
      if (ts) relY += 8;
      serviceRelY = relY + 7;
      relY += 24;
    }

    const isFailed = msg.side === 'outgoing' && msg.status === 'failed';
    const availableTextW = isFailed ? 228 : maxBubbleTextW;
    const textLayout = layoutMessageText(
      mctx,
      msg.text || ' ',
      availableTextW,
      Boolean(state.autoUnderlineNumbers)
    );

    const bubbleW = Math.max(48, Math.ceil(textLayout.maxLineWidth + bubblePadX * 2));
    const bubbleH = Math.max(40, Math.ceil(textLayout.lines.length * lineHeight + bubblePadY * 2));
    const bubbleRelY = relY;
    const rightMargin = isFailed ? 44 : 12;
    const bubbleX =
      msg.side === 'outgoing' ? PHONE_BASE_WIDTH - rightMargin - bubbleW : 12;

    const statusText = getStatusCaption(msg);
    const prev = messages[index - 1];
    const next = messages[index + 1];
    const groupedWithPrev = Boolean(
      prev &&
        prev.side === msg.side &&
        !ts &&
        (!prev.status || prev.status === 'none')
    );
    const groupedWithNext = Boolean(
      next &&
        next.side === msg.side &&
        !(next.timestamp || '').trim() &&
        (!msg.status || msg.status === 'none')
    );

    laidOut.push({
      msg,
      ts,
      tsRelY,
      bubbleX,
      bubbleRelY,
      bubbleW,
      bubbleH,
      textLayout,
      isFailed,
      statusText,
      groupedWithPrev,
      groupedWithNext,
    });

    relY += bubbleH;
    if (statusText) {
      relY += 20;
    } else if (groupedWithNext) {
      relY += 3;
    } else {
      relY += 12;
    }
  });

  const contentHeight = Math.max(relY, 20);
  const sheetTop = 88;
  const composerReserve = state.showHomeIndicator ? 78 : 66;
  const totalHeight = Math.max(
    PHONE_BASE_HEIGHT,
    Math.ceil(sheetTop + 20 + contentHeight + composerReserve + 10)
  );

  // Bottom-anchored messages inside Android chat sheet (matches both screenshots)
  const startY = Math.max(sheetTop + 18, totalHeight - composerReserve - 6 - contentHeight);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(PHONE_BASE_WIDTH * scale);
  canvas.height = Math.round(totalHeight * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Outer header/chrome background
  ctx.fillStyle = palette.headerBg;
  ctx.fillRect(0, 0, PHONE_BASE_WIDTH, totalHeight);

  // Draw Status Bar & Header
  drawAndroidStatusBar(ctx, state, palette);
  await drawAndroidHeader(ctx, state, palette);

  // Rounded-top Chat Sheet container
  drawCustomRoundedRectPath(
    ctx,
    0,
    sheetTop,
    PHONE_BASE_WIDTH,
    totalHeight - sheetTop,
    22,
    22,
    0,
    0
  );
  ctx.fillStyle = palette.sheetBg;
  ctx.fill();

  // Service label ('Đang nhắn tin với ... (SMS/MMS)')
  if (serviceText && serviceRelY !== null) {
    ctx.save();
    ctx.fillStyle = palette.serviceText;
    ctx.font = `400 12px ${ANDROID_FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(serviceText, PHONE_BASE_WIDTH / 2, startY + serviceRelY);
    ctx.restore();
  }

  // Draw Messages
  for (const item of laidOut) {
    if (item.ts && item.tsRelY !== null) {
      ctx.save();
      ctx.fillStyle = palette.timestampText;
      ctx.font = `400 12px ${ANDROID_FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.ts, PHONE_BASE_WIDTH / 2, startY + item.tsRelY);
      ctx.restore();
    }

    const bubbleY = startY + item.bubbleRelY;
    const isOut = item.msg.side === 'outgoing';
    const bubbleColor = isOut ? palette.outgoingBg : palette.incomingBg;
    const textColor = isOut ? palette.outgoingText : palette.incomingText;

    const rOuter = 20;
    const rInner = 6;
    const tl = !isOut && item.groupedWithPrev ? rInner : rOuter;
    const tr = isOut && item.groupedWithPrev ? rInner : rOuter;
    const br = isOut && item.groupedWithNext ? rInner : rOuter;
    const bl = !isOut && item.groupedWithNext ? rInner : rOuter;

    drawCustomRoundedRectPath(
      ctx,
      item.bubbleX,
      bubbleY,
      item.bubbleW,
      item.bubbleH,
      tl,
      tr,
      br,
      bl
    );
    ctx.fillStyle = bubbleColor;
    ctx.fill();

    // Draw lines of text with optional underlines
    ctx.save();
    ctx.font = `400 16px ${ANDROID_FONT_STACK}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    item.textLayout.lines.forEach((lineRuns, lineIdx) => {
      let x = item.bubbleX + bubblePadX;
      const y = bubbleY + bubblePadY + lineIdx * lineHeight;
      for (const run of lineRuns) {
        const isIncomingLink = !isOut && run.underline;
        ctx.fillStyle = isIncomingLink ? palette.incomingLink : textColor;
        ctx.fillText(run.text, x, y);
        if (run.underline && run.width > 0) {
          ctx.strokeStyle = isIncomingLink ? palette.incomingLink : textColor;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(x, y + 18.2);
          ctx.lineTo(x + run.width, y + 18.2);
          ctx.stroke();
        }
        x += run.width;
      }
    });
    ctx.restore();

    if (item.isFailed) {
      drawErrorExclamation(
        ctx,
        PHONE_BASE_WIDTH - 22,
        bubbleY + item.bubbleH / 2,
        palette.danger
      );
    }

    if (item.statusText) {
      ctx.save();
      ctx.fillStyle = item.isFailed ? palette.danger : palette.timestampText;
      ctx.font = `500 11px ${ANDROID_FONT_STACK}`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(
        item.statusText,
        item.bubbleX + item.bubbleW + (item.isFailed ? 12 : -4),
        bubbleY + item.bubbleH + 4
      );
      ctx.restore();
    }
  }

  // Bottom Android Composer Bar
  drawAndroidComposerBar(ctx, state, palette, totalHeight);

  return canvas;
}

export async function renderSmsScreenToCanvas(state, { scale = 3 } = {}) {
  if (state?.platform === 'android') {
    return renderAndroidSmsToCanvas(state, { scale });
  }
  const palette = getPalette(state.phoneTheme, state.channel);

  // Offscreen measure context
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  mctx.font = `400 16px ${IOS_FONT_STACK}`;

  const bubblePadX = 14;
  const bubblePadY = 10;
  const lineHeight = 21.5;
  const maxBubbleTextW = 228; // fits cleanly with room for red (!) on failed messages

  // Pre-compute layout of all messages to determine total canvas height
  let cursorY = 174;
  const serviceText = (state.serviceLabel || '').trim();
  const serviceY = cursorY;
  if (serviceText) {
    cursorY += 16;
  }

  const laidOut = [];
  const messages = state.messages || [];

  messages.forEach((msg, index) => {
    const ts = (msg.timestamp || '').trim();
    let tsY = null;
    if (ts) {
      if (index > 0) cursorY += 10;
      tsY = cursorY;
      cursorY += 18;
    } else if (index === 0 && serviceText) {
      cursorY += 8;
    }

    const availableTextW =
      msg.side === 'outgoing' && msg.status === 'failed' ? 204 : maxBubbleTextW;
    const textLayout = layoutMessageText(
      mctx,
      msg.text || ' ',
      availableTextW,
      Boolean(state.autoUnderlineNumbers)
    );

    const bubbleW = Math.max(46, Math.ceil(textLayout.maxLineWidth + bubblePadX * 2));
    const bubbleH = Math.max(38, Math.ceil(textLayout.lines.length * lineHeight + bubblePadY * 2));
    const bubbleY = cursorY;
    const isFailed = msg.side === 'outgoing' && msg.status === 'failed';
    const rightMargin = isFailed ? 46 : 16;
    const bubbleX =
      msg.side === 'outgoing' ? PHONE_BASE_WIDTH - rightMargin - bubbleW : 16;

    const statusText = getStatusCaption(msg);
    const tail = isTailMessage(messages, index);

    laidOut.push({
      msg,
      ts,
      tsY,
      bubbleX,
      bubbleY,
      bubbleW,
      bubbleH,
      textLayout,
      isFailed,
      statusText,
      tail,
    });

    cursorY += bubbleH;
    if (statusText) {
      cursorY += 20;
    } else {
      const next = messages[index + 1];
      cursorY += next && next.side === msg.side && !next.timestamp?.trim() ? 4 : 10;
    }
  });

  const composerReserve = state.showHomeIndicator ? 96 : 82;
  const totalHeight = Math.max(PHONE_BASE_HEIGHT, Math.ceil(cursorY + composerReserve));

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(PHONE_BASE_WIDTH * scale);
  canvas.height = Math.round(totalHeight * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Fill background
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, PHONE_BASE_WIDTH, totalHeight);

  // Draw Status Bar & Header
  drawStatusBar(ctx, state, palette);
  await drawHeader(ctx, state, palette);

  // Service label ('Tin nhắn văn bản • SMS')
  if (serviceText) {
    ctx.save();
    ctx.fillStyle = palette.textMuted;
    ctx.font = `500 11.5px ${IOS_FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(serviceText, PHONE_BASE_WIDTH / 2, serviceY);
    ctx.restore();
  }

  // Draw messages
  for (const item of laidOut) {
    if (item.ts && item.tsY !== null) {
      ctx.save();
      ctx.fillStyle = palette.textMuted;
      ctx.font = `500 11.5px ${IOS_FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.ts, PHONE_BASE_WIDTH / 2, item.tsY);
      ctx.restore();
    }

    const bubbleColor =
      item.msg.side === 'outgoing' ? palette.outgoingBg : palette.incomingBg;
    const textColor =
      item.msg.side === 'outgoing' ? palette.outgoingText : palette.incomingText;

    // Bubble tail first so main rounded rect seamlessly merges with it
    if (item.tail) {
      drawBubbleTail(
        ctx,
        item.bubbleX,
        item.bubbleY,
        item.bubbleW,
        item.bubbleH,
        item.msg.side,
        bubbleColor
      );
    }

    drawRoundedRectPath(
      ctx,
      item.bubbleX,
      item.bubbleY,
      item.bubbleW,
      item.bubbleH,
      20
    );
    ctx.fillStyle = bubbleColor;
    ctx.fill();

    // Draw lines of text with optional underlines
    ctx.save();
    ctx.font = `400 16px ${IOS_FONT_STACK}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    item.textLayout.lines.forEach((lineRuns, lineIdx) => {
      let x = item.bubbleX + bubblePadX;
      const y = item.bubbleY + bubblePadY + lineIdx * lineHeight;
      for (const run of lineRuns) {
        const isIncomingLink = item.msg.side === 'incoming' && run.underline;
        ctx.fillStyle = isIncomingLink ? palette.incomingLink : textColor;
        ctx.fillText(run.text, x, y);
        if (run.underline && run.width > 0) {
          ctx.strokeStyle = isIncomingLink ? palette.incomingLink : textColor;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, y + 17.5);
          ctx.lineTo(x + run.width, y + 17.5);
          ctx.stroke();
        }
        x += run.width;
      }
    });
    ctx.restore();

    // Failed icon '(!)' to the right
    if (item.isFailed) {
      drawErrorExclamation(
        ctx,
        PHONE_BASE_WIDTH - 24,
        item.bubbleY + item.bubbleH / 2,
        palette.danger
      );
    }

    // Delivery status caption below outgoing bubble
    if (item.statusText) {
      ctx.save();
      ctx.fillStyle = item.isFailed ? palette.danger : palette.textMuted;
      ctx.font = `500 11.5px ${IOS_FONT_STACK}`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(
        item.statusText,
        item.bubbleX + item.bubbleW + (item.isFailed ? 14 : -2),
        item.bubbleY + item.bubbleH + 5
      );
      ctx.restore();
    }
  }

  // Bottom composer bar
  drawComposerBar(ctx, state, palette, totalHeight);

  return canvas;
}

export async function exportSmsPngDataUrl(state, options = { scale: 3 }) {
  const canvas = await renderSmsScreenToCanvas(state, options);
  return canvas.toDataURL('image/png');
}

export async function exportSmsPngBlob(state, options = { scale: 3 }) {
  const canvas = await renderSmsScreenToCanvas(state, options);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Không thể tạo ảnh PNG.'));
    }, 'image/png');
  });
}

export function triggerDownloadDataUrl(dataUrl, fileName) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
