import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../services/api';
import { decodeQrFromFile } from '../utils/qrDecoder';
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
  buildVietQrPayload,
  deleteBankAccount,
  filterVietnamBanks,
  findBankByBin,
  formatVndDisplay,
  loadSavedBankAccounts,
  normalizeTransferNote,
  parseVietQrPayload,
  sanitizeAccountNumber,
  sanitizeVndAmount,
  saveBankAccount,
} from '../utils/vietQr';
import {
  BankIcon,
  BookmarkIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ClipboardIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  ImageIcon,
  PrinterIcon,
  QrCodeIcon,
  ScanQrIcon,
  SearchIcon,
  SlidersIcon,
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
  // 2 tab nguồn chính ('text' | 'image') + chế độ 'bank' mở gọn khi dán ảnh QR ngân hàng hoặc bấm nút tạo VietQR
  const [sourceMode, setSourceMode] = useState('text'); // 'text' | 'image' | 'bank'
  const [textInput, setTextInput] = useState('');

  // Bank transfer (VietQR / NAPAS 247) state — gọn, ẩn form chỉnh sửa khi vừa trích xuất từ ảnh
  const [bankBin, setBankBin] = useState('970436');
  const [accountNumber, setAccountNumber] = useState('');
  const [bankAmount, setBankAmount] = useState('');
  const [bankDescription, setBankDescription] = useState('');
  const [accountTouched, setAccountTouched] = useState(false);
  const [bankEditorOpen, setBankEditorOpen] = useState(true);

  // Giữ nguyên chuỗi EMVCo gốc khi quét từ ảnh chụp màn hình (xóa khi người dùng chủ động sửa)
  const [rawBankOverride, setRawBankOverride] = useState('');
  const [bankScanMeta, setBankScanMeta] = useState(null);
  const [pendingScreenshot, setPendingScreenshot] = useState(null);

  // Searchable bank selector
  const [bankDropdownOpen, setBankDropdownOpen] = useState(false);
  const [bankQuery, setBankQuery] = useState('');
  const [bankHighlightIdx, setBankHighlightIdx] = useState(0);

  // Saved bank presets (localStorage)
  const [savedAccounts, setSavedAccounts] = useState(() => loadSavedBankAccounts());

  // Image upload state
  const [imageState, setImageState] = useState(null);
  const [detectedImageQr, setDetectedImageQr] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Label & advanced QR options
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [showText, setShowText] = useState(true);
  const [errorLevel, setErrorLevel] = useState('M');
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Print options (A4 -> A9) — MẶC ĐỊNH: In đúng khổ ('exact'), 1 trang
  const [formatId, setFormatId] = useState('A6');
  const [printMode, setPrintMode] = useState('exact'); // 'exact' | 'sheet-a4'
  const [orientation, setOrientation] = useState('portrait'); // 'portrait' | 'landscape'
  const [copies, setCopies] = useState(1);
  const [showCutLines, setShowCutLines] = useState(true);

  // Generated QR & feedback
  const [qrSvg, setQrSvg] = useState('');
  const [qrError, setQrError] = useState('');
  const [notice, setNotice] = useState(null);
  const [history, setHistory] = useState(() => loadQrHistory());

  const fileInputRef = useRef(null);
  const bankPickerRef = useRef(null);
  const bankSearchInputRef = useRef(null);
  const noticeTimerRef = useRef(null);
  const prevHasPayloadRef = useRef(false);

  const isBusy = uploading || scanning;

  const flashNotice = useCallback((type, text) => {
    setNotice({ type, text });
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 4200);
  }, []);

  useEffect(() => () => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
  }, []);

  const resetToExactPrint = useCallback(() => {
    setPrintMode('exact');
    setCopies(1);
  }, []);

  // Close bank combobox when clicking outside
  useEffect(() => {
    if (!bankDropdownOpen) return undefined;
    const onMouseDown = (e) => {
      if (bankPickerRef.current && !bankPickerRef.current.contains(e.target)) {
        setBankDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [bankDropdownOpen]);

  const selectedBank = useMemo(() => findBankByBin(bankBin), [bankBin]);
  const filteredBanks = useMemo(() => filterVietnamBanks(bankQuery), [bankQuery]);

  const cleanAccount = useMemo(() => sanitizeAccountNumber(accountNumber), [accountNumber]);
  const cleanAmount = useMemo(() => sanitizeVndAmount(bankAmount), [bankAmount]);
  const normalizedNote = useMemo(() => normalizeTransferNote(bankDescription, 50), [bankDescription]);

  const generatedVietQr = useMemo(() => {
    if (!bankBin || !cleanAccount || cleanAccount.length < 4) return '';
    try {
      return buildVietQrPayload({
        bankBin,
        accountNumber: cleanAccount,
        amount: cleanAmount,
        description: bankDescription,
      });
    } catch {
      return '';
    }
  }, [bankBin, cleanAccount, cleanAmount, bankDescription]);

  const bankPayload = rawBankOverride || generatedVietQr;

  const activePayload = useMemo(() => {
    if (sourceMode === 'bank') return bankPayload;
    if (sourceMode === 'image') return imageState?.publicUrl || '';
    return textInput.trim();
  }, [sourceMode, bankPayload, imageState, textInput]);

  // Khi chuyển từ chưa có QR sang vừa tạo được QR mới -> luôn đảm bảo mặc định "In đúng khổ"
  useEffect(() => {
    const hasPayload = Boolean(activePayload);
    if (hasPayload && !prevHasPayloadRef.current) {
      resetToExactPrint();
    }
    prevHasPayloadRef.current = hasPayload;
  }, [activePayload, resetToExactPrint]);

  const accountValidationError = useMemo(() => {
    if (rawBankOverride) return '';
    if (!accountTouched || !accountNumber.trim()) return '';
    if (cleanAccount.length < 4) {
      return 'Số tài khoản cần tối thiểu 4 ký tự chữ/số.';
    }
    return '';
  }, [rawBankOverride, accountTouched, accountNumber, cleanAccount]);

  const isCurrentAccountSaved = useMemo(() => {
    if (!bankBin || cleanAccount.length < 4) return false;
    return savedAccounts.some((a) => a.id === `${bankBin}-${cleanAccount}`);
  }, [bankBin, cleanAccount, savedAccounts]);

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
      setQrError('Nội dung vượt quá giới hạn tối đa của mã QR (~2.900 ký tự). Vui lòng rút gọn.');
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

  const recordHistory = useCallback((entry) => {
    const next = pushQrHistory({
      ...entry,
      createdAt: new Date().toISOString(),
    });
    setHistory(next);
  }, []);

  const buildBankHistoryLabel = useCallback(({ bin, acc, amt, merchant }) => {
    const b = findBankByBin(bin);
    const bankTitle = b ? b.shortName : bin ? `BIN ${bin}` : merchant || 'QR chuyển khoản';
    const parts = [bankTitle];
    if (acc) parts.push(acc);
    if (amt) parts.push(`${formatVndDisplay(amt)}đ`);
    return parts.join(' · ');
  }, []);

  // Apply parsed VietQR / EMVCo payment payload into Bank mode (gọn, không mở bung form nếu không cần sửa)
  const applyParsedPaymentQr = useCallback(
    (parsed, { sourceFile = null, fromPaste = false, fileName = '' } = {}) => {
      setSourceMode('bank');
      setRawBankOverride(parsed.raw);
      setAccountTouched(false);
      setDetectedImageQr(null);
      setBankEditorOpen(false);
      setPendingScreenshot(sourceFile ? { file: sourceFile, fromPaste } : null);
      resetToExactPrint();

      if (parsed.isVietQr) {
        if (parsed.bankBin) setBankBin(parsed.bankBin);
        setAccountNumber(parsed.accountNumber || '');
        setBankAmount(parsed.amount ? formatVndDisplay(parsed.amount) : '');
        setBankDescription(parsed.description || '');
      } else {
        setBankAmount(parsed.amount ? formatVndDisplay(parsed.amount) : '');
        setBankDescription(parsed.description || '');
      }

      const bankLabel = parsed.bank
        ? parsed.bank.shortName
        : parsed.bankBin
          ? `BIN ${parsed.bankBin}`
          : parsed.merchantName || 'QR thanh toán';

      setBankScanMeta({
        isVietQr: parsed.isVietQr,
        bankLabel,
        accountNumber: parsed.accountNumber || '',
        merchantName: parsed.merchantName || '',
        fileName: fileName || (fromPaste ? 'ảnh chụp màn hình' : 'ảnh đã chọn'),
      });

      recordHistory({
        type: 'bank',
        payload: parsed.raw,
        label: buildBankHistoryLabel({
          bin: parsed.bankBin,
          acc: parsed.accountNumber,
          amt: parsed.amount,
          merchant: parsed.merchantName,
        }),
        bankMeta: {
          bankBin: parsed.bankBin || '',
          accountNumber: parsed.accountNumber || '',
          amount: parsed.amount || '',
          description: parsed.description || '',
          rawOverride: parsed.raw,
        },
      });

      const summary = parsed.isVietQr
        ? `${bankLabel} · ${parsed.accountNumber}${parsed.amount ? ` · ${formatVndDisplay(parsed.amount)}đ` : ''}`
        : bankLabel;

      flashNotice('success', `Đã nhận diện QR chuyển khoản (${summary}) — sẵn sàng in đúng khổ.`);
    },
    [buildBankHistoryLabel, flashNotice, recordHistory, resetToExactPrint]
  );

  // Upload image directly to Supabase Storage (creates QR opening the image URL)
  const uploadImageAsLink = useCallback(
    async (file, { fromPaste = false, detectedText = '' } = {}) => {
      if (!file) return;
      setSourceMode('image');
      setUploading(true);
      setQrError('');
      setPendingScreenshot(null);
      setDetectedImageQr(detectedText ? { text: detectedText } : null);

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

        resetToExactPrint();

        recordHistory({
          type: 'image',
          payload: uploaded.url,
          label: uploaded.fileName || prepared.fileName,
          thumbUrl: uploaded.url,
        });

        flashNotice('success', 'Đã tạo mã QR mở ảnh gốc — sẵn sàng in đúng khổ.');
      } catch (err) {
        setImageState((prev) => (prev?.publicUrl ? prev : null));
        flashNotice('error', err?.message || 'Không thể tải ảnh lên để tạo mã QR.');
      } finally {
        setUploading(false);
      }
    },
    [flashNotice, recordHistory, resetToExactPrint]
  );

  // Handle JPG/PNG image selection, drag-drop, or clipboard paste
  const handleImageFile = useCallback(
    async (file, { fromPaste = false, skipDecode = false } = {}) => {
      if (!file) return;

      if (!skipDecode) {
        setScanning(true);
        setQrError('');
        try {
          const decoded = await decodeQrFromFile(file);
          if (decoded?.decodedText) {
            const parsedBank = parseVietQrPayload(decoded.decodedText);
            if (parsedBank) {
              setScanning(false);
              applyParsedPaymentQr(parsedBank, {
                sourceFile: file,
                fromPaste,
                fileName: file.name || '',
              });
              return;
            }
            setScanning(false);
            await uploadImageAsLink(file, { fromPaste, detectedText: decoded.decodedText });
            return;
          }
        } catch {
          // Tiếp tục luồng upload ảnh thông thường
        } finally {
          setScanning(false);
        }
      }

      await uploadImageAsLink(file, { fromPaste });
    },
    [applyParsedPaymentQr, uploadImageAsLink]
  );

  // Global Ctrl+V paste handler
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

      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      const isEditingField =
        activeTag === 'input' ||
        activeTag === 'textarea' ||
        document.activeElement?.isContentEditable;

      if (!isEditingField) {
        const pastedText = dt.getData('text/plain');
        if (pastedText && pastedText.trim()) {
          e.preventDefault();
          const trimmed = pastedText.trim();
          const parsedBank = parseVietQrPayload(trimmed);
          if (parsedBank) {
            applyParsedPaymentQr(parsedBank, { fromPaste: true, fileName: 'bộ nhớ tạm' });
          } else {
            setSourceMode('text');
            setTextInput(trimmed);
            resetToExactPrint();
            flashNotice('info', 'Đã dán nội dung văn bản và tạo mã QR.');
          }
        }
      }
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleImageFile, applyParsedPaymentQr, flashNotice, resetToExactPrint]);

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
              const parsedBank = parseVietQrPayload(text);
              if (parsedBank) {
                applyParsedPaymentQr(parsedBank, { fromPaste: true, fileName: 'bộ nhớ tạm' });
              } else {
                setSourceMode('text');
                setTextInput(text);
                resetToExactPrint();
                flashNotice('info', 'Đã dán văn bản từ bộ nhớ tạm.');
              }
              return;
            }
          }
        }
      } else if (navigator.clipboard?.readText) {
        const text = (await navigator.clipboard.readText()).trim();
        if (text) {
          const parsedBank = parseVietQrPayload(text);
          if (parsedBank) {
            applyParsedPaymentQr(parsedBank, { fromPaste: true, fileName: 'bộ nhớ tạm' });
          } else {
            setSourceMode('text');
            setTextInput(text);
            resetToExactPrint();
            flashNotice('info', 'Đã dán văn bản từ bộ nhớ tạm.');
          }
          return;
        }
      }
      flashNotice('info', 'Bộ nhớ tạm đang trống. Copy ảnh chụp màn hình hoặc văn bản rồi nhấn Ctrl+V.');
    } catch {
      flashNotice('info', 'Hãy nhấn phím tắt Ctrl+V trực tiếp trên trang để dán.');
    }
  };

  // Bank form handlers
  const handleSelectBank = (bank) => {
    setBankBin(bank.bin);
    setRawBankOverride('');
    setBankScanMeta(null);
    setPendingScreenshot(null);
    setBankDropdownOpen(false);
    setBankQuery('');
  };

  const handleAccountChange = (val) => {
    setAccountNumber(val);
    if (rawBankOverride) {
      setRawBankOverride('');
      setBankScanMeta(null);
      setPendingScreenshot(null);
    }
  };

  const handleAmountChange = (val) => {
    const clean = sanitizeVndAmount(val);
    setBankAmount(clean ? formatVndDisplay(clean) : '');
    if (rawBankOverride) {
      setRawBankOverride('');
      setBankScanMeta(null);
      setPendingScreenshot(null);
    }
  };

  const handleDescriptionChange = (val) => {
    setBankDescription(val);
    if (rawBankOverride) {
      setRawBankOverride('');
      setBankScanMeta(null);
      setPendingScreenshot(null);
    }
  };

  const handleOpenManualBank = () => {
    setSourceMode('bank');
    setBankEditorOpen(true);
  };

  const handleExitBankMode = () => {
    setSourceMode('text');
  };

  const handleClearBankForm = () => {
    setAccountNumber('');
    setBankAmount('');
    setBankDescription('');
    setRawBankOverride('');
    setBankScanMeta(null);
    setPendingScreenshot(null);
    setAccountTouched(false);
    setBankEditorOpen(true);
  };

  const handleSaveCurrentAccount = () => {
    if (!bankBin || cleanAccount.length < 4) {
      setAccountTouched(true);
      flashNotice('error', 'Nhập số tài khoản hợp lệ trước khi lưu.');
      return;
    }
    const next = saveBankAccount({
      bankBin,
      accountNumber: cleanAccount,
      accountName: title.trim(),
    });
    setSavedAccounts(next);
    flashNotice('success', `Đã lưu ${selectedBank?.shortName || bankBin} · ${cleanAccount}.`);
  };

  const handleSelectSavedAccount = (preset) => {
    setBankBin(preset.bankBin);
    setAccountNumber(preset.accountNumber);
    setRawBankOverride('');
    setBankScanMeta(null);
    setPendingScreenshot(null);
    setAccountTouched(false);
    resetToExactPrint();
  };

  const handleRemoveSavedAccount = (e, id) => {
    e.stopPropagation();
    setSavedAccounts(deleteBankAccount(id));
  };

  const handleFillBankPrintLabel = () => {
    const bankLabel = selectedBank?.shortName || bankScanMeta?.bankLabel || 'Chuyển khoản VietQR';
    const nextTitle = bankScanMeta?.merchantName
      ? `${bankLabel} · ${bankScanMeta.merchantName}`
      : bankLabel;

    const subParts = [];
    if (cleanAccount) subParts.push(`STK: ${cleanAccount}`);
    if (cleanAmount) subParts.push(`${formatVndDisplay(cleanAmount)}đ`);
    if (normalizedNote) subParts.push(normalizedNote);

    setShowText(true);
    setTitle(nextTitle.slice(0, 80));
    setSubtitle(subParts.join(' · ').slice(0, 120));
    flashNotice('success', 'Đã điền thông tin tài khoản lên tem in.');
  };

  const handleFallbackUploadScreenshot = () => {
    if (!pendingScreenshot?.file) return;
    const { file, fromPaste } = pendingScreenshot;
    setRawBankOverride('');
    setBankScanMeta(null);
    setPendingScreenshot(null);
    uploadImageAsLink(file, { fromPaste });
  };

  const handleUseDetectedImageQr = () => {
    if (!detectedImageQr?.text) return;
    setSourceMode('text');
    setTextInput(detectedImageQr.text);
    resetToExactPrint();
    flashNotice('success', 'Đã chuyển sang mã QR gốc sắc nét.');
  };

  // Select paper format A4 -> A9 (giữ nguyên chế độ In đúng khổ nếu đang ở exact)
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
      return `${totalPages} tờ A4 · ${safeCopies} tem ${currentFormat.label}`;
    }
    const w = orientation === 'landscape' ? currentFormat.heightMm : currentFormat.widthMm;
    const h = orientation === 'landscape' ? currentFormat.widthMm : currentFormat.heightMm;
    return `${safeCopies} trang ${currentFormat.label} (${w}×${h} mm)`;
  }, [effectiveMode, totalPages, safeCopies, currentFormat, orientation]);

  const recordActiveToHistory = useCallback(() => {
    if (!activePayload) return;
    if (sourceMode === 'bank') {
      recordHistory({
        type: 'bank',
        payload: activePayload,
        label: buildBankHistoryLabel({
          bin: bankBin,
          acc: cleanAccount,
          amt: cleanAmount,
          merchant: bankScanMeta?.merchantName,
        }),
        bankMeta: {
          bankBin,
          accountNumber: cleanAccount,
          amount: cleanAmount,
          description: bankDescription.trim(),
          rawOverride: rawBankOverride,
        },
      });
    } else if (sourceMode === 'text') {
      recordHistory({
        type: 'text',
        payload: activePayload,
        label: title.trim() || activePayload.slice(0, 48),
      });
    }
  }, [
    activePayload,
    sourceMode,
    recordHistory,
    buildBankHistoryLabel,
    bankBin,
    cleanAccount,
    cleanAmount,
    bankScanMeta,
    bankDescription,
    rawBankOverride,
    title,
  ]);

  const buildDownloadSlug = () => {
    if (title.trim()) {
      return title.trim().replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 40) || 'ma-qr';
    }
    if (sourceMode === 'bank') {
      const code = selectedBank?.code || 'vietqr';
      return `vietqr-${code.toLowerCase()}-${cleanAccount || 'ck'}`.slice(0, 40);
    }
    return `qr-${currentFormat.label}`;
  };

  const handlePrint = () => {
    if (!qrSvg) return;
    try {
      recordActiveToHistory();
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
      downloadDataUrl(dataUrl, `${buildDownloadSlug()}.png`);
      recordActiveToHistory();
      flashNotice('success', 'Đã tải xuống mã QR định dạng PNG.');
    } catch {
      flashNotice('error', 'Không thể xuất file PNG.');
    }
  };

  const handleDownloadSvg = () => {
    if (!qrSvg) return;
    downloadSvgString(qrSvg, `${buildDownloadSlug()}.svg`);
    recordActiveToHistory();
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
        downloadDataUrl(dataUrl, `${buildDownloadSlug()}.png`);
        flashNotice('info', 'Trình duyệt không hỗ trợ copy ảnh — đã tải file PNG.');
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
    setPendingScreenshot(null);
    setDetectedImageQr(null);
    resetToExactPrint();

    if (item.type === 'bank') {
      setSourceMode('bank');
      const meta = item.bankMeta;
      if (meta) {
        if (meta.bankBin) setBankBin(meta.bankBin);
        setAccountNumber(meta.accountNumber || '');
        setBankAmount(meta.amount ? formatVndDisplay(meta.amount) : '');
        setBankDescription(meta.description || '');
        setRawBankOverride(meta.rawOverride || '');
        setBankScanMeta(null);
        setBankEditorOpen(true);
      } else {
        const parsed = parseVietQrPayload(item.payload);
        if (parsed) {
          applyParsedPaymentQr(parsed);
          return;
        }
      }
      flashNotice('info', 'Đã nạp lại QR chuyển khoản từ lịch sử.');
      return;
    }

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
    flashNotice('info', 'Đã nạp lại mã QR từ lịch sử.');
  };

  const bankSummaryTitle = useMemo(() => {
    if (bankScanMeta && !bankScanMeta.isVietQr) {
      return bankScanMeta.bankLabel || 'Mã QR thanh toán gốc';
    }
    const name = selectedBank?.shortName || bankScanMeta?.bankLabel || 'Ngân hàng';
    return cleanAccount ? `${name} · ${cleanAccount}` : name;
  }, [bankScanMeta, selectedBank, cleanAccount]);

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
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,image/jpeg,image/png,image/webp"
        style={{ display: 'none' }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleImageFile(f);
          e.target.value = '';
        }}
      />

      <section className="page-heading">
        <div>
          <h1>Tạo &amp; In mã QR</h1>
          <p className="muted">
            Nhấn <kbd className="qr-kbd">Ctrl+V</kbd> dán ảnh chụp màn hình QR ngân hàng, nhập văn bản hoặc tải ảnh — in chuẩn khổ A4 đến A9.
          </p>
        </div>

        <div className="qr-head-actions">
          <button
            type="button"
            className="ghost qr-action-btn"
            onClick={handleClipboardButton}
            disabled={isBusy}
          >
            <ClipboardIcon size={15} />
            <span>{scanning ? 'Đang quét ảnh…' : 'Dán từ clipboard'}</span>
          </button>
          <button
            type="button"
            className={`ghost qr-action-btn${sourceMode === 'bank' ? ' qr-action-btn--active' : ''}`}
            onClick={sourceMode === 'bank' ? handleExitBankMode : handleOpenManualBank}
          >
            <BankIcon size={15} />
            <span>{sourceMode === 'bank' ? 'Đóng form VietQR' : 'Tạo QR ngân hàng'}</span>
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
        {/* ───────── LEFT COLUMN: STREAMLINED INPUT & LABEL CONFIG ───────── */}
        <section className="panel qr-panel" aria-label="Nguồn nội dung mã QR">
          <div className="qr-section-head">
            <h2>{sourceMode === 'bank' ? 'QR chuyển khoản (VietQR)' : 'Nội dung mã QR'}</h2>

            {sourceMode === 'bank' ? (
              <div className="qr-bank-head-actions">
                <button
                  type="button"
                  className="qr-mini-btn"
                  onClick={() => !isBusy && fileInputRef.current?.click()}
                  disabled={isBusy}
                >
                  <ScanQrIcon size={13} />
                  <span>{scanning ? 'Đang quét…' : 'Quét ảnh khác'}</span>
                </button>
                <button
                  type="button"
                  className="qr-mini-btn"
                  onClick={handleExitBankMode}
                >
                  Đổi nguồn khác
                </button>
              </div>
            ) : (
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
                  <span>Ảnh / Chụp màn hình</span>
                </button>
              </div>
            )}
          </div>

          {/* ───────── TEXT MODE ───────── */}
          {sourceMode === 'text' && (
            <div className="qr-input-block">
              <div className="qr-label-row">
                <label htmlFor="qr-text-input">Đường dẫn, mã vận đơn hoặc ghi chú</label>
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
                placeholder="Nhập https://..., mã vận đơn, số điện thoại — hoặc nhấn Ctrl+V dán thẳng ảnh chụp màn hình QR ngân hàng…"
              />
            </div>
          )}

          {/* ───────── IMAGE / SCREENSHOT MODE ───────── */}
          {sourceMode === 'image' && (
            <div className="qr-input-block">
              <div
                className={`qr-dropzone${dragActive ? ' qr-dropzone--drag' : ''}${isBusy ? ' qr-dropzone--busy' : ''}`}
                aria-busy={isBusy}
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
                onClick={() => !isBusy && fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !isBusy) {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                aria-label="Chọn, kéo thả hoặc dán ảnh chụp màn hình để tạo mã QR"
              >
                <span className="qr-dropzone-icon" aria-hidden="true">
                  <UploadCloudIcon size={22} />
                </span>
                <div className="qr-dropzone-copy">
                  <strong>
                    {scanning
                      ? 'Đang nhận diện mã QR trong ảnh…'
                      : uploading
                        ? 'Đang tải ảnh lên hệ thống…'
                        : 'Chọn ảnh JPG / PNG, kéo thả hoặc nhấn Ctrl+V'}
                  </strong>
                  <span>
                    Ảnh chụp màn hình QR ngân hàng sẽ tự tách mã chuyển khoản để in sắc nét. Ảnh thường sẽ tạo QR mở ảnh gốc.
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
                      {imageState.compressed && <span>Đã tối ưu</span>}
                      {uploading && <span>Đang tạo link…</span>}
                    </div>
                    {imageState.publicUrl && (
                      <div className="qr-image-links">
                        <button
                          type="button"
                          className="qr-mini-btn"
                          onClick={() => handleCopyLink(imageState.publicUrl)}
                        >
                          <CopyIcon size={13} />
                          <span>Sao chép link</span>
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
                    onClick={() => {
                      setImageState(null);
                      setDetectedImageQr(null);
                    }}
                    disabled={isBusy}
                    aria-label="Xóa ảnh đang chọn"
                    title="Xóa ảnh"
                  >
                    <CloseIcon size={16} />
                  </button>
                </div>
              )}

              {detectedImageQr && (
                <div className="qr-scan-banner qr-scan-banner--info" role="status">
                  <div className="qr-scan-banner-main">
                    <span className="qr-scan-banner-icon" aria-hidden="true">
                      <ScanQrIcon size={16} />
                    </span>
                    <div className="qr-scan-banner-copy">
                      <strong>Phát hiện mã QR trong ảnh</strong>
                      <span className="qr-scan-excerpt" title={detectedImageQr.text}>
                        {detectedImageQr.text}
                      </span>
                    </div>
                  </div>
                  <div className="qr-scan-banner-actions">
                    <button
                      type="button"
                      className="qr-mini-btn"
                      onClick={handleUseDetectedImageQr}
                    >
                      In mã QR gốc sắc nét
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ───────── BANK / VIETQR MODE (auto-opens on bank screenshot or manual trigger) ───────── */}
          {sourceMode === 'bank' && (
            <div className="qr-bank-block">
              {/* Compact summary card when decoded from screenshot */}
              {bankScanMeta && (
                <div className="qr-scan-banner" role="status">
                  <div className="qr-scan-banner-main">
                    <span className="qr-scan-banner-icon" aria-hidden="true">
                      <ScanQrIcon size={16} />
                    </span>
                    <div className="qr-scan-banner-copy">
                      <strong>{bankSummaryTitle}</strong>
                      <span>
                        {bankScanMeta.isVietQr
                          ? `${cleanAmount ? `Số tiền: ${formatVndDisplay(cleanAmount)}đ · ` : 'QR tĩnh (khách tự nhập tiền) · '}Trích xuất từ ${bankScanMeta.fileName}.`
                          : `Giữ nguyên mã QR thanh toán gốc từ ${bankScanMeta.fileName} để in vector sắc nét.`}
                      </span>
                    </div>
                  </div>
                  <div className="qr-scan-banner-actions">
                    {bankScanMeta.isVietQr && (
                      <button
                        type="button"
                        className="qr-mini-btn"
                        onClick={() => setBankEditorOpen((v) => !v)}
                      >
                        {bankEditorOpen ? 'Ẩn chỉnh sửa' : 'Sửa tiền / nội dung'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="qr-mini-btn"
                      onClick={handleFillBankPrintLabel}
                    >
                      Điền lên tem in
                    </button>
                    {pendingScreenshot && (
                      <button
                        type="button"
                        className="qr-mini-btn"
                        onClick={handleFallbackUploadScreenshot}
                        disabled={isBusy}
                      >
                        Dùng link ảnh gốc
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Compact VietQR editor (hidden by default right after screenshot decode, always open in manual mode) */}
              {bankEditorOpen && (
                <div className="qr-bank-editor">
                  {savedAccounts.length > 0 && (
                    <div className="qr-saved-list" aria-label="Tài khoản đã lưu">
                      {savedAccounts.map((acc) => {
                        const isActive =
                          !rawBankOverride &&
                          acc.bankBin === bankBin &&
                          acc.accountNumber === cleanAccount;
                        return (
                          <div
                            key={acc.id}
                            className={`qr-saved-chip${isActive ? ' active' : ''}`}
                          >
                            <button
                              type="button"
                              className="qr-saved-chip-btn"
                              onClick={() => handleSelectSavedAccount(acc)}
                              title={`${acc.bankShortName} · ${acc.accountNumber}`}
                            >
                              <span className="qr-saved-bank">{acc.bankShortName}</span>
                              <span className="qr-saved-acc">{acc.accountNumber}</span>
                            </button>
                            <button
                              type="button"
                              className="qr-saved-del"
                              onClick={(e) => handleRemoveSavedAccount(e, acc.id)}
                              aria-label={`Xóa tài khoản ${acc.bankShortName} ${acc.accountNumber}`}
                            >
                              <CloseIcon size={12} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Row 1: Bank selector + Account number */}
                  <div className="qr-field-grid">
                    <div className="qr-field qr-bank-picker" ref={bankPickerRef}>
                      <label htmlFor="qr-bank-trigger">Ngân hàng</label>
                      <button
                        id="qr-bank-trigger"
                        type="button"
                        className={`qr-bank-trigger${bankDropdownOpen ? ' open' : ''}`}
                        aria-haspopup="listbox"
                        aria-expanded={bankDropdownOpen}
                        onClick={() => {
                          setBankDropdownOpen((prev) => {
                            const next = !prev;
                            if (next) {
                              setBankQuery('');
                              setBankHighlightIdx(0);
                              setTimeout(() => bankSearchInputRef.current?.focus(), 0);
                            }
                            return next;
                          });
                        }}
                      >
                        <span className="qr-bank-trigger-copy">
                          {selectedBank ? (
                            <>
                              <strong>{selectedBank.shortName}</strong>
                              <span className="qr-bank-code-tag">{selectedBank.code}</span>
                            </>
                          ) : (
                            <span className="muted">Chọn ngân hàng</span>
                          )}
                        </span>
                        <ChevronDownIcon size={15} className="qr-bank-chevron" />
                      </button>

                      {bankDropdownOpen && (
                        <div className="qr-bank-menu" role="dialog" aria-label="Tìm ngân hàng">
                          <div className="qr-bank-search-wrap">
                            <SearchIcon size={14} className="qr-bank-search-icon" />
                            <input
                              ref={bankSearchInputRef}
                              type="text"
                              className="qr-bank-search-input"
                              value={bankQuery}
                              onChange={(e) => {
                                setBankQuery(e.target.value);
                                setBankHighlightIdx(0);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Escape') {
                                  e.preventDefault();
                                  setBankDropdownOpen(false);
                                } else if (e.key === 'ArrowDown') {
                                  e.preventDefault();
                                  setBankHighlightIdx((i) => Math.min(filteredBanks.length - 1, i + 1));
                                } else if (e.key === 'ArrowUp') {
                                  e.preventDefault();
                                  setBankHighlightIdx((i) => Math.max(0, i - 1));
                                } else if (e.key === 'Enter' && filteredBanks[bankHighlightIdx]) {
                                  e.preventDefault();
                                  handleSelectBank(filteredBanks[bankHighlightIdx]);
                                }
                              }}
                              placeholder="Tìm VCB, MB, TCB, BIDV…"
                              aria-label="Tìm ngân hàng theo tên hoặc mã BIN"
                            />
                          </div>
                          <div className="qr-bank-options" role="listbox">
                            {filteredBanks.length === 0 ? (
                              <div className="qr-bank-empty">Không tìm thấy ngân hàng phù hợp.</div>
                            ) : (
                              filteredBanks.map((bank, idx) => {
                                const isSelected = bank.bin === bankBin;
                                const isHighlighted = idx === bankHighlightIdx;
                                return (
                                  <button
                                    key={bank.bin}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    className={`qr-bank-option${isSelected ? ' selected' : ''}${isHighlighted ? ' highlighted' : ''}`}
                                    onMouseEnter={() => setBankHighlightIdx(idx)}
                                    onClick={() => handleSelectBank(bank)}
                                  >
                                    <div className="qr-bank-opt-top">
                                      <strong>{bank.shortName}</strong>
                                      <span className="qr-bank-opt-meta">
                                        {bank.code} · {bank.bin}
                                      </span>
                                    </div>
                                    <span className="qr-bank-opt-name">{bank.name}</span>
                                  </button>
                                );
                              })
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="qr-field">
                      <div className="qr-label-row">
                        <label htmlFor="qr-acc-input">Số tài khoản *</label>
                        <button
                          type="button"
                          className="qr-inline-action"
                          onClick={handleSaveCurrentAccount}
                          disabled={!bankBin || cleanAccount.length < 4}
                        >
                          <BookmarkIcon size={12} />
                          <span>{isCurrentAccountSaved ? 'Đã lưu' : 'Lưu TK'}</span>
                        </button>
                      </div>
                      <input
                        id="qr-acc-input"
                        type="text"
                        inputMode="text"
                        className={`qr-mono-input${accountValidationError ? ' qr-input--error' : ''}`}
                        value={accountNumber}
                        onChange={(e) => handleAccountChange(e.target.value)}
                        onBlur={() => setAccountTouched(true)}
                        placeholder="VD: 0123456789"
                        aria-invalid={Boolean(accountValidationError)}
                      />
                      {accountValidationError && (
                        <span className="qr-field-error">{accountValidationError}</span>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Amount + Transfer note */}
                  <div className="qr-field-grid">
                    <div className="qr-field">
                      <div className="qr-label-row">
                        <label htmlFor="qr-amount-input">Số tiền (tùy chọn)</label>
                        {bankAmount && (
                          <button
                            type="button"
                            className="qr-inline-clear"
                            onClick={() => handleAmountChange('')}
                          >
                            Bỏ
                          </button>
                        )}
                      </div>
                      <div className="qr-input-suffix-wrap">
                        <input
                          id="qr-amount-input"
                          type="text"
                          inputMode="numeric"
                          className="qr-mono-input"
                          value={bankAmount}
                          onChange={(e) => handleAmountChange(e.target.value)}
                          placeholder="Khách tự nhập"
                        />
                        <span className="qr-input-suffix" aria-hidden="true">đ</span>
                      </div>
                    </div>

                    <div className="qr-field">
                      <div className="qr-label-row">
                        <label htmlFor="qr-note-input">Nội dung chuyển khoản</label>
                        <span className="qr-char-count">{normalizedNote.length}/50</span>
                      </div>
                      <input
                        id="qr-note-input"
                        type="text"
                        maxLength={80}
                        value={bankDescription}
                        onChange={(e) => handleDescriptionChange(e.target.value)}
                        placeholder="VD: COD 856123456789"
                      />
                    </div>
                  </div>

                  {bankDescription.trim() && normalizedNote !== bankDescription.trim() && (
                    <div className="qr-note-preview">
                      <span>Không dấu:</span>
                      <code>{normalizedNote || '—'}</code>
                    </div>
                  )}

                  <div className="qr-bank-footer-row">
                    <span className="qr-status-pill qr-status-pill--static">
                      {cleanAmount ? `QR động · ${formatVndDisplay(cleanAmount)} đ` : 'QR tĩnh · Chuẩn NAPAS 247'}
                    </span>
                    <div className="qr-bank-tool-btns">
                      {(accountNumber || bankAmount || bankDescription) && (
                        <button
                          type="button"
                          className="qr-inline-clear"
                          onClick={handleClearBankForm}
                        >
                          Xóa
                        </button>
                      )}
                      <button
                        type="button"
                        className="qr-mini-btn"
                        onClick={handleFillBankPrintLabel}
                        disabled={!bankPayload}
                      >
                        Điền lên tem in
                      </button>
                    </div>
                  </div>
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

          {/* Label text on sticker */}
          <div className="qr-config-group">
            <div className="qr-section-head">
              <h2>Chữ in trên tem</h2>
              <div className="qr-label-meta">
                <label className="qr-check-inline">
                  <input
                    type="checkbox"
                    checked={showText}
                    onChange={(e) => setShowText(e.target.checked)}
                  />
                  <span>Hiển thị chữ</span>
                </label>
                <button
                  type="button"
                  className={`qr-mini-btn${showAdvanced ? ' active' : ''}`}
                  onClick={() => setShowAdvanced((v) => !v)}
                  aria-expanded={showAdvanced}
                  title="Tùy chọn mức sửa lỗi mã QR"
                >
                  <SlidersIcon size={13} />
                  <span>Mức lỗi {errorLevel}</span>
                </button>
              </div>
            </div>

            {showText && (
              <div className="qr-field-grid">
                <div className="qr-field">
                  <label htmlFor="qr-title-input">Tiêu đề</label>
                  <input
                    id="qr-title-input"
                    type="text"
                    maxLength={80}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="VD: Vietcombank · NGUYEN VAN A"
                  />
                </div>
                <div className="qr-field">
                  <label htmlFor="qr-sub-input">Ghi chú phụ</label>
                  <input
                    id="qr-sub-input"
                    type="text"
                    maxLength={120}
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="VD: STK: 0123456789 · Quét chuyển khoản"
                  />
                </div>
              </div>
            )}

            {showAdvanced && (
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
            )}
          </div>

          {/* Recent history */}
          {history.length > 0 && (
            <>
              <div className="qr-divider" />
              <div className="qr-history-block">
                <div className="qr-section-head">
                  <h2>Gần đây</h2>
                  <button
                    type="button"
                    className="qr-inline-clear"
                    onClick={() => setHistory(clearQrHistory())}
                  >
                    <TrashIcon size={13} />
                    <span>Xóa</span>
                  </button>
                </div>
                <div className="qr-history-list">
                  {history.map((item, idx) => (
                    <button
                      key={`${item.payload}-${idx}`}
                      type="button"
                      className="qr-history-item"
                      onClick={() => handleRestoreHistory(item)}
                      title={item.label || item.payload}
                    >
                      <span className="qr-history-badge">
                        {item.type === 'bank' ? (
                          <BankIcon size={13} />
                        ) : item.type === 'image' ? (
                          <ImageIcon size={13} />
                        ) : (
                          <TypeTextIcon size={13} />
                        )}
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
            <h2>Khổ in (A4 – A9)</h2>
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
                    {effectiveMode === 'sheet-a4' && (
                      <span className="qr-format-density">{count}/A4</span>
                    )}
                  </div>
                  <span className="qr-format-dim">
                    {fmt.widthMm}×{fmt.heightMm}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="qr-print-controls">
            <div className="qr-segmented qr-segmented--full" role="radiogroup" aria-label="Chế độ bố cục in">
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
            </div>

            <div className="qr-control-bar">
              <div className="qr-stepper-group">
                <label htmlFor="qr-copies-input" className="qr-field-label">
                  {effectiveMode === 'sheet-a4' ? 'Số tem' : 'Số bản in'}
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
                  <span>Nét cắt tem</span>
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
                    Trang 1 / {totalPages} ({effectiveMode === 'sheet-a4' ? `${safeCopies} tem ${currentFormat.label}` : `${safeCopies} trang ${currentFormat.label}`})
                  </div>
                )}
              </div>
            ) : (
              <div className="qr-empty-stage">
                <span className="qr-empty-icon" aria-hidden="true">
                  <QrCodeIcon size={30} />
                </span>
                <h3>Xem trước bản in {currentFormat.label}</h3>
                <p>
                  Nhập nội dung bên trái hoặc nhấn <kbd className="qr-kbd">Ctrl+V</kbd> để dán ảnh chụp màn hình mã QR.
                </p>
              </div>
            )}
          </div>

          {/* Unified Export & Print Bar — single clear primary CTA */}
          <div className="qr-preview-footer">
            <div className="qr-export-group">
              <button
                type="button"
                className="ghost qr-action-btn"
                onClick={handleCopyQrImage}
                disabled={!qrSvg || isBusy}
                title="Sao chép ảnh QR vào bộ nhớ tạm"
              >
                <CopyIcon size={15} />
                <span>Chép ảnh</span>
              </button>
              <button
                type="button"
                className="ghost qr-action-btn"
                onClick={handleDownloadPng}
                disabled={!qrSvg || isBusy}
              >
                <DownloadIcon size={15} />
                <span>PNG</span>
              </button>
              <button
                type="button"
                className="ghost qr-action-btn"
                onClick={handleDownloadSvg}
                disabled={!qrSvg || isBusy}
              >
                <DownloadIcon size={15} />
                <span>SVG</span>
              </button>
            </div>

            <button
              type="button"
              className="primary qr-action-btn"
              onClick={handlePrint}
              disabled={!qrSvg || isBusy}
            >
              <PrinterIcon size={16} />
              <span>
                In {currentFormat.label} ({effectiveMode === 'sheet-a4' ? `${totalPages} tờ A4` : `${safeCopies} bản`})
              </span>
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
