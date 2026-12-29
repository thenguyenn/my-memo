import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useVerification } from '../context/VerificationContext';
import { useConfirm } from '../hooks/useConfirm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  computeTodoSummary,
  createId,
  createTodoItem,
  exportTodosPayload,
  getPriorityMeta,
  getShiftMeta,
  isTodoOverdue,
  loadTodos,
  parseImportedTodosJson,
  saveTodos,
  subscribeTodos,
  TODO_PRIORITIES,
  TODO_SHIFT_BUCKETS,
  TODO_STATUSES,
  TODO_TEMPLATES,
} from '../services/todoService';
import { normalizeSearchText } from '../config/navigation';
import {
  CalendarClockIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  FlagIcon,
  ListChecksIcon,
  PinIcon,
  PlusIcon,
  RotateCcwIcon,
  SearchIcon,
  TrashIcon,
  UploadIcon,
} from '../components/Icons';

function formatDueDisplay(dueAt, shiftBucket) {
  if (!dueAt) return getShiftMeta(shiftBucket).label;
  const d = new Date(dueAt);
  if (Number.isNaN(d.getTime())) return getShiftMeta(shiftBucket).label;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mi} · ${dd}/${mm}`;
}

function formatDateTimeLocal(isoOrLocal) {
  if (!isoOrLocal) return '';
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(isoOrLocal)) {
    return isoOrLocal.slice(0, 16);
  }
  const d = new Date(isoOrLocal);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const TodoRow = memo(function TodoRow({
  item,
  isSelected,
  isOverdue,
  copiedCode,
  onSelect,
  onToggleDone,
  onToggleInProgress,
  onTogglePin,
  onCopyRef,
  onDelete,
}) {
  const prio = getPriorityMeta(item.priority);
  const totalSub = item.subtasks.length;
  const doneSub = item.subtasks.filter((s) => s.done).length;
  const isDone = item.status === 'done';
  const isInProgress = item.status === 'in_progress';

  return (
    <div
      className={[
        'td-row',
        isSelected && 'is-selected',
        isDone && 'is-done',
        isOverdue && 'is-overdue',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <button
        type="button"
        className={`td-check-btn${isDone ? ' is-checked' : ''}`}
        onClick={() => onToggleDone(item.id)}
        aria-pressed={isDone}
        aria-label={isDone ? `Đánh dấu chưa xong: ${item.title}` : `Đánh dấu hoàn thành: ${item.title}`}
        title={isDone ? 'Chuyển lại chưa xong' : 'Đánh dấu hoàn thành'}
      >
        {isDone && <CheckIcon size={13} />}
      </button>

      <button
        type="button"
        className="td-row-main"
        onClick={() => onSelect(item.id)}
        aria-current={isSelected ? 'true' : undefined}
      >
        <div className="td-row-top">
          <span className="td-row-title">{item.title}</span>
          {item.pinned && (
            <span className="td-pin-tag" aria-label="Đã ghim">
              <PinIcon size={12} />
            </span>
          )}
        </div>

        <div className="td-row-meta">
          <span className={`td-chip td-chip--prio td-prio--${prio.id}`}>
            <FlagIcon size={11} />
            <span>{prio.label}</span>
          </span>

          {isInProgress && (
            <span className="td-chip td-chip--progress">Đang xử lý</span>
          )}

          <span className={`td-chip td-chip--due${isOverdue ? ' is-overdue' : ''}`}>
            <CalendarClockIcon size={11} />
            <span>
              {isOverdue
                ? `Quá hạn · ${formatDueDisplay(item.dueAt, item.shiftBucket)}`
                : formatDueDisplay(item.dueAt, item.shiftBucket)}
            </span>
          </span>

          {totalSub > 0 && (
            <span className="td-chip td-chip--sub" title={`Hoàn thành ${doneSub}/${totalSub} việc con`}>
              <ListChecksIcon size={11} />
              <span>
                {doneSub}/{totalSub}
              </span>
            </span>
          )}
        </div>
      </button>

      <div className="td-row-actions">
        {item.refCode && (
          <button
            type="button"
            className={`td-ref-btn${copiedCode === item.refCode ? ' is-copied' : ''}`}
            onClick={() => onCopyRef(item.refCode)}
            title={`Sao chép mã ${item.refCode}`}
            aria-label={`Sao chép mã vận đơn hoặc SĐT ${item.refCode}`}
          >
            <span className="td-ref-code">{item.refCode}</span>
            {copiedCode === item.refCode ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
          </button>
        )}

        {!isDone && (
          <button
            type="button"
            className={`td-icon-btn${isInProgress ? ' is-active' : ''}`}
            onClick={() => onToggleInProgress(item.id)}
            aria-pressed={isInProgress}
            aria-label={isInProgress ? 'Chuyển về Cần làm' : 'Đánh dấu Đang làm'}
            title={isInProgress ? 'Đang làm (nhấn để chuyển về Cần làm)' : 'Đánh dấu Đang làm'}
          >
            <span className="td-progress-dot" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          className={`td-icon-btn${item.pinned ? ' is-pinned' : ''}`}
          onClick={() => onTogglePin(item.id)}
          aria-pressed={item.pinned}
          aria-label={item.pinned ? 'Bỏ ghim công việc' : 'Ghim công việc lên đầu'}
          title={item.pinned ? 'Bỏ ghim' : 'Ghim lên đầu'}
        >
          <PinIcon size={14} />
        </button>

        <button
          type="button"
          className="td-icon-btn td-icon-btn--danger"
          onClick={() => onDelete(item.id)}
          aria-label={`Xóa công việc ${item.title}`}
          title="Xóa công việc"
        >
          <TrashIcon size={14} />
        </button>
      </div>
    </div>
  );
});

export function TodoList() {
  const { user } = useVerification();
  const userEmail = user?.email || '';
  const { dialogState, confirm } = useConfirm();

  const [items, setItems] = useState(() => loadTodos(userEmail));
  const [selectedId, setSelectedId] = useState(null);

  // Quick-add form state
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState('normal');
  const [newShift, setNewShift] = useState('ca-nay');
  const [newRefCode, setNewRefCode] = useState('');
  const [newDueAt, setNewDueAt] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);

  // Filters & sorting
  const [statusTab, setStatusTab] = useState('open'); // 'open' | 'in_progress' | 'urgent' | 'done' | 'all'
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('priority'); // 'priority' | 'due' | 'updated'

  // Subtask draft inside detail panel
  const [subtaskDraft, setSubtaskDraft] = useState('');

  // Feedback, Undo, Import state
  const [statusNotice, setStatusNotice] = useState(null); // { tone: 'success'|'error'|'info', text }
  const [undoDelete, setUndoDelete] = useState(null); // { item, index }
  const [pendingImport, setPendingImport] = useState(null); // { fileName, items }
  const [copiedCode, setCopiedCode] = useState('');

  const fileInputRef = useRef(null);
  const undoTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  // Đồng bộ khi đổi tài khoản hoặc tab khác sửa localStorage
  useEffect(() => {
    setItems(loadTodos(userEmail));
    setSelectedId(null);
    return subscribeTodos(() => {
      setItems(loadTodos(userEmail));
    });
  }, [userEmail]);

  useEffect(() => {
    if (!statusNotice) return undefined;
    const t = setTimeout(() => setStatusNotice(null), 3600);
    return () => clearTimeout(t);
  }, [statusNotice]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Đóng panel chi tiết trên mobile bằng phím Esc
  useEffect(() => {
    if (!selectedId) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && window.innerWidth < 1100) {
        setSelectedId(null);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selectedId]);

  const commit = useCallback(
    (updater) => {
      setItems((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        return saveTodos(userEmail, next);
      });
    },
    [userEmail]
  );

  const summary = useMemo(() => computeTodoSummary(items), [items]);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedId) || null,
    [items, selectedId]
  );

  const priorityCounts = useMemo(() => {
    const map = {};
    for (const p of TODO_PRIORITIES) map[p.id] = 0;
    for (const item of items) {
      if (item.status !== 'done') {
        map[item.priority] = (map[item.priority] || 0) + 1;
      }
    }
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    const nowMs = Date.now();
    const q = normalizeSearchText(searchQuery);

    const list = items.filter((item) => {
      if (statusTab === 'open' && item.status === 'done') return false;
      if (statusTab === 'in_progress' && item.status !== 'in_progress') return false;
      if (statusTab === 'done' && item.status !== 'done') return false;
      if (statusTab === 'urgent') {
        if (item.status === 'done') return false;
        if (item.priority !== 'urgent' && !isTodoOverdue(item, nowMs)) return false;
      }
      if (priorityFilter !== 'all' && item.priority !== priorityFilter) return false;

      if (q) {
        const hay = normalizeSearchText(
          `${item.title} ${item.note} ${item.refCode} ${item.subtasks.map((s) => s.text).join(' ')}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (statusTab === 'all' && (a.status === 'done') !== (b.status === 'done')) {
        return a.status === 'done' ? 1 : -1;
      }
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;

      if (sortBy === 'due') {
        const aDue = a.dueAt ? new Date(a.dueAt).getTime() : Number.POSITIVE_INFINITY;
        const bDue = b.dueAt ? new Date(b.dueAt).getTime() : Number.POSITIVE_INFINITY;
        if (aDue !== bDue) return aDue - bDue;
      } else if (sortBy === 'updated') {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      } else {
        const aOver = isTodoOverdue(a, nowMs) ? 1 : 0;
        const bOver = isTodoOverdue(b, nowMs) ? 1 : 0;
        if (aOver !== bOver) return bOver - aOver;

        const prioDiff = getPriorityMeta(b.priority).weight - getPriorityMeta(a.priority).weight;
        if (prioDiff !== 0) return prioDiff;

        const progDiff = (b.status === 'in_progress' ? 1 : 0) - (a.status === 'in_progress' ? 1 : 0);
        if (progDiff !== 0) return progDiff;
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return sorted;
  }, [items, statusTab, priorityFilter, searchQuery, sortBy]);

  const hasActiveFilters =
    priorityFilter !== 'all' ||
    searchQuery.trim() !== '' ||
    statusTab !== 'open';

  const resetFilters = () => {
    setStatusTab('open');
    setPriorityFilter('all');
    setSearchQuery('');
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) {
      setStatusNotice({ tone: 'error', text: 'Vui lòng nhập nội dung công việc trước khi thêm.' });
      return;
    }
    const created = createTodoItem({
      title,
      priority: newPriority,
      shiftBucket: newShift,
      refCode: newRefCode.trim(),
      dueAt: newDueAt ? new Date(newDueAt).toISOString() : '',
    });
    commit((prev) => [created, ...prev]);
    setNewTitle('');
    setNewRefCode('');
    setNewDueAt('');
    setSelectedId(created.id);
    if (statusTab === 'done') setStatusTab('open');
    setStatusNotice({ tone: 'success', text: `Đã thêm công việc "${created.title}".` });
  };

  const handleAddTemplate = (tpl) => {
    const created = createTodoItem({
      title: tpl.title,
      priority: tpl.priority,
      shiftBucket: tpl.shiftBucket,
      note: tpl.note,
      subtasks: tpl.subtasks,
    });
    commit((prev) => [created, ...prev]);
    setSelectedId(created.id);
    if (statusTab === 'done') setStatusTab('open');
    setStatusNotice({ tone: 'success', text: `Đã tạo từ mẫu "${tpl.title}".` });
  };

  const updateItem = useCallback(
    (id, patch) => {
      const now = new Date().toISOString();
      commit((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextStatus = patch.status !== undefined ? patch.status : item.status;
          return {
            ...item,
            ...patch,
            updatedAt: now,
            completedAt:
              nextStatus === 'done'
                ? item.completedAt || now
                : null,
          };
        })
      );
    },
    [commit]
  );

  const handleToggleDone = useCallback(
    (id) => {
      const now = new Date().toISOString();
      commit((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextDone = item.status !== 'done';
          return {
            ...item,
            status: nextDone ? 'done' : 'todo',
            updatedAt: now,
            completedAt: nextDone ? now : null,
          };
        })
      );
    },
    [commit]
  );

  const handleToggleInProgress = useCallback(
    (id) => {
      const now = new Date().toISOString();
      commit((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          return {
            ...item,
            status: item.status === 'in_progress' ? 'todo' : 'in_progress',
            updatedAt: now,
            completedAt: null,
          };
        })
      );
    },
    [commit]
  );

  const handleTogglePin = useCallback(
    (id) => {
      const now = new Date().toISOString();
      commit((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, pinned: !item.pinned, updatedAt: now } : item
        )
      );
    },
    [commit]
  );

  const handleCopyRef = useCallback(async (code) => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedCode(''), 1800);
    } catch {
      setStatusNotice({ tone: 'error', text: 'Trình duyệt không cho phép sao chép tự động.' });
    }
  }, []);

  const handleDeleteOne = useCallback(
    (id) => {
      setItems((prev) => {
        const index = prev.findIndex((i) => i.id === id);
        if (index < 0) return prev;
        const removed = prev[index];
        const next = prev.filter((i) => i.id !== id);
        saveTodos(userEmail, next);

        setUndoDelete({ item: removed, index });
        if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
        undoTimerRef.current = setTimeout(() => setUndoDelete(null), 5500);

        return next;
      });
      setSelectedId((cur) => (cur === id ? null : cur));
    },
    [userEmail]
  );

  const handleUndoDelete = () => {
    if (!undoDelete) return;
    const { item, index } = undoDelete;
    commit((prev) => {
      if (prev.some((x) => x.id === item.id)) return prev;
      const next = [...prev];
      next.splice(Math.min(index, next.length), 0, item);
      return next;
    });
    setSelectedId(item.id);
    setUndoDelete(null);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
  };

  const handleClearCompleted = async () => {
    if (summary.done === 0) return;
    const ok = await confirm({
      title: 'Dọn công việc đã hoàn thành',
      message: `Bạn có chắc muốn xóa ${summary.done} công việc đã hoàn thành khỏi danh sách?`,
      confirmText: 'Xóa việc đã xong',
      cancelText: 'Hủy',
      type: 'warning',
    });
    if (!ok) return;
    commit((prev) => prev.filter((item) => item.status !== 'done'));
    if (selectedItem?.status === 'done') setSelectedId(null);
    setStatusNotice({ tone: 'success', text: `Đã dọn ${summary.done} công việc đã hoàn thành.` });
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    const text = subtaskDraft.trim();
    if (!text) return;
    updateItem(selectedItem.id, {
      subtasks: [...selectedItem.subtasks, { id: createId('st'), text, done: false }],
    });
    setSubtaskDraft('');
  };

  const handleToggleSubtask = (subId) => {
    if (!selectedItem) return;
    updateItem(selectedItem.id, {
      subtasks: selectedItem.subtasks.map((s) => (s.id === subId ? { ...s, done: !s.done } : s)),
    });
  };

  const handleDeleteSubtask = (subId) => {
    if (!selectedItem) return;
    updateItem(selectedItem.id, {
      subtasks: selectedItem.subtasks.filter((s) => s.id !== subId),
    });
  };

  const handleExportJson = () => {
    if (items.length === 0) {
      setStatusNotice({ tone: 'info', text: 'Chưa có công việc nào để xuất.' });
      return;
    }
    const json = exportTodosPayload(items, userEmail);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `the-nguyen-cong-viec-${stamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusNotice({ tone: 'success', text: `Đã xuất ${items.length} công việc ra file JSON.` });
  };

  const handlePickImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseImportedTodosJson(text);
      setPendingImport({ fileName: file.name, items: imported });
    } catch (err) {
      setStatusNotice({ tone: 'error', text: err.message || 'Không đọc được file JSON.' });
    }
  };

  const applyImport = (mode) => {
    if (!pendingImport) return;
    const incoming = pendingImport.items;
    if (mode === 'replace') {
      commit(incoming);
      setSelectedId(incoming[0]?.id || null);
      setStatusNotice({
        tone: 'success',
        text: `Đã thay thế danh sách bằng ${incoming.length} công việc từ ${pendingImport.fileName}.`,
      });
    } else {
      commit((prev) => {
        const existingIds = new Set(prev.map((i) => i.id));
        const normalizedIncoming = incoming.map((item) =>
          existingIds.has(item.id) ? { ...item, id: createId('td') } : item
        );
        return [...normalizedIncoming, ...prev];
      });
      setStatusNotice({
        tone: 'success',
        text: `Đã gộp thêm ${incoming.length} công việc từ ${pendingImport.fileName}.`,
      });
    }
    setPendingImport(null);
  };

  const completionPct =
    summary.total > 0 ? Math.round((summary.done / summary.total) * 100) : 0;

  return (
    <main className="app-shell app-shell--wide td-page">
      <div className="page-heading td-heading">
        <div>
          <h1>Công việc trong ca</h1>
          <p className="muted">
            Quản lý đầu việc bưu cục, mã vận đơn cần gọi lại và lịch nhắc shipper — lưu riêng theo tài khoản{' '}
            <span className="td-account-tag">{userEmail || 'nội bộ'}</span>.
          </p>
        </div>

        <div className="td-head-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handlePickImportFile}
            hidden
          />
          <button type="button" className="btn-secondary td-action-btn" onClick={() => fileInputRef.current?.click()}>
            <UploadIcon size={15} />
            <span>Nhập JSON</span>
          </button>
          <button
            type="button"
            className="btn-secondary td-action-btn"
            onClick={handleExportJson}
            disabled={items.length === 0}
          >
            <DownloadIcon size={15} />
            <span>Xuất JSON</span>
          </button>
          <button
            type="button"
            className="danger-ghost td-action-btn"
            onClick={handleClearCompleted}
            disabled={summary.done === 0}
          >
            <TrashIcon size={15} />
            <span>Dọn việc đã xong ({summary.done})</span>
          </button>
        </div>
      </div>

      {/* Inline Import Mode Confirmation */}
      {pendingImport && (
        <div className="td-banner td-banner--import" role="region" aria-label="Xác nhận nhập file công việc">
          <div className="td-banner-copy">
            <strong>Sẵn sàng nhập {pendingImport.items.length} công việc</strong>
            <span>từ file &ldquo;{pendingImport.fileName}&rdquo;. Chọn cách áp dụng:</span>
          </div>
          <div className="td-banner-actions">
            <button type="button" className="btn-primary td-btn-sm" onClick={() => applyImport('merge')}>
              Gộp thêm vào danh sách
            </button>
            <button type="button" className="btn-secondary td-btn-sm" onClick={() => applyImport('replace')}>
              Thay thế toàn bộ
            </button>
            <button type="button" className="td-text-btn" onClick={() => setPendingImport(null)}>
              Hủy
            </button>
          </div>
        </div>
      )}

      {/* Status notice & Undo delete bar */}
      {undoDelete && (
        <div className="td-banner td-banner--undo" role="status" aria-atomic="true">
          <span>
            Đã xóa công việc <strong>&ldquo;{undoDelete.item.title}&rdquo;</strong>.
          </span>
          <button type="button" className="td-undo-btn" onClick={handleUndoDelete}>
            <RotateCcwIcon size={14} />
            <span>Hoàn tác</span>
          </button>
        </div>
      )}

      {statusNotice && (
        <div className={`td-banner td-banner--${statusNotice.tone}`} role="status" aria-atomic="true">
          <span>{statusNotice.text}</span>
          <button
            type="button"
            className="td-icon-btn"
            onClick={() => setStatusNotice(null)}
            aria-label="Đóng thông báo"
          >
            <CloseIcon size={14} />
          </button>
        </div>
      )}

      {/* 4 Interactive KPI Filter Shortcuts */}
      <section className="td-kpi-strip" aria-label="Tổng quan nhanh công việc">
        <button
          type="button"
          className={`td-kpi-card${statusTab === 'open' ? ' is-active' : ''}`}
          onClick={() => setStatusTab('open')}
        >
          <span className="td-kpi-label">Cần xử lý</span>
          <strong className="td-kpi-val">{summary.pending}</strong>
          <span className="td-kpi-sub">Đầu việc chưa hoàn thành</span>
        </button>

        <button
          type="button"
          className={`td-kpi-card${statusTab === 'in_progress' ? ' is-active' : ''}`}
          onClick={() => setStatusTab('in_progress')}
        >
          <span className="td-kpi-label">Đang thực hiện</span>
          <strong className="td-kpi-val td-kpi-val--info">{summary.inProgress}</strong>
          <span className="td-kpi-sub">Đang theo sát trong ca</span>
        </button>

        <button
          type="button"
          className={`td-kpi-card${statusTab === 'urgent' ? ' is-active' : ''}`}
          onClick={() => setStatusTab('urgent')}
        >
          <span className="td-kpi-label">Gấp &amp; quá hạn</span>
          <strong className={`td-kpi-val${summary.urgent > 0 ? ' td-kpi-val--danger' : ''}`}>
            {summary.urgent}
          </strong>
          <span className="td-kpi-sub">
            {summary.overdue > 0 ? `${summary.overdue} việc đã quá giờ hẹn` : 'Không có việc quá hạn'}
          </span>
        </button>

        <button
          type="button"
          className={`td-kpi-card${statusTab === 'done' ? ' is-active' : ''}`}
          onClick={() => setStatusTab('done')}
        >
          <span className="td-kpi-label">Hoàn thành hôm nay</span>
          <strong className="td-kpi-val td-kpi-val--success">{summary.doneToday}</strong>
          <span className="td-kpi-sub">
            Tổng đã xong: {summary.done}/{summary.total} ({completionPct}%)
          </span>
        </button>
      </section>

      {/* Inline Quick-Add Composer */}
      <section className="panel td-composer" aria-label="Thêm công việc mới">
        <form onSubmit={handleQuickAdd} className="td-composer-form">
          <div className="td-composer-main">
            <label htmlFor="td-new-title" className="sr-only">
              Nội dung công việc cần làm
            </label>
            <input
              id="td-new-title"
              type="text"
              className="td-title-input"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Thêm việc cần làm nhanh (VD: Gọi khách đơn 81293... hẹn giao chiều) — nhấn Enter…"
              maxLength={240}
            />
            <button type="submit" className="btn-primary td-submit-btn">
              <PlusIcon size={15} />
              <span>Thêm việc</span>
            </button>
          </div>

          <div className="td-composer-controls">
            <div className="td-field">
              <label htmlFor="td-new-prio">Ưu tiên</label>
              <select
                id="td-new-prio"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
              >
                {TODO_PRIORITIES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="td-field">
              <label htmlFor="td-new-shift">Hạn ca</label>
              <select
                id="td-new-shift"
                value={newShift}
                onChange={(e) => setNewShift(e.target.value)}
              >
                {TODO_SHIFT_BUCKETS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="td-field td-field--ref">
              <label htmlFor="td-new-ref">MVĐ / SĐT</label>
              <input
                id="td-new-ref"
                type="text"
                className="td-mono-input"
                value={newRefCode}
                onChange={(e) => setNewRefCode(e.target.value)}
                placeholder="VD: 812039102 / 09..."
                maxLength={64}
              />
            </div>

            <div className="td-field td-field--due">
              <label htmlFor="td-new-due">Giờ hẹn (tùy chọn)</label>
              <input
                id="td-new-due"
                type="datetime-local"
                value={newDueAt}
                onChange={(e) => setNewDueAt(e.target.value)}
              />
            </div>

            <button
              type="button"
              className={`td-tpl-toggle${showTemplates ? ' is-open' : ''}`}
              onClick={() => setShowTemplates((v) => !v)}
              aria-expanded={showTemplates}
            >
              <ListChecksIcon size={14} />
              <span>Mẫu bưu cục</span>
            </button>
          </div>
        </form>

        {showTemplates && (
          <div className="td-tpl-bar" aria-label="Mẫu công việc bưu cục nhanh">
            <span className="td-tpl-caption">Thêm nhanh 1 chạm:</span>
            <div className="td-tpl-chips">
              {TODO_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className="td-tpl-chip"
                  onClick={() => handleAddTemplate(tpl)}
                >
                  <PlusIcon size={13} />
                  <span>{tpl.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Main Master-Detail Board */}
      <div className="td-board">
        <section className="panel td-list-panel" aria-label="Danh sách công việc">
          {/* Filter Toolbar */}
          <div className="td-toolbar">
            <div className="td-tabs" role="tablist" aria-label="Lọc theo trạng thái">
              {[
                { id: 'open', label: 'Chưa xong', count: summary.pending },
                { id: 'in_progress', label: 'Đang làm', count: summary.inProgress },
                { id: 'urgent', label: 'Gấp / Quá hạn', count: summary.urgent },
                { id: 'done', label: 'Đã xong', count: summary.done },
                { id: 'all', label: 'Tất cả', count: summary.total },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={statusTab === tab.id}
                  className={`td-tab${statusTab === tab.id ? ' is-active' : ''}`}
                  onClick={() => setStatusTab(tab.id)}
                >
                  <span>{tab.label}</span>
                  <span className="td-tab-count">{tab.count}</span>
                </button>
              ))}
            </div>

            <div className="td-filters">
              <div className="td-search-wrap">
                <SearchIcon size={15} className="td-search-icon" />
                <label htmlFor="td-search" className="sr-only">
                  Tìm kiếm công việc
                </label>
                <input
                  id="td-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm tên việc, ghi chú, MVĐ, SĐT…"
                />
              </div>

              <label htmlFor="td-filter-prio" className="sr-only">
                Lọc theo mức ưu tiên
              </label>
              <select
                id="td-filter-prio"
                className="td-select"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="all">Mọi ưu tiên</option>
                {TODO_PRIORITIES.map((p) => (
                  <option key={p.id} value={p.id}>
                    Ưu tiên: {p.label}
                  </option>
                ))}
              </select>

              <label htmlFor="td-sort" className="sr-only">
                Sắp xếp danh sách
              </label>
              <select
                id="td-sort"
                className="td-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="priority">Sắp xếp: Ưu tiên &amp; Ghim</option>
                <option value="due">Sắp xếp: Hạn gần nhất</option>
                <option value="updated">Sắp xếp: Mới cập nhật</option>
              </select>

              {hasActiveFilters && (
                <button type="button" className="td-text-btn" onClick={resetFilters}>
                  Đặt lại
                </button>
              )}
            </div>
          </div>

          {/* Task Rows or Empty State */}
          {items.length === 0 ? (
            <div className="td-empty">
              <div className="td-empty-icon" aria-hidden="true">
                <ListChecksIcon size={24} />
              </div>
              <h2>Chưa có công việc nào trong danh sách</h2>
              <p className="muted">
                Nhập đầu việc vào ô phía trên hoặc chọn nhanh một mẫu quy trình vận hành bưu cục bên dưới.
              </p>
              <div className="td-empty-templates">
                {TODO_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    className="td-empty-tpl-btn"
                    onClick={() => handleAddTemplate(tpl)}
                  >
                    <PlusIcon size={14} />
                    <span>{tpl.title}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="td-empty td-empty--filtered">
              <h2>Không có công việc nào khớp bộ lọc</h2>
              <p className="muted">Thử đổi tab trạng thái hoặc xóa điều kiện lọc hiện tại.</p>
              <button type="button" className="btn-secondary" onClick={resetFilters}>
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div className="td-rows" role="list">
              {filteredItems.map((item) => (
                <TodoRow
                  key={item.id}
                  item={item}
                  isSelected={item.id === selectedId}
                  isOverdue={isTodoOverdue(item)}
                  copiedCode={copiedCode}
                  onSelect={setSelectedId}
                  onToggleDone={handleToggleDone}
                  onToggleInProgress={handleToggleInProgress}
                  onTogglePin={handleTogglePin}
                  onCopyRef={handleCopyRef}
                  onDelete={handleDeleteOne}
                />
              ))}
            </div>
          )}
        </section>

        {/* Right Detail / Overview Column */}
        {selectedItem && (
          <div
            className="td-detail-scrim"
            onClick={() => setSelectedId(null)}
            aria-hidden="true"
          />
        )}

        <aside
          className={`panel td-detail-panel${selectedItem ? ' is-open' : ''}`}
          aria-label={selectedItem ? 'Chi tiết công việc' : 'Tổng hợp tiến độ ca'}
        >
          {selectedItem ? (
            <div className="td-detail-inner">
              <div className="td-detail-head">
                <h2>Chi tiết công việc</h2>
                <button
                  type="button"
                  className="td-icon-btn"
                  onClick={() => setSelectedId(null)}
                  aria-label="Đóng chi tiết công việc"
                >
                  <CloseIcon size={16} />
                </button>
              </div>

              <div className="td-detail-body">
                <div className="td-detail-field">
                  <label htmlFor="td-edit-title">Tiêu đề</label>
                  <input
                    id="td-edit-title"
                    type="text"
                    value={selectedItem.title}
                    onChange={(e) => updateItem(selectedItem.id, { title: e.target.value })}
                    maxLength={240}
                  />
                </div>

                <div className="td-detail-field">
                  <span className="td-detail-label">Trạng thái xử lý</span>
                  <div className="td-status-seg" role="group" aria-label="Đổi trạng thái">
                    {TODO_STATUSES.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        className={`td-status-seg-btn${selectedItem.status === st.id ? ' is-active' : ''}`}
                        onClick={() => updateItem(selectedItem.id, { status: st.id })}
                        aria-pressed={selectedItem.status === st.id}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="td-detail-grid">
                  <div className="td-detail-field">
                    <label htmlFor="td-edit-prio">Mức ưu tiên</label>
                    <select
                      id="td-edit-prio"
                      value={selectedItem.priority}
                      onChange={(e) => updateItem(selectedItem.id, { priority: e.target.value })}
                    >
                      {TODO_PRIORITIES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="td-detail-field">
                    <label htmlFor="td-edit-shift">Hạn ca</label>
                    <select
                      id="td-edit-shift"
                      value={selectedItem.shiftBucket}
                      onChange={(e) => updateItem(selectedItem.id, { shiftBucket: e.target.value })}
                    >
                      {TODO_SHIFT_BUCKETS.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="td-detail-field">
                  <label htmlFor="td-edit-due">Giờ hẹn cụ thể</label>
                  <input
                    id="td-edit-due"
                    type="datetime-local"
                    value={formatDateTimeLocal(selectedItem.dueAt)}
                    onChange={(e) =>
                      updateItem(selectedItem.id, {
                        dueAt: e.target.value ? new Date(e.target.value).toISOString() : '',
                      })
                    }
                  />
                </div>

                <div className="td-detail-field">
                  <label htmlFor="td-edit-ref">Mã vận đơn / SĐT liên quan</label>
                  <div className="td-ref-input-row">
                    <input
                      id="td-edit-ref"
                      type="text"
                      className="td-mono-input"
                      value={selectedItem.refCode}
                      onChange={(e) => updateItem(selectedItem.id, { refCode: e.target.value })}
                      placeholder="Nhập MVĐ hoặc SĐT để copy nhanh…"
                      maxLength={64}
                    />
                    {selectedItem.refCode && (
                      <button
                        type="button"
                        className="btn-secondary td-copy-inline"
                        onClick={() => handleCopyRef(selectedItem.refCode)}
                      >
                        {copiedCode === selectedItem.refCode ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                        <span>{copiedCode === selectedItem.refCode ? 'Đã copy' : 'Copy'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="td-detail-field">
                  <label htmlFor="td-edit-note">Ghi chú chi tiết</label>
                  <textarea
                    id="td-edit-note"
                    rows={3}
                    value={selectedItem.note}
                    onChange={(e) => updateItem(selectedItem.id, { note: e.target.value })}
                    placeholder="Ghi chú địa chỉ mới, lý do khách hẹn lại, tên shipper phụ trách…"
                    maxLength={2000}
                  />
                </div>

                {/* Subtasks Checklist */}
                <div className="td-subtasks">
                  <div className="td-subtasks-head">
                    <span className="td-detail-label">
                      Các bước thực hiện ({selectedItem.subtasks.filter((s) => s.done).length}/
                      {selectedItem.subtasks.length})
                    </span>
                  </div>

                  {selectedItem.subtasks.length > 0 && (
                    <ul className="td-subtask-list">
                      {selectedItem.subtasks.map((st) => (
                        <li key={st.id} className={`td-subtask-item${st.done ? ' is-done' : ''}`}>
                          <button
                            type="button"
                            className={`td-check-btn td-check-btn--sm${st.done ? ' is-checked' : ''}`}
                            onClick={() => handleToggleSubtask(st.id)}
                            aria-pressed={st.done}
                            aria-label={st.done ? `Bỏ chọn bước: ${st.text}` : `Hoàn thành bước: ${st.text}`}
                          >
                            {st.done && <CheckIcon size={11} />}
                          </button>
                          <span className="td-subtask-text">{st.text}</span>
                          <button
                            type="button"
                            className="td-icon-btn td-icon-btn--xs"
                            onClick={() => handleDeleteSubtask(st.id)}
                            aria-label={`Xóa bước ${st.text}`}
                          >
                            <CloseIcon size={12} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <form onSubmit={handleAddSubtask} className="td-subtask-form">
                    <label htmlFor="td-subtask-add" className="sr-only">
                      Thêm bước thực hiện mới
                    </label>
                    <input
                      id="td-subtask-add"
                      type="text"
                      value={subtaskDraft}
                      onChange={(e) => setSubtaskDraft(e.target.value)}
                      placeholder="Thêm bước con rồi nhấn Enter…"
                      maxLength={180}
                    />
                    <button type="submit" className="btn-secondary td-btn-sm" disabled={!subtaskDraft.trim()}>
                      <PlusIcon size={14} />
                      <span>Thêm</span>
                    </button>
                  </form>
                </div>
              </div>

              <div className="td-detail-foot">
                <button
                  type="button"
                  className="btn-secondary td-btn-sm"
                  onClick={() => handleTogglePin(selectedItem.id)}
                >
                  <PinIcon size={14} />
                  <span>{selectedItem.pinned ? 'Bỏ ghim' : 'Ghim lên đầu'}</span>
                </button>
                <button
                  type="button"
                  className="danger-ghost td-btn-sm"
                  onClick={() => handleDeleteOne(selectedItem.id)}
                >
                  <TrashIcon size={14} />
                  <span>Xóa việc</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="td-overview">
              <h2>Tiến độ trong ca</h2>
              <p className="muted">
                Chọn một công việc bên trái để sửa ghi chú, cập nhật hạn xử lý hoặc thêm các bước con.
              </p>

              <div className="td-progress-block">
                <div className="td-progress-meta">
                  <span>Tỷ lệ hoàn thành</span>
                  <strong>{completionPct}%</strong>
                </div>
                <div className="td-progress-bar" aria-hidden="true">
                  <span style={{ width: `${completionPct}%` }} />
                </div>
              </div>

              <div className="td-cat-summary">
                <div className="td-detail-label">Việc chưa xong theo mức ưu tiên</div>
                <div className="td-cat-list">
                  {TODO_PRIORITIES.map((prio) => (
                    <button
                      key={prio.id}
                      type="button"
                      className={`td-cat-row${priorityFilter === prio.id ? ' is-active' : ''}`}
                      onClick={() => {
                        setPriorityFilter((cur) => (cur === prio.id ? 'all' : prio.id));
                        if (statusTab === 'done') setStatusTab('open');
                      }}
                    >
                      <span className={`td-chip td-chip--prio td-prio--${prio.id}`}>
                        <FlagIcon size={11} />
                        <span>{prio.label}</span>
                      </span>
                      <strong className="td-cat-count">{priorityCounts[prio.id] || 0}</strong>
                    </button>
                  ))}
                </div>
              </div>

              <div className="td-quick-tpl-box">
                <div className="td-detail-label">Mẫu việc ca trực J&amp;T</div>
                <div className="td-quick-tpl-list">
                  {TODO_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      className="td-quick-tpl-item"
                      onClick={() => handleAddTemplate(tpl)}
                    >
                      <PlusIcon size={14} />
                      <span>{tpl.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>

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
