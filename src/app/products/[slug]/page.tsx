import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProductBySlug, getProducts } from '@/lib/db';
import { ProductDetailClient } from './ProductDetailClient';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: 'Không tìm thấy sản phẩm | NIKE FOOTBALL STORE',
    };
  }

  return {
    title: `${product.name} | NIKE FOOTBALL STORE`,
    description: product.description.substring(0, 160),
    openGraph: {
      title: product.name,
      description: product.description,
      images: [product.images[0] || ''],
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <h2 className="text-3xl font-black text-white uppercase mb-4">Sản Phẩm Không Tồn Tại</h2>
        <p className="text-sm text-neutral-400 mb-6">Mẫu giày bóng đá bạn đang tìm kiếm có thể đã hết hàng hoặc đổi link.</p>
        <Link
          href="/products"
          className="inline-flex px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider"
        >
          Quay lại danh mục sản phẩm
        </Link>
      </div>
    );
  }

  const allProducts = await getProducts();
  const related = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return <ProductDetailClient product={product} relatedProducts={related} />;
}
