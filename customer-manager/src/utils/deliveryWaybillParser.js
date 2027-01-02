import { readSheet } from './soatDonParser.js';

/**
 * Parser riêng cho file "Xuất vận đơn phát hàng" (Excel / CSV) dùng để tra cứu
 * nhanh Mã vận đơn -> Tên sản phẩm (Tên hàng hóa) và thông tin cơ bản trên đơn.
 */

const nk = (s) =>
  String(s ?? '')
    .replace(/đ/gi, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');

export const normSearchText = (s) =>
  String(s ?? '')
    .replace(/đ/gi, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const CODE_KEYS = ['mavandon', 'mavd', 'mvd', 'sovandon', 'vandon', 'waybillno', 'waybill'];

const PRODUCT_ALIASES = [
  'tenhanghoa',
  'tenhang',
  'tensanpham',
  'noidunghanghoa',
  'noidunghang',
  'motahanghoa',
  'hanghoa',
  'sanpham',
  'mathang',
  'goodsname',
  'itemname',
  'productname',
  'commodity',
  'tenkienhang',
];

const RECIPIENT_ALIASES = ['tennguoinhan', 'nguoinhan', 'tenkhachhang', 'khachhang'];
const PHONE_ALIASES = [
  'sodienthoainguoinhan',
  'sdtnguoinhan',
  'dienthoainguoinhan',
  'sdtnhan',
  'sodienthoai',
  'dienthoai',
  'sdt',
  'phone',
  'mobile',
];
const ADDRESS_ALIASES = [
  'diachichitietnoinhanhang',
  'diachinguoinhan',
  'diachinoinhan',
  'diachinhan',
  'diachichitiet',
  'diachi',
];
const COD_ALIASES = ['tienthuhocod', 'sotiencod', 'codgoc', 'cod'];

function findHeaderRow(rows) {
  const limit = Math.min(rows.length, 20);
  for (let i = 0; i < limit; i++) {
    if ((rows[i] || []).some((c) => CODE_KEYS.includes(nk(c)))) return i;
  }
  return -1;
}

function pickField(obj, aliases, exclude = []) {
  for (const a of aliases) {
    const v = obj[a];
    if (v !== undefined && String(v).trim() !== '') return String(v).trim();
  }
  for (const key of Object.keys(obj)) {
    if (exclude.some((ex) => key.includes(ex))) continue;
    if (aliases.some((a) => key.includes(a)) && String(obj[key]).trim() !== '') {
      return String(obj[key]).trim();
    }
  }
  return '';
}

/**
 * Đọc file vận đơn phát (.xlsx, .xls, .csv) và chuẩn hóa danh sách đơn theo Mã vận đơn.
 */
export async function parseDeliveryWaybillFile(file) {
  const rows = await readSheet(file);
  if (!rows || rows.length < 2) {
    throw new Error('File không có dữ liệu hoặc chỉ có dòng tiêu đề.');
  }

  const headerIdx = findHeaderRow(rows);
  if (headerIdx < 0) {
    throw new Error(
      'Không tìm thấy cột "Mã vận đơn" trong file. Vui lòng kiểm tra lại đúng file vận đơn phát.'
    );
  }

  const headers = (rows[headerIdx] || []).map(nk);
  const hasProductCol = headers.some((h) => PRODUCT_ALIASES.some((a) => h === a || h.includes(a)));

  const map = new Map();
  const list = [];

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const row = rows[i] || [];
    const obj = {};
    headers.forEach((h, j) => {
      if (h && (obj[h] === undefined || obj[h] === '')) {
        obj[h] = row[j] ?? '';
      }
    });

    const codeKey = CODE_KEYS.find((k) => obj[k] !== undefined && String(obj[k]).trim() !== '');
    const maVanDon = String(codeKey ? obj[codeKey] : '').trim().toUpperCase();
    if (!maVanDon) continue;

    const tenSanPham = pickField(obj, PRODUCT_ALIASES);
    const nguoiNhan = pickField(obj, RECIPIENT_ALIASES, [
      'sdt',
      'dienthoai',
      'diachi',
      'nguoigui',
      'shipper',
    ]);
    const soDienThoai = pickField(obj, PHONE_ALIASES, ['nguoigui', 'shipper', 'buucuc']);
    const diaChi = pickField(obj, ADDRESS_ALIASES, ['nguoigui', 'buucuc']);
    const cod = pickField(obj, COD_ALIASES);

    const existing = map.get(maVanDon);
    if (existing) {
      if (!existing.tenSanPham && tenSanPham) existing.tenSanPham = tenSanPham;
      if (!existing.nguoiNhan && nguoiNhan) existing.nguoiNhan = nguoiNhan;
      if (!existing.soDienThoai && soDienThoai) existing.soDienThoai = soDienThoai;
      if (!existing.diaChi && diaChi) existing.diaChi = diaChi;
      if (!existing.cod && cod) existing.cod = cod;
      existing._search = normSearchText(
        `${existing.maVanDon} ${existing.tenSanPham} ${existing.nguoiNhan} ${existing.soDienThoai}`
      );
    } else {
      const item = {
        maVanDon,
        tenSanPham,
        nguoiNhan,
        soDienThoai,
        diaChi,
        cod,
        _search: normSearchText(`${maVanDon} ${tenSanPham} ${nguoiNhan} ${soDienThoai}`),
      };
      map.set(maVanDon, item);
      list.push(item);
    }
  }

  if (list.length === 0) {
    throw new Error('Không đọc được mã vận đơn hợp lệ nào trong file.');
  }

  return {
    fileName: file.name,
    rows: list,
    map,
    totalRows: list.length,
    hasProductCol,
  };
}

/**
 * Phân tích ô lọc của người dùng:
 * - Nếu người dùng dán danh sách nhiều mã vận đơn (mỗi dòng 1 mã, hoặc cách nhau bởi dấu phẩy / khoảng trắng)
 *   -> chế độ 'codes': trả về đúng danh sách mã theo thứ tự đã dán, kèm cờ tìm thấy / không thấy.
 * - Nếu nhập từ khóa thường (vd: "áo khoác", "giày", hoặc 1 phần mã)
 *   -> chế độ 'keyword': lọc toàn bộ dòng khớp từ khóa.
 */
export function filterWaybillProducts(data, rawQuery) {
  if (!data || !data.rows) {
    return { mode: 'empty', matched: [], missingCodes: [], requestedCount: 0 };
  }

  const trimmed = String(rawQuery || '').trim();
  if (!trimmed) {
    return {
      mode: 'all',
      matched: data.rows,
      missingCodes: [],
      requestedCount: 0,
    };
  }

  const tokens = trimmed
    .split(/[\r\n,;|\t\s]+/)
    .map((t) => t.trim().toUpperCase())
    .filter(Boolean);

  // Coi là danh sách mã vận đơn khi mọi token đều là chuỗi mã >= 6 ký tự (chỉ gồm chữ/số/gạch ngang và có ít nhất 4 chữ số)
  const looksLikeWaybillList =
    tokens.length >= 1 &&
    tokens.every((t) => /^[A-Z0-9-]{6,24}$/.test(t) && (t.match(/\d/g) || []).length >= 4);

  if (looksLikeWaybillList) {
    const seen = new Set();
    const uniqueCodes = [];
    for (const c of tokens) {
      if (!seen.has(c)) {
        seen.add(c);
        uniqueCodes.push(c);
      }
    }

    const matched = [];
    const missingCodes = [];

    for (const code of uniqueCodes) {
      const exact = data.map.get(code);
      if (exact) {
        matched.push(exact);
      } else {
        // Fallback khớp đuôi hoặc chứa nếu người dùng chỉ gõ 1 mã ngắn
        const partial =
          uniqueCodes.length === 1
            ? data.rows.filter((r) => r.maVanDon.includes(code))
            : [];
        if (partial.length > 0) {
          matched.push(...partial);
        } else {
          missingCodes.push(code);
        }
      }
    }

    return {
      mode: 'codes',
      matched,
      missingCodes,
      requestedCount: uniqueCodes.length,
    };
  }

  const needle = normSearchText(trimmed);
  const matched = data.rows.filter((r) => r._search.includes(needle));
  return {
    mode: 'keyword',
    matched,
    missingCodes: [],
    requestedCount: 0,
  };
}

const GENERIC_RECIPIENT_NAMES = new Set([
  'khach',
  'khach hang',
  'khach le',
  'nguoi nhan',
  'khong ro',
  'unknown',
  'na',
  'n a',
]);

function normalizePhoneKey(raw) {
  const str = String(raw ?? '').trim();
  if (!str || /\*/.test(str)) return '';
  let digits = str.replace(/\D/g, '');
  if (digits.startsWith('84') && digits.length >= 10) {
    digits = `0${digits.slice(2)}`;
  }
  return digits.length >= 8 ? digits : '';
}

function normalizeNameKey(raw) {
  const cleaned = normSearchText(String(raw ?? '').replace(/[\u200B-\u200D\uFEFF]/g, ''))
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || GENERIC_RECIPIENT_NAMES.has(cleaned)) return '';
  return cleaned;
}

function normalizeAddrKey(raw) {
  return normSearchText(String(raw ?? '').replace(/[\u200B-\u200D\uFEFF]/g, ''))
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Gộp các vận đơn cùng khách hàng bằng Union-Find:
 * - Khớp theo SĐT chuẩn hóa (không bị che), HOẶC
 * - Khớp theo họ tên Người nhận chuẩn hóa (không phân biệt hoa/thường, dấu, kiểu đặt dấu Thúy/Thuý,
 *   và không bị tách nhầm khi 2 đơn ghi khác nhẹ phần Địa chỉ).
 * - Với tên ngắn 1 từ không có khoảng trắng (vd: "Lan"), chỉ gộp khi cùng SĐT hoặc cùng địa chỉ.
 * - Khách có 1 đơn: giữ nguyên tên sản phẩm.
 * - Khách có >= 2 đơn: gộp tất cả mã vận đơn vào cùng 1 dòng (isMulti = true, không hiện tên sản phẩm).
 */
export function groupWaybillsByCustomer(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return [];

  const n = rows.length;
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => {
    let cur = x;
    while (parent[cur] !== cur) {
      parent[cur] = parent[parent[cur]];
      cur = parent[cur];
    }
    return cur;
  };
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) {
      // Giữ root là chỉ số xuất hiện sớm hơn
      if (ra < rb) parent[rb] = ra;
      else parent[ra] = rb;
    }
  };

  const firstByPhone = new Map();
  const firstByFullName = new Map();
  const firstBySingleNameKey = new Map();

  for (let i = 0; i < n; i++) {
    const row = rows[i];
    const phoneKey = normalizePhoneKey(row?.soDienThoai);
    const nameKey = normalizeNameKey(row?.nguoiNhan);

    if (phoneKey) {
      if (firstByPhone.has(phoneKey)) {
        union(firstByPhone.get(phoneKey), i);
      } else {
        firstByPhone.set(phoneKey, i);
      }
    }

    if (nameKey) {
      const isMultiWordName = nameKey.includes(' ');
      if (isMultiWordName) {
        if (firstByFullName.has(nameKey)) {
          union(firstByFullName.get(nameKey), i);
        } else {
          firstByFullName.set(nameKey, i);
        }
      } else {
        const addrKey = normalizeAddrKey(row?.diaChi);
        const scopedKey = addrKey ? `${nameKey}|${addrKey}` : nameKey;
        if (firstBySingleNameKey.has(scopedKey)) {
          union(firstBySingleNameKey.get(scopedKey), i);
        } else {
          firstBySingleNameKey.set(scopedKey, i);
        }
      }
    }
  }

  const groups = [];
  const groupByRoot = new Map();

  for (let i = 0; i < n; i++) {
    const row = rows[i];
    const root = find(i);
    let group = groupByRoot.get(root);
    if (!group) {
      group = {
        key: '',
        codes: [],
        rows: [],
        nguoiNhan: row.nguoiNhan || '',
        soDienThoai: row.soDienThoai || '',
        diaChi: row.diaChi || '',
        tenSanPham: row.tenSanPham || '',
        isMulti: false,
      };
      groupByRoot.set(root, group);
      groups.push(group);
    }

    if (!group.codes.includes(row.maVanDon)) {
      group.codes.push(row.maVanDon);
      group.rows.push(row);
    }
    if (!group.nguoiNhan && row.nguoiNhan) group.nguoiNhan = row.nguoiNhan;
    if (!group.soDienThoai && row.soDienThoai) group.soDienThoai = row.soDienThoai;
    if (!group.diaChi && row.diaChi) group.diaChi = row.diaChi;
  }

  for (const g of groups) {
    g.isMulti = g.codes.length >= 2;
    g.key = g.codes.join(',');
    g.maVanDon = g.codes[0] || '';
    g.tenSanPham = g.isMulti ? '' : g.rows[0]?.tenSanPham || '';
  }

  return groups;
}

