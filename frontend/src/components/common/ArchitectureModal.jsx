import React, { useEffect } from 'react';
import { IconBug, IconCheck } from './Icons';

export default function ArchitectureModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
      {/* Backdrop click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Card */}
      <div className="relative bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-200/90 max-w-3xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto animate-scale-in z-10">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-700 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <IconBug className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-black text-slate-900 tracking-tight">
                  SBTS System Architecture
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-wider border border-indigo-100">
                  Non-Technical Friendly
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                খুব সহজ ভাষায় SBTS কীভাবে পর্দার পেছনে দ্রুত ও নিরাপদে কাজ করে
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-sm transition"
            aria-label="Close Architecture Modal"
          >
            ✕
          </button>
        </div>

        {/* Visual Architecture Flow Diagram (Box Layout) */}
        <div className="mb-8 p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white shadow-inner relative overflow-hidden">
          <div className="text-center mb-5">
            <span className="text-[10px] font-bold text-sky-300 uppercase tracking-widest bg-white/10 px-3 py-1 rounded-full border border-white/10">
              End-to-End Live Workflow Diagram
            </span>
          </div>

          {/* 3 Main Stages in Horizontal Flow */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 relative">
            {/* Box 1: Browser */}
            <div className="bg-slate-800/90 border border-sky-400/30 rounded-xl p-3.5 text-center shadow-md">
              <div className="text-2xl mb-1">💻</div>
              <div className="text-xs font-black text-white">১. ইউজার স্ক্রিন (Frontend)</div>
              <div className="text-[10px] text-sky-200 mt-1 font-mono">React 18 + Vite</div>
              <p className="text-[10px] text-slate-300 mt-2 leading-relaxed">
                ব্রাউজারে মাউস দিয়ে কানবান কার্ড সরালে বা নতুন বাগ রিপোর্ট করলে ০ মিলিসেকেন্ডে UI আপডেট হয়।
              </p>
            </div>

            {/* Box 2: Server */}
            <div className="bg-slate-800/90 border border-indigo-400/30 rounded-xl p-3.5 text-center shadow-md">
              <div className="text-2xl mb-1">⚙️</div>
              <div className="text-xs font-black text-white">২. সেন্ট্রাল ব্রেইন (Backend)</div>
              <div className="text-[10px] text-indigo-200 mt-1 font-mono">Laravel 11 REST API</div>
              <p className="text-[10px] text-slate-300 mt-2 leading-relaxed">
                অনুমতি চেক করে (RBAC)। কোনো ডেভেলপার সরাসরি বাগ ক্লোজ করতে পারে না, শুধু QA তা পারে।
              </p>
            </div>

            {/* Box 3: Cloud DB */}
            <div className="bg-slate-800/90 border border-emerald-400/30 rounded-xl p-3.5 text-center shadow-md">
              <div className="text-2xl mb-1">🗄️</div>
              <div className="text-xs font-black text-white">৩. ক্লাউড ভল্ট (Database)</div>
              <div className="text-[10px] text-emerald-200 mt-1 font-mono">Supabase PostgreSQL</div>
              <p className="text-[10px] text-slate-300 mt-2 leading-relaxed">
                ক্লাউড ডাটাবেজে প্রতিটি ডিফেক্ট, হিস্টোরি ও স্প্রিন্ট নিরাপদে ট্রান্সাকশনসহ সেভ থাকে।
              </p>
            </div>
          </div>

          {/* Step 4: Realtime WebSocket Loop */}
          <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-blue-600/30 via-indigo-600/30 to-purple-600/30 border border-white/20 text-center flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-left">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-sm shrink-0 border border-emerald-400/30">
                ⚡
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <span>৪. রিয়েল-টাইম ব্রডকাস্টার (Laravel Reverb)</span>
                  <span className="text-[9px] px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                    &lt; 50ms Live Sync
                  </span>
                </div>
                <div className="text-[10px] text-slate-300">
                  একজন কার্ড ড্র্যাগ করলেই কোনো পেজ রিফ্রেশ ছাড়া স্বয়ংক্রিয়ভাবে পুরো টিমের স্ক্রিনে আপডেট ছড়িয়ে পড়ে!
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Pillars Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-base">🛡️</span>
              <h4 className="text-xs font-bold text-slate-900">SDLC কোয়ালিটি গেটস (RBAC)</h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              সফটওয়্যার ইঞ্জিনিয়ারিং নিয়ম অনুযায়ী ডেভেলপার ফিক্স করে <span className="font-semibold text-slate-800">In Review</span> দিতে পারে, কিন্তু একমাত্র QA টেস্টারই ভেরিফাই করে বাগ <span className="font-semibold text-emerald-700">Closed</span> করতে পারে।
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-base">📈</span>
              <h4 className="text-xs font-bold text-slate-900">MTTR ও স্প্রিন্ট অ্যানালিটিক্স</h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              একটি বাগ সমাধান হতে গড়ে কত ঘণ্টা সময় লাগছে (<span className="font-semibold text-indigo-700">MTTR</span>) এবং বার্নডাউন চার্ট স্বয়ংক্রিয়ভাবে ক্যালকুলেট হয়।
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-base">📑</span>
              <h4 className="text-xs font-bold text-slate-900">১-ক্লিক DomPDF ও CSV এক্সপোর্ট</h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              প্রেজেন্টেশন ও মিটিংয়ের জন্য সরাসরি প্রিন্ট-রেডি এক্সিকিউটিভ PDF রিপোর্ট এবং এক্সেল ডেটা অ্যানালাইসিসের জন্য সার্ভার-সাইড CSV স্ট্রিমিং।
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-base">🔍</span>
              <h4 className="text-xs font-bold text-slate-900">ডুপ্লিকেট বাগ ডিটেকশন</h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              নতুন বাগ টাইপ করার সময়েই সিস্টেম স্বয়ংক্রিয়ভাবে একই ধরনের বিদ্যমান কোনো সমস্যা আছে কিনা তা সাথে সাথে সতর্ক করে দেয়।
            </p>
          </div>
        </div>

        {/* Footer Action */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <span className="text-[11px] text-slate-400 font-medium">
            Designed for University Project Defense &amp; Enterprise Scalability
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition"
          >
            বুঝেছি / Close &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}
