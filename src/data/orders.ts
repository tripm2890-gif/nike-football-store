import { Order, OrderTrackingStep } from '@/types';

export const TRACKING_STEPS_META: { status: Order['status']; title: string; defaultDesc: string }[] = [
  { status: 'placed', title: 'Đơn hàng đã được đặt', defaultDesc: 'Hệ thống đã ghi nhận đơn hàng thành công.' },
  { status: 'confirmed', title: 'Cửa hàng đã xác nhận đơn', defaultDesc: 'Nhân viên NIKE FOOTBALL STORE đã gọi điện xác nhận size và địa chỉ.' },
  { status: 'preparing', title: 'Đang chuẩn bị hàng', defaultDesc: 'Bộ phận kho đang kiểm tra kỹ đinh dăm, lót giày và đóng hộp bảo vệ 2 lớp.' },
  { status: 'dispatched', title: 'Đã bàn giao cho đơn vị vận chuyển', defaultDesc: 'Kiện hàng đã được quét mã bàn giao cho bưu tá GHN Express.' },
  { status: 'in_transit', title: 'Đang vận chuyển', defaultDesc: 'Đơn hàng đang trung chuyển qua các bưu cục phân loại.' },
  { status: 'out_for_delivery', title: 'Đang giao đến khách hàng', defaultDesc: 'Bưu tá đang trên đường đi phát, quý khách vui lòng để ý điện thoại.' },
  { status: 'delivered', title: 'Giao hàng thành công', defaultDesc: 'Kiện hàng đã được giao tận tay quý khách thành công.' },
];

export function buildTrackingHistory(currentStatus: Order['status'], createdDate: Date): OrderTrackingStep[] {
  const steps: OrderTrackingStep[] = [];
  const statusOrder: Order['status'][] = [
    'placed',
    'confirmed',
    'preparing',
    'dispatched',
    'in_transit',
    'out_for_delivery',
    'delivered'
  ];

  const targetIdx = statusOrder.indexOf(currentStatus);
  if (targetIdx === -1 && currentStatus === 'cancelled') {
    steps.push({
      status: 'placed',
      title: 'Đơn hàng đã được đặt',
      description: 'Hệ thống ghi nhận đơn hàng.',
      updated_at: createdDate.toISOString()
    });
    steps.push({
      status: 'cancelled',
      title: 'Đơn hàng đã bị hủy',
      description: 'Đơn hàng đã bị hủy theo yêu cầu của khách hàng hoặc hết hàng.',
      updated_at: new Date(createdDate.getTime() + 1800000).toISOString()
    });
    return steps;
  }

  const hoursOffsets = [0, 0.5, 2, 4, 14, 24, 26];

  for (let i = 0; i <= (targetIdx === -1 ? 0 : targetIdx); i++) {
    const meta = TRACKING_STEPS_META[i];
    const offsetHours = hoursOffsets[i] || i * 4;
    const stepTime = new Date(createdDate.getTime() + offsetHours * 3600000);
    steps.push({
      status: meta.status,
      title: meta.title,
      description: meta.defaultDesc,
      updated_at: stepTime.toISOString(),
      location: i >= 3 ? 'Bưu cục trung chuyển Tân Bình, TP.HCM' : 'Tổng kho NIKE FOOTBALL STORE'
    });
  }

  return steps;
}

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-nf-1001',
    code: 'NF26-1001',
    user_id: 'user-01',
    customer_name: 'Trần Văn Hoàng',
    phone: '0988123456',
    address: '125 Lê Duẩn, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    note: 'Giao trong giờ hành chính, gọi trước 15 phút',
    payment_method: 'COD',
    payment_status: 'paid',
    payment_verified_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    payment_note: 'Đã thanh toán tiền mặt 3.250.000đ cho bưu tá khi nhận giày',
    shipping_fee: 0,
    total_amount: 3250000,
    status: 'delivered',
    carrier_name: 'Giao Hàng Nhanh (GHN Express)',
    tracking_code: 'GHN88291024VN',
    created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    status_history: buildTrackingHistory('delivered', new Date(Date.now() - 4 * 86400000)),
    items: [
      {
        product_id: 'boot-01',
        name: 'Giày Bóng Đá Nike Phantom 6 Pro TF - Đỏ/Đen',
        code: 'HJ4123-600',
        price: 3250000,
        size: 41,
        colorway: 'Bright Crimson / Black',
        quantity: 1,
        image: '/images/products/boot_clean_1_1.jpg'
      }
    ]
  },
  {
    id: 'ord-nf-1002',
    code: 'NF26-1002',
    user_id: 'user-02',
    customer_name: 'Nguyễn Tiến Dũng',
    phone: '0977234567',
    address: '88 Cầu Giấy, Phường Quan Hoa, Quận Cầu Giấy, Hà Nội',
    note: 'Kiểm tra hộp cẩn thận giúp mình',
    payment_method: 'BANKING',
    payment_status: 'paid',
    payment_verified_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    payment_note: 'Admin đã khớp lệnh chuyển khoản MB Bank thành công',
    shipping_fee: 0,
    total_amount: 2400000,
    status: 'in_transit',
    carrier_name: 'Viettel Post',
    tracking_code: 'VTP20269918VN',
    created_at: new Date(Date.now() - 1.5 * 86400000).toISOString(),
    status_history: buildTrackingHistory('in_transit', new Date(Date.now() - 1.5 * 86400000)),
    items: [
      {
        product_id: 'boot-02',
        name: 'Giày Bóng Đá Nike Mercurial Vapor 17 Academy TF - Cam Đỏ',
        code: 'IO5002-600',
        price: 2400000,
        size: 42,
        colorway: 'Laser Orange / Crimson',
        quantity: 1,
        image: '/images/products/boot_clean_1_2.jpg'
      }
    ]
  },
  {
    id: 'ord-nf-1003',
    code: 'NF26-1003',
    user_id: null,
    customer_name: 'Lê Minh Quân',
    phone: '0912345678',
    address: '45 Nguyễn Thị Minh Khai, Hải Châu, Đà Nẵng',
    note: '',
    payment_method: 'BANKING',
    payment_status: 'pending',
    payment_note: 'Chờ đối soát chuyển khoản ngân hàng từ khách hàng',
    shipping_fee: 0,
    total_amount: 2100000,
    status: 'placed',
    carrier_name: 'Giao Hàng Nhanh (GHN Express)',
    tracking_code: 'GHN-CHO-XAC-NHAN',
    created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    status_history: buildTrackingHistory('placed', new Date(Date.now() - 2 * 3600000)),
    items: [
      {
        product_id: 'boot-03',
        name: 'Giày Bóng Đá Nike Tiempo Maestro Academy TF - Hồng World Cup',
        code: 'IQ2388-901',
        price: 2100000,
        size: 40.5,
        colorway: 'Hyper Pink / Black',
        quantity: 1,
        image: '/images/products/boot_clean_1_3.jpg'
      }
    ]
  }
];
