import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { AiCustomerChat } from '@/components/AiCustomerChat';

export const metadata: Metadata = {
  title: 'NIKE FOOTBALL STORE | Cửa Hàng Giày Bóng Đá Nike Chính Hãng',
  description: 'Chuyên cung cấp các dòng giày đá bóng Nike Mercurial Vapor, Phantom, Tiempo, TF, FG chính hãng 100%. Giao hàng hoả tốc, đổi size miễn phí, giá tốt nhất Việt Nam.',
  keywords: ['giày đá bóng Nike', 'Nike Mercurial', 'Nike Phantom', 'Nike Tiempo', 'giày cỏ nhân tạo TF', 'giày cỏ tự nhiên FG'],
  icons: {
    icon: '/icon.png',
    apple: '/apple-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="min-h-screen flex flex-col bg-white text-gray-900 antialiased selection:bg-pink-500 selection:text-white">
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <CartDrawer />
            <main className="flex-1 bg-white">
              {children}
            </main>
            <Footer />
            <AiCustomerChat />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
