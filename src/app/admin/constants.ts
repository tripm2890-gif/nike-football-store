import { OrderStatus } from '@/types';

export const SEVEN_STEPS_ADMIN: { status: OrderStatus; label: string }[] = [
  { status: 'placed', label: '1. Đơn hàng đã đặt' },
  { status: 'confirmed', label: '2. Đã xác nhận đơn' },
  { status: 'preparing', label: '3. Đang chuẩn bị hàng' },
  { status: 'dispatched', label: '4. Đã bàn giao ĐVVC' },
  { status: 'in_transit', label: '5. Đang vận chuyển' },
  { status: 'out_for_delivery', label: '6. Đang đi phát' },
  { status: 'delivered', label: '7. Giao hàng thành công' },
  { status: 'cancelled', label: 'Đã hủy đơn hàng' }
];
