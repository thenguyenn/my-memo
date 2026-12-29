import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { VerificationProvider, useVerification } from './context/VerificationContext';
import { Layout } from './components/Layout';
import { VaultLoginScreen } from './components/VaultLoginScreen';
import { VaultUnlockOverlay } from './components/VaultUnlockOverlay';
import { LoadingSpinner } from './components/LoadingSpinner';
import { CustomerList } from './pages/CustomerList';
import { SoatDon } from './pages/SoatDon';
import { BaoCaoCuoiNgay } from './pages/BaoCaoCuoiNgay';
import { CareDon } from './pages/CareDon';
import { Chay24h } from './pages/Chay24h';
import { QrGenerator } from './pages/QrGenerator';
import { SmsBuilder } from './pages/SmsBuilder';
import { TodoList } from './pages/TodoList';
import { BangChiaTuyen } from './pages/BangChiaTuyen';
import { UserManagement } from './pages/UserManagement';
import { LockIcon } from './components/Icons';

function AuthLoadingShell() {
  return (
    <main className="app-shell">
      <div className="auth-loading-shell">
        <LoadingSpinner size="md" text="Đang kiểm tra phiên đăng nhập…" />
      </div>
    </main>
  );
}

function RequireVerified({ children }) {
  const { isVerified, authLoading } = useVerification();
  if (authLoading) return <AuthLoadingShell />;
  if (isVerified) return children;
  return (
    <VaultLoginScreen
      title="Mở khóa không gian vận hành"
      description="Nhập email nội bộ để nhận mã 6 chữ số hoặc đăng nhập bằng tài khoản Google đã được cấp quyền."
    />
  );
}

function RequireOwner({ children }) {
  const { user, isVerified, authLoading } = useVerification();
  if (authLoading) return <AuthLoadingShell />;
  if (!isVerified) {
    return (
      <VaultLoginScreen
        ownerOnly
        title="Xác thực Chủ trang web"
        description="Chỉ tài khoản Chủ trang web (nguyenbathe2711@gmail.com) mới có quyền quản lý danh sách truy cập."
      />
    );
  }
  if (!user?.isOwner) {
    return (
      <main className="app-shell">
        <section className="panel gate gate--denied">
          <div className="gate-icon">
            <LockIcon size={22} />
          </div>
          <h2>Không có quyền truy cập</h2>
          <p className="muted">Trang này chỉ dành cho chủ trang web (nguyenbathe2711@gmail.com).</p>
        </section>
      </main>
    );
  }
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <VerificationProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<CustomerList />} />
              <Route path="/soat-hang" element={<RequireVerified><SoatDon /></RequireVerified>} />
              <Route path="/bao-cao-cuoi-ngay" element={<RequireVerified><BaoCaoCuoiNgay /></RequireVerified>} />
              <Route path="/care-don" element={<RequireVerified><CareDon /></RequireVerified>} />
              <Route path="/chay-24h" element={<RequireVerified><Chay24h /></RequireVerified>} />
              <Route path="/bang-chia-tuyen" element={<RequireVerified><BangChiaTuyen /></RequireVerified>} />
              <Route path="/tao-qr" element={<RequireVerified><QrGenerator /></RequireVerified>} />
              <Route path="/tin-nhan" element={<RequireVerified><SmsBuilder /></RequireVerified>} />
              <Route path="/todo-list" element={<RequireVerified><TodoList /></RequireVerified>} />
              <Route path="/nguoi-dung" element={<RequireOwner><UserManagement /></RequireOwner>} />
              <Route path="/soat-don" element={<Navigate to="/soat-hang" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
          <VaultUnlockOverlay />
        </VerificationProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
