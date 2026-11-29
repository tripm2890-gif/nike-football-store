import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Truck, RefreshCw, PhoneCall, Mail, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-50 text-gray-600 border-t border-gray-200 text-sm mt-20">
      {/* 4 Feature Highlights in Soft Pastel Pink */}
      <div className="border-b border-gray-200/80 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-pink-50/50 border border-pink-100">
            <div className="w-12 h-12 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center shrink-0 shadow-2xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm">100% Chính Hãng</h4>
              <p className="text-xs text-gray-500 mt-0.5">Cam kết hoàn tiền 200% nếu phát hiện hàng giả</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-pink-50/50 border border-pink-100">
            <div className="w-12 h-12 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center shrink-0 shadow-2xs">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm">Giao Hàng Siêu Tốc</h4>
              <p className="text-xs text-gray-500 mt-0.5">Miễn phí ship toàn quốc, nhận hàng kiểm tra (COD)</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-pink-50/50 border border-pink-100">
            <div className="w-12 h-12 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center shrink-0 shadow-2xs">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm">Đổi Size Miễn Phí</h4>
              <p className="text-xs text-gray-500 mt-0.5">Hỗ trợ đổi size tận nơi trong 7 ngày nhanh chóng</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-pink-50/50 border border-pink-100">
            <div className="w-12 h-12 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center shrink-0 shadow-2xs">
              <PhoneCall className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm">Tư Vấn Chuyên Sâu</h4>
              <p className="text-xs text-gray-500 mt-0.5">Hotline 24/7 chọn form giày theo dáng chân người Việt</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Store Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative h-11 w-28 bg-black rounded-xl overflow-hidden p-1 shadow-xs border border-gray-800 flex items-center justify-center">
                <Image
                  src="/images/logo.png"
                  alt="Nike Football Store Logo"
                  fill
                  className="object-contain p-0.5"
                />
              </div>
              <span className="text-xl font-black text-gray-900 tracking-wider uppercase">
                NIKE <span className="text-pink-600">FOOTBALL STORE</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-gray-600 max-w-sm">
              Hệ thống bán lẻ giày bóng đá Nike chính hãng hàng đầu Việt Nam. Cung cấp đầy đủ các dòng Mercurial Vapor, Phantom, Tiempo, TF và FG với giá tốt nhất, tư vấn tận tâm và giao hàng hoả tốc.
            </p>
            <div className="space-y-2 text-xs text-gray-700">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-pink-600 shrink-0" />
                <span>Showroom 1: 180 Nguyễn Thị Minh Khai, Quận 1, TP. Hồ Chí Minh</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-pink-600 shrink-0" />
                <span>Showroom 2: 95 Phố Huế, Quận Hai Bà Trưng, Hà Nội</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-pink-600 shrink-0" />
                <span>Hotline: 1900 6868 - 0988.999.888</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-pink-600 shrink-0" />
                <span>Email: support@nikefootball.vn</span>
              </div>
            </div>
          </div>

          {/* Dòng giày */}
          <div>
            <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 border-l-2 border-pink-500 pl-2">
              Dòng Giày Nike
            </h4>
            <ul className="space-y-2.5 text-xs font-medium">
              <li>
                <Link href="/products?category=mercurial" className="hover:text-pink-600 transition">
                  Nike Mercurial Vapor
                </Link>
              </li>
              <li>
                <Link href="/products?category=phantom" className="hover:text-pink-600 transition">
                  Nike Phantom
                </Link>
              </li>
              <li>
                <Link href="/products?category=tiempo" className="hover:text-pink-600 transition">
                  Nike Tiempo
                </Link>
              </li>
              <li>
                <Link href="/products?category=tf" className="hover:text-pink-600 transition">
                  Giày Sân Cỏ Nhân Tạo (TF)
                </Link>
              </li>
              <li>
                <Link href="/products?category=fg" className="hover:text-pink-600 transition">
                  Giày Sân Cỏ Tự Nhiên (FG)
                </Link>
              </li>
            </ul>
          </div>

          {/* Hỗ trợ khách hàng */}
          <div>
            <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 border-l-2 border-pink-500 pl-2">
              Hỗ Trợ Khách Hàng
            </h4>
            <ul className="space-y-2.5 text-xs font-medium">
              <li>
                <span className="hover:text-pink-600 transition cursor-pointer">Bảng hướng dẫn chọn size chuẩn</span>
              </li>
              <li>
                <span className="hover:text-pink-600 transition cursor-pointer">Chính sách bảo hành keo chỉ 12 tháng</span>
              </li>
              <li>
                <span className="hover:text-pink-600 transition cursor-pointer">Quy trình đổi trả hàng trong 7 ngày</span>
              </li>
              <li>
                <span className="hover:text-pink-600 transition cursor-pointer">Phương thức thanh toán &amp; Vận chuyển</span>
              </li>
              <li>
                <span className="hover:text-pink-600 transition cursor-pointer">Câu hỏi thường gặp (FAQ)</span>
              </li>
            </ul>
          </div>

          {/* Phương thức thanh toán */}
          <div>
            <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 border-l-2 border-pink-500 pl-2">
              Thanh Toán An Toàn
            </h4>
            <p className="text-xs text-gray-600 mb-3">
              Hỗ trợ thanh toán tiền mặt khi nhận hàng (COD) hoặc chuyển khoản ngân hàng 24/7.
            </p>
            <div className="flex flex-wrap gap-2 text-[10px] font-bold text-gray-700">
              <span className="px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg shadow-2xs">COD</span>
              <span className="px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg shadow-2xs">VIETQR</span>
              <span className="px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg shadow-2xs">MOMO</span>
              <span className="px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg shadow-2xs">VISA / MASTER</span>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© 2026 NIKE FOOTBALL STORE. Tất cả các quyền được bảo lưu.</p>
          <div className="flex items-center gap-3">
            <Link href="/admin" className="hover:text-pink-600 transition font-bold text-gray-600 flex items-center gap-1">
              <span>👑 Quản Trị Cửa Hàng (Acc Chủ)</span>
            </Link>
            <span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span>
            <span>Chính Hãng 100%</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
