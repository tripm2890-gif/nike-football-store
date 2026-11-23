import React from 'react';
import { AdminDashboard } from './AdminDashboard';

export const metadata = {
  title: 'Bảng Quản Trị Admin | NIKE FOOTBALL STORE',
  description: 'Quản lý kho hàng, sản phẩm, khách hàng và đơn hàng cửa hàng Nike Football',
};

export default function AdminPage() {
  return <AdminDashboard />;
}
