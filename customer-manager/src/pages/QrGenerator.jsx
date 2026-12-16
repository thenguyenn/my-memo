import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../services/api';
import {
  clearQrHistory,
  formatBytes,
  loadQrHistory,
  prepareImageForUpload,
  pushQrHistory,
} from '../utils/qrMedia';
import {
  downloadDataUrl,
  downloadSvgString,
  ERROR_LEVELS,
  generateQrPngDataUrl,
  generateQrSvg,
  getFormatSpec,
  getPerSheetCount,
  PAPER_FORMATS,
  printQrDocument,
} from '../utils/qrPrint';
import {
  CheckCircleIcon,
  ClipboardIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  ImageIcon,
  PrinterIcon,
  QrCodeIcon,
  TrashIcon,
  TypeTextIcon,
  UploadCloudIcon,
} from '../components/Icons';

function getPreviewTypography(formatId, effectiveMode) {
  if (effectiveMode === 'exact') {
    return { titlePx: 14, subPx: 10, padPct: '8%' };
  }
  switch (formatId) {
    case 'A5':
      return { titlePx: 13, subPx: 9.5, padPct: '6%' };
    case 'A6':
      return { titlePx: 11, subPx: 8.5, padPct: '6%' };
    case 'A7':
      return { titlePx: 9.5, subPx: 7.5, padPct: '5.5%' };
    case 'A8':
      return { titlePx: 8, subPx: 6.5, padPct: '5%' };
    case 'A9':
      return { titlePx: 6.5, subPx: 5.5, padPct: '4.5%' };
    default:
      return { titlePx: 14, subPx: 10, padPct: '8%' };
  }
}

function PreviewCell({ qrSvg, title, subtitle, showText, isLandscape, typo }) {
  const cleanTitle = showText ? title.trim() : '';
  const cleanSub = showText ? subtitle.trim() : '';
  const hasText = Boolean(cleanTitle || cleanSub);

  const layoutCls = hasText
    ? isLandscape
      ? 'qr-pcell-inner qr-pcell-inner--row'
      : 'qr-pcell-inner qr-pcell-inner--col'
    : 'qr-pcell-inner qr-pcell-inner--solo';

  return (
    <div className={layoutCls} style={{ padding: typo.padPct }}>
      <div
        className="qr-pcell-svg"
        dangerouslySetInnerHTML={{ __html: qrSvg }}
      />
      {hasText && (
        <div className="qr-pcell-copy">
          {cleanTitle && (
            <div className="qr-pcell-title" style={{ fontSize: `${typo.titlePx}px` }}>
              {cleanTitle}
            </div>
          )}
          {cleanSub && (
            <div className="qr-pcell-sub" style={{ fontSize: `${typo.subPx}px` }}>
              {cleanSub}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function QrGenerator() {
  const [sourceMode, setSourceMode] = useState('text'); // 'text' | 'image'
  const [textInput, setTextInput] = useState('');

  // Image upload state
  const [imageState, setImageState] = useState(null);
  // { previewUrl, publicUrl, fileName, size, mimeType, compressed }
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Label & QR options
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [showText, setShowText] = useState(true);
  const [errorLevel, setErrorLevel] = useState('M');

  // Print options (A4 -> A9)
  const [formatId, setFormatId] = useState('A6');
  const [printMode, setPrintMode] = useState('sheet-a4'); // 'sheet-a4' | 'exact'
  const [orientation, setOrientation] = useState('portrait'); // 'portrait' | 'landscape'
  const [copies, setCopies] = useState(4);
  const [showCutLines, setShowCutLines] = useState(true);

  // Generated QR & feedback
  const [qrSvg, setQrSvg] = useState('');
  const [qrError, setQrError] = useState('');
  const [notice, setNotice] = useState(null); // { type: 'success' | 'error' | 'info', text }
  const [history, setHistory] = useState(() => loadQrHistory());

  const fileInputRef = useRef(null);
  const noticeTimerRef = useRef(null);

  const flashNotice = useCallback((type, text) => {
    setNotice({ type, text });
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 3800);
  }, []);

  useEffect(() => () => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
  }, []);

  const activePayload = useMemo(() => {
    if (sourceMode === 'image') return imageState?.publicUrl || '';
    return textInput.trim();
  }, [sourceMode, imageState, textInput]);

  // Generate vector SVG QR whenever payload or error level changes
  useEffect(() => {
    let cancelled = false;
    if (!activePayload) {
      setQrSvg('');
      setQrError('');
      return undefined;
    }

    if (activePayload.length > 2900) {
      setQrSvg('');
      setQrError('Nội dung vượt quá giới hạn tối đa của mã QR (~2.900 ký tự). Vui lòng rút gọn nội dung.');
      return undefined;
    }

    const timer = setTimeout(async () => {
      try {
        const svg = await generateQrSvg(activePayload, {
          errorCorrectionLevel: errorLevel,
          margin: 2,
        });
        if (!cancelled) {
          setQrSvg(svg);
          setQrError('');
        }
      } catch (err) {
        if (!cancelled) {
          setQrSvg('');
          setQrError(err?.message || 'Không thể tạo mã QR từ nội dung này.');
        }
      }
    }, 60);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activePayload, errorLevel]);

  const recordHistory = useCallback(
    (entry) => {
      const next = pushQrHistory({
        ...entry,
        createdAt: new Date().toISOString(),
      });
      setHistory(next);
    },
    []
  );

  // Handle JPG/PNG image selection, drag-drop, or clipboard paste
  const handleImageFile = useCallback(
    async (file, { fromPaste = false } = {}) => {
      if (!file) return;
      setSourceMode('image');
      setUploading(true);
      setQrError('');

      try {
        const prepared = await prepareImageForUpload(file, { fromPaste });
        setImageState({
          previewUrl: prepared.previewUrl,
          publicUrl: '',
          fileName: prepared.fileName,
          size: prepared.size,
          mimeType: prepared.mimeType,
          compressed: prepared.compressed,
        });

        const uploaded = await api.uploadQrImage({
          fileName: prepared.fileName,
          mimeType: prepared.mimeType,
          dataBase64: prepared.dataBase64,
        });

        setImageState({
          previewUrl: prepared.previewUrl,
          publicUrl: uploaded.url,
          fileName: uploaded.fileName || prepared.fileName,
          size: uploaded.size || prepared.size,
          mimeType: uploaded.mimeType || prepared.mimeType,
          compressed: prepared.compressed,
        });

        recordHistory({
          type: 'image',
          payload: uploaded.url,
          label: uploaded.fileName || prepared.fileName,
          thumbUrl: uploaded.url,
        });

        flashNotice(
          'success',
          fromPaste
            ? 'Đã dán ảnh, tải lên hệ thống và tạo mã QR thành công.'
            : 'Đã tải ảnh lên hệ thống và tạo mã QR thành công.'
        );
      } catch (err) {
        setImageState((prev) => (prev?.publicUrl ? prev : null));
        flashNotice('error', err?.message || 'Không thể tải ảnh lên để tạo mã QR.');
      } finally {
        setUploading(false);
      }
    },
    [flashNotice, recordHistory]
  );

  // Global Ctrl+V paste handler (hỗ trợ cả dán ảnh lẫn dán văn bản)
  useEffect(() => {
    const onPaste = (e) => {
      const dt = e.clipboardData;
      if (!dt) return;

      const items = Array.from(dt.items || []);
      const imgItem = items.find((item) => item.type && item.type.startsWith('image/'));
      if (imgItem) {
        const blob = imgItem.getAsFile();
        if (blob) {
          e.preventDefault();
          handleImageFile(blob, { fromPaste: true });
          return;
        }
      }

      // Nếu người dùng không đang nhập ở ô input/textarea thì dán text sẽ tạo QR luôn
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      const isEditingField =
        activeTag === 'input' ||
        activeTag === 'textarea' ||
        document.activeElement?.isContentEditable;

      if (!isEditingField) {
        const pastedText = dt.getData('text/plain');
        if (pastedText && pastedText.trim()) {
          e.preventDefault();
          setSourceMode('text');
          setTextInput(pastedText.trim());
          flashNotice('info', 'Đã dán nội dung văn bản và tạo mã QR.');
        }
      }
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleImageFile, flashNotice]);

  // Explicit clipboard button for mouse users
  const handleClipboardButton = async () => {
    try {
      if (navigator.clipboard?.read) {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const imgType = item.types.find((t) => t.startsWith('image/'));
          if (imgType) {
            const blob = await item.getType(imgType);
            const ext = imgType.includes('jpeg') ? 'jpg' : 'png';
            const file = new File([blob], `anh-dan.${ext}`, { type: imgType });
            await handleImageFile(file, { fromPaste: true });
            return;
          }
        }
        for (const item of items) {
          if (item.types.includes('text/plain')) {
            const blob = await item.getType('text/plain');
            const text = (await blob.text()).trim();
            if (text) {
              setSourceMode('text');
              setTextInput(text);
              flashNotice('info', 'Đã dán văn bản từ bộ nhớ tạm.');
              return;
            }
          }
        }
      } else if (navigator.clipboard?.readText) {
        const text = (await navigator.clipboard.readText()).trim();
        if (text) {
          setSourceMode('text');
          setTextInput(text);
          flashNotice('info', 'Đã dán văn bản từ bộ nhớ tạm.');
          return;
        }
      }
      flashNotice('info', 'Bộ nhớ tạm đang trống. Hãy copy ảnh hoặc văn bản rồi nhấn Ctrl+V.');
    } catch {
      flashNotice('info', 'Hãy nhấn phím tắt Ctrl+V trực tiếp trên trang để dán ảnh hoặc văn bản.');
    }
  };

  // Select paper format A4 -> A9
  const handleSelectFormat = (nextId) => {
    setFormatId(nextId);
    if (nextId === 'A4') {
      setCopies(1);
    } else if (printMode === 'sheet-a4') {
      setCopies(getPerSheetCount(nextId));
    }
  };

  const handleSwitchPrintMode = (nextMode) => {
    setPrintMode(nextMode);
    if (nextMode === 'sheet-a4' && formatId !== 'A4') {
      setCopies(getPerSheetCount(formatId));
    } else if (nextMode === 'exact') {
      setCopies(1);
    }
  };

  const currentFormat = getFormatSpec(formatId);
  const effectiveMode = formatId === 'A4' ? 'exact' : printMode;
  const perSheet = getPerSheetCount(formatId);
  const safeCopies = Math.max(1, Math.min(200, Math.floor(Number(copies) || 1)));
  const totalPages =
    effectiveMode === 'sheet-a4' ? Math.ceil(safeCopies / perSheet) : safeCopies;

  const printSummary = useMemo(() => {
    if (effectiveMode === 'sheet-a4') {
      return `${totalPages} tờ A4 · ${safeCopies} tem ${currentFormat.label} (${currentFormat.widthMm}×${currentFormat.heightMm} mm)`;
    }
    const w = orientation === 'landscape' ? currentFormat.heightMm : currentFormat.widthMm;
    const h = orientation === 'landscape' ? currentFormat.widthMm : currentFormat.heightMm;
    return `${safeCopies} trang ${currentFormat.label} (${w}×${h} mm)`;
  }, [effectiveMode, totalPages, safeCopies, currentFormat, orientation]);

  const handlePrint = () => {
    if (!qrSvg) return;
    try {
      if (sourceMode === 'text' && activePayload) {
        recordHistory({
          type: 'text',
          payload: activePayload,
          label: title.trim() || activePayload.slice(0, 48),
        });
      }
      printQrDocument({
        qrSvg,
        formatId,
        printMode: effectiveMode,
        orientation,
        copies: safeCopies,
        title,
        subtitle,
        showText,
        showCutLines,
      });
    } catch (err) {
      flashNotice('error', err?.message || 'Không mở được hộp thoại in.');
    }
  };

  const handleDownloadPng = async () => {
    if (!activePayload) return;
    try {
      const dataUrl = await generateQrPngDataUrl(activePayload, {
        errorCorrectionLevel: errorLevel,
        width: 1200,
        margin: 2,
      });
      const slug = (title.trim() || `qr-${currentFormat.label}`).replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 40);
      downloadDataUrl(dataUrl, `${slug || 'ma-qr'}.png`);
      if (sourceMode === 'text') {
        recordHistory({
          type: 'text',
          payload: activePayload,
          label: title.trim() || activePayload.slice(0, 48),
        });
      }
      flashNotice('success', 'Đã tải xuống mã QR định dạng PNG sắc nét.');
    } catch {
      flashNotice('error', 'Không thể xuất file PNG.');
    }
  };

  const handleDownloadSvg = () => {
    if (!qrSvg) return;
    const slug = (title.trim() || `qr-${currentFormat.label}`).replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 40);
    downloadSvgString(qrSvg, `${slug || 'ma-qr'}.svg`);
    flashNotice('success', 'Đã tải xuống mã QR vector SVG.');
  };

  const handleCopyQrImage = async () => {
    if (!activePayload) return;
    try {
      const dataUrl = await generateQrPngDataUrl(activePayload, {
        errorCorrectionLevel: errorLevel,
        width: 800,
        margin: 2,
      });
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      if (navigator.clipboard?.write && window.ClipboardItem) {
        await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
        flashNotice('success', 'Đã sao chép ảnh mã QR vào bộ nhớ tạm.');
      } else {
        downloadDataUrl(dataUrl, 'ma-qr.png');
        flashNotice('info', 'Trình duyệt không hỗ trợ copy ảnh trực tiếp — đã tải file PNG.');
      }
    } catch {
      flashNotice('error', 'Không thể sao chép ảnh mã QR. Hãy dùng nút Tải PNG.');
    }
  };

  const handleCopyLink = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      flashNotice('success', 'Đã sao chép đường dẫn ảnh.');
    } catch {
      flashNotice('error', 'Không thể sao chép đường dẫn.');
    }
  };

  const handleRestoreHistory = (item) => {
    if (item.type === 'image') {
      setSourceMode('image');
      setImageState({
        previewUrl: item.thumbUrl || item.payload,
        publicUrl: item.payload,
        fileName: item.label || 'Ảnh đã lưu',
        size: 0,
        mimeType: 'image/png',
        compressed: false,
      });
    } else {
      setSourceMode('text');
      setTextInput(item.payload);
    }
    flashNotice('info', 'Đã nạp lại mã QR từ lịch sử gần đây.');
  };

  // Preview aspect ratio and visible cells on sheet 1
  const previewAspect = useMemo(() => {
    if (effectiveMode === 'sheet-a4') return '210 / 297';
    const w = orientation === 'landscape' ? currentFormat.heightMm : currentFormat.widthMm;
    const h = orientation === 'landscape' ? currentFormat.widthMm : currentFormat.heightMm;
    return `${w} / ${h}`;
  }, [effectiveMode, currentFormat, orientation]);

  const previewCellCount =
    effectiveMode === 'sheet-a4' ? Math.min(perSheet, safeCopies) : 1;
  const previewTypo = getPreviewTypography(formatId, effectiveMode);

  return (
    <main className="app-shell">
      <section className="page-heading">
        <div>
          <h1>Tạo &amp; In mã QR</h1>
          <p className="muted">
            Nhập văn bản, chọn ảnh JPG/PNG hoặc nhấn <kbd className="qr-kbd">Ctrl+V</kbd> để dán trực tiếp — in chuẩn khổ từ A4 đến A9.
          </p>
        </div>

        <div className="qr-head-actions">
          <button
            type="button"
            className="ghost qr-action-btn"
            onClick={handleClipboardButton}
            disabled={uploading}
          >
            <ClipboardIcon size={15} />
            <span>Dán nhanh</span>
          </button>
          <button
            type="button"
            className="ghost qr-action-btn"
            onClick={handleDownloadPng}
            disabled={!qrSvg || uploading}
          >
            <DownloadIcon size={15} />
            <span>Tải PNG</span>
          </button>
          <button
            type="button"
            className="ghost qr-action-btn"
            onClick={handleDownloadSvg}
            disabled={!qrSvg || uploading}
          >
            <DownloadIcon size={15} />
            <span>SVG</span>
          </button>
          <button
            type="button"
            className="primary qr-action-btn"
            onClick={handlePrint}
            disabled={!qrSvg || uploading}
          >
            <PrinterIcon size={16} />
            <span>In {currentFormat.label}</span>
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

      <div className="qr-workbench">
        {/* ───────── LEFT COLUMN: INPUT & LABEL CONFIG ───────── */}
        <section className="panel qr-panel" aria-label="Nguồn nội dung mã QR">
          <div className="qr-section-head">
            <h2>Nguồn dữ liệu</h2>
            <div className="qr-segmented" role="tablist" aria-label="Loại nguồn tạo QR">
              <button
                type="button"
                role="tab"
                aria-selected={sourceMode === 'text'}
                className={`qr-seg-btn${sourceMode === 'text' ? ' active' : ''}`}
                onClick={() => setSourceMode('text')}
              >
                <TypeTextIcon size={15} />
                <span>Văn bản / Link</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sourceMode === 'image'}
                className={`qr-seg-btn${sourceMode === 'image' ? ' active' : ''}`}
                onClick={() => setSourceMode('image')}
              >
                <ImageIcon size={15} />
                <span>Ảnh JPG / PNG</span>
              </button>
            </div>
          </div>

          {sourceMode === 'text' ? (
            <div className="qr-input-block">
              <div className="qr-label-row">
                <label htmlFor="qr-text-input">Nội dung mã QR</label>
                <div className="qr-label-meta">
                  <span className="qr-char-count">{textInput.length} ký tự</span>
                  {textInput && (
                    <button
                      type="button"
                      className="qr-inline-clear"
                      onClick={() => setTextInput('')}
                    >
                      Xóa
                    </button>
                  )}
                </div>
              </div>
              <textarea
                id="qr-text-input"
                className="qr-textarea"
                rows={4}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Nhập đường dẫn (https://...), mã vận đơn, số điện thoại, ghi chú hoặc nhấn Ctrl+V để dán văn bản / ảnh…"
              />
              <p className="qr-hint">
                Mẹo: Bạn có thể nhấn <kbd className="qr-kbd">Ctrl+V</kbd> một ảnh chụp màn hình bất kỳ lúc nào — hệ thống sẽ tự chuyển sang chế độ Ảnh và tạo mã QR.
              </p>
            </div>
          ) : (
            <div className="qr-input-block">
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImageFile(f);
                  e.target.value = '';
                }}
              />

              <div
                className={`qr-dropzone${dragActive ? ' qr-dropzone--drag' : ''}${uploading ? ' qr-dropzone--busy' : ''}`}
                aria-busy={uploading}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!dragActive) setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleImageFile(f);
                }}
                onClick={() => !uploading && fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                aria-label="Chọn, kéo thả hoặc dán ảnh JPG, PNG để tạo mã QR"
              >
                <span className="qr-dropzone-icon" aria-hidden="true">
                  <UploadCloudIcon size={22} />
                </span>
                <div className="qr-dropzone-copy">
                  <strong>
                    {uploading
                      ? 'Đang tải ảnh lên hệ thống…'
                      : 'Chọn ảnh JPG / PNG, kéo thả vào đây hoặc nhấn Ctrl+V'}
                  </strong>
                  <span>
                    Ảnh được lưu lên Supabase Storage để tạo đường dẫn công khai — điện thoại quét QR sẽ mở trực tiếp ảnh gốc.
                  </span>
                </div>
              </div>

              {imageState && (
                <div className="qr-image-summary">
                  <img
                    src={imageState.previewUrl}
                    alt={imageState.fileName}
                    className="qr-image-thumb"
                  />
                  <div className="qr-image-meta">
                    <div className="qr-image-name" title={imageState.fileName}>
                      {imageState.fileName}
                    </div>
                    <div className="qr-image-sub">
                      {imageState.size > 0 && <span>{formatBytes(imageState.size)}</span>}
                      {imageState.compressed && <span>Đã tối ưu dung lượng</span>}
                      {uploading && <span>Đang tạo đường dẫn…</span>}
                    </div>
                    {imageState.publicUrl && (
                      <div className="qr-image-links">
                        <button
                          type="button"
                          className="qr-mini-btn"
                          onClick={() => handleCopyLink(imageState.publicUrl)}
                        >
                          <CopyIcon size={13} />
                          <span>Sao chép link ảnh</span>
                        </button>
                        <a
                          href={imageState.publicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="qr-mini-btn"
                        >
                          <ExternalLinkIcon size={13} />
                          <span>Mở ảnh gốc</span>
                        </a>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="qr-icon-clear"
                    onClick={() => setImageState(null)}
                    disabled={uploading}
                    aria-label="Xóa ảnh đang chọn"
                    title="Xóa ảnh"
                  >
                    <CloseIcon size={16} />
                  </button>
                </div>
              )}
            </div>
          )}

          {qrError && (
            <div className="qr-error-box" role="alert">
              {qrError}
            </div>
          )}

          <div className="qr-divider" />

          {/* Label text & QR error correction */}
          <div className="qr-config-group">
            <div className="qr-section-head">
              <h2>Thông tin in trên tem</h2>
              <label className="qr-check-inline">
                <input
                  type="checkbox"
                  checked={showText}
                  onChange={(e) => setShowText(e.target.checked)}
                />
                <span>Hiển thị chữ trên tem</span>
              </label>
            </div>

            <div className="qr-field-grid">
              <div className="qr-field">
                <label htmlFor="qr-title-input">Tiêu đề (tùy chọn)</label>
                <input
                  id="qr-title-input"
                  type="text"
                  maxLength={80}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Bưu cục The Nguyen · Kệ A1"
                  disabled={!showText}
                />
              </div>
              <div className="qr-field">
                <label htmlFor="qr-sub-input">Ghi chú phụ (tùy chọn)</label>
                <input
                  id="qr-sub-input"
                  type="text"
                  maxLength={120}
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="VD: Quét mã để xem ảnh hoặc tra cứu"
                  disabled={!showText}
                />
              </div>
            </div>

            <div className="qr-ecc-row">
              <span className="qr-field-label">Mức sửa lỗi QR</span>
              <div className="qr-ecc-pills" role="radiogroup" aria-label="Mức độ sửa lỗi mã QR">
                {ERROR_LEVELS.map((lv) => (
                  <button
                    key={lv.id}
                    type="button"
                    role="radio"
                    aria-checked={errorLevel === lv.id}
                    title={lv.desc}
                    className={`qr-ecc-btn${errorLevel === lv.id ? ' active' : ''}`}
                    onClick={() => setErrorLevel(lv.id)}
                  >
                    {lv.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recent history */}
          {history.length > 0 && (
            <>
              <div className="qr-divider" />
              <div className="qr-history-block">
                <div className="qr-section-head">
                  <h2>Tạo gần đây</h2>
                  <button
                    type="button"
                    className="qr-inline-clear"
                    onClick={() => setHistory(clearQrHistory())}
                  >
                    <TrashIcon size={13} />
                    <span>Xóa lịch sử</span>
                  </button>
                </div>
                <div className="qr-history-list">
                  {history.map((item, idx) => (
                    <button
                      key={`${item.payload}-${idx}`}
                      type="button"
                      className="qr-history-item"
                      onClick={() => handleRestoreHistory(item)}
                      title={item.payload}
                    >
                      <span className="qr-history-badge">
                        {item.type === 'image' ? <ImageIcon size={13} /> : <TypeTextIcon size={13} />}
                      </span>
                      <span className="qr-history-text">{item.label || item.payload}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>

        {/* ───────── RIGHT COLUMN: A4-A9 PRINT CONFIG & LIVE PREVIEW ───────── */}
        <section className="panel qr-panel qr-panel--preview" aria-label="Cấu hình in khổ A4 đến A9 và xem trước">
          <div className="qr-section-head">
            <h2>Khổ giấy in (A4 – A9)</h2>
            <span className="qr-summary-pill">{printSummary}</span>
          </div>

          <div className="qr-format-grid" role="radiogroup" aria-label="Chọn khổ giấy in từ A4 đến A9">
            {PAPER_FORMATS.map((fmt) => {
              const count = fmt.sheetCols * fmt.sheetRows;
              const isSelected = formatId === fmt.id;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`qr-format-card${isSelected ? ' active' : ''}`}
                  onClick={() => handleSelectFormat(fmt.id)}
                >
                  <div className="qr-format-top">
                    <span className="qr-format-code">{fmt.label}</span>
                    <span className="qr-format-density">{count}/tờ A4</span>
                  </div>
                  <span className="qr-format-dim">
                    {fmt.widthMm}×{fmt.heightMm} mm
                  </span>
                </button>
              );
            })}
          </div>

          <div className="qr-print-controls">
            <div className="qr-control-row">
              <div className="qr-segmented qr-segmented--full" role="radiogroup" aria-label="Chế độ bố cục in">
                <button
                  type="button"
                  role="radio"
                  aria-checked={effectiveMode === 'sheet-a4'}
                  disabled={formatId === 'A4'}
                  className={`qr-seg-btn${effectiveMode === 'sheet-a4' ? ' active' : ''}`}
                  onClick={() => handleSwitchPrintMode('sheet-a4')}
                  title={formatId === 'A4' ? 'Khổ A4 chiếm trọn 1 tờ giấy A4' : 'Xếp nhiều tem đúng kích thước lên 1 tờ giấy A4 để cắt'}
                >
                  <span>Xếp lưới trên tờ A4</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={effectiveMode === 'exact'}
                  className={`qr-seg-btn${effectiveMode === 'exact' ? ' active' : ''}`}
                  onClick={() => handleSwitchPrintMode('exact')}
                  title="In trực tiếp đúng kích thước khổ giấy đã chọn (máy in tem nhiệt / giấy cắt sẵn)"
                >
                  <span>In đúng khổ {currentFormat.label}</span>
                </button>
              </div>
            </div>

            <div className="qr-control-bar">
              <div className="qr-stepper-group">
                <label htmlFor="qr-copies-input" className="qr-field-label">
                  {effectiveMode === 'sheet-a4' ? 'Số lượng tem' : 'Số trang in'}
                </label>
                <div className="qr-stepper">
                  <button
                    type="button"
                    className="qr-step-btn"
                    onClick={() => setCopies((c) => Math.max(1, (Number(c) || 1) - 1))}
                    aria-label="Giảm số lượng"
                  >
                    −
                  </button>
                  <input
                    id="qr-copies-input"
                    type="number"
                    min={1}
                    max={200}
                    value={copies}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setCopies(Number.isNaN(val) ? 1 : Math.max(1, Math.min(200, val)));
                    }}
                  />
                  <button
                    type="button"
                    className="qr-step-btn"
                    onClick={() => setCopies((c) => Math.min(200, (Number(c) || 1) + 1))}
                    aria-label="Tăng số lượng"
                  >
                    +
                  </button>
                </div>
                {effectiveMode === 'sheet-a4' && (
                  <button
                    type="button"
                    className="qr-mini-btn"
                    onClick={() => setCopies(perSheet)}
                  >
                    Đủ 1 tờ ({perSheet})
                  </button>
                )}
              </div>

              {effectiveMode === 'sheet-a4' ? (
                <label className="qr-check-inline">
                  <input
                    type="checkbox"
                    checked={showCutLines}
                    onChange={(e) => setShowCutLines(e.target.checked)}
                  />
                  <span>Đường nét đứt cắt tem</span>
                </label>
              ) : (
                <div className="qr-orient-pills" role="radiogroup" aria-label="Hướng giấy in">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={orientation === 'portrait'}
                    className={`qr-ecc-btn${orientation === 'portrait' ? ' active' : ''}`}
                    onClick={() => setOrientation('portrait')}
                  >
                    Dọc
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={orientation === 'landscape'}
                    className={`qr-ecc-btn${orientation === 'landscape' ? ' active' : ''}`}
                    onClick={() => setOrientation('landscape')}
                  >
                    Ngang
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Proportional Live Print Preview Stage */}
          <div className="qr-preview-stage" aria-live="polite">
            {qrSvg ? (
              <div className="qr-paper-wrap">
                <div
                  className={`qr-paper${effectiveMode === 'exact' && orientation === 'landscape' ? ' qr-paper--wide' : ''}`}
                  style={{ aspectRatio: previewAspect }}
                >
                  {effectiveMode === 'sheet-a4' ? (
                    <div
                      className="qr-paper-grid"
                      style={{
                        gridTemplateColumns: `repeat(${currentFormat.sheetCols}, 1fr)`,
                        gridTemplateRows: `repeat(${currentFormat.sheetRows}, 1fr)`,
                      }}
                    >
                      {Array.from({ length: previewCellCount }).map((_, idx) => (
                        <div
                          key={idx}
                          className={`qr-paper-cell${showCutLines ? ' qr-paper-cell--cut' : ''}`}
                        >
                          <PreviewCell
                            qrSvg={qrSvg}
                            title={title}
                            subtitle={subtitle}
                            showText={showText}
                            isLandscape={currentFormat.sheetCellLandscape}
                            typo={previewTypo}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <PreviewCell
                      qrSvg={qrSvg}
                      title={title}
                      subtitle={subtitle}
                      showText={showText}
                      isLandscape={orientation === 'landscape'}
                      typo={previewTypo}
                    />
                  )}
                </div>

                {totalPages > 1 && (
                  <div className="qr-preview-footnote">
                    Đang xem trang 1 / {totalPages} ({effectiveMode === 'sheet-a4' ? `tổng ${safeCopies} tem ${currentFormat.label}` : `tổng ${safeCopies} trang ${currentFormat.label}`})
                  </div>
                )}
              </div>
            ) : (
              <div className="qr-empty-stage">
                <span className="qr-empty-icon" aria-hidden="true">
                  <QrCodeIcon size={32} />
                </span>
                <h3>Chưa có dữ liệu tạo mã QR</h3>
                <p>
                  {sourceMode === 'image'
                    ? 'Tải lên ảnh JPG/PNG hoặc nhấn Ctrl+V để dán ảnh chụp màn hình.'
                    : 'Nhập văn bản, đường link hoặc nhấn Ctrl+V để tạo mã QR xem trước khổ in.'}
                </p>
              </div>
            )}
          </div>

          <div className="qr-preview-footer">
            <button
              type="button"
              className="ghost qr-action-btn"
              onClick={handleCopyQrImage}
              disabled={!qrSvg || uploading}
            >
              <CopyIcon size={15} />
              <span>Sao chép ảnh QR</span>
            </button>
            <button
              type="button"
              className="primary qr-action-btn"
              onClick={handlePrint}
              disabled={!qrSvg || uploading}
            >
              <PrinterIcon size={16} />
              <span>
                In ngay ({effectiveMode === 'sheet-a4' ? `${totalPages} tờ A4` : `${safeCopies} trang ${currentFormat.label}`})
              </span>
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
