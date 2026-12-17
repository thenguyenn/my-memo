import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useVerification } from '../context/VerificationContext';
import { useTheme } from '../context/ThemeContext';
import { VerificationModal } from './VerificationModal';
import {
  BarChartIcon,
  BrandVaultIcon,
  ClockBoltIcon,
  CloseIcon,
  HeadsetIcon,
  LogInIcon,
  LogOutIcon,
  MenuIcon,
  MessageSquareIcon,
  MoonIcon,
  PackageSearchIcon,
  QrCodeIcon,
  ShieldUserIcon,
  SunIcon,
  UsersIcon,
} from './Icons';

const NAV_ITEMS = [
  { id: 'customers', to: '/', label: 'Khách hàng', end: true, icon: UsersIcon },
  { id: 'soat-hang', to: '/soat-hang', label: 'Soát hàng', icon: PackageSearchIcon },
  { id: 'bao-cao-cuoi-ngay', to: '/bao-cao-cuoi-ngay', label: 'Báo cáo cuối ngày', icon: BarChartIcon },
  { id: 'care-don', to: '/care-don', label: 'Care đơn', icon: HeadsetIcon },
  { id: 'chay-24h', to: '/chay-24h', label: 'Chạy 24h', icon: ClockBoltIcon },
  { id: 'tao-qr', to: '/tao-qr', label: 'Tạo QR', icon: QrCodeIcon },
  { id: 'tin-nhan', to: '/tin-nhan', label: 'Tin nhắn', icon: MessageSquareIcon },
  { id: 'nguoi-dung', to: '/nguoi-dung', label: 'Người dùng', ownerOnly: true, icon: ShieldUserIcon },
];

const ORDER_KEY = 'nav-order-v1';

function loadOrder() {
  try {
    const saved = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
    const known = saved.filter((id) => NAV_ITEMS.some((n) => n.id === id));
    const missing = NAV_ITEMS.map((n) => n.id).filter((id) => !known.includes(id));
    return [...known, ...missing];
  } catch {
    return NAV_ITEMS.map((n) => n.id);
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
  const [order, setOrder] = useState(loadOrder);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);

  const items = order
    .map((id) => NAV_ITEMS.find((n) => n.id === id))
    .filter((n) => n && (!n.ownerOnly || user?.isOwner));

  const visibleItems = isVerified ? items : items.filter((n) => n.id === 'customers');

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  const move = (fromId, toId) => {
    if (!fromId || fromId === toId) return;
    setOrder((prev) => {
      const next = prev.filter((id) => id !== fromId);
      next.splice(prev.indexOf(toId), 0, fromId);
      try {
        localStorage.setItem(ORDER_KEY, JSON.stringify(next));
      } catch {
        // Bỏ qua nếu trình duyệt chặn storage
      }
      return next;
    });
  };

  return (
    <div className="bento-shell">
      {/* Top Header Bar (giống layout ảnh minh họa: Brand trái · Pill Nav giữa · Theme & User phải) */}
      <header className="bento-topbar">
        <div className="bento-topbar-left">
          <button
            type="button"
            className="bento-mobile-menu-btn"
            onClick={() => setDrawerOpen(true)}
            aria-label="Mở menu điều hướng"
            aria-expanded={drawerOpen}
          >
            <MenuIcon size={19} />
          </button>

          <NavLink to="/" className="bento-brand">
            <span className="bento-brand-mark" aria-hidden="true">
              <BrandVaultIcon size={17} />
            </span>
            <span className="bento-brand-name">The Nguyen</span>
          </NavLink>
        </div>

        <nav className="bento-pill-nav" aria-label="Điều hướng chính">
          {visibleItems.map((n) => {
            const canDrag = isVerified && visibleItems.length > 1;
            return (
              <NavLink
                key={n.id}
                to={n.to}
                end={n.end}
                draggable={canDrag}
                title={canDrag ? `${n.label} (kéo để đổi vị trí)` : n.label}
                className={({ isActive }) =>
                  [
                    'bento-pill-link',
                    isActive && 'active',
                    dragId === n.id && 'dragging',
                    overId === n.id && dragId !== n.id && 'drag-over',
                  ]
                    .filter(Boolean)
                    .join(' ')
                }
                onDragStart={(e) => {
                  if (!canDrag) return;
                  setDragId(n.id);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', n.id);
                }}
                onDragOver={(e) => {
                  if (!canDrag) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (overId !== n.id) setOverId(n.id);
                }}
                onDragLeave={() => setOverId((o) => (o === n.id ? null : o))}
                onDrop={(e) => {
                  if (!canDrag) return;
                  e.preventDefault();
                  move(dragId || e.dataTransfer.getData('text/plain'), n.id);
                  setDragId(null);
                  setOverId(null);
                }}
                onDragEnd={() => {
                  setDragId(null);
                  setOverId(null);
                }}
              >
                <span>{n.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="bento-topbar-right">
          {/* Nút chuyển đổi Sáng / Tối với hiệu ứng lan tròn */}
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
      >
        <div className="bento-drawer-head">
          <span className="bento-brand">
            <span className="bento-brand-mark" aria-hidden="true">
              <BrandVaultIcon size={17} />
            </span>
            <span className="bento-brand-name">The Nguyen</span>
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

        <nav className="bento-drawer-nav">
          {visibleItems.map((n) => {
            const Icon = n.icon;
            return (
              <NavLink
                key={n.id}
                to={n.to}
                end={n.end}
                className={({ isActive }) => `bento-drawer-link${isActive ? ' active' : ''}`}
              >
                <Icon size={18} />
                <span>{n.label}</span>
              </NavLink>
            );
          })}
          {!isVerified && (
            <div className="bento-drawer-hint">
              Đăng nhập để mở khóa Soát hàng, Care đơn, Chạy 24h, Tạo QR, Tin nhắn và Báo cáo cuối ngày.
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

      {/* Workspace Body: Left Floating Dark Tool Dock + Main Content */}
      <div className="bento-body">
        <aside className="bento-dock" aria-label="Thanh truy cập nhanh">
          <div className="bento-dock-group">
            {visibleItems.map((n) => {
              const Icon = n.icon;
              return (
                <NavLink
                  key={n.id}
                  to={n.to}
                  end={n.end}
                  title={n.label}
                  aria-label={n.label}
                  className={({ isActive }) => `bento-dock-btn${isActive ? ' active' : ''}`}
                >
                  <Icon size={18} />
                </NavLink>
              );
            })}
          </div>

          <div className="bento-dock-sep" aria-hidden="true" />

          <button
            type="button"
            className="bento-dock-btn"
            onClick={toggleTheme}
            title={isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            aria-label={isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
          >
            {isDark ? <SunIcon size={17} /> : <MoonIcon size={17} />}
          </button>
        </aside>

        <div className="bento-main">
          <div key={location.pathname} className="route-stage">
            <Outlet />
          </div>
        </div>
      </div>

      <VerificationModal isOpen={showVerifyModal} onVerify={verify} onCancel={cancelVerification} />
    </div>
  );
}
