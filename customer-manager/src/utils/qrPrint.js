import QRCode from 'qrcode';

/**
 * Chuẩn khổ giấy ISO 216 từ A4 đến A9 (đơn vị: mm)
 * Mỗi khổ kế tiếp bằng chính xác 1/2 diện tích khổ trước, nên xếp lưới lên A4 vừa khít theo đúng kích thước thật.
 */
export const PAPER_FORMATS = [
  {
    id: 'A4',
    label: 'A4',
    name: 'Toàn trang A4',
    widthMm: 210,
    heightMm: 297,
    sheetCols: 1,
    sheetRows: 1,
    sheetCellW: 210,
    sheetCellH: 297,
    sheetCellLandscape: false,
    paddingMm: 14,
    titlePt: 22,
    subtitlePt: 13,
    metaPt: 10,
    qrMaxMm: 156,
  },
  {
    id: 'A5',
    label: 'A5',
    name: 'Nửa tờ A4',
    widthMm: 148,
    heightMm: 210,
    sheetCols: 1,
    sheetRows: 2,
    sheetCellW: 210,
    sheetCellH: 148,
    sheetCellLandscape: true,
    paddingMm: 10,
    titlePt: 16,
    subtitlePt: 10.5,
    metaPt: 8.5,
    qrMaxMm: 112,
  },
  {
    id: 'A6',
    label: 'A6',
    name: 'Tem vận đơn',
    widthMm: 105,
    heightMm: 148,
    sheetCols: 2,
    sheetRows: 2,
    sheetCellW: 105,
    sheetCellH: 148,
    sheetCellLandscape: false,
    paddingMm: 7,
    titlePt: 13,
    subtitlePt: 9,
    metaPt: 7.5,
    qrMaxMm: 82,
  },
  {
    id: 'A7',
    label: 'A7',
    name: 'Tem kiện vừa',
    widthMm: 74,
    heightMm: 105,
    sheetCols: 2,
    sheetRows: 4,
    sheetCellW: 105,
    sheetCellH: 74,
    sheetCellLandscape: true,
    paddingMm: 5,
    titlePt: 10.5,
    subtitlePt: 7.5,
    metaPt: 6.5,
    qrMaxMm: 58,
  },
  {
    id: 'A8',
    label: 'A8',
    name: 'Tem nhãn nhỏ',
    widthMm: 52,
    heightMm: 74,
    sheetCols: 4,
    sheetRows: 4,
    sheetCellW: 52,
    sheetCellH: 74,
    sheetCellLandscape: false,
    paddingMm: 3.5,
    titlePt: 8.2,
    subtitlePt: 6.5,
    metaPt: 5.5,
    qrMaxMm: 42,
  },
  {
    id: 'A9',
    label: 'A9',
    name: 'Tem siêu nhỏ',
    widthMm: 37,
    heightMm: 52,
    sheetCols: 4,
    sheetRows: 8,
    sheetCellW: 52,
    sheetCellH: 37,
    sheetCellLandscape: true,
    paddingMm: 2.5,
    titlePt: 6.8,
    subtitlePt: 5.4,
    metaPt: 4.8,
    qrMaxMm: 30,
  },
];

export const PAPER_FORMAT_MAP = Object.fromEntries(PAPER_FORMATS.map((f) => [f.id, f]));

export const ERROR_LEVELS = [
  { id: 'L', label: 'L (7%)', desc: 'Nhỏ gọn, dễ quét khi nội dung dài' },
  { id: 'M', label: 'M (15%)', desc: 'Tiêu chuẩn, cân bằng tốt nhất' },
  { id: 'Q', label: 'Q (25%)', desc: 'Chống trầy xước tem vận đơn' },
  { id: 'H', label: 'H (30%)', desc: 'Độ bền quét cao nhất' },
];

export function getFormatSpec(formatId) {
  return PAPER_FORMAT_MAP[formatId] || PAPER_FORMAT_MAP.A6;
}

export function getPerSheetCount(formatId) {
  const fmt = getFormatSpec(formatId);
  return fmt.sheetCols * fmt.sheetRows;
}

export async function generateQrSvg(payload, { errorCorrectionLevel = 'M', margin = 2 } = {}) {
  if (!payload) return '';
  return QRCode.toString(payload, {
    type: 'svg',
    errorCorrectionLevel,
    margin,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });
}

export async function generateQrPngDataUrl(payload, { errorCorrectionLevel = 'M', width = 1024, margin = 2 } = {}) {
  if (!payload) return '';
  return QRCode.toDataURL(payload, {
    errorCorrectionLevel,
    width,
    margin,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });
}

export function downloadDataUrl(dataUrl, fileName) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function downloadSvgString(svgString, fileName) {
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    downloadDataUrl(url, fileName);
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function computeQrSizeMm({ cellW, cellH, paddingMm, hasText, isLandscape }) {
  const innerW = Math.max(10, cellW - paddingMm * 2);
  const innerH = Math.max(10, cellH - paddingMm * 2);
  if (!hasText) {
    return Number((Math.min(innerW, innerH) * 0.94).toFixed(2));
  }
  if (isLandscape) {
    return Number(Math.min(innerH * 0.92, innerW * 0.56).toFixed(2));
  }
  return Number(Math.min(innerW * 0.92, innerH * 0.68).toFixed(2));
}

function buildCellInnerHtml({ qrSvg, title, subtitle, showText, isLandscape, cellW, cellH, fmt }) {
  const cleanTitle = showText ? String(title || '').trim() : '';
  const cleanSub = showText ? String(subtitle || '').trim() : '';
  const hasText = Boolean(cleanTitle || cleanSub);
  const qrSizeMm = computeQrSizeMm({
    cellW,
    cellH,
    paddingMm: fmt.paddingMm,
    hasText,
    isLandscape,
  });

  const textBlock = hasText
    ? `<div class="qr-copy">
        ${cleanTitle ? `<div class="qr-title">${escapeHtml(cleanTitle)}</div>` : ''}
        ${cleanSub ? `<div class="qr-sub">${escapeHtml(cleanSub)}</div>` : ''}
      </div>`
    : '';

  const layoutClass = hasText
    ? isLandscape
      ? 'qr-cell-inner qr-cell-inner--row'
      : 'qr-cell-inner qr-cell-inner--col'
    : 'qr-cell-inner qr-cell-inner--solo';

  return `
    <div class="${layoutClass}" style="--pad:${fmt.paddingMm}mm;--title-pt:${fmt.titlePt}pt;--sub-pt:${fmt.subtitlePt}pt;--qr-size:${qrSizeMm}mm;">
      <div class="qr-svg-wrap">${qrSvg}</div>
      ${textBlock}
    </div>
  `;
}

/**
 * Xây dựng tài liệu HTML độc lập với @page chuẩn mm và in qua iframe ẩn
 * để không bị ảnh hưởng bởi Dark Mode hay thanh điều hướng của ứng dụng.
 */
export function buildPrintHtml({
  qrSvg,
  formatId = 'A6',
  printMode = 'sheet-a4', // 'sheet-a4' | 'exact'
  orientation = 'portrait', // 'portrait' | 'landscape' (chỉ áp dụng cho 'exact')
  copies = 4,
  title = '',
  subtitle = '',
  showText = true,
  showCutLines = true,
}) {
  const fmt = getFormatSpec(formatId);
  const safeCopies = Math.max(1, Math.min(200, Math.floor(Number(copies) || 1)));
  const effectiveMode = formatId === 'A4' ? 'exact' : printMode;

  let pageW = fmt.widthMm;
  let pageH = fmt.heightMm;
  let pagesHtml = '';

  if (effectiveMode === 'sheet-a4') {
    pageW = 210;
    pageH = 297;
    const perSheet = fmt.sheetCols * fmt.sheetRows;
    const totalSheets = Math.ceil(safeCopies / perSheet);
    const gridW = fmt.sheetCols * fmt.sheetCellW;
    const gridH = fmt.sheetRows * fmt.sheetCellH;

    const cellHtml = buildCellInnerHtml({
      qrSvg,
      title,
      subtitle,
      showText,
      isLandscape: fmt.sheetCellLandscape,
      cellW: fmt.sheetCellW,
      cellH: fmt.sheetCellH,
      fmt,
    });

    for (let s = 0; s < totalSheets; s++) {
      const remaining = safeCopies - s * perSheet;
      const countOnSheet = Math.min(perSheet, remaining);
      let cells = '';
      for (let i = 0; i < countOnSheet; i++) {
        cells += `<div class="sheet-cell${showCutLines ? ' sheet-cell--cut' : ''}">${cellHtml}</div>`;
      }
      pagesHtml += `
        <section class="print-page print-page--sheet">
          <div class="sheet-grid" style="width:${gridW}mm;height:${gridH}mm;grid-template-columns:repeat(${fmt.sheetCols},${fmt.sheetCellW}mm);grid-template-rows:repeat(${fmt.sheetRows},${fmt.sheetCellH}mm);">
            ${cells}
          </div>
        </section>
      `;
    }
  } else {
    const isLandscape = orientation === 'landscape';
    pageW = isLandscape ? fmt.heightMm : fmt.widthMm;
    pageH = isLandscape ? fmt.widthMm : fmt.heightMm;

    const cellHtml = buildCellInnerHtml({
      qrSvg,
      title,
      subtitle,
      showText,
      isLandscape,
      cellW: pageW,
      cellH: pageH,
      fmt,
    });

    for (let i = 0; i < safeCopies; i++) {
      pagesHtml += `
        <section class="print-page print-page--exact" style="width:${pageW}mm;height:${pageH}mm;">
          ${cellHtml}
        </section>
      `;
    }
  }

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <title>In mã QR (${escapeHtml(fmt.label)}) — The Nguyen</title>
  <style>
    @page {
      size: ${pageW}mm ${pageH}mm;
      margin: 0;
    }
    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #000000;
      font-family: 'Be Vietnam Pro', 'Segoe UI', system-ui, -apple-system, sans-serif;
    }
    .print-page {
      position: relative;
      background: #ffffff;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }
    .print-page:last-child {
      page-break-after: auto;
      break-after: auto;
    }
    .print-page--sheet {
      width: 210mm;
      height: 297mm;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .sheet-grid {
      display: grid;
      align-content: start;
      justify-content: start;
    }
    .sheet-cell {
      width: 100%;
      height: 100%;
      overflow: hidden;
      position: relative;
    }
    .sheet-cell--cut {
      outline: 0.25mm dashed #94a3b8;
      outline-offset: -0.125mm;
    }
    .print-page--exact {
      display: flex;
      align-items: stretch;
      justify-content: stretch;
    }
    .qr-cell-inner {
      width: 100%;
      height: 100%;
      padding: var(--pad);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: calc(var(--pad) * 0.65);
      overflow: hidden;
    }
    .qr-cell-inner--col {
      flex-direction: column;
      text-align: center;
    }
    .qr-cell-inner--row {
      flex-direction: row;
      text-align: left;
    }
    .qr-cell-inner--solo {
      flex-direction: column;
    }
    .qr-svg-wrap {
      flex: 0 0 auto;
      width: var(--qr-size);
      height: var(--qr-size);
      display: flex;
      align-items: center;
      justify-content: center;
      line-height: 0;
    }
    .qr-svg-wrap svg {
      width: 100%;
      height: 100%;
      display: block;
      shape-rendering: crispEdges;
    }
    .qr-copy {
      min-width: 0;
      max-width: 100%;
      display: flex;
      flex-direction: column;
      gap: 1.2mm;
      overflow: hidden;
    }
    .qr-title {
      font-size: var(--title-pt);
      font-weight: 700;
      line-height: 1.2;
      color: #000000;
      word-break: break-word;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .qr-sub {
      font-size: var(--sub-pt);
      font-weight: 500;
      line-height: 1.28;
      color: #334155;
      word-break: break-word;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  </style>
</head>
<body>
  ${pagesHtml}
</body>
</html>`;
}

export function printQrDocument(options) {
  const html = buildPrintHtml(options);
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 600);
  };

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    cleanup();
    throw new Error('Trình duyệt không hỗ trợ khung in nội tuyến.');
  }

  doc.open();
  doc.write(html);
  doc.close();

  const triggerPrint = () => {
    try {
      const win = iframe.contentWindow;
      if (!win) return;
      win.onafterprint = cleanup;
      win.focus();
      win.print();
    } finally {
      setTimeout(cleanup, 15000);
    }
  };

  // Chờ DOM iframe dựng xong SVG trước khi gọi print
  setTimeout(triggerPrint, 80);
}
