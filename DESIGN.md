# Design System — **The Nguyen** (`customer-manager`)

<!-- impeccable:design-schema 1 -->

## Direction & Mode
- **Surface Mode:** `Operate` (nội bộ vận hành bưu cục J&T Express, ưu tiên tốc độ thao tác, khả năng quét bảng dữ liệu Excel dày và trạng thái nghiệp vụ rõ ràng).
- **Visual Strategy (`Vault-to-Daylight`):**
  - **Cổng Login (Dark Security Vault):** Nền thép tối chiều sâu (`#0a1014` → `#182a34`), thẻ két trung tâm (`#17232b`, viền `#2a3b46`), đồng hồ số cơ khí SVG 3 lớp và nút đăng nhập Google trắng độ tương phản cao.
  - **Không gian làm việc (Precision Daylight):** Nền sáng trung tính mát (`#f3f6f8`), bề mặt thẻ/bảng trắng (`#ffffff`), Sidebar trái tách lớp nhẹ (`#eef2f5`) viền mảnh (`#dfe5ea`).

## Typography
- **UI Sans:** `Be Vietnam Pro` (400, 500, 600, 700) — thang kích thước cố định `12 / 13 / 14 / 16 / 20 / 24px`, hỗ trợ dấu tiếng Việt sắc nét.
- **Data Monospace:** `JetBrains Mono` (500, 600, 700) kết hợp `font-variant-numeric: tabular-nums` cho Mã vận đơn (MVĐ), số điện thoại, số tiền COD và mốc thời gian.

## Color Tokens (`customer-manager/src/style.css`)

| Role | Token | Hex / Value |
|---|---|---|
| Workspace Background | `--bg` | `#f3f6f8` |
| Surface / Card | `--surface` | `#ffffff` |
| Surface Subtle | `--surface-2` | `#f7f9fb` |
| Sidebar Layer | `--sidebar-bg` | `#eef2f5` |
| Border / Strong Border | `--line` / `--line-strong` | `#dfe5ea` / `#c8d2da` |
| Primary Text / Secondary / Muted | `--text` / `--text-2` / `--muted` | `#111c21` / `#3c4d56` / `#60727c` |
| Primary Brand Accent | `--primary` / `--primary-hover` / `--primary-soft` | `#0f766e` / `#0b5d57` / `#e5f5f3` |
| Semantic Status | `--success` / `--warn` / `--danger` / `--info` | `#047857` / `#b45309` / `#b91c1c` / `#1d4ed8` |
| Vault Gate Surface | `--vault-bg-deep` / `--vault-surface` / `--vault-border` | `#0a1014` / `#17232b` / `#2a3b46` |
| Vault Active Signals | `--vault-accent` / `--vault-green` / `--vault-amber` | `#14b8a6` / `#22c55e` / `#f59e0b` |

## Navigation & Responsive Architecture
- **Desktop (`>= 1024px`):** Sidebar trái cố định rộng `244px`, thu gọn còn `72px` (lưu `sidebar-collapsed-v1`), giữ nguyên kéo-thả đổi thứ tự module (`nav-order-v1`).
- **Tablet (`768px – 1023px`):** Sidebar tự động thu gọn về `72px` để nhường diện tích cho bảng dữ liệu.
- **Mobile (`<= 767px`):** Thanh `mobile-bar` (`56px`) + Slide-over Drawer (`280px`) trượt từ trái kèm scrim và đóng bằng `Esc`.
- **Tables on Mobile:** `Khách hàng` chuyển dạng Card; các bảng rộng (`Soát hàng`, `Care đơn`, `Chạy 24h`, `Báo cáo cuối ngày`) giữ cuộn ngang mượt với cột đầu tiên dính trái (`position: sticky; left: 0`).

## Iconography & Craft Standards
- Toàn bộ icon dùng SVG nội bộ đồng bộ tại [Icons.jsx](file:///e:/My%20Memo/customer-manager/src/components/Icons.jsx) (`strokeWidth: 1.75`, `aria-hidden="true"` cho icon trang trí). Không dùng emoji hay ký tự Unicode làm icon.
- Không dùng `side-tab` (`border-left: 3px` hoặc thanh màu cạnh trái): thẻ KPI và danh sách lịch sử Care dùng full border + chấm chỉ thị trạng thái.
- Không dùng eyebrow/kicker phía trên tiêu đề.

## Motion Grammar
- **Focal Moment (`VaultUnlockOverlay`):** Chỉ kích hoạt sau khi `loginWithGoogle()` thành công (không chạy khi F5/`refreshSession`). Tổng thời lượng ~2.05s: vặn núm 2 chiều (`+225deg` → `-135deg`) → xoay tay nắm `+45deg` → thu 4 chốt thép & bật LED xanh → tách 2 cánh cửa 3D (`perspective(1200px) rotateY(±18deg) translateX(±104%)`). Luôn có nút `Bỏ qua (Esc)`.
- **Routine Transitions:** `130ms` cho phản hồi tức thì, `190ms` (`cubic-bezier(0.16, 1, 0.3, 1)`) cho chuyển route, modal, dropdown, sidebar.
- **Reduced Motion (`prefers-reduced-motion: reduce`):** Tắt chuyển động xoay/3D, giữ trạng thái đèn xanh và fade mượt trong ~220–380ms.
