# Design System — **The Nguyen** (`customer-manager`)

<!-- impeccable:design-schema 1 -->

## Direction & Mode
- **Surface Mode:** `Operate` (nội bộ vận hành bưu cục J&T Express, ưu tiên tốc độ thao tác, khả năng quét bảng dữ liệu Excel dày và trạng thái nghiệp vụ rõ ràng).
- **Visual Strategy (`Bento Operations + Tactile OTP Lock`):**
  - **Không gian làm việc (Light & Dark Bento):** Nền sáng trung tính ấm (`#f2f3f5`) với thẻ bo tròn mềm (`16px`) trắng (`#ffffff`) và điểm nhấn đỏ san hô J&T (`#e04332`) kết hợp pill đen than (`#181a1f`). Chế độ Tối (`[data-theme='dark']`) dùng nền than sâu (`#0d1015`), bề mặt `#151921`, viền `#262e3c`, chữ sáng `#f3f5f8`.
  - **Cổng Login (Combination Lock OTP + Google OAuth):** Thẻ sọc mịn kim loại bo tròn `26px`, ổ khóa cơ khí SVG mở chốt khi nhập đúng mã 6 chữ số gửi qua email, 6 bánh xe số `0–9` có animation trục lăn xoay dừng đúng chữ số, vòng đếm ngược gửi lại mã và nút Đăng nhập với Google.

## Typography
- **UI Sans:** `Be Vietnam Pro` (400, 500, 600, 700) — hỗ trợ dấu tiếng Việt sắc nét.
- **Data Monospace:** `JetBrains Mono` (500, 600, 700) kết hợp `font-variant-numeric: tabular-nums` cho Mã vận đơn (MVĐ), số điện thoại, số tiền COD, dung lượng file và các bánh xe OTP.

## Color Tokens (`customer-manager/src/style.css`)

| Role | Token | Light | Dark |
|---|---|---|---|
| Workspace Background | `--bg` | `#f2f3f5` | `#0d1015` |
| Surface / Card | `--surface` | `#ffffff` | `#151921` |
| Surface Subtle | `--surface-2` | `#f7f8fa` | `#1c222d` |
| Floating Dock Surface | `--sidebar-bg` | `#181a1f` | `#181d27` |
| Border / Strong Border | `--line` / `--line-strong` | `#e6e8ec` / `#d3d7df` | `#262e3c` / `#374255` |
| Primary Text / Secondary / Muted | `--text` / `--text-2` / `--muted` | `#14171f` / `#3d4452` / `#5b6475` | `#f3f5f8` / `#c4ccd9` / `#8b95a7` |
| Primary Brand Accent | `--primary` / `--primary-hover` | `#e04332` / `#c53425` | `#f05a47` / `#ff6e5b` |
| High-Contrast Active Pill | `--ink-pill` / `--ink-pill-text` | `#181a1f` / `#ffffff` | `#f3f5f8` / `#11141a` |
| Semantic Status | `--success` / `--warn` / `--danger` / `--info` | `#059669` / `#b45309` / `#dc2626` / `#2563eb` | `#34d399` / `#fbbf24` / `#f87171` / `#60a5fa` |

## Navigation & Responsive Architecture
- **Desktop (`>= 1024px`):** Thanh taskbar điều hướng bên trái phân theo 4 nhóm nghiệp vụ (`.nav-sidebar`, mặc định ở dạng icon rail gọn `68px` và **sổ mượt ra `252px` khi hover / focus** theo dạng floating layer không làm giật bảng dữ liệu; hỗ trợ nút **Ghim cố định** lưu vào `nav-sidebar-pinned-v2`). Gồm 4 nhóm: *Vận hành đơn* (`Soát hàng`, `Care đơn`, `Chạy 24h`, `Bảng chia tuyến`, `Báo cáo cuối ngày`), *Công việc & Danh bạ* (`Công việc` kèm badge đếm việc chưa xong, `Khách hàng`), *Tiện ích* (`Tạo QR`, `Tin nhắn`), và *Hệ thống* (`Người dùng` cho Chủ trang web). Bộ icon sử dụng hệ **Precision Duotone SVG** (`1.85px` stroke + `0.16` fill) đồng nhất cùng logo **The Nguyen** (monogram `TN` kết hợp vệt chuyển phát nhanh). Kết hợp thanh Topbar tối giản (`56px`, `.app-topbar`) chứa nút ghim sidebar, ngữ cảnh vị trí hiện tại, hộp mở nhanh `Ctrl+K` (`.cmdk-dialog`), công tắc Sáng/Tối và thông tin tài khoản.
- **Tablet & Mobile (`<= 1023px`):** Ẩn sidebar cố định; mở Slide-over Drawer (`280px`) với cùng 4 nhóm nghiệp vụ từ nút Menu trên Topbar và đóng bằng `Esc`.

## Motion Grammar
- **Theme Switch Wave:** Dùng View Transitions API (`::view-transition-new(root)`) với `clip-path: circle()` lan tròn từ đúng tâm nút chuyển Sáng/Tối (`560ms cubic-bezier(0.22, 1, 0.36, 1)`), kèm fallback cross-fade khi trình duyệt không hỗ trợ.
- **OTP Tumbler & Padlock Unlock:** Mỗi bánh xe số xoay dọc qua trục số `0–9` (`540ms cubic-bezier(0.22, 1, 0.36, 1)`), dừng chuẩn tại chữ số đã nhập; khi đúng mã, đèn chỉ thị chuyển xanh và móc ổ khóa trượt bật mở (`translateY(-12px) rotate(14deg)`).
- **Reduced Motion (`prefers-reduced-motion: reduce`):** Tắt hiệu ứng lan tròn và chuyển động xoay, chuyển trạng thái trực tiếp.
