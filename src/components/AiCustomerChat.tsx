'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ChatMessage, ChatInquiry } from '@/types';
import { saveChatInquiry, getChatInquiries } from '@/lib/db';
import {
  MessageSquare,
  Bot,
  Send,
  X,
  Sparkles,
  PhoneCall,
  User,
  CheckCircle2,
  Minimize2,
  Maximize2,
  ArrowRight,
  ShieldAlert,
  RotateCcw
} from 'lucide-react';

const QUICK_PROMPTS = [
  { label: '👟 Tư vấn size cho chân bè', query: 'Chân tôi bè ngang thì nên chọn dòng giày nào và tăng size ra sao?' },
  { label: '🏟️ Khác biệt đinh TF và FG', query: 'Sân cỏ nhân tạo 7 người ở Việt Nam nên đi đinh TF hay FG?' },
  { label: '🔄 Hỗ trợ đổi size 7 ngày', query: 'Tôi muốn đổi size giày thì shop hỗ trợ như thế nào?' },
  { label: '📞 Yêu cầu Chủ Shop liên hệ', query: 'Tôi cần Chủ Shop liên hệ trực tiếp tư vấn giúp tôi.' },
];

export const AiCustomerChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [hasPromptedContact, setHasPromptedContact] = useState(false);
  const [unreadCount, setUnreadCount] = useState(1);

  const sessionIdRef = useRef<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'ai',
      text: 'Dạ em chào anh/chị! Em là Trợ Lý AI của Nike Football Store ⚽. Anh/chị cần tư vấn chọn giày cỏ nhân tạo (TF), cỏ tự nhiên (FG), đo size chân hay gặp vấn đề gì cần Chủ Shop hỗ trợ ạ?',
      timestamp: new Date().toISOString(),
    },
  ]);

  // Init session ID
  useEffect(() => {
    if (typeof window !== 'undefined') {
      let sid = localStorage.getItem('nike_chat_session_id');
      if (!sid) {
        sid = 'sess_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6);
        localStorage.setItem('nike_chat_session_id', sid);
      }
      sessionIdRef.current = sid;

      // Restore messages if any
      const savedMessages = localStorage.getItem('nike_chat_messages_' + sid);
      if (savedMessages) {
        try {
          const parsed = JSON.parse(savedMessages);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMessages(parsed);
            setUnreadCount(0);
          }
        } catch {
          // ignore
        }
      }

      // Storage event listener for cross-tab sync
      const handleStorage = (e: StorageEvent) => {
        if (e.key === 'nike_chat_messages_' + sid && e.newValue) {
          try {
            const parsed = JSON.parse(e.newValue);
            if (Array.isArray(parsed)) {
              setMessages(parsed);
              setUnreadCount((prev) => prev + 1);
            }
          } catch {}
        }
      };
      window.addEventListener('storage', handleStorage);

      // Periodic check for owner reply in same tab/session
      const interval = setInterval(() => {
        const curSid = sessionIdRef.current;
        if (!curSid) return;
        const currentSaved = localStorage.getItem('nike_chat_messages_' + curSid);
        if (currentSaved) {
          try {
            const parsed = JSON.parse(currentSaved);
            if (Array.isArray(parsed)) {
              setMessages((prev) => {
                if (parsed.length > prev.length) {
                  return parsed;
                }
                return prev;
              });
            }
          } catch {}
        }
      }, 2000);

      return () => {
        window.removeEventListener('storage', handleStorage);
        clearInterval(interval);
      };
    }
  }, []);

  // Auto scroll to bottom
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setUnreadCount(0);
    }
  }, [messages, isOpen]);

  // Sync to local storage & DB for Acc Chủ (Owner)
  const syncToOwner = async (newMessages: ChatMessage[], phone?: string, name?: string) => {
    if (typeof window === 'undefined') return;
    const sid = sessionIdRef.current;
    localStorage.setItem('nike_chat_messages_' + sid, JSON.stringify(newMessages));

    const lastMsg = newMessages[newMessages.length - 1]?.text || '';

    // Determine topic
    let topic: ChatInquiry['topic'] = 'general';
    let topicLabel = 'Tư vấn chung';
    const allText = newMessages.map((m) => m.text).join(' ').toLowerCase();

    if (allText.includes('size') || allText.includes('chân') || allText.includes('bè')) {
      topic = 'size_consulting';
      topicLabel = 'Tư vấn chọn size chân';
    } else if (allText.includes('đổi') || allText.includes('trả') || allText.includes('chật') || allText.includes('rộng')) {
      topic = 'exchange_return';
      topicLabel = 'Yêu cầu đổi size / bảo hành';
    } else if (allText.includes('chủ') || allText.includes('gọi') || allText.includes('liên hệ')) {
      topic = 'order_problem';
      topicLabel = 'Cần Chủ Shop liên hệ gấp';
    } else if (allText.includes('vapor') || allText.includes('tiempo') || allText.includes('phantom') || allText.includes('tf') || allText.includes('fg')) {
      topic = 'product_inquiry';
      topicLabel = 'Hỏi mẫu giày cụ thể';
    }

    const currentPhone = phone || customerPhone || extractPhone(allText);
    const currentName = name || customerName;

    const inquiry: ChatInquiry = {
      id: 'inq-' + sid,
      session_id: sid,
      customer_name: currentName || 'Khách hàng web',
      customer_phone: currentPhone || undefined,
      topic,
      topic_label: topicLabel,
      last_message: lastMsg,
      messages: newMessages,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    try {
      await saveChatInquiry(inquiry);
    } catch (e) {
      console.error('Lỗi lưu inquiry:', e);
    }
  };

  const extractPhone = (text: string): string => {
    const match = text.match(/(0[3|5|7|8|9][0-9]{8})/);
    return match ? match[1] : '';
  };

  // Rule-based intelligent football assistant responder
  const generateAiReply = (userQuery: string): string => {
    const q = userQuery.toLowerCase().trim();
    const phone = extractPhone(q);

    if (phone) {
      setCustomerPhone(phone);
      return `Dạ em đã ghi nhận số điện thoại ${phone} của anh/chị rồi ạ! Em đã đồng bộ tin nhắn này tới Bảng Quản Trị của Chủ Cửa Hàng. Chủ shop sẽ liên hệ qua số điện thoại/Zalo trong ít phút để hỗ trợ trực tiếp cho anh/chị nhé ạ!`;
    }

    // Size & Foot shape
    if (q.includes('bè') || (q.includes('chân') && (q.includes('to') || q.includes('mập') || q.includes('dày')))) {
      return `Dạ với dáng chân bè ngang hoặc mu bàn chân dày, em khuyên anh/chị nên ưu tiên 2 dòng:\n1. 👟 **Nike Phantom (GX 2 / Luna 2)**: Form thoải mái nhất, upper Gripknit co giãn tốt.\n2. 👟 **Nike Tiempo Legend 10**: Da tổng hợp FlyTouch mềm êm, đi rất dễ chịu.\n\n⚠️ Nếu anh/chị thích dòng **Mercurial Vapor**, anh/chị nên tăng lên 0.5 đến 1 size để tránh bị bó tức ngón chân nhé ạ. Anh/chị cho em xin số điện thoại để Chủ shop gọi tư vấn chuẩn xác hơn ạ!`;
    }

    // Size by length
    if (q.includes('cm') || q.includes('dài') || q.includes('size')) {
      return `Dạ bảng quy đổi size giày Nike chính hãng chuẩn tại Việt Nam như sau ạ:\n• 24.0cm: Size 38.5\n• 24.5cm: Size 39\n• 25.0cm: Size 40\n• 25.5cm: Size 40.5 - 41\n• 26.0cm: Size 41 - 42\n• 26.5cm: Size 42 - 42.5\n• 27.0cm: Size 43\n• 27.5cm - 28.0cm: Size 44\n\nAnh/chị đi giày bình thường size bao nhiêu, hoặc đo chiều dài bàn chân để em tư vấn size vừa khít chân sút bóng đầm nhất ạ?`;
    }

    // Ground pitch: TF vs FG
    if (q.includes('tf') || q.includes('fg') || q.includes('nhân tạo') || q.includes('tự nhiên') || q.includes('đinh')) {
      return `Dạ shop có đầy đủ 2 loại mặt sân chuẩn:\n\n🏟️ **Sân Cỏ Nhân Tạo (TF) (41 mẫu)**: Đinh dăm cao su đúc chống trượt sân 5-7 người tại VN, đệm Air Zoom chống đau gối và mỏi chân.\n\n🌱 **Sân Cỏ Tự Nhiên (FG / MG) (28 mẫu)**: Đinh tán nhựa cao cắm sâu cỏ thật 11 người, bứt tốc và hãm phanh tức thì, dòng thi đấu chuyên nghiệp.\n\nAnh/chị thường xuyên đá sân nào để em gửi mẫu giày đẹp nhất đang có sẵn ạ?`;
    }

    // Exchange / Return / Issues
    if (q.includes('đổi') || q.includes('trả') || q.includes('chật') || q.includes('rộng') || q.includes('lỗi') || q.includes('bảo hành')) {
      return `Dạ anh/chị hoàn toàn yên tâm ạ! Nike Football Store cam kết:\n✅ **Đổi size miễn phí trong vòng 7 ngày** tận nhà nếu giày đi không vừa.\n✅ **Bảo hành 12 tháng** chính hãng (dán keo, may viền trọn đời).\n✅ Khách hàng nhận giày được mở hộp thử chân ưng ý mới thanh toán (COD).\n\nAnh/chị vui lòng để lại Tên + Số điện thoại hoặc Mã đơn hàng, em sẽ báo ngay tới Chủ Shop để liên hệ đổi size mới cho anh/chị ngay ạ!`;
    }

    // Authentic / Origin
    if (q.includes('chính hãng') || q.includes('fake') || q.includes('auth') || q.includes('giả')) {
      return `Dạ tất cả 69 mẫu giày tại cửa hàng đều là **Hàng Nike Chính Hãng 100% Fullbox**, đầy đủ tem mác xuất xưởng. Shop có cam kết bằng văn bản: **Đền gấp 10 lần giá trị** nếu phát hiện hàng giả hàng nhái ạ! Anh/chị được kiểm tra và thử chân trước khi trả tiền nên hoàn toàn yên tâm ạ.`;
    }

    // Owner contact request
    if (q.includes('chủ') || q.includes('gặp') || q.includes('người') || q.includes('liên hệ') || q.includes('hotline') || q.includes('địa chỉ') || q.includes('ở đâu')) {
      return `Dạ anh/chị có thể liên hệ trực tiếp cửa hàng qua:\n📞 **Hotline**: 1900 5959 (hỗ trợ 8h - 22h)\n📍 **Địa chỉ**: Vinhomes Grand Park, Quận 9, TP. Hồ Chí Minh\n\nHoặc anh/chị để lại số điện thoại tại đây, em sẽ chuyển thông tin ngay tới Chủ Shop để gọi lại hỗ trợ anh/chị trong 5 phút ạ!`;
    }

    // Vapor / Mercurial
    if (q.includes('vapor') || q.includes('mercurial') || q.includes('mbappe') || q.includes('cr7')) {
      return `Dạ dòng **Nike Mercurial Vapor 16 & 17** là dòng giày bán chạy nhất thế giới, thiết kế upper siêu mỏng nhẹ, chuyên biệt cho cầu thủ thích bứt tốc độ và dứt điểm nhanh. Shop hiện có sẵn 30+ mẫu Vapor đinh TF sân cỏ nhân tạo và FG sân cỏ tự nhiên, giá từ 1.390.000đ đến 3.650.000đ. Anh/chị đang tìm size bao nhiêu ạ?`;
    }

    // Default friendly assistant fallback
    return `Dạ em đã ghi nhận câu hỏi của anh/chị! Em đã lưu nội dung này và báo tới Chủ Cửa Hàng. Để được hỗ trợ nhanh nhất và nhận mã giảm giá 50.000đ, anh/chị vui lòng để lại số điện thoại (hoặc Zalo) bên dưới, Chủ Shop sẽ liên hệ tư vấn trực tiếp cho anh/chị ngay ạ!`;
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toISOString(),
    };

    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput('');
    setIsTyping(true);

    // AI thinking delay (600ms - 1000ms for natural feel)
    setTimeout(async () => {
      const aiReplyText = generateAiReply(text);
      const aiMsg: ChatMessage = {
        id: 'ai-' + Date.now(),
        sender: 'ai',
        text: aiReplyText,
        timestamp: new Date().toISOString(),
      };

      const finalMessages = [...updated, aiMsg];
      setMessages(finalMessages);
      setIsTyping(false);

      // Sync to Owner Admin
      await syncToOwner(finalMessages);
    }, 700);
  };

  return (
    <>
      {/* 1. FLOATING CHAT BUBBLE (BOTTOM RIGHT) - THIẾT KẾ GỌN GÀNG, TINH TẾ */}
      <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex items-center gap-2.5">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="group hidden sm:flex items-center gap-2 py-2 px-3.5 bg-white/95 backdrop-blur-md hover:bg-white text-gray-900 border border-gray-200/90 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer text-xs font-bold"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="group-hover:text-pink-600 transition-colors">Chat hỏi tư vấn AI</span>
            <span className="text-[10px] text-pink-600 bg-pink-50 px-1.5 py-0.5 rounded-full font-black">24/7</span>
          </button>
        )}

        <button
          id="ai-chat-trigger-btn"
          onClick={() => setIsOpen(!isOpen)}
          className={`relative w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center cursor-pointer shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 border-2 border-white ${
            isOpen
              ? 'bg-black text-white hover:bg-gray-800'
              : 'bg-gradient-to-tr from-pink-600 via-rose-600 to-pink-500 text-white shadow-pink-500/25'
          }`}
          aria-label={isOpen ? 'Đóng cửa sổ chat' : 'Mở bóng chat hỏi đáp AI'}
          title={isOpen ? 'Đóng chat' : 'Bấm để hỏi đáp / tư vấn giày'}
        >
          {isOpen ? (
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          ) : (
            <>
              <MessageSquare className="w-6 h-6 fill-white/20" />
              <span className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center border-2 border-white shadow-sm animate-pulse">
                  {unreadCount}
                </span>
              )}
            </>
          )}
        </button>
      </div>

      {/* 2. CHAT POPUP WINDOW */}
      {isOpen && (
        <div className="fixed bottom-22 right-4 sm:right-6 z-50 w-[92vw] sm:w-[400px] h-[540px] max-h-[80vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-gray-950 via-gray-900 to-black text-white p-4 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-600 to-rose-500 flex items-center justify-center text-white shadow-md">
                <Bot className="w-5 h-5" />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-gray-900" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-black uppercase tracking-tight">Trợ Lý AI Nike</h3>
                  <span className="text-[9px] bg-pink-500 text-white font-extrabold px-1.5 py-0.2 rounded-full uppercase">
                    AI 24/7
                  </span>
                </div>
                <p className="text-[10px] text-gray-400">
                  Tự động chuyển phản hồi tới <strong className="text-pink-400">Acc Chủ</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white flex items-center justify-center transition"
                title="Đóng cửa sổ chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Notice Banner */}
          <div className="bg-pink-50/80 border-b border-pink-100 px-3 py-1.5 text-[10px] text-pink-800 font-semibold flex items-center justify-between">
            <span>⚡ Hỗ trợ tư vấn size, kiểm tra đơn, đổi trả 7 ngày</span>
            <span className="text-gray-500">Đồng bộ chủ shop</span>
          </div>

          {/* Messages Body */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-gray-50/50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-pink-600 to-rose-500 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                {msg.sender === 'owner' && (
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs text-xs font-bold">
                    👑
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-2xl p-3 text-xs leading-relaxed whitespace-pre-wrap shadow-2xs ${
                    msg.sender === 'user'
                      ? 'bg-black text-white rounded-br-xs'
                      : msg.sender === 'owner'
                      ? 'bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100/90 text-gray-950 border-2 border-pink-400 rounded-bl-xs shadow-xs'
                      : 'bg-white text-gray-900 border border-gray-200/80 rounded-bl-xs'
                  }`}
                >
                  {msg.sender === 'owner' && (
                    <div className="flex items-center gap-1.5 font-black text-[10px] text-pink-700 uppercase tracking-tight mb-1.5 pb-1 border-b border-pink-200/80">
                      <Sparkles className="w-3 h-3 text-pink-600" />
                      <span>👑 Phản hồi từ Chủ Cửa Hàng (Tri)</span>
                    </div>
                  )}
                  {msg.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2 items-center text-xs text-gray-500 pl-9">
                <span className="w-2 h-2 rounded-full bg-pink-500 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-pink-500 animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-pink-500 animate-bounce [animation-delay:0.4s]" />
                <span className="text-[11px] text-gray-400 font-medium">Trợ Lý AI đang phản hồi...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Carousel */}
          <div className="p-2 bg-white border-t border-gray-100 overflow-x-auto flex gap-1.5 scrollbar-none">
            {QUICK_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleSend(prompt.query)}
                className="px-2.5 py-1 rounded-xl bg-gray-100 hover:bg-pink-50 text-gray-700 hover:text-pink-600 text-[11px] font-bold whitespace-nowrap transition border border-gray-200/80 cursor-pointer shrink-0"
              >
                {prompt.label}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white border-t border-gray-200 flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Nhập câu hỏi hoặc số điện thoại (ví dụ: 098...)..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-gray-100 border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-pink-500"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="w-9 h-9 rounded-xl bg-black hover:bg-pink-600 disabled:opacity-30 text-white flex items-center justify-center transition cursor-pointer shrink-0 shadow-2xs"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Footer note */}
          <div className="bg-gray-50 px-3 py-1 text-[10px] text-gray-400 text-center border-t border-gray-100">
            Tin nhắn được đồng bộ trực tiếp tới <strong>Bảng Quản Trị Của Chủ Cửa Hàng</strong>
          </div>
        </div>
      )}
    </>
  );
};
