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

const RECIPIENT_ALIASES = ['nguoinhan', 'tennguoinhan', 'khachhang', 'tenkhachhang'];
const PHONE_ALIASES = [
  'sdtnguoinhan',
  'sodienthoainguoinhan',
  'dienthoainguoinhan',
  'sodienthoai',
  'dienthoai',
  'sdt',
  'phone',
  'mobile',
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
    const nguoiNhan = pickField(obj, RECIPIENT_ALIASES, ['nguoigui', 'shipper']);
    const soDienThoai = pickField(obj, PHONE_ALIASES, ['nguoigui', 'shipper', 'buucuc']);
    const cod = pickField(obj, COD_ALIASES);

    const existing = map.get(maVanDon);
    if (existing) {
      if (!existing.tenSanPham && tenSanPham) existing.tenSanPham = tenSanPham;
      if (!existing.nguoiNhan && nguoiNhan) existing.nguoiNhan = nguoiNhan;
      if (!existing.soDienThoai && soDienThoai) existing.soDienThoai = soDienThoai;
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
