'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Product, ProductCategory } from '@/types';
import { ProductCard } from '@/components/ProductCard';
import { CATEGORY_NAMES, CATEGORY_DESCRIPTIONS, STANDARD_SIZES } from '@/data/products';
import { Filter, SlidersHorizontal, RotateCcw, Search, ChevronRight, ChevronDown } from 'lucide-react';

interface ProductsCatalogProps {
  initialProducts: Product[];
}

export const ProductsCatalog: React.FC<ProductsCatalogProps> = ({ initialProducts }) => {
  const searchParams = useSearchParams();

  const initialCat = (searchParams.get('category') as ProductCategory) || 'all';
  const initialSearch = searchParams.get('search') || '';
  const initialFilter = searchParams.get('filter') || '';

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>(initialCat);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [priceRange, setPriceRange] = useState<string>('all');
  const [groundType, setGroundType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [search, setSearch] = useState<string>(initialSearch);
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Sync URL params
  useEffect(() => {
    const cat = searchParams.get('category') as ProductCategory;
    if (cat) setSelectedCategory(cat);
    const gr = searchParams.get('ground');
    if (gr === 'TF' || gr === 'FG') setGroundType(gr);
    const s = searchParams.get('search');
    if (s !== null) setSearch(s);
  }, [searchParams]);

  // Categories list
  const categoriesList: { id: ProductCategory; label: string }[] = [
    { id: 'all', label: 'Tất cả sản phẩm' },
    { id: 'tf', label: '🏟️ Sân cỏ nhân tạo (TF)' },
    { id: 'fg', label: '🌱 Sân cỏ tự nhiên (FG)' },
    { id: 'mercurial', label: 'Nike Mercurial' },
    { id: 'tiempo', label: 'Nike Tiempo' },
    { id: 'phantom', label: 'Nike Phantom' },
  ];

  // Filtering & Sorting
  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    // Category
    if (selectedCategory !== 'all') {
      if (selectedCategory === 'tf') {
        result = result.filter((p) => p.ground_type === 'TF' || p.category === 'tf');
      } else if (selectedCategory === 'fg') {
        result = result.filter((p) => p.ground_type === 'FG' || p.category === 'fg');
      } else {
        result = result.filter((p) => p.category === selectedCategory);
      }
    }

    // Special quick filter (new, bestseller, featured)
    if (initialFilter === 'new') {
      result = result.filter((p) => p.is_new);
    } else if (initialFilter === 'bestseller') {
      result = result.filter((p) => p.is_bestseller);
    } else if (initialFilter === 'featured') {
      result = result.filter((p) => p.is_featured);
    }

    // Search query
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.code && p.code.toLowerCase().includes(q)) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    // Size filter
    if (selectedSize !== null) {
      result = result.filter(
        (p) => p.sizes.includes(selectedSize) && !(p.out_of_stock_sizes || []).includes(selectedSize)
      );
    }

    // Price range
    if (priceRange === 'under-3m') {
      result = result.filter((p) => p.price < 3000000);
    } else if (priceRange === '3m-6m') {
      result = result.filter((p) => p.price >= 3000000 && p.price <= 6000000);
    } else if (priceRange === 'above-6m') {
      result = result.filter((p) => p.price > 6000000);
    }

    // Ground type filter
    if (groundType !== 'all') {
      result = result.filter((p) => p.ground_type === groundType);
    }

    // Sorting
    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'discount') {
      result.sort((a, b) => b.discount - a.discount);
    }

    return result;
  }, [
    initialProducts,
    selectedCategory,
    initialFilter,
    search,
    selectedSize,
    priceRange,
    groundType,
    sortBy,
  ]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedSize(null);
    setPriceRange('all');
    setGroundType('all');
    setSearch('');
    setSortBy('featured');
    setVisibleCount(12);
  };

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 12);
  };

  const displayedList = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const tfCount = initialProducts.filter((p) => p.ground_type === 'TF' || p.category === 'tf').length;
  const fgCount = initialProducts.filter((p) => p.ground_type === 'FG' || p.category === 'fg').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-white">
      {/* Category Header Banner with Soft Pastel Pink Gradient */}
      <div className="mb-8 bg-gradient-to-r from-[#FFF5F8] via-[#FFF0F4] to-[#FCE7F3]/70 border border-pink-100 rounded-3xl p-6 sm:p-10 relative overflow-hidden">
        <div className="max-w-3xl relative z-10">
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
            <span>Trang chủ</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-pink-600 font-bold">{CATEGORY_NAMES[selectedCategory] || 'Danh Mục Giày'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-gray-950 uppercase tracking-tight font-sans">
            {groundType === 'TF' || selectedCategory === 'tf'
              ? '🏟️ GIÀY BÓNG ĐÁ SÂN CỎ NHÂN TẠO (TF)'
              : groundType === 'FG' || selectedCategory === 'fg'
              ? '🌱 GIÀY BÓNG ĐÁ SÂN CỎ TỰ NHIÊN (FG / MG)'
              : CATEGORY_NAMES[selectedCategory] || 'Tất Cả Giày Bóng Đá'}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed">
            {groundType === 'TF' || selectedCategory === 'tf'
              ? 'Hệ thống đinh dăm cao su bám sân 5-7 người, đệm Air Zoom chống chấn thương, bảo vệ đầu gối và mắt cá chân.'
              : groundType === 'FG' || selectedCategory === 'fg'
              ? 'Hệ thống đinh tán cao FG, MG, AG bứt tốc siêu hạng trên sân cỏ tự nhiên 11 người và cỏ dày chuẩn quốc tế.'
              : CATEGORY_DESCRIPTIONS[selectedCategory] || 'Bộ sưu tập giày bóng đá Nike chính hãng cao cấp.'}
          </p>
        </div>
      </div>

      {/* 2-CATEGORY PROMINENT SWITCHER: SÂN CỎ NHÂN TẠO (TF) & SÂN CỎ TỰ NHIÊN (FG) */}
      <div className="mb-8 p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-pink-50/50 via-white to-pink-50/50 border border-pink-200/90 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pb-2 border-b border-pink-100">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-pink-600 block">
              PHÂN LOẠI MẶT SÂN CHÍNH THỨC
            </span>
            <h2 className="text-base sm:text-lg font-black text-gray-950 uppercase">
              Chọn Giày Theo Mặt Sân Thi Đấu Của Bạn
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {(groundType !== 'all' || selectedCategory !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setGroundType('all');
                  setSelectedCategory('all');
                }}
                className="text-xs font-bold text-pink-600 hover:text-black underline cursor-pointer"
              >
                Xem tất cả ({initialProducts.length})
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Mục 1: Sân cỏ nhân tạo TF */}
          <button
            type="button"
            onClick={() => {
              if (groundType === 'TF' || selectedCategory === 'tf') {
                setGroundType('all');
                setSelectedCategory('all');
              } else {
                setGroundType('TF');
                setSelectedCategory('all');
              }
            }}
            className={`p-4 sm:p-5 rounded-2xl border text-left transition duration-300 cursor-pointer flex items-center justify-between gap-3 ${
              groundType === 'TF' || selectedCategory === 'tf'
                ? 'bg-black text-white border-black ring-4 ring-pink-200 shadow-md scale-[1.01]'
                : 'bg-white hover:bg-pink-50/40 text-gray-900 border-gray-200 hover:border-pink-300'
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xl">🏟️</span>
                <span className="font-black text-sm sm:text-base uppercase tracking-tight">SÂN CỎ NHÂN TẠO (TF)</span>
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-black ${
                  groundType === 'TF' || selectedCategory === 'tf' ? 'bg-pink-600 text-white' : 'bg-pink-100 text-pink-700'
                }`}>
                  {tfCount} Mẫu Giày
                </span>
              </div>
              <p className={`text-xs leading-relaxed ${groundType === 'TF' || selectedCategory === 'tf' ? 'text-gray-300' : 'text-gray-500'}`}>
                Đế đinh dăm cao su bám sân 5-7 người, đệm Zoom êm ái, bảo vệ khớp gối &amp; cổ chân
              </p>
            </div>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border text-xs font-bold ${
              groundType === 'TF' || selectedCategory === 'tf' ? 'bg-pink-600 border-pink-500 text-white' : 'border-gray-300 text-transparent'
            }`}>
              ✓
            </div>
          </button>

          {/* Mục 2: Sân cỏ tự nhiên FG / MG */}
          <button
            type="button"
            onClick={() => {
              if (groundType === 'FG' || selectedCategory === 'fg') {
                setGroundType('all');
                setSelectedCategory('all');
              } else {
                setGroundType('FG');
                setSelectedCategory('all');
              }
            }}
            className={`p-4 sm:p-5 rounded-2xl border text-left transition duration-300 cursor-pointer flex items-center justify-between gap-3 ${
              groundType === 'FG' || selectedCategory === 'fg'
                ? 'bg-gradient-to-r from-emerald-950 to-black text-white border-emerald-500 ring-4 ring-emerald-200 shadow-md scale-[1.01]'
                : 'bg-white hover:bg-emerald-50/40 text-gray-900 border-gray-200 hover:border-emerald-300'
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xl">🌱</span>
                <span className="font-black text-sm sm:text-base uppercase tracking-tight">SÂN CỎ TỰ NHIÊN (FG / MG)</span>
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-black ${
                  groundType === 'FG' || selectedCategory === 'fg' ? 'bg-emerald-500 text-white' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {fgCount} Mẫu Giày
                </span>
              </div>
              <p className={`text-xs leading-relaxed ${groundType === 'FG' || selectedCategory === 'fg' ? 'text-gray-300' : 'text-gray-500'}`}>
                Đế đinh tán cao FG, MG, AG bứt tốc siêu hạng trên sân cỏ thật 11 người và cỏ dày
              </p>
            </div>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border text-xs font-bold ${
              groundType === 'FG' || selectedCategory === 'fg' ? 'bg-emerald-500 border-emerald-400 text-white' : 'border-gray-300 text-transparent'
            }`}>
              ✓
            </div>
          </button>
        </div>
      </div>

      {/* Category Quick Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-none">
        {categoriesList.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer shadow-2xs ${
              selectedCategory === cat.id
                ? 'bg-black text-white shadow-xs'
                : 'bg-gray-100 hover:bg-pink-50 text-gray-700 hover:text-pink-600 border border-gray-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Filter Bar & Controls */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-6 shadow-2xs space-y-4">
        {/* Search & Sort row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Tìm theo tên giày hoặc mã sản phẩm..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 pl-9 pr-3 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-pink-500"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <div className="text-xs text-gray-500 font-medium">
              Tìm thấy <strong className="text-pink-600 font-bold">{filteredProducts.length}</strong> sản phẩm
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-500">Sắp xếp:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-900 focus:outline-none focus:border-pink-500 cursor-pointer font-medium"
              >
                <option value="featured">Nổi bật nhất</option>
                <option value="price-asc">Giá: Thấp đến Cao</option>
                <option value="price-desc">Giá: Cao đến Thấp</option>
                <option value="discount">Khuyến mãi nhiều nhất</option>
              </select>
            </div>
          </div>
        </div>

        {/* Filter Pills row: Price & Ground Type & Size */}
        <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4 text-xs">
          {/* Price Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-gray-700">Mức giá:</span>
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'under-3m', label: '< 3 Triệu' },
              { id: '3m-6m', label: '3 - 6 Triệu' },
              { id: 'above-6m', label: '> 6 Triệu' },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setPriceRange(p.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  priceRange === p.id
                    ? 'bg-pink-600 text-white font-bold'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Size Filter Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-gray-700">Size còn hàng:</span>
            {STANDARD_SIZES.map((sz) => (
              <button
                key={sz}
                onClick={() => setSelectedSize(selectedSize === sz ? null : sz)}
                className={`w-7 h-7 rounded-lg text-[10px] font-bold transition cursor-pointer flex items-center justify-center ${
                  selectedSize === sz
                    ? 'bg-pink-600 text-white shadow-2xs font-black'
                    : 'bg-gray-100 hover:bg-pink-50 text-gray-700 hover:text-pink-600'
                }`}
              >
                {sz}
              </button>
            ))}
            {(selectedSize || priceRange !== 'all' || groundType !== 'all' || search) && (
              <button
                onClick={resetFilters}
                className="text-[11px] text-pink-600 hover:underline flex items-center gap-1 ml-2 font-semibold"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Đặt lại</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Grid: 2 per row on Mobile, 4-6 on Desktop! */}
      {filteredProducts.length === 0 ? (
        <div className="p-16 rounded-3xl bg-gray-50 border border-gray-200 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-pink-50 flex items-center justify-center mx-auto text-pink-400">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Không tìm thấy mẫu giày nào phù hợp</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Hãy thử điều chỉnh bộ lọc mức giá, kích cỡ hoặc từ khóa tìm kiếm để khám phá thêm nhiều lựa chọn giày khác.
          </p>
          <button
            onClick={resetFilters}
            className="mt-2 px-6 py-2.5 bg-black hover:bg-pink-600 text-white text-xs font-bold rounded-xl transition cursor-pointer"
          >
            Xóa tất cả bộ lọc
          </button>
        </div>
      ) : (
        <>
          {/* Responsive Product Grid: 2 cols on mobile, 3 on sm, 4 on md, 5 on lg, 6 on xl */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
            {displayedList.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Load More Button (Phân trang / Xem thêm sản phẩm) */}
          {hasMore && (
            <div className="mt-12 text-center">
              <button
                onClick={handleLoadMore}
                className="px-8 py-3.5 bg-white hover:bg-pink-50 border-2 border-black hover:border-pink-600 text-black hover:text-pink-600 font-extrabold text-xs uppercase tracking-wider rounded-xl transition duration-300 shadow-sm cursor-pointer inline-flex items-center gap-2"
              >
                <span>Xem thêm sản phẩm ({filteredProducts.length - visibleCount} mẫu còn lại)</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
