import React, { Suspense } from 'react';
import { getProducts } from '@/lib/db';
import { ProductsCatalog } from '@/components/ProductsCatalog';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center text-gray-500 bg-white">
          <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs font-semibold">Đang tải danh mục giày Nike...</p>
        </div>
      }
    >
      <ProductsCatalog initialProducts={products} />
    </Suspense>
  );
}
