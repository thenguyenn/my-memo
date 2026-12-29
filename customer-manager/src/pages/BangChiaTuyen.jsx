import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useVerification } from '../context/VerificationContext';
import { useConfirm } from '../hooks/useConfirm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { normalizeSearchText } from '../config/navigation';
import {
  buildZaloShareText,
  computeRouteStats,
  createEmptyRouteRow,
  createRouteRowId,
  exportRouteTableExcel,
  exportRouteTableJson,
  loadRoutePrefs,
  loadRouteTable,
  parsePastedSpreadsheetText,
  parseRouteImportFile,
  saveRoutePrefs,
  saveRouteTable,
  subscribeRouteTableStorage,
} from '../services/routeTableService';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  FileSpreadsheetIcon,
  PlusIcon,
  RotateCcwIcon,
  RouteMapIcon,
  SearchIcon,
  SlidersIcon,
  TrashIcon,
  UploadIcon,
} from '../components/Icons';

function fmtClock(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

const RouteTableRow = memo(function RouteTableRow({
  row,
  displayIndex,
  totalVisible,
  showNoteCol,
  isDuplicate,
  isUnassigned,
  canReorder,
  onFieldChange,
  onKeyDown,
  onPaste,
  onMove,
  onDelete,
}) {
  return (
    <tr
      className={[
        'rt-row',
        isDuplicate && 'is-duplicate',
        isUnassigned && 'is-unassigned',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <td className="rt-cell-stt" data-label="STT">
        <span className="rt-stt-num">{displayIndex + 1}</span>
      </td>

      <td className="rt-cell-name" data-label="Tên">
        <div className="rt-input-wrap">
          <input
            type="text"
            className="rt-cell-input rt-cell-input--name"
            data-rt-cell={`${row.id}:name`}
            value={row.name}
            onChange={(e) => onFieldChange(row.id, 'name', e.target.value)}
            onKeyDown={(e) => onKeyDown(row.id, 'name', e)}
            onPaste={(e) => onPaste(row.id, 'name', e)}
            placeholder="Nhập tên nhân viên / shipper…"
            aria-label={`Tên dòng ${displayIndex + 1}`}
            maxLength={120}
          />
          {isDuplicate && (
            <span className="rt-inline-flag rt-inline-flag--warn" title="Tên xuất hiện nhiều hơn 1 dòng">
              Trùng tên
            </span>
          )}
        </div>
      </td>

      <td className="rt-cell-route" data-label="Tuyến">
        <div className="rt-input-wrap">
          <input
            type="text"
            className="rt-cell-input"
            data-rt-cell={`${row.id}:route`}
            value={row.route}
            onChange={(e) => onFieldChange(row.id, 'route', e.target.value)}
            onKeyDown={(e) => onKeyDown(row.id, 'route', e)}
            onPaste={(e) => onPaste(row.id, 'route', e)}
            placeholder="Nhập mã tuyến hoặc khu vực phụ trách…"
            aria-label={`Tuyến dòng ${displayIndex + 1}`}
            maxLength={240}
          />
          {isUnassigned && (
            <span className="rt-inline-flag rt-inline-flag--muted">Chưa gán</span>
          )}
        </div>
      </td>

      {showNoteCol && (
        <td className="rt-cell-note" data-label="Ghi chú">
          <input
            type="text"
            className="rt-cell-input rt-cell-input--note"
            data-rt-cell={`${row.id}:note`}
            value={row.note}
            onChange={(e) => onFieldChange(row.id, 'note', e.target.value)}
            onKeyDown={(e) => onKeyDown(row.id, 'note', e)}
            onPaste={(e) => onPaste(row.id, 'note', e)}
            placeholder="Ghi chú hỗ trợ / ca trực…"
            aria-label={`Ghi chú dòng ${displayIndex + 1}`}
            maxLength={300}
          />
        </td>
      )}

      <td className="rt-cell-actions" data-label="Thao tác">
        <div className="rt-row-btns">
          <button
            type="button"
            className="td-icon-btn"
            onClick={() => onMove(row.id, -1)}
            disabled={!canReorder || displayIndex === 0}
            aria-label={`Đưa dòng ${displayIndex + 1} lên trên`}
            title={canReorder ? 'Di chuyển lên' : 'Tắt lọc/sắp xếp để đổi thứ tự'}
          >
            <ArrowUpIcon size={14} />
          </button>
          <button
            type="button"
            className="td-icon-btn"
            onClick={() => onMove(row.id, 1)}
            disabled={!canReorder || displayIndex === totalVisible - 1}
            aria-label={`Đưa dòng ${displayIndex + 1} xuống dưới`}
            title={canReorder ? 'Di chuyển xuống' : 'Tắt lọc/sắp xếp để đổi thứ tự'}
          >
            <ArrowDownIcon size={14} />
          </button>
          <button
            type="button"
            className="td-icon-btn td-icon-btn--danger"
            onClick={() => onDelete(row.id)}
            aria-label={`Xóa dòng ${displayIndex + 1}`}
            title="Xóa dòng"
          >
            <TrashIcon size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
});

export function BangChiaTuyen() {
  const { user } = useVerification();
  const userEmail = user?.email || '';
  const { dialogState, confirm } = useConfirm();

  const [rows, setRows] = useState(() => loadRouteTable(userEmail));
  const [showNoteCol, setShowNoteCol] = useState(() => loadRoutePrefs(userEmail).showNoteCol);
  const [savedClock, setSavedClock] = useState('');

  // Search, Filter & Sort
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'assigned' | 'unassigned' | 'duplicate'
  const [sortBy, setSortBy] = useState('manual'); // 'manual' | 'name' | 'route'

  // Feedback, Undo, Import, Copy
  const [notice, setNotice] = useState(null); // { tone: 'success'|'error'|'info', text }
  const [undoState, setUndoState] = useState(null); // { row, index }
  const [pendingImport, setPendingImport] = useState(null); // { fileName, rows }
  const [copiedZalo, setCopiedZalo] = useState(false);

  const fileInputRef = useRef(null);
  const tableRef = useRef(null);
  const pendingFocusRef = useRef(null);
  const undoTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  // Tải lại khi đổi tài khoản hoặc tab khác thay đổi localStorage
  useEffect(() => {
    setRows(loadRouteTable(userEmail));
    setShowNoteCol(loadRoutePrefs(userEmail).showNoteCol);
    setSavedClock('');
    return subscribeRouteTableStorage(userEmail, () => {
      setRows(loadRouteTable(userEmail));
    });
  }, [userEmail]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(null), 3600);
    return () => clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Focus ô sau khi thêm dòng mới bằng Enter hoặc nút Thêm dòng
  useEffect(() => {
    if (!pendingFocusRef.current) return;
    const selector = `[data-rt-cell="${pendingFocusRef.current}"]`;
    pendingFocusRef.current = null;
    const el = tableRef.current?.querySelector(selector);
    if (el) {
      el.focus();
      el.scrollIntoView?.({ block: 'nearest' });
    }
  }, [rows]);

  const commitRows = useCallback(
    (updater) => {
      setRows((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        const saved = saveRouteTable(userEmail, next);
        return saved;
      });
      setSavedClock(fmtClock());
    },
    [userEmail]
  );

  const toggleNoteColumn = useCallback(() => {
    setShowNoteCol((prev) => {
      const next = !prev;
      saveRoutePrefs(userEmail, { showNoteCol: next });
      return next;
    });
  }, [userEmail]);

  const stats = useMemo(() => computeRouteStats(rows), [rows]);

  const visibleRows = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    const filtered = rows.filter((r) => {
      const hasName = r.name.trim().length > 0;
      const hasRoute = r.route.trim().length > 0;
      const isDupe = hasName && stats.dupeSet.has(normalizeSearchText(r.name));

      if (filterMode === 'assigned' && !hasRoute) return false;
      if (filterMode === 'unassigned' && (hasRoute || (!hasName && !r.note.trim()))) return false;
      if (filterMode === 'duplicate' && !isDupe) return false;

      if (q) {
        const hay = normalizeSearchText(`${r.name} ${r.route} ${r.note}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'manual') return filtered;

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      const field = sortBy === 'name' ? 'name' : 'route';
      const av = a[field].trim();
      const bv = b[field].trim();
      if (!av && !bv) return 0;
      if (!av) return 1;
      if (!bv) return -1;
      return av.localeCompare(bv, 'vi');
    });
    return sorted;
  }, [rows, searchQuery, filterMode, sortBy, stats.dupeSet]);

  const canReorder = sortBy === 'manual' && filterMode === 'all' && searchQuery.trim() === '';
  const hasFilters = filterMode !== 'all' || searchQuery.trim() !== '' || sortBy !== 'manual';

  const resetFilters = () => {
    setFilterMode('all');
    setSearchQuery('');
    setSortBy('manual');
  };

  const handleAddRows = useCallback(
    (count = 1) => {
      const created = Array.from({ length: count }, () => createEmptyRouteRow());
      pendingFocusRef.current = `${created[0].id}:name`;
      commitRows((prev) => [...prev, ...created]);
      if (filterMode !== 'all' || searchQuery.trim() !== '') {
        setFilterMode('all');
        setSearchQuery('');
      }
    },
    [commitRows, filterMode, searchQuery]
  );

  const handleFieldChange = useCallback(
    (id, field, value) => {
      const now = new Date().toISOString();
      commitRows((prev) =>
        prev.map((r) => (r.id === id ? { ...r, [field]: value, updatedAt: now } : r))
      );
    },
    [commitRows]
  );

  const focusCell = useCallback((rowId, field) => {
    const el = tableRef.current?.querySelector(`[data-rt-cell="${rowId}:${field}"]`);
    if (el) {
      el.focus();
      el.scrollIntoView?.({ block: 'nearest' });
    }
  }, []);

  const handleCellKeyDown = useCallback(
    (rowId, field, e) => {
      if (e.key === 'Escape') {
        e.currentTarget.blur();
        return;
      }

      if (e.key !== 'Enter' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;

      const idx = visibleRows.findIndex((r) => r.id === rowId);
      if (idx < 0) return;

      if (e.key === 'ArrowUp') {
        if (idx > 0) {
          e.preventDefault();
          focusCell(visibleRows[idx - 1].id, field);
        }
        return;
      }

      if (e.key === 'ArrowDown') {
        if (idx < visibleRows.length - 1) {
          e.preventDefault();
          focusCell(visibleRows[idx + 1].id, field);
        }
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        if (idx < visibleRows.length - 1) {
          focusCell(visibleRows[idx + 1].id, field);
        } else {
          // Đang ở dòng cuối -> tự thêm dòng mới và nhảy sang ô Tên của dòng mới
          const newRow = createEmptyRouteRow();
          pendingFocusRef.current = `${newRow.id}:name`;
          commitRows((prev) => [...prev, newRow]);
        }
      }
    },
    [visibleRows, focusCell, commitRows]
  );

  const handleCellPaste = useCallback(
    (rowId, startField, e) => {
      const text = e.clipboardData?.getData('text/plain') || '';
      const parsed = parsePastedSpreadsheetText(text, startField);
      if (parsed.length === 0) return; // Dán text 1 ô bình thường -> giữ hành vi mặc định

      e.preventDefault();
      const now = new Date().toISOString();

      commitRows((prev) => {
        const startIdx = prev.findIndex((r) => r.id === rowId);
        if (startIdx < 0) return prev;
        const next = [...prev];

        if (startField !== 'name') {
          // Dán dọc theo cột Tuyến hoặc Ghi chú vào các dòng hiện có
          parsed.forEach((entry, offset) => {
            const targetIdx = startIdx + offset;
            if (targetIdx < next.length) {
              next[targetIdx] = {
                ...next[targetIdx],
                ...(entry.route !== undefined ? { route: entry.route } : {}),
                ...(entry.note !== undefined && entry.note !== '' ? { note: entry.note } : {}),
                updatedAt: now,
              };
            } else {
              next.push(createEmptyRouteRow(entry));
            }
          });
          return next;
        }

        // Dán từ cột Tên (có thể gồm 1–3 cột Tên / Tuyến / Ghi chú)
        const cur = next[startIdx];
        const curIsBlank = !cur.name.trim() && !cur.route.trim() && !cur.note.trim();
        const newEntries = parsed.map((entry) => createEmptyRouteRow(entry));

        if (curIsBlank) {
          next.splice(startIdx, 1, ...newEntries);
        } else {
          // Ghi đè dòng đang chọn nếu user dán đúng vào ô Tên, và chèn các dòng tiếp theo ngay sau đó
          next.splice(startIdx, 1, ...newEntries);
        }
        return next;
      });

      setNotice({ tone: 'success', text: `Đã dán ${parsed.length} dòng từ bảng tính.` });
    },
    [commitRows]
  );

  const handleMoveRow = useCallback(
    (id, delta) => {
      if (!canReorder) return;
      commitRows((prev) => {
        const idx = prev.findIndex((r) => r.id === id);
        const target = idx + delta;
        if (idx < 0 || target < 0 || target >= prev.length) return prev;
        const next = [...prev];
        const [moved] = next.splice(idx, 1);
        next.splice(target, 0, moved);
        return next;
      });
    },
    [canReorder, commitRows]
  );

  const handleDeleteRow = useCallback(
    (id) => {
      setRows((prev) => {
        const idx = prev.findIndex((r) => r.id === id);
        if (idx < 0) return prev;
        const removed = prev[idx];
        const next = prev.filter((r) => r.id !== id);
        saveRouteTable(userEmail, next);
        setSavedClock(fmtClock());

        if (removed.name.trim() || removed.route.trim() || removed.note.trim()) {
          setUndoState({ row: removed, index: idx });
          if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
          undoTimerRef.current = setTimeout(() => setUndoState(null), 5500);
        }
        return next;
      });
    },
    [userEmail]
  );

  const handleUndoDelete = () => {
    if (!undoState) return;
    const { row, index } = undoState;
    commitRows((prev) => {
      if (prev.some((r) => r.id === row.id)) return prev;
      const next = [...prev];
      next.splice(Math.min(index, next.length), 0, row);
      return next;
    });
    setUndoState(null);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
  };

  const handleClearAll = async () => {
    if (rows.length === 0) return;
    const ok = await confirm({
      title: 'Xóa toàn bộ bảng chia tuyến',
      message: `Bạn có chắc muốn xóa tất cả ${rows.length} dòng trong bảng chia tuyến của tài khoản này?`,
      confirmText: 'Xóa toàn bộ',
      cancelText: 'Hủy',
      type: 'warning',
    });
    if (!ok) return;
    commitRows([]);
    setUndoState(null);
    setNotice({ tone: 'info', text: 'Đã xóa toàn bộ bảng chia tuyến.' });
  };

  const handleCopyZalo = async () => {
    const source = hasFilters ? visibleRows : rows;
    const text = buildZaloShareText(source, { includeNote: showNoteCol });
    if (!text) {
      setNotice({ tone: 'info', text: 'Chưa có dữ liệu tên hoặc tuyến để sao chép.' });
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      const count = source.filter((r) => r.name.trim() || r.route.trim()).length;
      setCopiedZalo(true);
      setNotice({ tone: 'success', text: `Đã copy ${count} dòng chia tuyến — sẵn sàng dán vào Zalo.` });
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedZalo(false), 2000);
    } catch {
      setNotice({ tone: 'error', text: 'Trình duyệt không cho phép sao chép tự động.' });
    }
  };

  const handleExportExcel = () => {
    const validCount = rows.filter((r) => r.name.trim() || r.route.trim() || r.note.trim()).length;
    if (validCount === 0) {
      setNotice({ tone: 'info', text: 'Chưa có dữ liệu để xuất file Excel.' });
      return;
    }
    const exported = exportRouteTableExcel(rows, { includeNote: showNoteCol });
    setNotice({ tone: 'success', text: `Đã xuất ${exported} dòng ra file Excel (.xlsx).` });
  };

  const handleExportJson = () => {
    const valid = rows.filter((r) => r.name.trim() || r.route.trim() || r.note.trim());
    if (valid.length === 0) {
      setNotice({ tone: 'info', text: 'Chưa có dữ liệu để xuất file JSON.' });
      return;
    }
    const json = exportRouteTableJson(valid, userEmail);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `bang-chia-tuyen-${stamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice({ tone: 'success', text: `Đã xuất ${valid.length} dòng ra file JSON.` });
  };

  const handlePickImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const imported = await parseRouteImportFile(file);
      setPendingImport({ fileName: file.name, rows: imported });
    } catch (err) {
      setNotice({ tone: 'error', text: err.message || 'Không đọc được file bảng chia tuyến.' });
    }
  };

  const applyImport = (mode) => {
    if (!pendingImport) return;
    const incoming = pendingImport.rows;
    if (mode === 'replace') {
      commitRows(incoming);
      setNotice({
        tone: 'success',
        text: `Đã thay thế bảng bằng ${incoming.length} dòng từ "${pendingImport.fileName}".`,
      });
    } else {
      commitRows((prev) => {
        const cleanPrev = prev.filter((r) => r.name.trim() || r.route.trim() || r.note.trim());
        const existingIds = new Set(cleanPrev.map((r) => r.id));
        const normalized = incoming.map((r) =>
          existingIds.has(r.id) ? { ...r, id: createRouteRowId() } : r
        );
        return [...cleanPrev, ...normalized];
      });
      setNotice({
        tone: 'success',
        text: `Đã gộp thêm ${incoming.length} dòng từ "${pendingImport.fileName}".`,
      });
    }
    setPendingImport(null);
  };

  return (
    <main className="app-shell app-shell--wide rt-page">
      <div className="page-heading td-heading">
        <div>
          <h1>Bảng chia tuyến</h1>
          <p className="muted">
            Chỉnh sửa trực tiếp trên từng ô như Excel, hỗ trợ dán nhiều dòng (<kbd className="qr-kbd">Ctrl+V</kbd>) — tự lưu riêng cho tài khoản{' '}
            <span className="td-account-tag">{userEmail || 'nội bộ'}</span>.
          </p>
        </div>

        <div className="td-head-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv,.json,application/json"
            onChange={handlePickImportFile}
            hidden
          />
          <button
            type="button"
            className="btn-primary td-action-btn"
            onClick={() => handleAddRows(1)}
          >
            <PlusIcon size={15} />
            <span>Thêm dòng</span>
          </button>
          <button
            type="button"
            className="btn-secondary td-action-btn"
            onClick={handleCopyZalo}
            disabled={stats.total === 0}
          >
            {copiedZalo ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
            <span>{copiedZalo ? 'Đã copy Zalo' : 'Copy gửi Zalo'}</span>
          </button>
          <button
            type="button"
            className="btn-secondary td-action-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <UploadIcon size={15} />
            <span>Nhập Excel / JSON</span>
          </button>
          <button
            type="button"
            className="btn-secondary td-action-btn"
            onClick={handleExportExcel}
            disabled={stats.total === 0}
          >
            <FileSpreadsheetIcon size={15} />
            <span>Xuất Excel</span>
          </button>
          <button
            type="button"
            className="btn-secondary td-action-btn"
            onClick={handleExportJson}
            disabled={stats.total === 0}
          >
            <DownloadIcon size={15} />
            <span>JSON</span>
          </button>
          <button
            type="button"
            className="danger-ghost td-action-btn"
            onClick={handleClearAll}
            disabled={rows.length === 0}
          >
            <TrashIcon size={15} />
            <span>Xóa bảng</span>
          </button>
        </div>
      </div>

      {/* Inline Import Confirmation */}
      {pendingImport && (
        <div className="td-banner td-banner--import" role="region" aria-label="Xác nhận nhập bảng chia tuyến">
          <div className="td-banner-copy">
            <strong>Đọc được {pendingImport.rows.length} dòng chia tuyến</strong>
            <span>từ file &ldquo;{pendingImport.fileName}&rdquo;. Chọn cách nhập:</span>
          </div>
          <div className="td-banner-actions">
            <button type="button" className="btn-primary td-btn-sm" onClick={() => applyImport('merge')}>
              Gộp thêm vào bảng
            </button>
            <button type="button" className="btn-secondary td-btn-sm" onClick={() => applyImport('replace')}>
              Thay thế bảng hiện tại
            </button>
            <button type="button" className="td-text-btn" onClick={() => setPendingImport(null)}>
              Hủy
            </button>
          </div>
        </div>
      )}

      {/* Undo delete bar */}
      {undoState && (
        <div className="td-banner td-banner--undo" role="status" aria-atomic="true">
          <span>
            Đã xóa dòng <strong>&ldquo;{undoState.row.name || undoState.row.route || 'không tên'}&rdquo;</strong>.
          </span>
          <button type="button" className="td-undo-btn" onClick={handleUndoDelete}>
            <RotateCcwIcon size={14} />
            <span>Hoàn tác</span>
          </button>
        </div>
      )}

      {notice && (
        <div className={`td-banner td-banner--${notice.tone}`} role="status" aria-atomic="true">
          <span>{notice.text}</span>
          <button
            type="button"
            className="td-icon-btn"
            onClick={() => setNotice(null)}
            aria-label="Đóng thông báo"
          >
            <CloseIcon size={14} />
          </button>
        </div>
      )}

      {/* 4 Compact Interactive Summary Cards */}
      <section className="td-kpi-strip" aria-label="Tóm tắt bảng chia tuyến">
        <button
          type="button"
          className={`td-kpi-card${filterMode === 'all' ? ' is-active' : ''}`}
          onClick={() => setFilterMode('all')}
        >
          <span className="td-kpi-label">Tổng nhân sự</span>
          <strong className="td-kpi-val">{stats.total}</strong>
          <span className="td-kpi-sub">{rows.length} dòng trong bảng</span>
        </button>

        <button
          type="button"
          className={`td-kpi-card${filterMode === 'assigned' ? ' is-active' : ''}`}
          onClick={() => setFilterMode('assigned')}
        >
          <span className="td-kpi-label">Đã gán tuyến</span>
          <strong className="td-kpi-val td-kpi-val--success">{stats.assigned}</strong>
          <span className="td-kpi-sub">Đủ thông tin phân tuyến</span>
        </button>

        <button
          type="button"
          className={`td-kpi-card${filterMode === 'unassigned' ? ' is-active' : ''}`}
          onClick={() => setFilterMode('unassigned')}
        >
          <span className="td-kpi-label">Chưa có tuyến</span>
          <strong className={`td-kpi-val${stats.unassigned > 0 ? ' td-kpi-val--info' : ''}`}>
            {stats.unassigned}
          </strong>
          <span className="td-kpi-sub">Dòng đang để trống ô Tuyến</span>
        </button>

        <button
          type="button"
          className={`td-kpi-card${filterMode === 'duplicate' ? ' is-active' : ''}`}
          onClick={() => setFilterMode('duplicate')}
        >
          <span className="td-kpi-label">Trùng tên</span>
          <strong className={`td-kpi-val${stats.duplicateRows > 0 ? ' td-kpi-val--danger' : ''}`}>
            {stats.duplicateRows}
          </strong>
          <span className="td-kpi-sub">
            {stats.duplicateRows > 0 ? 'Nhấn để lọc và rà soát' : 'Không có tên trùng lặp'}
          </span>
        </button>
      </section>

      {/* Main Editable Table Panel */}
      <section className="panel rt-panel" aria-label="Bảng chia tuyến chỉnh sửa trực tiếp">
        <div className="rt-toolbar">
          <div className="rt-toolbar-left">
            <div className="td-search-wrap rt-search">
              <SearchIcon size={15} className="td-search-icon" />
              <label htmlFor="rt-search" className="sr-only">
                Tìm theo tên, tuyến hoặc ghi chú
              </label>
              <input
                id="rt-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên, mã tuyến, khu vực, ghi chú…"
              />
            </div>

            <label htmlFor="rt-sort" className="sr-only">
              Sắp xếp bảng chia tuyến
            </label>
            <select
              id="rt-sort"
              className="td-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="manual">Thứ tự bảng</option>
              <option value="name">Sắp xếp: Tên (A–Z)</option>
              <option value="route">Sắp xếp: Tuyến (A–Z)</option>
            </select>

            <button
              type="button"
              className={`rt-col-toggle${showNoteCol ? ' is-active' : ''}`}
              onClick={toggleNoteColumn}
              aria-pressed={showNoteCol}
            >
              <SlidersIcon size={14} />
              <span>{showNoteCol ? 'Ẩn cột Ghi chú' : 'Hiện cột Ghi chú'}</span>
            </button>

            {hasFilters && (
              <button type="button" className="td-text-btn" onClick={resetFilters}>
                Đặt lại
              </button>
            )}
          </div>

          <div className="rt-toolbar-right">
            <span className="rt-save-status" role="status" aria-atomic="true">
              <span className="rt-save-dot" aria-hidden="true" />
              <span>{savedClock ? `Đã lưu tự động · ${savedClock}` : 'Tự động lưu theo tài khoản'}</span>
            </span>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="td-empty rt-empty">
            <div className="td-empty-icon" aria-hidden="true">
              <RouteMapIcon size={24} />
            </div>
            <h2>Bảng chia tuyến đang trống</h2>
            <p className="muted">
              Thêm dòng để nhập trực tiếp Tên &amp; Tuyến, nhập từ file Excel/JSON, hoặc dán thẳng nhiều dòng từ Excel bằng phím <kbd className="qr-kbd">Ctrl+V</kbd>.
            </p>
            <div className="rt-empty-actions">
              <button type="button" className="btn-primary td-action-btn" onClick={() => handleAddRows(1)}>
                <PlusIcon size={15} />
                <span>Thêm dòng đầu tiên</span>
              </button>
              <button type="button" className="btn-secondary td-action-btn" onClick={() => handleAddRows(5)}>
                <PlusIcon size={15} />
                <span>Tạo nhanh 5 dòng trống</span>
              </button>
              <button
                type="button"
                className="btn-secondary td-action-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadIcon size={15} />
                <span>Nhập từ Excel / JSON</span>
              </button>
            </div>
          </div>
        ) : visibleRows.length === 0 ? (
          <div className="td-empty td-empty--filtered">
            <h2>Không có dòng nào khớp bộ lọc</h2>
            <p className="muted">Thử thay đổi từ khóa tìm kiếm hoặc đặt lại điều kiện lọc.</p>
            <button type="button" className="btn-secondary" onClick={resetFilters}>
              Đặt lại bộ lọc
            </button>
          </div>
        ) : (
          <div className="rt-table-wrap">
            <table className="rt-table" ref={tableRef}>
              <thead>
                <tr>
                  <th className="rt-th-stt">STT</th>
                  <th className="rt-th-name">Tên</th>
                  <th className="rt-th-route">Tuyến</th>
                  {showNoteCol && <th className="rt-th-note">Ghi chú</th>}
                  <th className="rt-th-actions">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row, idx) => {
                  const normName = normalizeSearchText(row.name);
                  const isDuplicate = Boolean(normName && stats.dupeSet.has(normName));
                  const isUnassigned =
                    !row.route.trim() && (row.name.trim().length > 0 || row.note.trim().length > 0);
                  return (
                    <RouteTableRow
                      key={row.id}
                      row={row}
                      displayIndex={idx}
                      totalVisible={visibleRows.length}
                      showNoteCol={showNoteCol}
                      isDuplicate={isDuplicate}
                      isUnassigned={isUnassigned}
                      canReorder={canReorder}
                      onFieldChange={handleFieldChange}
                      onKeyDown={handleCellKeyDown}
                      onPaste={handleCellPaste}
                      onMove={handleMoveRow}
                      onDelete={handleDeleteRow}
                    />
                  );
                })}
              </tbody>
            </table>

            <div className="rt-table-foot">
              <button
                type="button"
                className="rt-add-inline-btn"
                onClick={() => handleAddRows(1)}
              >
                <PlusIcon size={15} />
                <span>Thêm dòng mới (hoặc nhấn Enter ở dòng cuối)</span>
              </button>
              <span className="rt-kbd-hints">
                <kbd className="qr-kbd">Tab</kbd> qua ô · <kbd className="qr-kbd">Enter</kbd> xuống dòng ·{' '}
                <kbd className="qr-kbd">Ctrl+V</kbd> dán từ Excel
              </span>
            </div>
          </div>
        )}
      </section>

      <ConfirmDialog
        isOpen={dialogState.isOpen}
        title={dialogState.title}
        message={dialogState.message}
        confirmText={dialogState.confirmText}
        cancelText={dialogState.cancelText}
        type={dialogState.type}
        onConfirm={dialogState.onConfirm}
        onCancel={dialogState.onCancel}
      />
    </main>
  );
}
