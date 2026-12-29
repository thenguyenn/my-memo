import {
  BarChartIcon,
  CheckSquareIcon,
  ClockBoltIcon,
  HeadsetIcon,
  MessageSquareIcon,
  PackageSearchIcon,
  QrCodeIcon,
  RouteMapIcon,
  ShieldUserIcon,
  UsersIcon,
} from '../components/Icons';

export const NAV_GROUPS = [
  {
    id: 'ops',
    label: 'Vận hành đơn',
    items: [
      {
        id: 'soat-hang',
        to: '/soat-hang',
        label: 'Soát hàng',
        description: 'Kiểm tra đơn tồn, đơn kẹt từ file Excel/CSV J&T',
        icon: PackageSearchIcon,
        keywords: ['soat hang', 'soat don', 'don ton', 'don ket', 'excel'],
      },
      {
        id: 'care-don',
        to: '/care-don',
        label: 'Care đơn',
        description: 'Đối soát 3 file, cập nhật chăm sóc & nhắc shipper',
        icon: HeadsetIcon,
        keywords: ['care don', 'cham soc', 'doi soat', '3 file', 'shipper'],
      },
      {
        id: 'chay-24h',
        to: '/chay-24h',
        label: 'Chạy 24h',
        description: 'Theo dõi đơn chạy trong ngày và mốc 24 giờ',
        icon: ClockBoltIcon,
        keywords: ['chay 24h', '24h', 'trong ngay', 'don gap'],
      },
      {
        id: 'bang-chia-tuyen',
        to: '/bang-chia-tuyen',
        label: 'Bảng chia tuyến',
        description: 'Phân công nhân viên và tuyến giao hàng, chỉnh sửa trực tiếp',
        icon: RouteMapIcon,
        keywords: ['bang chia tuyen', 'chia tuyen', 'tuyen phat', 'shipper', 'khu vuc', 'route'],
      },
      {
        id: 'bao-cao-cuoi-ngay',
        to: '/bao-cao-cuoi-ngay',
        label: 'Báo cáo cuối ngày',
        description: 'Tổng hợp tỷ lệ ký nhận và ngưỡng 90% cuối ca',
        icon: BarChartIcon,
        keywords: ['bao cao', 'cuoi ngay', 'ty le', '90%', 'ky nhan'],
      },
    ],
  },
  {
    id: 'workspace',
    label: 'Công việc & Danh bạ',
    items: [
      {
        id: 'todo-list',
        to: '/todo-list',
        label: 'Công việc',
        description: 'Danh sách đầu việc trong ca, mã vận đơn cần xử lý',
        icon: CheckSquareIcon,
        hasTodoBadge: true,
        keywords: ['todo', 'todo list', 'cong viec', 'viec can lam', 'checklist', 'nhac viec'],
      },
      {
        id: 'customers',
        to: '/',
        label: 'Khách hàng',
        description: 'Danh bạ khách hàng, tìm kiếm SĐT và nhập Excel',
        end: true,
        publicAccess: true,
        icon: UsersIcon,
        keywords: ['khach hang', 'danh ba', 'sdt', 'customer'],
      },
    ],
  },
  {
    id: 'tools',
    label: 'Tiện ích',
    items: [
      {
        id: 'tao-qr',
        to: '/tao-qr',
        label: 'Tạo QR',
        description: 'Tạo mã QR, VietQR ngân hàng và in khổ A4–A9',
        icon: QrCodeIcon,
        keywords: ['qr', 'tao qr', 'vietqr', 'in ma', 'chuyen khoan'],
      },
      {
        id: 'tin-nhan',
        to: '/tin-nhan',
        label: 'Tin nhắn',
        description: 'Soạn mẫu ảnh tin nhắn CSKH gửi khách và shipper',
        icon: MessageSquareIcon,
        keywords: ['tin nhan', 'sms', 'mau tin', 'anh tin nhan'],
      },
    ],
  },
  {
    id: 'system',
    label: 'Hệ thống',
    items: [
      {
        id: 'nguoi-dung',
        to: '/nguoi-dung',
        label: 'Người dùng',
        description: 'Quản lý danh sách email được phép truy cập',
        ownerOnly: true,
        icon: ShieldUserIcon,
        keywords: ['nguoi dung', 'user', 'phan quyen', 'allowlist', 'admin'],
      },
    ],
  },
];

export function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

export function getVisibleNavGroups({ isVerified, isOwner }) {
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      if (item.ownerOnly && !isOwner) return false;
      if (!isVerified && !item.publicAccess) return false;
      return true;
    }),
  })).filter((group) => group.items.length > 0);
}

export function getVisibleNavItems({ isVerified, isOwner }) {
  return getVisibleNavGroups({ isVerified, isOwner }).flatMap((group) =>
    group.items.map((item) => ({ ...item, groupId: group.id, groupLabel: group.label }))
  );
}

export function findNavContext(pathname) {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      if (item.to === clean) {
        return { groupLabel: group.label, item };
      }
    }
  }
  return {
    groupLabel: 'The Nguyen',
    item: { id: 'customers', to: '/', label: 'Khách hàng' },
  };
}
