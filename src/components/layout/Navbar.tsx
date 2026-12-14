'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, Mic, Search, Store } from 'lucide-react';
import { useStoreMate } from '@/lib/store';

export function Navbar() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const {
    unreadNotificationsCount,
    language,
    setLanguage,
    setVoiceModalOpen,
  } = useStoreMate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      router.push(`/inventory?q=${encodeURIComponent(q)}`);
    } else {
      router.push('/inventory');
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        {/* Mobile Brand */}
        <Link href="/" className="flex lg:hidden items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-[#0E7C5B] flex items-center justify-center text-white">
            <Store className="w-4 h-4" />
          </div>
          <span className="text-sm font-bold text-slate-900">StoreMate</span>
        </Link>

        {/* Global Search Bar (Commerza style with ⌘K badge) */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'ta'
                  ? 'பொருட்கள், விற்பனை தேடு...'
                  : 'Search sales, products, stock...'
              }
              className="w-full h-9 pl-8 pr-11 bg-slate-50/80 border border-slate-200/80 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0E7C5B] transition-colors"
            />
            <span className="absolute right-2 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 bg-white border border-slate-200/80 rounded">
              ⌘K
            </span>
          </div>
        </form>

        {/* Right Controls */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Language Switcher */}
          <div className="inline-flex items-center bg-slate-100/80 p-0.5 rounded-lg border border-slate-200/70 text-xs">
            <button
              onClick={() => setLanguage('ta')}
              className={`px-2 py-1 rounded-md transition-colors ${
                language === 'ta'
                  ? 'bg-white text-slate-900 shadow-xs font-medium'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              தமிழ்
            </button>
            <button
              onClick={() => setLanguage('tanglish')}
              className={`px-2 py-1 rounded-md transition-colors ${
                language === 'tanglish'
                  ? 'bg-white text-slate-900 shadow-xs font-medium'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Tanglish
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`hidden sm:inline-block px-2 py-1 rounded-md transition-colors ${
                language === 'en'
                  ? 'bg-white text-slate-900 shadow-xs font-medium'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              EN
            </button>
          </div>

          {/* Quick Voice Trigger */}
          <button
            onClick={() => setVoiceModalOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#0E7C5B] hover:bg-[#0B6348] text-white text-xs font-medium transition-colors"
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Voice</span>
          </button>

          {/* Notifications Bell */}
          <Link
            href="/notifications"
            className="relative w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 bg-rose-500 text-white text-[10px] font-semibold flex items-center justify-center rounded-full px-1 border border-white tabular-nums">
                {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
