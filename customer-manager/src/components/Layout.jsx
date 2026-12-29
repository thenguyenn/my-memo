import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useVerification } from '../context/VerificationContext';
import { useTheme } from '../context/ThemeContext';
import { VerificationModal } from './VerificationModal';
import { CommandPalette } from './CommandPalette';
import {
  findNavContext,
  getVisibleNavGroups,
  getVisibleNavItems,
} from '../config/navigation';
import { getTodoSummary, subscribeTodos } from '../services/todoService';
import {
  BrandLogoMark,
  CloseIcon,
  LogInIcon,
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  PinIcon,
  SearchIcon,
  SunIcon,
} from './Icons';

const PIN_KEY = 'nav-sidebar-pinned-v2';

function loadPinned() {
  try {
    return localStorage.getItem(PIN_KEY) === '1';
  } catch {
    return false;
  }
}

function getInitials(user) {
  const src = (user?.name || user?.email || 'TN').trim();
  const parts = src.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
}

export function Layout() {
  const {
    user,
    isVerified,
    showVerifyModal,
    verify,
    requireVerification,
    cancelVerification,
    clearVerification,
  } = useVerification();

  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const [sidebarPinned, setSidebarPinned] = useState(loadPinned);
  const [sidebarHovered, setSidebarHovered] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [todoSummary, setTodoSummary] = useState(() =>
    isVerified ? getTodoSummary(user?.email) : { pending: 0, urgent: 0 }
  );

  const hoverTimerRef = useRef(null);
  const sidebarExpanded = sidebarPinned || sidebarHovered;

  const visibleGroups = useMemo(
    () => getVisibleNavGroups({ isVerified, isOwner: Boolean(user?.isOwner) }),
    [isVerified, user?.isOwner]
  );

  const visibleItems = useMemo(
    () => getVisibleNavItems({ isVerified, isOwner: Boolean(user?.isOwner) }),
    [isVerified, user?.isOwner]
  );

  const navContext = useMemo(() => findNavContext(location.pathname), [location.pathname]);

  const toggleSidebarPin = useCallback(() => {
    setSidebarPinned((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(PIN_KEY, next ? '1' : '0');
      } catch {
        // Bỏ qua nếu trình duyệt chặn storage
      }
      if (!next) {
        setSidebarHovered(false);
      }
      return next;
    });
  }, []);

  const handleSidebarEnter = useCallback(() => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setSidebarHovered(true);
  }, []);

  const handleSidebarLeave = useCallback(() => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setSidebarHovered(false);
      hoverTimerRef.current = null;
    }, 120);
  }, []);

  const handleSidebarBlur = useCallback((e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setSidebarHovered(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isVerified) {
      setTodoSummary({ pending: 0, urgent: 0 });
      return undefined;
    }
    const sync = () => setTodoSummary(getTodoSummary(user?.email));
    sync();
    return subscribeTodos(sync);
  }, [isVerified, user?.email]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onGlobalKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdkOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', onGlobalKey);
    return () => document.removeEventListener('keydown', onGlobalKey);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  const renderNavLink = (item, { inDrawer = false, onNavigate } = {}) => {
    const Icon = item.icon;
    const count = item.hasTodoBadge ? todoSummary.pending : 0;
    const hasUrgent = Boolean(item.hasTodoBadge && todoSummary.urgent > 0);
    const accessibleLabel =
      count > 0 ? `${item.label}, còn ${count} việc chưa xong` : item.label;

    return (
      <NavLink
        key={item.id}
        to={item.to}
        end={item.end}
        onClick={onNavigate}
        title={!inDrawer && !sidebarExpanded ? accessibleLabel : undefined}
        aria-label={accessibleLabel}
        className={({ isActive }) =>
          ['nav-item-link', isActive && 'active', inDrawer && 'nav-item-link--drawer']
            .filter(Boolean)
            .join(' ')
        }
      >
        <span className="nav-item-icon" aria-hidden="true">
          <Icon size={19} />
          {!inDrawer && count > 0 && (
            <span className={`nav-item-dot${hasUrgent ? ' is-urgent' : ''}`} />
          )}
        </span>
        <span className="nav-item-label">{item.label}</span>
        {count > 0 && (
          <span
            className={`nav-item-badge${hasUrgent ? ' is-urgent' : ''}`}
            aria-hidden="true"
          >
            {count > 99 ? '99+' : count}
          </span>
        )}
      </NavLink>
    );
  };

  return (
    <div className={`app-layout${sidebarPinned ? ' app-layout--pinned' : ''}`}>
      {/* Desktop Hover-to-Expand Grouped Taskbar Slot */}
      <div className={`nav-sidebar-slot${sidebarPinned ? ' is-pinned' : ''}`}>
        <aside
          className={[
            'nav-sidebar',
            sidebarExpanded ? 'is-expanded' : 'is-collapsed',
            sidebarPinned ? 'is-pinned' : 'is-auto-expand',
          ].join(' ')}
          aria-label="Điều hướng chính"
          onMouseEnter={handleSidebarEnter}
          onMouseLeave={handleSidebarLeave}
          onFocus={handleSidebarEnter}
          onBlur={handleSidebarBlur}
        >
          <div className="nav-sidebar-head">
            <NavLink to="/" className="nav-brand" aria-label="The Nguyen - Trang chủ">
              <span className="tn-brand-badge" aria-hidden="true">
                <BrandLogoMark size={34} />
              </span>
              <span className="nav-brand-text">
                <span className="bento-brand-name">The Nguyen</span>
                <span className="nav-brand-sub">J&amp;T Operations</span>
              </span>
            </NavLink>

            <button
              type="button"
              className={`nav-pin-btn${sidebarPinned ? ' is-pinned' : ''}`}
              onClick={toggleSidebarPin}
              aria-pressed={sidebarPinned}
              aria-label={
                sidebarPinned
                  ? 'Bỏ ghim thanh menu (tự thu gọn và sổ khi rê chuột)'
                  : 'Ghim cố định thanh menu mở rộng'
              }
              title={
                sidebarPinned
                  ? 'Đang ghim mở · Nhấn để tự thu gọn khi rời chuột'
                  : 'Ghim mở cố định thanh menu'
              }
            >
              <PinIcon size={15} />
            </button>
          </div>

          <nav className="nav-sidebar-scroll" aria-label="Danh mục trang">
            {visibleGroups.map((group, idx) => (
              <div key={group.id} className="nav-group">
                <div className={`nav-group-header${idx === 0 ? ' is-first' : ''}`}>
                  <span className="nav-group-title">{group.label}</span>
                  {idx > 0 && <span className="nav-group-rail-line" aria-hidden="true" />}
                </div>
                <div className="nav-group-list">
                  {group.items.map((item) => renderNavLink(item))}
                </div>
              </div>
            ))}

            {!isVerified && (
              <div className="nav-locked-card" aria-hidden={!sidebarExpanded}>
                <p>Đăng nhập để mở khóa Soát hàng, Care đơn, Chạy 24h, Công việc, Tạo QR và Báo cáo.</p>
                <button
                  type="button"
                  className="nav-locked-btn"
                  tabIndex={sidebarExpanded ? 0 : -1}
                  onClick={() => requireVerification(() => {})}
                >
                  <LogInIcon size={14} />
                  <span>Đăng nhập ngay</span>
                </button>
              </div>
            )}
          </nav>
        </aside>
      </div>

      {/* Main Column: Minimal Sticky Topbar + Workspace Content */}
      <div className="app-column">
        <header className="app-topbar">
          <div className="app-topbar-left">
            <button
              type="button"
              className="topbar-menu-btn topbar-menu-btn--mobile"
              onClick={() => setDrawerOpen(true)}
              aria-label="Mở menu điều hướng"
              aria-expanded={drawerOpen}
            >
              <MenuIcon size={19} />
            </button>

            <button
              type="button"
              className={`topbar-menu-btn topbar-menu-btn--desktop${sidebarPinned ? ' is-active' : ''}`}
              onClick={toggleSidebarPin}
              aria-label={
                sidebarPinned
                  ? 'Bỏ ghim thanh điều hướng (tự sổ khi rê chuột)'
                  : 'Ghim cố định thanh điều hướng'
              }
              aria-pressed={sidebarPinned}
              title={
                sidebarPinned
                  ? 'Bỏ ghim thanh menu (chuyển sang tự sổ khi rê chuột)'
                  : 'Ghim cố định thanh menu bên trái'
              }
            >
              {sidebarPinned ? <PanelLeftCloseIcon size={18} /> : <PanelLeftOpenIcon size={18} />}
            </button>

            <NavLink to="/" className="topbar-mobile-brand" aria-label="The Nguyen">
              <span className="tn-brand-badge tn-brand-badge--sm" aria-hidden="true">
                <BrandLogoMark size={30} />
              </span>
              <span className="bento-brand-name">The Nguyen</span>
            </NavLink>

            <div className="topbar-context" aria-label="Vị trí hiện tại">
              <span className="topbar-context-group">{navContext.groupLabel}</span>
              <span className="topbar-context-sep" aria-hidden="true">/</span>
              <span className="topbar-context-page">{navContext.item.label}</span>
            </div>
          </div>

          <div className="app-topbar-right">
            <button
              type="button"
              className="topbar-cmdk-btn"
              onClick={() => setCmdkOpen(true)}
              aria-label="Mở nhanh trang bằng phím Ctrl+K"
              title="Mở nhanh trang (Ctrl+K)"
            >
              <SearchIcon size={15} />
              <span className="topbar-cmdk-text">Mở nhanh</span>
              <kbd className="nav-kbd">Ctrl K</kbd>
            </button>

            <button
              type="button"
              className={`theme-toggle-pill ${isDark ? 'is-dark' : 'is-light'}`}
              onClick={toggleTheme}
              role="switch"
              aria-checked={isDark}
              aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              title={isDark ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối'}
            >
              <span className="theme-toggle-track" aria-hidden="true">
                <span className="theme-toggle-icon theme-toggle-icon--sun">
                  <SunIcon size={13} />
                </span>
                <span className="theme-toggle-icon theme-toggle-icon--moon">
                  <MoonIcon size={13} />
                </span>
                <span className="theme-toggle-thumb" />
              </span>
            </button>

            {isVerified && user ? (
              <div className="bento-user-cluster">
                <div className="bento-user-pill" title={user.email}>
                  <span className="bento-avatar" aria-hidden="true">
                    {getInitials(user)}
                  </span>
                  <span className="bento-user-name">{user.name || user.email}</span>
                </div>
                <button
                  type="button"
                  className="bento-icon-action"
                  onClick={clearVerification}
                  aria-label="Đăng xuất"
                  title="Đăng xuất"
                >
                  <LogOutIcon size={16} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="bento-login-pill"
                onClick={() => requireVerification(() => {})}
              >
                <LogInIcon size={15} />
                <span>Đăng nhập</span>
              </button>
            )}
          </div>
        </header>

        <div className="app-workspace">
          <div key={location.pathname} className="route-stage">
            <Outlet />
          </div>
        </div>
      </div>

      {/* Mobile Drawer Backdrop */}
      {drawerOpen && (
        <div
          className="bento-drawer-scrim"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Slide-Over Drawer */}
      <aside
        className={`bento-mobile-drawer ${drawerOpen ? 'bento-mobile-drawer--open' : ''}`}
        aria-label="Menu điều hướng di động"
        aria-hidden={!drawerOpen}
      >
        <div className="bento-drawer-head">
          <span className="bento-brand">
            <span className="tn-brand-badge" aria-hidden="true">
              <BrandLogoMark size={32} />
            </span>
            <span className="nav-brand-text nav-brand-text--always">
              <span className="bento-brand-name">The Nguyen</span>
              <span className="nav-brand-sub">J&amp;T Operations</span>
            </span>
          </span>
          <button
            type="button"
            className="bento-icon-action"
            onClick={() => setDrawerOpen(false)}
            aria-label="Đóng menu"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <nav className="bento-drawer-nav" aria-label="Danh mục trang di động">
          {visibleGroups.map((group) => (
            <div key={group.id} className="nav-group">
              <div className="nav-group-title nav-group-title--drawer">{group.label}</div>
              <div className="nav-group-list">
                {group.items.map((item) =>
                  renderNavLink(item, { inDrawer: true, onNavigate: () => setDrawerOpen(false) })
                )}
              </div>
            </div>
          ))}

          {!isVerified && (
            <div className="bento-drawer-hint">
              Đăng nhập để mở khóa Soát hàng, Care đơn, Chạy 24h, Công việc, Tạo QR, Tin nhắn và Báo cáo cuối ngày.
            </div>
          )}
        </nav>

        <div className="bento-drawer-foot">
          <button
            type="button"
            className="bento-drawer-theme-btn"
            onClick={toggleTheme}
          >
            {isDark ? <SunIcon size={16} /> : <MoonIcon size={16} />}
            <span>{isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}</span>
          </button>
        </div>
      </aside>

      <CommandPalette
        isOpen={cmdkOpen}
        onClose={() => setCmdkOpen(false)}
        items={visibleItems}
        todoSummary={todoSummary}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        sidebarCollapsed={!sidebarPinned}
        onToggleSidebar={toggleSidebarPin}
      />

      <VerificationModal isOpen={showVerifyModal} onVerify={verify} onCancel={cancelVerification} />
    </div>
  );
}
