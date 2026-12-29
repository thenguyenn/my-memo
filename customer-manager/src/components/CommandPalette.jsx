import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { normalizeSearchText } from '../config/navigation';
import {
  ArrowRightIcon,
  CloseIcon,
  MoonIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  SearchIcon,
  SunIcon,
} from './Icons';

export function CommandPalette({
  isOpen,
  onClose,
  items,
  todoSummary,
  isDark,
  onToggleTheme,
  sidebarCollapsed,
  onToggleSidebar,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const actions = useMemo(() => {
    const pageActions = items.map((item) => ({
      id: `nav:${item.id}`,
      kind: 'page',
      label: item.label,
      subtitle: item.description,
      groupLabel: item.groupLabel,
      to: item.to,
      icon: item.icon,
      badge:
        item.hasTodoBadge && todoSummary?.pending > 0
          ? `${todoSummary.pending} việc`
          : null,
      urgent: Boolean(item.hasTodoBadge && todoSummary?.urgent > 0),
      isCurrent: location.pathname === item.to,
      searchText: normalizeSearchText(
        `${item.label} ${item.groupLabel} ${item.description || ''} ${(item.keywords || []).join(' ')}`
      ),
    }));

    const quickCommands = [
      {
        id: 'cmd:theme',
        kind: 'command',
        label: isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối',
        subtitle: 'Đổi chế độ hiển thị toàn ứng dụng',
        groupLabel: 'Thao tác nhanh',
        icon: isDark ? SunIcon : MoonIcon,
        searchText: normalizeSearchText('doi giao dien sang toi dark light theme'),
        run: () => onToggleTheme(),
      },
      {
        id: 'cmd:sidebar',
        kind: 'command',
        label: sidebarCollapsed
          ? 'Ghim cố định thanh menu bên trái'
          : 'Chuyển thanh menu sang tự thu gọn & sổ khi rê chuột',
        subtitle: 'Tùy chỉnh chế độ hiển thị thanh điều hướng trên desktop',
        groupLabel: 'Thao tác nhanh',
        icon: sidebarCollapsed ? PanelLeftOpenIcon : PanelLeftCloseIcon,
        searchText: normalizeSearchText('ghim thu gon mo rong hover sidebar thanh menu taskbar'),
        run: () => onToggleSidebar(),
      },
    ];

    return [...pageActions, ...quickCommands];
  }, [items, todoSummary, isDark, onToggleTheme, sidebarCollapsed, onToggleSidebar, location.pathname]);

  const filtered = useMemo(() => {
    const q = normalizeSearchText(query);
    if (!q) return actions;
    const terms = q.split(/\s+/).filter(Boolean);
    return actions.filter((a) => terms.every((t) => a.searchText.includes(t)));
  }, [actions, query]);

  useEffect(() => {
    if (!isOpen) return undefined;
    setQuery('');
    setActiveIndex(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex((prev) => {
      if (filtered.length === 0) return 0;
      return Math.min(prev, filtered.length - 1);
    });
  }, [filtered.length]);

  const execute = (entry) => {
    if (!entry) return;
    onClose();
    if (entry.kind === 'page' && entry.to) {
      navigate(entry.to);
    } else if (entry.run) {
      entry.run();
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length > 0) setActiveIndex((i) => (i + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length > 0) setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      execute(filtered[activeIndex]);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="cmdk-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="cmdk-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Mở nhanh trang và thao tác"
        onKeyDown={onKeyDown}
      >
        <div className="cmdk-search-row">
          <SearchIcon size={17} className="cmdk-search-icon" />
          <label htmlFor="cmdk-search-input" className="sr-only">
            Tìm trang hoặc thao tác nhanh
          </label>
          <input
            ref={inputRef}
            id="cmdk-search-input"
            type="text"
            className="cmdk-input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Nhập tên trang (VD: Care đơn, Công việc, Tạo QR, Báo cáo)…"
            autoComplete="off"
          />
          <button
            type="button"
            className="cmdk-close-btn"
            onClick={onClose}
            aria-label="Đóng hộp mở nhanh"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <div className="cmdk-results" role="listbox" aria-label="Kết quả mở nhanh">
          {filtered.length === 0 ? (
            <div className="cmdk-empty">
              Không tìm thấy trang hoặc thao tác phù hợp với &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((entry, idx) => {
              const Icon = entry.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={entry.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`cmdk-item${isSelected ? ' is-selected' : ''}${entry.isCurrent ? ' is-current' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => execute(entry)}
                >
                  <span className="cmdk-item-icon">
                    <Icon size={17} />
                  </span>
                  <span className="cmdk-item-copy">
                    <span className="cmdk-item-title-row">
                      <span className="cmdk-item-label">{entry.label}</span>
                      <span className="cmdk-item-group">{entry.groupLabel}</span>
                      {entry.badge && (
                        <span className={`cmdk-item-badge${entry.urgent ? ' is-urgent' : ''}`}>
                          {entry.badge}
                        </span>
                      )}
                    </span>
                    {entry.subtitle && <span className="cmdk-item-sub">{entry.subtitle}</span>}
                  </span>
                  <span className="cmdk-item-enter" aria-hidden="true">
                    {entry.isCurrent ? 'Đang mở' : <ArrowRightIcon size={14} />}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="cmdk-foot">
          <span>
            <kbd className="qr-kbd">↑</kbd> <kbd className="qr-kbd">↓</kbd> chọn
          </span>
          <span>
            <kbd className="qr-kbd">Enter</kbd> mở ngay
          </span>
          <span>
            <kbd className="qr-kbd">Esc</kbd> đóng
          </span>
        </div>
      </div>
    </div>
  );
}
