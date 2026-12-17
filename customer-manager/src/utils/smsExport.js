/**
 * SMS Mockup Helpers & High-DPI PNG Canvas Renderer
 * Shared between SmsBuilder live preview and PNG/clipboard export so both match 1:1.
 */

export const SMS_STORAGE_KEY = 'the-nguyen-sms-builder-v1';

export const PHONE_BASE_WIDTH = 390;
export const PHONE_BASE_HEIGHT = 844;

export const DEFAULT_SMS_STATE = {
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

export const SMS_TEMPLATES = [
  {
    id: 'jt-failed-contact',
    label: 'Bưu tá gọi không được',
    side: 'outgoing',
    status: 'failed',
    text: 'Bưu tá liên hệ chưa thành công đơn hàng {MVD} Mọi vấn đề phát sinh, bạn vui lòng liên hệ 19001088. J&T xin cảm ơn!',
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

export async function renderSmsScreenToCanvas(state, { scale = 3 } = {}) {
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
