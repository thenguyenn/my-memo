/**
 * Bộ tạo và giải mã chuỗi VietQR chuẩn NAPAS 247 / EMVCo (Merchant Presented Mode).
 * Chạy 100% trên trình duyệt — không gọi API ngoài, không gửi số tài khoản ra bên thứ 3.
 */

const SAVED_ACCOUNTS_KEY = 'the-nguyen-vietqr-accounts-v1';
const MAX_SAVED_ACCOUNTS = 12;

export const VIETNAM_BANKS = [
  { bin: '970436', code: 'VCB', shortName: 'Vietcombank', name: 'TMCP Ngoại Thương Việt Nam', keywords: 'vcb vietcombank ngoai thuong' },
  { bin: '970422', code: 'MB', shortName: 'MB Bank', name: 'TMCP Quân Đội', keywords: 'mb mbbank quan doi' },
  { bin: '970407', code: 'TCB', shortName: 'Techcombank', name: 'TMCP Kỹ Thương Việt Nam', keywords: 'tcb techcombank ky thuong' },
  { bin: '970418', code: 'BIDV', shortName: 'BIDV', name: 'TMCP Đầu tư và Phát triển Việt Nam', keywords: 'bidv dau tu phat trien' },
  { bin: '970415', code: 'ICB', shortName: 'VietinBank', name: 'TMCP Công Thương Việt Nam', keywords: 'icb ctg vietinbank cong thuong' },
  { bin: '970405', code: 'VBA', shortName: 'Agribank', name: 'Nông nghiệp và Phát triển Nông thôn VN', keywords: 'vba agribank nong nghiep' },
  { bin: '970416', code: 'ACB', shortName: 'ACB', name: 'TMCP Á Châu', keywords: 'acb a chau' },
  { bin: '970432', code: 'VPB', shortName: 'VPBank', name: 'TMCP Việt Nam Thịnh Vượng', keywords: 'vpb vpbank thinh vuong' },
  { bin: '970423', code: 'TPB', shortName: 'TPBank', name: 'TMCP Tiên Phong', keywords: 'tpb tpbank tien phong' },
  { bin: '970403', code: 'STB', shortName: 'Sacombank', name: 'TMCP Sài Gòn Thương Tín', keywords: 'stb sacombank sai gon thuong tin' },
  { bin: '970437', code: 'HDB', shortName: 'HDBank', name: 'TMCP Phát triển TP.HCM', keywords: 'hdb hdbank' },
  { bin: '970441', code: 'VIB', shortName: 'VIB', name: 'TMCP Quốc Tế Việt Nam', keywords: 'vib quoc te' },
  { bin: '970443', code: 'SHB', shortName: 'SHB', name: 'TMCP Sài Gòn - Hà Nội', keywords: 'shb sai gon ha noi' },
  { bin: '970426', code: 'MSB', shortName: 'MSB', name: 'TMCP Hàng Hải Việt Nam', keywords: 'msb hang hai maritime' },
  { bin: '970448', code: 'OCB', shortName: 'OCB', name: 'TMCP Phương Đông', keywords: 'ocb phuong dong' },
  { bin: '970449', code: 'LPB', shortName: 'LPBank', name: 'TMCP Lộc Phát Việt Nam (LienViet)', keywords: 'lpb lpbank loc phat lienvietpostbank buu dien' },
  { bin: '970431', code: 'EIB', shortName: 'Eximbank', name: 'TMCP Xuất Nhập Khẩu Việt Nam', keywords: 'eib eximbank xuat nhap khau' },
  { bin: '970440', code: 'SEAB', shortName: 'SeABank', name: 'TMCP Đông Nam Á', keywords: 'seab seabank dong nam a' },
  { bin: '970428', code: 'NAB', shortName: 'Nam A Bank', name: 'TMCP Nam Á', keywords: 'nab nam a' },
  { bin: '970409', code: 'BAB', shortName: 'Bac A Bank', name: 'TMCP Bắc Á', keywords: 'bab bac a' },
  { bin: '970425', code: 'ABB', shortName: 'ABBANK', name: 'TMCP An Bình', keywords: 'abb abbank an binh' },
  { bin: '970454', code: 'BVB', shortName: 'BVBank', name: 'TMCP Bản Việt', keywords: 'bvb bvbank ban viet vietcapital' },
  { bin: '970412', code: 'PVCB', shortName: 'PVcomBank', name: 'TMCP Đại Chúng Việt Nam', keywords: 'pvcb pvcombank dai chung' },
  { bin: '970427', code: 'VAB', shortName: 'VietABank', name: 'TMCP Việt Á', keywords: 'vab vietabank viet a' },
  { bin: '970419', code: 'NCB', shortName: 'NCB', name: 'TMCP Quốc Dân', keywords: 'ncb quoc dan' },
  { bin: '970433', code: 'VIETBANK', shortName: 'VietBank', name: 'TMCP Việt Nam Thương Tín', keywords: 'vietbank thuong tin' },
  { bin: '970452', code: 'KLB', shortName: 'KienlongBank', name: 'TMCP Kiên Long', keywords: 'klb kienlongbank kien long' },
  { bin: '970438', code: 'BAOVIET', shortName: 'BaoViet Bank', name: 'TMCP Bảo Việt', keywords: 'baoviet bvb bao viet' },
  { bin: '970430', code: 'PGB', shortName: 'PGBank', name: 'TMCP Thịnh vượng và Phát triển', keywords: 'pgb pgbank petrolimex' },
  { bin: '970400', code: 'SGB', shortName: 'Saigonbank', name: 'TMCP Sài Gòn Công Thương', keywords: 'sgb saigonbank' },
  { bin: '970446', code: 'COOPBANK', shortName: 'Co-opBank', name: 'Ngân hàng Hợp tác xã Việt Nam', keywords: 'coopbank hop tac xa' },
  { bin: '970406', code: 'VIKKI', shortName: 'Vikki Bank', name: 'Ngân hàng Số Vikki (Đông Á)', keywords: 'vikki donga dab dong a' },
  { bin: '970414', code: 'MBV', shortName: 'MBV (OceanBank)', name: 'Ngân hàng Việt Nam Hiện Đại', keywords: 'mbv oceanbank dai duong' },
  { bin: '970408', code: 'GPB', shortName: 'GPBank', name: 'Ngân hàng Dầu Khí Toàn Cầu', keywords: 'gpb gpbank dau khi' },
  { bin: '970444', code: 'VCBNEO', shortName: 'VCBNeo (CBBank)', name: 'Ngân hàng Xây Dựng Việt Nam', keywords: 'vcbneo cbbank xay dung' },
  { bin: '546034', code: 'CAKE', shortName: 'CAKE by VPBank', name: 'Ngân hàng số CAKE by VPBank', keywords: 'cake vpbank' },
  { bin: '546035', code: 'UBANK', shortName: 'Ubank by VPBank', name: 'Ngân hàng số Ubank by VPBank', keywords: 'ubank vpbank' },
  { bin: '963388', code: 'TIMO', shortName: 'Timo', name: 'Ngân hàng số Timo by BVBank', keywords: 'timo ban viet' },
  { bin: '971005', code: 'VTLMONEY', shortName: 'Viettel Money', name: 'Ví điện tử Viettel Money', keywords: 'viettel money viettelpay' },
  { bin: '971011', code: 'VNPTMONEY', shortName: 'VNPT Money', name: 'Ví điện tử VNPT Money', keywords: 'vnpt money vnptpay' },
  { bin: '970424', code: 'SHBVN', shortName: 'Shinhan Bank', name: 'TNHH MTV Shinhan Việt Nam', keywords: 'shinhan shbvn han quoc' },
  { bin: '970457', code: 'WVN', shortName: 'Woori Bank', name: 'TNHH MTV Woori Việt Nam', keywords: 'woori wvn' },
  { bin: '458761', code: 'HSBC', shortName: 'HSBC', name: 'TNHH MTV HSBC Việt Nam', keywords: 'hsbc' },
  { bin: '970458', code: 'UOB', shortName: 'UOB', name: 'TNHH MTV United Overseas Bank VN', keywords: 'uob' },
  { bin: '970410', code: 'SCVN', shortName: 'Standard Chartered', name: 'TNHH MTV Standard Chartered VN', keywords: 'standard chartered scvn' },
  { bin: '422589', code: 'CIMB', shortName: 'CIMB', name: 'TNHH MTV CIMB Việt Nam', keywords: 'cimb' },
  { bin: '970439', code: 'PBVN', shortName: 'Public Bank', name: 'TNHH MTV Public Việt Nam', keywords: 'public bank pbvn' },
  { bin: '970434', code: 'IVB', shortName: 'Indovina Bank', name: 'TNHH Indovina', keywords: 'ivb indovina' },
  { bin: '970421', code: 'VRB', shortName: 'VRB', name: 'Liên doanh Việt - Nga', keywords: 'vrb viet nga' },
  { bin: '970442', code: 'HLBVN', shortName: 'Hong Leong', name: 'TNHH MTV Hong Leong Việt Nam', keywords: 'hong leong hlbvn' },
  { bin: '668888', code: 'KBANK', shortName: 'KBank', name: 'Đại chúng TNHH Kasikornbank VN', keywords: 'kbank kasikornbank' },
];

export const BANK_BY_BIN = Object.fromEntries(VIETNAM_BANKS.map((b) => [b.bin, b]));

export function findBankByBin(bin) {
  if (!bin) return null;
  return BANK_BY_BIN[String(bin).trim()] || null;
}

export function stripVietnameseDiacritics(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

/**
 * Chuẩn hóa nội dung chuyển khoản chuẩn NAPAS (không dấu, chỉ ký tự an toàn, tối đa 50 ký tự).
 */
export function normalizeTransferNote(text, maxLength = 50) {
  return stripVietnameseDiacritics(text)
    .replace(/[^a-zA-Z0-9 .\-_/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/**
 * Chuẩn hóa số tài khoản ngân hàng (bỏ khoảng trắng, giữ chữ và số).
 */
export function sanitizeAccountNumber(raw) {
  return String(raw || '')
    .replace(/\s+/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 32);
}

/**
 * Chuẩn hóa số tiền VNĐ từ chuỗi nhập vào thành chuỗi chữ số nguyên dương (hoặc '' nếu trống/0).
 */
export function sanitizeVndAmount(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) return '';
  const num = Number(digits);
  if (!Number.isFinite(num) || num <= 0) return '';
  // Giới hạn 13 chữ số theo chuẩn EMVCo Tag 54
  return String(Math.floor(num)).slice(0, 13);
}

export function formatVndDisplay(raw) {
  const clean = sanitizeVndAmount(raw);
  if (!clean) return '';
  return clean.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function filterVietnamBanks(query) {
  const q = stripVietnameseDiacritics(query).toLowerCase().trim();
  if (!q) return VIETNAM_BANKS;
  return VIETNAM_BANKS.filter((bank) => {
    const haystack = `${bank.shortName} ${bank.code} ${bank.bin} ${bank.name} ${bank.keywords}`.toLowerCase();
    return stripVietnameseDiacritics(haystack).includes(q);
  });
}

function utf8ByteLength(str) {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str).length;
  }
  return unescape(encodeURIComponent(str)).length;
}

function encodeTlv(id, value) {
  if (value === undefined || value === null || value === '') return '';
  const strVal = String(value);
  const len = utf8ByteLength(strVal);
  if (len > 99) {
    throw new Error(`Trường EMVCo ${id} vượt quá 99 byte.`);
  }
  return `${id}${String(len).padStart(2, '0')}${strVal}`;
}

/**
 * Tính mã kiểm tra CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF) theo chuẩn EMVCo.
 */
export function crc16CcittFalse(input) {
  const bytes =
    typeof TextEncoder !== 'undefined'
      ? new TextEncoder().encode(input)
      : Array.from(unescape(encodeURIComponent(input)), (c) => c.charCodeAt(0));

  let crc = 0xffff;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i] << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Sinh chuỗi mã QR chuyển khoản chuẩn VietQR (NAPAS 247 / EMVCo).
 */
export function buildVietQrPayload({
  bankBin,
  accountNumber,
  amount = '',
  description = '',
  serviceCode = 'QRIBFTTA',
}) {
  const cleanBin = String(bankBin || '').replace(/[^\d]/g, '');
  const cleanAcc = sanitizeAccountNumber(accountNumber);
  if (!cleanBin || cleanBin.length < 6 || !cleanAcc) {
    return '';
  }

  const cleanAmount = sanitizeVndAmount(amount);
  const cleanNote = normalizeTransferNote(description, 50);
  const isDynamic = Boolean(cleanAmount);

  // Tag 38: Merchant Account Information (NAPAS VietQR)
  const beneficiaryOrg = encodeTlv('00', cleanBin) + encodeTlv('01', cleanAcc);
  const merchantAccountInfo =
    encodeTlv('00', 'A000000727') +
    encodeTlv('01', beneficiaryOrg) +
    encodeTlv('02', serviceCode === 'QRIBFTTC' ? 'QRIBFTTC' : 'QRIBFTTA');

  const additionalData = cleanNote ? encodeTlv('08', cleanNote) : '';

  const payloadWithoutCrc =
    encodeTlv('00', '01') + // Payload Format Indicator
    encodeTlv('01', isDynamic ? '12' : '11') + // 11 = Static, 12 = Dynamic
    encodeTlv('38', merchantAccountInfo) + // VietQR NAPAS 247
    encodeTlv('53', '704') + // VND
    (cleanAmount ? encodeTlv('54', cleanAmount) : '') + // Amount
    encodeTlv('58', 'VN') + // Country Code
    (additionalData ? encodeTlv('62', additionalData) : '') + // Additional Data
    '6304';

  return payloadWithoutCrc + crc16CcittFalse(payloadWithoutCrc);
}

/**
 * Giải mã danh sách TLV chuẩn EMVCo (theo chỉ số ký tự UTF-8 ASCII chuẩn QR thanh toán).
 */
function parseTlvMap(raw) {
  const map = {};
  let pos = 0;
  const total = raw.length;

  while (pos + 4 <= total) {
    const id = raw.slice(pos, pos + 2);
    const lenStr = raw.slice(pos + 2, pos + 4);
    if (!/^\d{2}$/.test(id) || !/^\d{2}$/.test(lenStr)) {
      return null;
    }
    const len = parseInt(lenStr, 10);
    const valStart = pos + 4;
    const valEnd = valStart + len;
    if (valEnd > total) {
      return null;
    }
    map[id] = raw.slice(valStart, valEnd);
    pos = valEnd;
  }

  if (pos !== total) return null;
  return map;
}

/**
 * Kiểm tra và phân tích một chuỗi QR xem có phải chuẩn VietQR / QR thanh toán EMVCo không.
 */
export function parseVietQrPayload(rawInput) {
  const raw = String(rawInput || '').trim();
  if (!raw || raw.length < 24 || !raw.startsWith('000201')) {
    return null;
  }

  const root = parseTlvMap(raw);
  if (!root || !root['63'] || root['63'].length !== 4) {
    return null;
  }

  // Xác thực CRC-16 ở cuối chuỗi
  const crcTagIdx = raw.lastIndexOf('6304');
  if (crcTagIdx < 0 || crcTagIdx + 8 !== raw.length) {
    return null;
  }
  const expectedCrc = crc16CcittFalse(raw.slice(0, crcTagIdx + 4));
  const crcValid = expectedCrc === root['63'].toUpperCase();
  if (!crcValid) {
    return null;
  }

  const amount = sanitizeVndAmount(root['54'] || '');
  const merchantName = (root['59'] || '').trim();
  const addData = root['62'] ? parseTlvMap(root['62']) : null;
  const description = (addData?.['08'] || addData?.['01'] || addData?.['05'] || '').trim();

  // Kiểm tra chuẩn NAPAS VietQR (Tag 38 -> GUID A000000727)
  if (root['38']) {
    const t38 = parseTlvMap(root['38']);
    if (t38 && String(t38['00'] || '').toUpperCase() === 'A000000727' && t38['01']) {
      const org = parseTlvMap(t38['01']);
      const bankBin = org?.['00'] || '';
      const accountNumber = org?.['01'] || '';
      const serviceCode = t38['02'] || 'QRIBFTTA';
      if (bankBin && accountNumber) {
        return {
          isVietQr: true,
          isPaymentQr: true,
          crcValid: true,
          bankBin,
          bank: findBankByBin(bankBin),
          accountNumber,
          serviceCode,
          amount,
          description,
          merchantName,
          raw,
        };
      }
    }
  }

  // Các mã EMVCo thanh toán khác tại Việt Nam (VD: VNPAY-QR Tag 26, MoMo/ZaloPay merchant QR)
  const isVnPayment = root['58'] === 'VN' && root['53'] === '704';
  if (isVnPayment) {
    return {
      isVietQr: false,
      isPaymentQr: true,
      crcValid: true,
      bankBin: '',
      bank: null,
      accountNumber: '',
      serviceCode: '',
      amount,
      description,
      merchantName,
      raw,
    };
  }

  return null;
}

/**
 * Lưu / tải danh sách tài khoản ngân hàng hay dùng trên máy hiện tại (localStorage).
 */
export function loadSavedBankAccounts() {
  try {
    const raw = localStorage.getItem(SAVED_ACCOUNTS_KEY);
    const parsed = JSON.parse(raw || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && item.bankBin && item.accountNumber)
      .slice(0, MAX_SAVED_ACCOUNTS);
  } catch {
    return [];
  }
}

export function saveBankAccount(account) {
  const bankBin = String(account?.bankBin || '').trim();
  const accountNumber = sanitizeAccountNumber(account?.accountNumber);
  if (!bankBin || !accountNumber) return loadSavedBankAccounts();

  const bank = findBankByBin(bankBin);
  const entry = {
    id: `${bankBin}-${accountNumber}`,
    bankBin,
    bankShortName: bank?.shortName || `BIN ${bankBin}`,
    accountNumber,
    accountName: String(account?.accountName || '').trim().slice(0, 60),
    savedAt: new Date().toISOString(),
  };

  const current = loadSavedBankAccounts().filter((item) => item.id !== entry.id);
  const next = [entry, ...current].slice(0, MAX_SAVED_ACCOUNTS);
  try {
    localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(next));
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
  return next;
}

export function deleteBankAccount(id) {
  const next = loadSavedBankAccounts().filter((item) => item.id !== id);
  try {
    localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(next));
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
  return next;
}
