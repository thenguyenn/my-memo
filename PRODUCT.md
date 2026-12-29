# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Internal operations and customer service (CSKH) team at a single J&T Express post office, working primarily on office desktop computers. The site owner also uses an owner-only view to manage which Google accounts are permitted to access operational modules.

## Product Purpose
An internal operations web application (`customer-manager`) that consolidates Excel/CSV exports from the J&T Express portal so the post-office team can inspect pending/stuck parcels, run daily parcel care, track 24-hour and end-of-day delivery performance, manage the customer directory, and coordinate shipper follow-ups faster than manual spreadsheet work.

## Positioning
Built specifically around J&T Express post-office Excel exports and daily parcel-care routines—combining multi-file reconciliation, priority sorting, quick care outcomes, shipper reminder workflows, and daily reporting in one focused web tool instead of working manually across raw J&T portal screens and separate spreadsheets.

## Operating Context
Used on office desktop browsers during daily post-office shifts. Staff export `.xlsx`/`.xls`/`.csv` files from J&T's system, upload them to reconcile unsigned or overdue parcels, record care outcomes and statuses, copy reminder messages for shippers, and export updated Excel sheets. Local run history follows daily shift cycles (with 6:00 AM expiry windows).

## Capabilities and Constraints
- **Confirmed modules (`customer-manager/`):**
  - `Khách hàng` (`/`): customer directory with add/edit/delete, search by name or phone, 20/50/100 pagination, and Excel import.
  - `Soát hàng` (`/soat-hang`): pending parcel inspection from J&T Excel/CSV files, status badges, shipper grouping, and run history.
  - `Báo cáo cuối ngày` (`/bao-cao-cuoi-ngay`): end-of-day delivery rate reporting (including 90% threshold tracking) from J&T Excel files.
  - `Care đơn` (`/care-don`): 3-file reconciliation (Ký nhận trong ngày, Trạng thái mã vận đơn, Xuất vận đơn phát hàng), priority sorting, quick care outcomes, bulk care actions, Excel export, and shared Supabase storage with browser fallback.
  - `Chạy 24h` (`/chay-24h`): same-day / 24-hour parcel tracking and care workflow.
  - `Bảng chia tuyến` (`/bang-chia-tuyen`): inline-editable route assignment table (`Tên`, `Tuyến`, optional `Ghi chú`) with Excel keyboard navigation, multi-row spreadsheet paste (`Ctrl+V`), 1-click Zalo copy, Excel/JSON import & export, and per-account `localStorage` persistence.
  - `Công việc` (`/todo-list`): post-office shift task list with priority levels, shift/due reminders, mono MVĐ/phone quick-copy chips, subtasks, per-account `localStorage` persistence, and JSON import/export.
  - `Tạo QR` (`/tao-qr`): QR / VietQR generator and printable sheet layouts (`A4`–`A9`).
  - `Tin nhắn` (`/tin-nhan`): CSKH / shipper SMS screenshot builder.
  - `Người dùng` (`/nguoi-dung`): owner-only allowlist management for Google accounts.
- **Technical constraints:** Existing React 19 + Vite 6 + React Router 7 + `xlsx` frontend with Vercel Functions (`/api/*`) and Supabase PostgreSQL backend; Google OAuth authentication with HttpOnly refresh-token cookies.
- **Explicitly undecided:** Mobile/tablet usage scope, multi-branch support, and formal accessibility compliance targets.

## Brand Commitments
- **Display name:** `The Nguyen` (binding — preserve across UI).
- **Language:** Vietnamese (`vi`) interface and J&T operational terminology (binding — preserve across UI).

## Evidence on Hand
- Production codebase and operational logic in `customer-manager/` (`src/`, `api/`, `lib/`, `README.md`).
- Internal tool with no external marketing copy, public case studies, or testimonials; future work must not fabricate external claims or social proof.

## Product Principles
1. **Faster than raw Excel**: Minimize clicks and friction for daily file uploads, table scanning, filtering, and bulk parcel-care updates on desktop screens.
2. **Faithful to J&T post-office workflows**: Keep domain terminology, multi-file reconciliation rules, and daily reporting rhythms grounded in real branch operations.
3. **Clear operational state**: Make parcel urgency, care status, and delivery KPIs scannable at a glance for the whole shift team.
4. **Controlled internal access**: Preserve Google account allowlist gating and owner-only user administration without exposing credentials or weakening auth boundaries.
