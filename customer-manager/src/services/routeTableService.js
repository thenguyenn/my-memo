import * as XLSX from 'xlsx';
import { normalizeSearchText } from '../config/navigation';

const DATA_PREFIX = 'route-table-user-v1';
const PREFS_PREFIX = 'route-table-prefs-user-v1';

function cleanUserKey(userEmail) {
  return String(userEmail || 'guest').trim().toLowerCase();
}

function dataKey(userEmail) {
  return `${DATA_PREFIX}:${cleanUserKey(userEmail)}`;
}

function prefsKey(userEmail) {
  return `${PREFS_PREFIX}:${cleanUserKey(userEmail)}`;
}

export function createRouteRowId() {
  return `rt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptyRouteRow(seed = {}) {
  const now = new Date().toISOString();
  return {
    id: createRouteRowId(),
    name: String(seed.name || '').slice(0, 120),
    route: String(seed.route || '').slice(0, 240),
    note: String(seed.note || '').slice(0, 300),
    updatedAt: now,
  };
}

export function normalizeRouteRow(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = String(raw.name ?? raw.ten ?? '').slice(0, 120);
  const route = String(raw.route ?? raw.tuyen ?? '').slice(0, 240);
  const note = String(raw.note ?? raw.ghiChu ?? '').slice(0, 300);
  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : createRouteRowId(),
    name,
    route,
    note,
    updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : new Date().toISOString(),
  };
}

export function loadRouteTable(userEmail) {
  try {
    const raw = localStorage.getItem(dataKey(userEmail));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.rows) ? parsed.rows : [];
    return list.map(normalizeRouteRow).filter(Boolean);
  } catch {
    return [];
  }
}

export function saveRouteTable(userEmail, rows) {
  const clean = (rows || []).map(normalizeRouteRow).filter(Boolean);
  try {
    localStorage.setItem(dataKey(userEmail), JSON.stringify(clean));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
  return clean;
}

export function loadRoutePrefs(userEmail) {
  try {
    const parsed = JSON.parse(localStorage.getItem(prefsKey(userEmail)) || '{}');
    return {
      showNoteCol: parsed?.showNoteCol !== false,
    };
  } catch {
    return { showNoteCol: true };
  }
}

export function saveRoutePrefs(userEmail, prefs) {
  try {
    localStorage.setItem(prefsKey(userEmail), JSON.stringify({ showNoteCol: Boolean(prefs?.showNoteCol) }));
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
}

export function subscribeRouteTableStorage(userEmail, callback) {
  if (typeof window === 'undefined') return () => {};
  const target = dataKey(userEmail);
  const onStorage = (e) => {
    if (!e.key || e.key === target) callback();
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

/** Trả về Set các tên chuẩn hóa xuất hiện từ 2 lần trở lên (bỏ qua dòng trống tên) */
export function findDuplicateNameSet(rows) {
  const counts = new Map();
  for (const r of rows || []) {
    const key = normalizeSearchText(r.name);
    if (!key) continue;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const dupes = new Set();
  for (const [k, c] of counts.entries()) {
    if (c > 1) dupes.add(k);
  }
  return dupes;
}

export function computeRouteStats(rows) {
  const dupeSet = findDuplicateNameSet(rows);
  let total = 0;
  let assigned = 0;
  let unassigned = 0;
  let duplicateRows = 0;

  for (const r of rows || []) {
    const hasName = r.name.trim().length > 0;
    const hasRoute = r.route.trim().length > 0;
    if (!hasName && !hasRoute && !r.note.trim()) continue;
    total += 1;
    if (hasRoute) assigned += 1;
    else unassigned += 1;
    const key = normalizeSearchText(r.name);
    if (key && dupeSet.has(key)) duplicateRows += 1;
  }

  return { total, assigned, unassigned, duplicateRows, dupeSet };
}

/** Parse nội dung dán từ Excel / Google Sheets (TSV hoặc nhiều dòng) */
export function parsePastedSpreadsheetText(text, startField = 'name') {
  const raw = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = raw.split('\n').filter((line, idx, arr) => {
    // Giữ các dòng có nội dung, bỏ dòng trống thừa ở cuối do Excel copy thêm newline
    if (idx === arr.length - 1 && line.trim() === '') return false;
    return line.trim() !== '';
  });

  if (lines.length === 0) return [];
  const hasTabs = lines.some((l) => l.includes('\t'));
  if (lines.length === 1 && !hasTabs) return [];

  return lines.map((line) => {
    const cells = line.split('\t').map((c) => c.trim());
    if (startField === 'route') {
      return {
        route: cells[0] || '',
        note: cells[1] || '',
      };
    }
    if (startField === 'note') {
      return {
        note: cells[0] || '',
      };
    }
    return {
      name: cells[0] || '',
      route: cells[1] || '',
      note: cells[2] || '',
    };
  });
}

/** Tạo văn bản sạch để dán nhanh vào nhóm Zalo bưu cục */
export function buildZaloShareText(rows, { includeNote = true } = {}) {
  const valid = (rows || []).filter((r) => r.name.trim() || r.route.trim());
  if (valid.length === 0) return '';
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();

  const lines = [`BẢNG CHIA TUYẾN (${dd}/${mm}/${yyyy})`];
  valid.forEach((r, idx) => {
    const name = r.name.trim() || '(Chưa nhập tên)';
    const route = r.route.trim() || '(Chưa gán tuyến)';
    const note = includeNote && r.note.trim() ? ` (${r.note.trim()})` : '';
    lines.push(`${idx + 1}. ${name} — ${route}${note}`);
  });
  return lines.join('\n');
}

export function exportRouteTableJson(rows, userEmail) {
  return JSON.stringify(
    {
      app: 'The Nguyen',
      schema: 'route-table-v1',
      exportedAt: new Date().toISOString(),
      account: userEmail || '',
      rows: (rows || []).map(normalizeRouteRow).filter(Boolean),
    },
    null,
    2
  );
}

export function exportRouteTableExcel(rows, { includeNote = true } = {}) {
  const valid = (rows || []).filter((r) => r.name.trim() || r.route.trim() || r.note.trim());
  const data = valid.map((r, idx) => {
    const base = {
      STT: idx + 1,
      Tên: r.name.trim(),
      Tuyến: r.route.trim(),
    };
    if (includeNote) base['Ghi chú'] = r.note.trim();
    return base;
  });

  const ws = XLSX.utils.json_to_sheet(data);
  ws['!cols'] = includeNote
    ? [{ wch: 6 }, { wch: 26 }, { wch: 42 }, { wch: 30 }]
    : [{ wch: 6 }, { wch: 28 }, { wch: 48 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Bang chia tuyen');
  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `bang-chia-tuyen-${stamp}.xlsx`);
  return valid.length;
}

const NAME_HEADER_HINTS = ['ten', 'ho ten', 'nhan vien', 'shipper', 'nv', 'name', 'buu ta'];
const ROUTE_HEADER_HINTS = ['tuyen', 'khu vuc', 'dia ban', 'tuyen phat', 'route', 'vung'];
const NOTE_HEADER_HINTS = ['ghi chu', 'note', 'mo ta', 'ca', 'luu y'];

function matchHeader(cell, hints) {
  const norm = normalizeSearchText(cell);
  if (!norm) return false;
  return hints.some((h) => norm === h || norm.includes(h));
}

export async function parseRouteImportFile(file) {
  const lower = (file?.name || '').toLowerCase();

  if (lower.endsWith('.json')) {
    const text = await file.text();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error('File JSON không đúng định dạng hợp lệ.');
    }
    const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.rows) ? parsed.rows : null;
    if (!list) {
      throw new Error('Không tìm thấy danh sách chia tuyến trong file JSON.');
    }
    const rows = list
      .map(normalizeRouteRow)
      .filter((r) => r && (r.name.trim() || r.route.trim() || r.note.trim()));
    if (rows.length === 0) {
      throw new Error('File JSON không có dòng dữ liệu hợp lệ nào.');
    }
    return rows;
  }

  // Excel (.xlsx, .xls, .csv)
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const firstSheet = wb.SheetNames[0];
  if (!firstSheet) {
    throw new Error('File bảng tính không có sheet dữ liệu nào.');
  }
  const matrix = XLSX.utils.sheet_to_json(wb.Sheets[firstSheet], {
    header: 1,
    defval: '',
    blankrows: false,
  });

  if (!Array.isArray(matrix) || matrix.length === 0) {
    throw new Error('File bảng tính đang trống.');
  }

  // Kiểm tra dòng đầu tiên có phải dòng tiêu đề không
  const headerRow = matrix[0].map((c) => String(c ?? '').trim());
  let nameIdx = headerRow.findIndex((c) => matchHeader(c, NAME_HEADER_HINTS));
  let routeIdx = headerRow.findIndex((c) => matchHeader(c, ROUTE_HEADER_HINTS));
  let noteIdx = headerRow.findIndex((c) => matchHeader(c, NOTE_HEADER_HINTS));

  let startRow = 0;
  if (nameIdx >= 0 || routeIdx >= 0) {
    startRow = 1;
    if (nameIdx < 0) nameIdx = routeIdx === 0 ? 1 : 0;
    if (routeIdx < 0) routeIdx = nameIdx === 1 ? 2 : 1;
  } else {
    // Không có header chuẩn -> kiểm tra xem cột 0 có phải STT số thuần không
    const looksLikeStt =
      headerRow.length >= 3 &&
      /^\d+$/.test(headerRow[0]) &&
      !(/^\d+$/.test(headerRow[1]));
    nameIdx = looksLikeStt ? 1 : 0;
    routeIdx = looksLikeStt ? 2 : 1;
    noteIdx = looksLikeStt ? 3 : 2;
  }

  const out = [];
  for (let i = startRow; i < matrix.length; i += 1) {
    const row = matrix[i] || [];
    const name = String(row[nameIdx] ?? '').trim();
    const route = String(row[routeIdx] ?? '').trim();
    const note = noteIdx >= 0 ? String(row[noteIdx] ?? '').trim() : '';
    if (!name && !route && !note) continue;
    out.push(createEmptyRouteRow({ name, route, note }));
  }

  if (out.length === 0) {
    throw new Error('Không tìm thấy dòng Tên / Tuyến hợp lệ nào trong file.');
  }
  return out;
}
