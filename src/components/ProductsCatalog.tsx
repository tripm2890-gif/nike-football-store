'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Product, ProductCategory } from '@/types';
import { ProductCard } from '@/components/ProductCard';
import { CATEGORY_NAMES, CATEGORY_DESCRIPTIONS, STANDARD_SIZES } from '@/data/products';
import {
  Filter,
  SlidersHorizontal,
  RotateCcw,
  Search,
  ChevronRight,
  ShieldCheck,
  PackageCheck,
  PhoneCall,
  X,
  Sparkles,
  Check
} from 'lucide-react';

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

  // Categories list (Dòng giày)
  const silosList: { id: ProductCategory; label: string; tag: string }[] = [
    { id: 'all', label: 'Tất cả dòng giày', tag: 'Full Silos' },
    { id: 'mercurial', label: 'Mercurial Vapor', tag: 'Tốc độ' },
    { id: 'tiempo', label: 'Nike Tiempo', tag: 'Cảm giác bóng' },
    { id: 'phantom', label: 'Nike Phantom', tag: 'Kiểm soát' },
  ];

  const tfCount = initialProducts.filter((p) => p.ground_type === 'TF' || p.category === 'tf').length;
  const fgCount = initialProducts.filter((p) => p.ground_type === 'FG' || p.category === 'fg').length;

  // Filtering & Sorting
  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    // Category / Silo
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

  const activeFilterCount = (groundType !== 'all' ? 1 : 0) +
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedSize !== null ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const displayedList = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  // Title description logic
  const isTFActive = groundType === 'TF' || selectedCategory === 'tf';
  const isFGActive = groundType === 'FG' || selectedCategory === 'fg';

  // Sidebar Filter Content (Shared between desktop sidebar & mobile drawer)
  const FilterSidebarContent = (
    <div className="space-y-6">
      {/* 1. MẶT SÂN THI ĐẤU (QUAN TRỌNG NHẤT - ĐẶT NẰM MỘT BÊN ĐỂ KHÁCH DỄ LỰA CHỌN) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-black text-gray-950 uppercase tracking-wider flex items-center gap-1.5">
            <span>🏟️ Mặt Sân Thi Đấu</span>
          </label>
          {(isTFActive || isFGActive) && (
            <button
              onClick={() => {
                setGroundType('all');
                if (selectedCategory === 'tf' || selectedCategory === 'fg') setSelectedCategory('all');
              }}
              className="text-[11px] font-bold text-pink-600 hover:underline"
            >
              Tất cả
            </button>
          )}
        </div>

        <div className="space-y-2">
          {/* Nút 1: Sân cỏ nhân tạo TF */}
          <button
            type="button"
            onClick={() => {
              if (isTFActive) {
                setGroundType('all');
                if (selectedCategory === 'tf') setSelectedCategory('all');
              } else {
                setGroundType('TF');
                if (selectedCategory === 'fg') setSelectedCategory('all');
              }
            }}
            className={`w-full p-3 rounded-xl border text-left transition duration-200 cursor-pointer flex items-center justify-between gap-2 shadow-2xs ${
              isTFActive
                ? 'bg-gradient-to-r from-pink-600 to-rose-600 text-white border-pink-600 shadow-xs'
                : 'bg-white hover:bg-pink-50/50 text-gray-900 border-gray-200 hover:border-pink-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">🏟️</span>
              <div>
                <span className="font-extrabold text-xs uppercase block">Cỏ Nhân Tạo (TF)</span>
                <span className={`text-[10px] ${isTFActive ? 'text-pink-100' : 'text-gray-500'}`}>
                  Đinh dăm sân 5-7 người
                </span>
              </div>
            </div>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
              isTFActive ? 'bg-white/20 text-white' : 'bg-pink-100 text-pink-700'
            }`}>
              {tfCount}
            </span>
          </button>

          {/* Nút 2: Sân cỏ tự nhiên FG */}
          <button
            type="button"
            onClick={() => {
              if (isFGActive) {
                setGroundType('all');
                if (selectedCategory === 'fg') setSelectedCategory('all');
              } else {
                setGroundType('FG');
                if (selectedCategory === 'tf') setSelectedCategory('all');
              }
            }}
            className={`w-full p-3 rounded-xl border text-left transition duration-200 cursor-pointer flex items-center justify-between gap-2 shadow-2xs ${
              isFGActive
                ? 'bg-gradient-to-r from-emerald-700 to-teal-800 text-white border-emerald-700 shadow-xs'
                : 'bg-white hover:bg-emerald-50/50 text-gray-900 border-gray-200 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">🌱</span>
              <div>
                <span className="font-extrabold text-xs uppercase block">Cỏ Tự Nhiên (FG)</span>
                <span className={`text-[10px] ${isFGActive ? 'text-emerald-100' : 'text-gray-500'}`}>
                  Đinh tán sân 11 người
                </span>
              </div>
            </div>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
              isFGActive ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
            }`}>
              {fgCount}
            </span>
          </button>
        </div>
      </div>

      {/* 2. DÒNG GIÀY (SILO) */}
      <div className="space-y-2 pt-3 border-t border-gray-100">
        <label className="text-xs font-black text-gray-950 uppercase tracking-wider block">
          ⚡ Dòng Giày Nike
        </label>
        <div className="space-y-1.5">
          {silosList.map((silo) => (
            <button
              key={silo.id}
              onClick={() => setSelectedCategory(silo.id)}
              className={`w-full px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                selectedCategory === silo.id
                  ? 'bg-black text-white'
                  : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
              }`}
            >
              <span>{silo.label}</span>
              <span className={`text-[10px] font-normal ${selectedCategory === silo.id ? 'text-gray-300' : 'text-gray-400'}`}>
                {silo.tag}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. CHỌN SIZE (EU) */}
      <div className="space-y-2 pt-3 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <label className="text-xs font-black text-gray-950 uppercase tracking-wider block">
            👟 Size Giày (EU)
          </label>
          {selectedSize && (
            <button onClick={() => setSelectedSize(null)} className="text-[11px] font-bold text-pink-600 hover:underline">
              Xóa size
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {STANDARD_SIZES.map((sz) => (
            <button
              key={sz}
              onClick={() => setSelectedSize(selectedSize === sz ? null : sz)}
              className={`py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center justify-center border ${
                selectedSize === sz
                  ? 'bg-pink-600 text-white border-pink-600 shadow-xs'
                  : 'bg-white hover:bg-pink-50 text-gray-800 border-gray-200 hover:border-pink-300'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* 4. MỨC GIÁ */}
      <div className="space-y-2 pt-3 border-t border-gray-100">
        <label className="text-xs font-black text-gray-950 uppercase tracking-wider block">
          💰 Khoảng Giá
        </label>
        <div className="space-y-1.5">
          {[
            { id: 'all', label: 'Tất cả mức giá' },
            { id: 'under-3m', label: 'Dưới 3.000.000 đ' },
            { id: '3m-6m', label: 'Từ 3.000.000 đ - 6.000.000 đ' },
            { id: 'above-6m', label: 'Trên 6.000.000 đ' },
          ].map((pr) => (
            <button
              key={pr.id}
              onClick={() => setPriceRange(pr.id)}
              className={`w-full px-3 py-2 rounded-xl text-xs font-medium transition text-left cursor-pointer flex items-center justify-between ${
                priceRange === pr.id
                  ? 'bg-gray-900 text-white font-bold'
                  : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
              }`}
            >
              <span>{pr.label}</span>
              {priceRange === pr.id && <Check className="w-3.5 h-3.5 text-pink-400" />}
            </button>
          ))}
        </div>
      </div>

      {/* 5. KHỐI CAM KẾT CỬA HÀNG THỰC TẾ (REAL STORE TRUST CARD) */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-50/60 to-white border border-pink-200/80 space-y-2.5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-pink-600 shrink-0" />
          <span className="text-xs font-black text-gray-950 uppercase">Cam Kết Cửa Hàng</span>
        </div>
        <ul className="text-[11px] text-gray-600 space-y-1.5">
          <li className="flex items-start gap-1.5">
            <span className="text-pink-600 font-bold">✓</span>
            <span>100% Chính hãng, đền x10 nếu giả</span>
          </li>
          <li className="flex items-start gap-1.5">
            <span className="text-pink-600 font-bold">✓</span>
            <span>Khách được thử chân trước khi trả tiền</span>
          </li>
          <li className="flex items-start gap-1.5">
            <span className="text-pink-600 font-bold">✓</span>
            <span>Đổi size miễn phí trong 7 ngày</span>
          </li>
        </ul>
        <div className="pt-2 border-t border-pink-100 text-[11px] text-gray-700 flex items-center gap-1.5">
          <PhoneCall className="w-3 h-3 text-pink-600 shrink-0" />
          <span>Hotline: <strong className="text-pink-600">098.289.xxxx</strong></span>
        </div>
      </div>

      {/* Nút đặt lại bộ lọc */}
      {activeFilterCount > 0 && (
        <button
          onClick={resetFilters}
          className="w-full py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-pink-100 text-gray-700 hover:text-pink-700 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Đặt lại tất cả bộ lọc</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 bg-white">
      {/* Breadcrumb & Dynamic Header */}
      <div className="mb-6 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-1.5">
          <Link href="/" className="hover:text-pink-600 transition">Trang chủ</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-900 font-bold">
            {isTFActive
              ? 'Giày Sân Cỏ Nhân Tạo (TF)'
              : isFGActive
              ? 'Giày Sân Cỏ Tự Nhiên (FG)'
              : 'Tất Cả Giày Nike Football'}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-950 uppercase tracking-tight font-sans">
              {isTFActive
                ? '🏟️ GIÀY BÓNG ĐÁ SÂN CỎ NHÂN TẠO (TF)'
                : isFGActive
                ? '🌱 GIÀY BÓNG ĐÁ SÂN CỎ TỰ NHIÊN (FG / MG)'
                : CATEGORY_NAMES[selectedCategory] || 'Tất Cả Giày Bóng Đá Nike'}
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              {isTFActive
                ? 'Đế đinh dăm cao su đúc chống trơn trượt sân 5-7 người, đệm Air Zoom bảo vệ đầu gối.'
                : isFGActive
                ? 'Đế đinh tán bứt tốc siêu hạng trên sân cỏ thật 11 người chuẩn thi đấu quốc tế.'
                : 'Tuyển tập giày đá bóng Nike Mercurial, Tiempo, Phantom chính hãng.'}
            </p>
          </div>

          {/* Mobile Filter Toggle Button */}
          <div className="lg:hidden flex items-center gap-2">
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-black text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Mặt Sân &amp; Bộ Lọc ({activeFilterCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Split: LEFT SIDEBAR ("CÁC MỤC NẰM MỘT BÊN") | RIGHT PRODUCTS GRID */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        
        {/* CỘT TRÁI (DESKTOP SIDEBAR - NẰM MỘT BÊN DỄ CHỌN) */}
        <aside className="hidden lg:block w-72 shrink-0 sticky top-24 bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
          {FilterSidebarContent}
        </aside>

        {/* MOBILE SLIDE-OVER DRAWER FOR SIDEBAR FILTERS */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
              onClick={() => setIsMobileFilterOpen(false)}
            />
            {/* Drawer */}
            <div className="relative ml-auto w-full max-w-xs bg-white h-full shadow-2xl p-6 overflow-y-auto space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <span className="text-sm font-black text-gray-950 uppercase">Mặt Sân &amp; Bộ Lọc</span>
                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-900"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {FilterSidebarContent}
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-full py-3 rounded-xl bg-pink-600 text-white font-bold text-xs uppercase"
              >
                Xem {filteredProducts.length} sản phẩm
              </button>
            </div>
          </div>
        )}

        {/* CỘT PHẢI: KHU VỰC HIỂN THỊ SẢN PHẨM & THANH ĐIỀU HƯỚNG */}
        <main className="flex-1 min-w-0 space-y-5">
          {/* Top Control Bar: Search & Sort */}
          <div className="bg-gray-50/80 border border-gray-200/90 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                placeholder="Tìm tên giày hoặc mã sản phẩm..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl py-2 pl-9 pr-3 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-pink-500 shadow-2xs"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Results Count & Sort Dropdown */}
            <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto text-xs">
              <span className="text-gray-500 font-medium">
                Tìm thấy <strong className="text-pink-600 font-bold">{filteredProducts.length}</strong> mẫu
              </span>

              <div className="flex items-center gap-1.5">
                <span className="text-gray-500 font-medium hidden sm:inline">Sắp xếp:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-900 focus:outline-none focus:border-pink-500 cursor-pointer font-medium shadow-2xs"
                >
                  <option value="featured">Nổi bật nhất</option>
                  <option value="price-asc">Giá: Thấp đến Cao</option>
                  <option value="price-desc">Giá: Cao đến Thấp</option>
                  <option value="discount">Khuyến mãi nhiều nhất</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active Filter Badges */}
          {activeFilterCount > 0 && (
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="text-gray-400 font-semibold text-[11px]">Đang lọc:</span>
              {groundType !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-pink-50 text-pink-700 border border-pink-200 font-bold text-[11px]">
                  <span>{groundType === 'TF' ? 'Sân cỏ nhân tạo (TF)' : 'Sân cỏ tự nhiên (FG)'}</span>
                  <button onClick={() => setGroundType('all')} className="hover:text-black">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedCategory !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 text-gray-800 border border-gray-200 font-bold text-[11px]">
                  <span>{CATEGORY_NAMES[selectedCategory] || selectedCategory}</span>
                  <button onClick={() => setSelectedCategory('all')} className="hover:text-black">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedSize && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-pink-50 text-pink-700 border border-pink-200 font-bold text-[11px]">
                  <span>Size {selectedSize}</span>
                  <button onClick={() => setSelectedSize(null)} className="hover:text-black">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {priceRange !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 text-gray-800 border border-gray-200 font-bold text-[11px]">
                  <span>
                    {priceRange === 'under-3m' ? '< 3 Triệu' : priceRange === '3m-6m' ? '3 - 6 Triệu' : '> 6 Triệu'}
                  </span>
                  <button onClick={() => setPriceRange('all')} className="hover:text-black">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              <button
                onClick={resetFilters}
                className="text-[11px] text-pink-600 hover:text-black underline font-bold ml-1 cursor-pointer"
              >
                Xóa tất cả
              </button>
            </div>
          )}

          {/* Product Grid: 3 cols on desktop, 2 cols on mobile */}
          {displayedList.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
              {displayedList.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 px-4 bg-gray-50 rounded-3xl border border-dashed border-gray-300 space-y-3">
              <span className="text-3xl">🔍</span>
              <h3 className="text-base font-bold text-gray-900">Không tìm thấy sản phẩm phù hợp</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                Không có mẫu giày nào phù hợp với bộ lọc bạn đã chọn. Vui lòng thử chọn lại size hoặc đổi mức giá.
              </p>
              <button
                onClick={resetFilters}
                className="px-5 py-2 rounded-xl bg-black text-white text-xs font-bold hover:bg-pink-600 transition cursor-pointer shadow-xs"
              >
                Đặt lại tất cả bộ lọc
              </button>
            </div>
          )}

          {/* Load More Button */}
          {hasMore && (
            <div className="text-center pt-8">
              <button
                onClick={handleLoadMore}
                className="px-8 py-3.5 rounded-2xl bg-black hover:bg-pink-600 text-white font-black text-xs uppercase tracking-wider transition shadow-md hover:shadow-lg cursor-pointer inline-flex items-center gap-2"
              >
                <span>Xem thêm {filteredProducts.length - visibleCount} sản phẩm nữa</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <p className="text-[11px] text-gray-400 mt-2 font-medium">
                Đang hiển thị {displayedList.length} trên tổng số {filteredProducts.length} mẫu giày
              </p>
            </div>
          )}
        </main>

      </div>
    </div>
  );
};
