'use client';

import React, { useState } from 'react';
import { isSupabaseConfigured } from '@/lib/supabase';
import { Database, CheckCircle2, AlertCircle, Copy, ExternalLink, X } from 'lucide-react';

export const SupabaseModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const isConnected = isSupabaseConfigured();

  const copyEnvTemplate = () => {
    navigator.clipboard.writeText(
      `NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co\nNEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {/* Top Banner Indicator in Clean Light Theme */}
      <div className="bg-gray-50 border-b border-gray-200 text-xs py-1.5 px-4 text-gray-600">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isConnected ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Supabase: Đã kết nối cơ sở dữ liệu thời gian thực
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-amber-700 font-semibold">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                Chế độ dữ liệu độc lập (Offline &amp; Local Storage sẵn sàng)
              </span>
            )}
          </div>
          <button
            onClick={() => setIsOpen(true)}
            className="text-gray-700 hover:text-pink-600 underline transition flex items-center gap-1 cursor-pointer font-medium"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Hướng dẫn kết nối Supabase</span>
          </button>
        </div>
      </div>

      {/* Modal Popup */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-gray-200 rounded-3xl max-w-2xl w-full p-6 text-gray-800 relative shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-900 rounded-xl hover:bg-gray-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-pink-50 text-pink-600 flex items-center justify-center border border-pink-100 shadow-2xs">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Kết Nối Supabase Cho NIKE FOOTBALL STORE</h3>
                <p className="text-xs text-gray-500">Cơ sở dữ liệu đám mây PostgreSQL, Đăng nhập &amp; Đơn hàng</p>
              </div>
            </div>

            <div className="space-y-4 text-sm">
              <div className={`p-4 rounded-2xl border ${isConnected ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
                <div className="flex items-start gap-3">
                  {isConnected ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h4 className="font-bold text-gray-900">
                      {isConnected ? 'Supabase đang hoạt động trực tuyến!' : 'Website hiện đang chạy với bộ nhớ lưu trữ tích hợp sẵn'}
                    </h4>
                    <p className="text-xs text-gray-600 mt-1">
                      {isConnected
                        ? 'Các thao tác thêm/sửa/xóa sản phẩm, tài khoản và đơn hàng đều đồng bộ trực tiếp lên Cloud Supabase.'
                        : 'Bạn có thể trải nghiệm toàn bộ tính năng (đặt hàng, giỏ hàng, đăng nhập, quản trị Admin) ngay lập tức! Khi muốn đồng bộ lên đám mây, hãy làm theo 3 bước bên dưới.'}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-gray-900 mb-2">3 Bước kết nối Supabase đơn giản:</h4>
                <ol className="list-decimal list-inside space-y-2 text-gray-700 text-xs leading-relaxed">
                  <li>
                    Tạo project miễn phí tại{' '}
                    <a
                      href="https://supabase.com"
                      target="_blank"
                      rel="noreferrer"
                      className="text-pink-600 font-bold hover:underline inline-flex items-center gap-1"
                    >
                      supabase.com <ExternalLink className="w-3 h-3" />
                    </a>
                  </li>
                  <li>
                    Vào mục <span className="font-mono bg-gray-100 text-gray-800 px-1 py-0.5 rounded">SQL Editor</span>, mở file <span className="font-mono bg-gray-100 text-gray-800 px-1 py-0.5 rounded">supabase-schema.sql</span> trong thư mục dự án và bấm <strong className="text-pink-600">Run</strong> để tự động tạo bảng.
                  </li>
                  <li>
                    Vào <span className="font-mono bg-gray-100 text-gray-800 px-1 py-0.5 rounded">Project Settings &gt; API</span>, sao chép URL &amp; anon public key, sau đó dán vào file <span className="font-mono bg-gray-100 text-gray-800 px-1 py-0.5 rounded">.env.local</span>:
                  </li>
                </ol>
              </div>

              <div className="relative bg-gray-900 text-gray-100 rounded-2xl p-4 text-xs font-mono">
                <pre>{`NEXT_PUBLIC_SUPABASE_URL=https://xyzcompany.supabase.co\nNEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...`}</pre>
                <button
                  onClick={copyEnvTemplate}
                  className="absolute top-3 right-3 px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-white rounded-lg flex items-center gap-1.5 transition text-xs cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Đã sao chép!' : 'Sao chép'}</span>
                </button>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 text-xs text-gray-600">
                <span className="font-bold text-gray-900">Tài khoản Quản trị viên (Admin) mặc định:</span>
                <div className="mt-1 grid grid-cols-2 gap-2 text-gray-700">
                  <div>Email: <code className="text-pink-600 font-bold font-mono">admin@nikefootball.vn</code></div>
                  <div>Mật khẩu: <code className="text-pink-600 font-bold font-mono">admin123456</code></div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setIsOpen(false)}
                className="px-5 py-2.5 bg-black hover:bg-pink-600 text-white rounded-xl font-bold transition cursor-pointer text-xs uppercase tracking-wider"
              >
                Đã hiểu &amp; Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
