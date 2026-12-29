const KEY_PREFIX = 'todo-items-user-v1';
const UPDATE_EVENT = 'the-nguyen:todos-updated';

export const TODO_PRIORITIES = [
  { id: 'urgent', label: 'Gấp', weight: 4 },
  { id: 'high', label: 'Cao', weight: 3 },
  { id: 'normal', label: 'Thường', weight: 2 },
  { id: 'low', label: 'Thấp', weight: 1 },
];

export const TODO_STATUSES = [
  { id: 'todo', label: 'Cần làm' },
  { id: 'in_progress', label: 'Đang làm' },
  { id: 'done', label: 'Đã xong' },
];

export const TODO_SHIFT_BUCKETS = [
  { id: 'ca-nay', label: 'Trong ca' },
  { id: 'hom-nay', label: 'Hôm nay' },
  { id: 'ngay-mai', label: 'Ngày mai' },
  { id: 'khong-han', label: 'Chưa hẹn' },
];

export const TODO_TEMPLATES = [
  {
    id: 'tpl-care',
    title: 'Đối soát 3 file Care đơn đầu ca',
    priority: 'high',
    shiftBucket: 'ca-nay',
    note: 'Tải đủ Ký nhận trong ngày, Trạng thái MVĐ và Xuất vận đơn phát hàng để lọc đơn ưu tiên.',
    subtasks: [
      'Tải 3 file Excel mới nhất từ cổng J&T',
      'Lọc nhóm đơn tồn ưu tiên cao cần gọi khách',
      'Cập nhật kết quả care và copy tin nhắc shipper',
    ],
  },
  {
    id: 'tpl-24h',
    title: 'Nhắc shipper xử lý đơn tồn >24h',
    priority: 'urgent',
    shiftBucket: 'ca-nay',
    note: 'Kiểm tra danh sách đơn quá 24 giờ chưa ký nhận, ưu tiên các đơn có yêu cầu giao gấp.',
    subtasks: [
      'Chạy Soát hàng / Chạy 24h lọc đơn kẹt',
      'Gửi danh sách nhắc từng shipper phụ trách tuyến',
    ],
  },
  {
    id: 'tpl-report',
    title: 'Chốt báo cáo cuối ngày & ngưỡng 90%',
    priority: 'high',
    shiftBucket: 'hom-nay',
    note: 'Kiểm tra tỷ lệ ký nhận toàn bưu cục và các shipper dưới ngưỡng 90% trước giờ chốt ca.',
    subtasks: [
      'Up file Giám sát hàng phát & Quản lý thu tiền',
      'Rà soát shipper dưới 90% để nhắc hoàn tất',
      'Xuất file tổng hợp báo cáo cuối ca',
    ],
  },
  {
    id: 'tpl-customer',
    title: 'Gọi lại khách hàng hẹn giao lại / đổi SĐT',
    priority: 'normal',
    shiftBucket: 'hom-nay',
    note: 'Xác nhận khung giờ nhận hàng và cập nhật thông tin vào danh bạ khách hàng nếu thay đổi.',
    subtasks: [
      'Liên hệ khách xác nhận thời gian nhận',
      'Báo lại shipper tuyến và cập nhật ghi chú',
    ],
  },
];

const VALID_PRIORITY_IDS = new Set(TODO_PRIORITIES.map((p) => p.id));
const VALID_STATUS_IDS = new Set(TODO_STATUSES.map((s) => s.id));
const VALID_SHIFT_IDS = new Set(TODO_SHIFT_BUCKETS.map((b) => b.id));

function storageKey(userEmail) {
  const clean = String(userEmail || 'guest').trim().toLowerCase();
  return `${KEY_PREFIX}:${clean}`;
}

export function createId(prefix = 'td') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function getPriorityMeta(id) {
  return TODO_PRIORITIES.find((p) => p.id === id) || TODO_PRIORITIES[2];
}

export function getShiftMeta(id) {
  return TODO_SHIFT_BUCKETS.find((b) => b.id === id) || TODO_SHIFT_BUCKETS[3];
}

export function getStatusMeta(id) {
  return TODO_STATUSES.find((s) => s.id === id) || TODO_STATUSES[0];
}

export function normalizeTodoItem(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = String(raw.title || '').trim();
  if (!title) return null;
  const now = new Date().toISOString();
  const status = VALID_STATUS_IDS.has(raw.status) ? raw.status : 'todo';
  const priority = VALID_PRIORITY_IDS.has(raw.priority) ? raw.priority : 'normal';
  const shiftBucket = VALID_SHIFT_IDS.has(raw.shiftBucket) ? raw.shiftBucket : 'hom-nay';
  const dueAt = typeof raw.dueAt === 'string' && raw.dueAt.trim() ? raw.dueAt.trim() : '';

  const subtasks = Array.isArray(raw.subtasks)
    ? raw.subtasks
        .map((st) => {
          if (typeof st === 'string') {
            const text = st.trim();
            return text ? { id: createId('st'), text, done: false } : null;
          }
          if (!st || typeof st !== 'object') return null;
          const text = String(st.text || '').trim();
          if (!text) return null;
          return {
            id: typeof st.id === 'string' && st.id.trim() ? st.id : createId('st'),
            text,
            done: Boolean(st.done),
          };
        })
        .filter(Boolean)
    : [];

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : createId('td'),
    title: title.slice(0, 240),
    note: String(raw.note || '').slice(0, 2000),
    status,
    priority,
    shiftBucket,
    dueAt,
    refCode: String(raw.refCode || '').trim().slice(0, 64),
    pinned: Boolean(raw.pinned),
    subtasks,
    createdAt: typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : now,
    completedAt:
      status === 'done'
        ? typeof raw.completedAt === 'string' && raw.completedAt
          ? raw.completedAt
          : now
        : null,
  };
}

export function createTodoItem(input = {}) {
  const now = new Date().toISOString();
  return normalizeTodoItem({
    id: createId('td'),
    status: 'todo',
    priority: 'normal',
    shiftBucket: 'ca-nay',
    pinned: false,
    subtasks: [],
    createdAt: now,
    updatedAt: now,
    ...input,
  });
}

export function isTodoOverdue(item, nowMs = Date.now()) {
  if (!item || item.status === 'done' || !item.dueAt) return false;
  const ts = new Date(item.dueAt).getTime();
  return Number.isFinite(ts) && ts < nowMs;
}

export function isSameLocalDay(isoString, refDate = new Date()) {
  if (!isoString) return false;
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === refDate.getFullYear() &&
    d.getMonth() === refDate.getMonth() &&
    d.getDate() === refDate.getDate()
  );
}

export function loadTodos(userEmail) {
  try {
    const raw = localStorage.getItem(storageKey(userEmail));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.items) ? parsed.items : [];
    return list.map(normalizeTodoItem).filter(Boolean);
  } catch {
    return [];
  }
}

export function saveTodos(userEmail, items) {
  const cleanList = (items || []).map(normalizeTodoItem).filter(Boolean);
  try {
    localStorage.setItem(storageKey(userEmail), JSON.stringify(cleanList));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: { userEmail } }));
  }
  return cleanList;
}

export function computeTodoSummary(items, nowMs = Date.now()) {
  const nowDate = new Date(nowMs);
  let pending = 0;
  let inProgress = 0;
  let urgent = 0;
  let overdue = 0;
  let done = 0;
  let doneToday = 0;

  for (const item of items || []) {
    if (item.status === 'done') {
      done += 1;
      if (isSameLocalDay(item.completedAt || item.updatedAt, nowDate)) {
        doneToday += 1;
      }
      continue;
    }
    pending += 1;
    if (item.status === 'in_progress') inProgress += 1;
    const itemOverdue = isTodoOverdue(item, nowMs);
    if (itemOverdue) overdue += 1;
    if (item.priority === 'urgent' || itemOverdue) urgent += 1;
  }

  return {
    total: (items || []).length,
    pending,
    inProgress,
    urgent,
    overdue,
    done,
    doneToday,
  };
}

export function getTodoSummary(userEmail) {
  return computeTodoSummary(loadTodos(userEmail));
}

export function subscribeTodos(callback) {
  if (typeof window === 'undefined') return () => {};
  const onLocal = () => callback();
  const onStorage = (e) => {
    if (!e.key || e.key.startsWith(KEY_PREFIX)) {
      callback();
    }
  };
  window.addEventListener(UPDATE_EVENT, onLocal);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(UPDATE_EVENT, onLocal);
    window.removeEventListener('storage', onStorage);
  };
}

export function exportTodosPayload(items, userEmail) {
  return JSON.stringify(
    {
      app: 'The Nguyen',
      schema: 'todo-items-v1',
      exportedAt: new Date().toISOString(),
      account: userEmail || '',
      items: (items || []).map(normalizeTodoItem).filter(Boolean),
    },
    null,
    2
  );
}

export function parseImportedTodosJson(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('File không đúng định dạng JSON hợp lệ.');
  }
  const source = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.items) ? parsed.items : null;
  if (!source) {
    throw new Error('Không tìm thấy danh sách công việc trong file JSON.');
  }
  const valid = source.map(normalizeTodoItem).filter(Boolean);
  if (valid.length === 0) {
    throw new Error('File JSON không có công việc hợp lệ nào để nhập.');
  }
  return valid;
}
