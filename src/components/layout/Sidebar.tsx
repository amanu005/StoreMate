'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  ShoppingCart,
  Package,
  Mic,
  FileText,
  Settings,
  Store,
  ChevronRight,
  ChevronDown,
  ChevronsUpDown,
} from 'lucide-react';
import { useStoreMate } from '@/lib/store';

export function Sidebar() {
  const pathname = usePathname();
  const {
    shop,
    sales,
    products,
    unreadNotificationsCount,
    language,
    setVoiceModalOpen,
  } = useStoreMate();

  const isOverviewGroup = pathname === '/' || pathname === '/notifications';

  const storeLinks = [
    {
      label: 'Sales',
      tamilLabel: 'விற்பனை',
      href: '/sales',
      icon: ShoppingCart,
      count: sales.length,
    },
    {
      label: 'Inventory',
      tamilLabel: 'கையிருப்பு',
      href: '/inventory',
      icon: Package,
      count: products.length,
    },
    {
      label: 'Voice Assistant',
      tamilLabel: 'குரல் உதவியாளர்',
      href: '/assistant',
      icon: Mic,
    },
    {
      label: 'Daily Summary',
      tamilLabel: 'தினசரி அறிக்கை',
      href: '/daily-summary',
      icon: FileText,
    },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-60 bg-white border-r border-slate-200/80 shrink-0 sticky top-0 h-screen">
      {/* Brand Header */}
      <div className="px-4 pt-4 pb-3">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#0E7C5B] flex items-center justify-center text-white">
            <Store className="w-4 h-4" />
          </div>
          <span className="text-base font-bold text-slate-900 tracking-tight">
            StoreMate
          </span>
        </Link>

        {/* Shop Context Selector (Commerza style) */}
        <Link
          href="/settings"
          className="mt-3.5 flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200/80 bg-white hover:bg-slate-50/80 transition-colors"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {shop.name}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {shop.business_type}
            </p>
          </div>
          <ChevronsUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />
        </Link>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 px-3 py-2 space-y-5 overflow-y-auto">
        <div>
          <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            STORE
          </p>

          <div className="space-y-0.5">
            {/* Overview Group */}
            <Link
              href="/"
              className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] transition-colors ${
                isOverviewGroup
                  ? 'text-slate-900 font-semibold'
                  : 'text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <LayoutGrid
                  className={`w-4 h-4 ${
                    isOverviewGroup ? 'text-[#0E7C5B]' : 'text-slate-400'
                  }`}
                />
                <span>{language === 'ta' ? 'முகப்பு' : 'Overview'}</span>
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </Link>

            <div className="pl-6 space-y-0.5 mt-0.5">
              <Link
                href="/"
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13px] transition-colors ${
                  pathname === '/'
                    ? 'bg-emerald-50 text-[#0E7C5B] font-medium'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>{language === 'ta' ? 'கடை நிலவரம்' : 'Store overview'}</span>
              </Link>

              <Link
                href="/notifications"
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13px] transition-colors ${
                  pathname === '/notifications'
                    ? 'bg-emerald-50 text-[#0E7C5B] font-medium'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>{language === 'ta' ? 'செயல் பட்டியல்' : 'Action queue'}</span>
                {unreadNotificationsCount > 0 && (
                  <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                    {unreadNotificationsCount}
                  </span>
                )}
              </Link>
            </div>

            {/* Primary Store Modules */}
            {storeLinks.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-[#0E7C5B] font-medium'
                      : 'text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#0E7C5B]' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">
                      {language === 'ta' ? item.tamilLabel : item.label}
                    </span>
                  </span>

                  <span className="flex items-center gap-1.5 shrink-0">
                    {typeof item.count === 'number' && (
                      <span className="px-1.5 py-0.5 text-[11px] font-medium rounded-full bg-slate-100 text-slate-600 tabular-nums">
                        {item.count}
                      </span>
                    )}
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <div>
          <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            SYSTEM
          </p>
          <div className="space-y-0.5">
            <Link
              href="/settings"
              className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] transition-colors ${
                pathname === '/settings'
                  ? 'bg-emerald-50 text-[#0E7C5B] font-medium'
                  : 'text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Settings
                  className={`w-4 h-4 ${
                    pathname === '/settings' ? 'text-[#0E7C5B]' : 'text-slate-400'
                  }`}
                />
                <span>{language === 'ta' ? 'அமைப்புகள்' : 'Settings'}</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            </Link>

            <button
              onClick={() => setVoiceModalOpen(true)}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] font-medium text-slate-600 hover:bg-emerald-50/70 hover:text-[#0E7C5B] transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Mic className="w-4 h-4 text-[#0E7C5B]" />
                <span>{language === 'ta' ? 'குரல் பதிவு' : 'Quick Voice'}</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            </button>
          </div>
        </div>
      </nav>
    </aside>
  );
}
