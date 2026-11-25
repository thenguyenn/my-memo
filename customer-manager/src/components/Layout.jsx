import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useVerification } from '../context/VerificationContext';
import { VerificationModal } from './VerificationModal';
import {
  BarChartIcon,
  BrandVaultIcon,
  ClockBoltIcon,
  CloseIcon,
  GripVerticalIcon,
  HeadsetIcon,
  LogInIcon,
  LogOutIcon,
  MenuIcon,
  PackageSearchIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  ShieldUserIcon,
  UsersIcon,
} from './Icons';

const NAV_ITEMS = [
  { id: 'customers', to: '/', label: 'Khách hàng', end: true, icon: UsersIcon },
  { id: 'soat-hang', to: '/soat-hang', label: 'Soát hàng', icon: PackageSearchIcon },
  { id: 'bao-cao-cuoi-ngay', to: '/bao-cao-cuoi-ngay', label: 'Báo cáo cuối ngày', icon: BarChartIcon },
  { id: 'care-don', to: '/care-don', label: 'Care đơn', icon: HeadsetIcon },
  { id: 'chay-24h', to: '/chay-24h', label: 'Chạy 24h', icon: ClockBoltIcon },
  { id: 'nguoi-dung', to: '/nguoi-dung', label: 'Người dùng', ownerOnly: true, icon: ShieldUserIcon },
];

const ORDER_KEY = 'nav-order-v1';
const COLLAPSE_KEY = 'sidebar-collapsed-v1';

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

function loadCollapsed() {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === '1';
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

  const location = useLocation();
  const [order, setOrder] = useState(loadOrder);
  const [collapsed, setCollapsed] = useState(loadCollapsed);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);

  const items = order
    .map((id) => NAV_ITEMS.find((n) => n.id === id))
    .filter((n) => n && (!n.ownerOnly || user?.isOwner));

  const visibleItems = isVerified ? items : items.filter((n) => n.id === 'customers');

  const currentNav =
    NAV_ITEMS.find((n) => (n.end ? location.pathname === n.to : location.pathname.startsWith(n.to))) ||
    NAV_ITEMS[0];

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

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0');
      } catch {
        // Bỏ qua nếu trình duyệt chặn storage
      }
      return next;
    });
  };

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
    <div className={`workspace-frame ${collapsed ? 'workspace-frame--collapsed' : ''}`}>
      {/* Mobile Header (< 768px) */}
      <header className="mobile-bar">
        <div className="mobile-bar-left">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setDrawerOpen(true)}
            aria-label="Mở menu điều hướng"
            aria-expanded={drawerOpen}
          >
            <MenuIcon size={20} />
          </button>
          <span className="mobile-brand">
            <BrandVaultIcon size={19} className="brand-mark-svg" />
            <span>The Nguyen</span>
          </span>
          <span className="mobile-sep" aria-hidden="true">/</span>
          <span className="mobile-current">{currentNav.label}</span>
        </div>

        <button
          type="button"
          className={`verification-badge ${isVerified ? 'verified' : 'unverified'}`}
          onClick={() => (isVerified ? clearVerification() : requireVerification(() => {}))}
          title={isVerified ? 'Bấm để đăng xuất' : 'Bấm để đăng nhập bằng Google'}
        >
          {isVerified ? <LogOutIcon size={14} /> : <LogInIcon size={14} />}
          <span>{isVerified ? 'Đăng xuất' : 'Đăng nhập'}</span>
        </button>
      </header>

      {/* Backdrop Mobile Drawer */}
      {drawerOpen && (
        <div
          className="sidebar-scrim"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar (Desktop collapsible + Mobile Drawer) */}
      <aside
        className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''} ${drawerOpen ? 'sidebar--open' : ''}`}
        aria-label="Thanh điều hướng chính"
      >
        <div className="sidebar-head">
          <div className="sidebar-brand">
            {/* <span className="sidebar-brand-icon">
              <BrandVaultIcon size={20} />
            </span> */}
            <div className="sidebar-brand-text">
              {/* <strong>The Nguyen</strong> */}
              {/* <span>Bưu cục J&amp;T</span> */}
            </div>
          </div>

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={toggleCollapsed}
            aria-label={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            title={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
          >
            {collapsed ? <PanelLeftOpenIcon size={17} /> : <PanelLeftCloseIcon size={17} />}
          </button>

          <button
            type="button"
            className="sidebar-close-mobile"
            onClick={() => setDrawerOpen(false)}
            aria-label="Đóng menu"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Menu chính">
          {visibleItems.map((n) => {
            const Icon = n.icon;
            const canDrag = isVerified && visibleItems.length > 1;
            return (
              <NavLink
                key={n.id}
                to={n.to}
                end={n.end}
                draggable={canDrag}
                title={collapsed ? n.label : canDrag ? `${n.label} (kéo để đổi vị trí)` : n.label}
                className={({ isActive }) =>
                  [
                    'sidebar-link',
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
                <span className="sidebar-link-icon">
                  <Icon size={18} />
                </span>
                <span className="sidebar-link-label">{n.label}</span>
                {canDrag && (
                  <span className="sidebar-drag-handle" aria-hidden="true">
                    <GripVerticalIcon size={13} />
                  </span>
                )}
              </NavLink>
            );
          })}

          {!isVerified && (
            <div className="sidebar-locked-hint">
              <p>Đăng nhập Google để mở khóa Soát hàng, Care đơn, Chạy 24h và Báo cáo cuối ngày.</p>
            </div>
          )}
        </nav>

        <div className="sidebar-foot">
          {isVerified && user ? (
            <div className="sidebar-user" title={user.email}>
              <span className="sidebar-avatar" aria-hidden="true">
                {getInitials(user)}
              </span>
              <div className="sidebar-user-meta">
                <strong>{user.name || user.email}</strong>
                <span>{user.isOwner ? 'Chủ trang web' : user.email}</span>
              </div>
            </div>
          ) : null}

          <button
            type="button"
            className={`sidebar-auth-btn ${isVerified ? 'is-verified' : 'is-unverified'}`}
            onClick={() => (isVerified ? clearVerification() : requireVerification(() => {}))}
            title={isVerified ? 'Đăng xuất khỏi tài khoản' : 'Đăng nhập bằng Google'}
          >
            {isVerified ? <LogOutIcon size={16} /> : <LogInIcon size={16} />}
            <span className="sidebar-auth-label">
              {isVerified ? 'Đăng xuất' : 'Đăng nhập Google'}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="workspace-main">
        <div key={location.pathname} className="route-stage">
          <Outlet />
        </div>
      </div>

      <VerificationModal isOpen={showVerifyModal} onVerify={verify} onCancel={cancelVerification} />
    </div>
  );
}
