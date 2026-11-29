'use client';

import React from 'react';
import Link from 'next/link';
import { MessageSquare, PhoneCall, Sparkles, ShieldCheck, HelpCircle, ArrowRight, UserCheck } from 'lucide-react';

export const HomeAiSupportCard: React.FC = () => {
  const handleOpenChat = (presetText?: string) => {
    const triggerBtn = document.getElementById('ai-chat-trigger-btn');
    if (triggerBtn) {
      triggerBtn.click();
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white shadow-xl border border-gray-800 flex flex-col lg:flex-row items-center gap-8 justify-between relative overflow-hidden">
        {/* Ambient Gradient Glow */}
        <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-pink-600/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -top-20 w-80 h-80 rounded-full bg-emerald-600/10 blur-3xl pointer-events-none" />

        {/* Left Column: AI Assistant & Support Intro */}
        <div className="flex-1 space-y-3.5 text-center lg:text-left z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-white text-[11px] font-black uppercase tracking-wider border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            <span>Hệ Thống Trợ Lý AI Hỗ Trợ 24/7 • Đồng Bộ Trực Tiếp Acc Chủ</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
            Cần Tư Vấn Chọn Size Hoặc Hỗ Trợ Mua Giày?
          </h2>

          <p className="text-xs sm:text-sm text-gray-300 leading-relaxed font-medium max-w-2xl">
            Khi mua giày hoặc gặp bất kỳ sự cố nào (chân bè chọn size nào, kiểm tra tình trạng giao hàng, hỗ trợ đổi size 7 ngày miễn phí...), bạn có thể bấm chat hỏi ngay. <strong>Trợ lý AI sẽ giải đáp tức thì và tự động chuyển thông tin về Bảng Quản Trị của Chủ Cửa Hàng</strong> để đồng hành cùng bạn!
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
            <button
              onClick={() => handleOpenChat()}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-black text-xs uppercase tracking-wider transition shadow-lg hover:shadow-xl flex items-center gap-2 cursor-pointer group"
            >
              <MessageSquare className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span>Bấm Chat Với Trợ Lý AI Ngay</span>
            </button>

            <a
              href="tel:0982890000"
              className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition border border-white/15 flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4 text-emerald-400" />
              <span>Hotline Chủ Shop: 098.289.xxxx</span>
            </a>
          </div>
        </div>

        {/* Right Column: Common questions handled by AI */}
        <div className="w-full lg:w-96 p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3 z-10 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <span className="text-[11px] font-black uppercase tracking-widest text-pink-400">
              💡 Khách hàng hay hỏi Trợ Lý AI:
            </span>
            <span className="text-[10px] text-gray-400">Tự động trả lời</span>
          </div>

          <div className="space-y-2 text-gray-300">
            <div
              onClick={() => handleOpenChat()}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition cursor-pointer flex items-center justify-between gap-2 group"
            >
              <span>1. Chân tôi bè ngang nên đi Vapor 16 hay Phantom?</span>
              <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-pink-400 group-hover:translate-x-0.5 transition" />
            </div>

            <div
              onClick={() => handleOpenChat()}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition cursor-pointer flex items-center justify-between gap-2 group"
            >
              <span>2. Thủ tục đổi size 7 ngày miễn phí tận nhà.</span>
              <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-pink-400 group-hover:translate-x-0.5 transition" />
            </div>

            <div
              onClick={() => handleOpenChat()}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition cursor-pointer flex items-center justify-between gap-2 group"
            >
              <span>3. Phân biệt đinh TF sân 7 người và FG sân 11 người.</span>
              <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-pink-400 group-hover:translate-x-0.5 transition" />
            </div>
          </div>

          <div className="pt-1 text-[11px] text-gray-400 flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Mọi cuộc trò chuyện đều được báo về <strong>Acc Chủ</strong></span>
          </div>
        </div>
      </div>
    </section>
  );
};
