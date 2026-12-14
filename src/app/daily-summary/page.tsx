'use client';

import React, { useState } from 'react';
import { 
  Calendar, 
  TrendingUp, 
  TrendingDown,
  Flame,
  ShoppingCart, 
  AlertTriangle, 
  CheckCircle, 
  Share2, 
  Copy, 
  Check, 
  Sparkles, 
  ArrowRight, 
  ListTodo,
  Clock
} from 'lucide-react';
import { useStoreMate } from '@/lib/store';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StockStatusBadge } from '@/components/ui/Badge';

export default function DailySummaryPage() {
  const { getDailySummary, shop, profile, language } = useStoreMate();
  const summary = getDailySummary();

  const [copied, setCopied] = useState(false);
  const [prioritiesState, setPrioritiesState] = useState<Record<string, boolean>>({});

  const togglePriority = (id: string) => {
    setPrioritiesState((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const generateShareText = () => {
    return `🏪 *${shop.name} - Daily Business Report*
📅 Date: ${summary.date}
👤 Owner: ${profile.full_name}

💰 *Today's Sales:* ₹${summary.totalSales.toLocaleString('en-IN')}
📦 *Items Sold:* ${summary.itemsSold} units (${summary.transactionCount} bills)
⚠️ *Low Stock Items:* ${summary.lowStockCount} products
⏳ *Expiring Soon:* ${summary.expiringProducts.length} items

🚀 *Fast Moving:* ${summary.fastMovingProducts.map(p => p.product_name).join(', ') || 'Normal'}
🐢 *Slow Moving:* ${summary.slowMovingProducts.map(p => p.product_name).join(', ') || 'None'}

📋 *Tomorrow's Priorities:*
${summary.tomorrowPriorities.map((p, i) => `${i + 1}. ${p.title}`).join('\n')}

_Generated via StoreMate AI 🎙️_`;
  };

  const handleCopyReport = () => {
    navigator.clipboard.writeText(generateShareText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(generateShareText());
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {language === 'ta' ? 'தினசரி வணிக அறிக்கை' : 'Daily Business Summary'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5" suppressHydrationWarning>
            {summary.date} • Readable in less than 30 seconds
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="md"
            onClick={handleCopyReport}
            leftIcon={copied ? <Check className="w-4 h-4 text-[#0E7C5B]" /> : <Copy className="w-4 h-4" />}
          >
            {copied ? 'Copied!' : 'Copy Summary'}
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={handleShareWhatsApp}
            leftIcon={<Share2 className="w-4 h-4" />}
          >
            WhatsApp Share
          </Button>
        </div>
      </div>

      {/* 1. TODAY'S BUSINESS CARD (Commerza Deep Forest Hero) */}
      <Card variant="hero" className="p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-200/90">
              Performance Overview
            </span>
            <h2 className="text-lg font-bold text-white mt-0.5">
              Today&apos;s Business
            </h2>
          </div>
          <span className="text-xs font-medium text-emerald-100 bg-white/10 px-2.5 py-1 rounded-lg border border-white/15">
            {shop.name}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          {/* Sales */}
          <div className="space-y-1">
            <span className="text-xs text-emerald-200/80 font-medium">
              Total Sales
            </span>
            <p className="text-2xl sm:text-3xl font-bold text-white tabular-nums" suppressHydrationWarning>
              ₹{summary.totalSales.toLocaleString('en-IN')}
            </p>
            <span className="text-[11px] text-emerald-100/75 block">
              {summary.transactionCount} transactions
            </span>
          </div>

          {/* Items Sold */}
          <div className="space-y-1">
            <span className="text-xs text-emerald-200/80 font-medium">
              Items Sold
            </span>
            <p className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
              {summary.itemsSold}
            </p>
            <span className="text-[11px] text-emerald-100/75 block">
              units checked out
            </span>
          </div>

          {/* Low Stock */}
          <div className="space-y-1">
            <span className="text-xs text-emerald-200/80 font-medium">
              Low Stock
            </span>
            <p className="text-2xl sm:text-3xl font-bold text-amber-300 tabular-nums">
              {summary.lowStockCount}
            </p>
            <span className="text-[11px] text-emerald-100/75 block">
              products below min
            </span>
          </div>

          {/* Pending Actions */}
          <div className="space-y-1">
            <span className="text-xs text-emerald-200/80 font-medium">
              Pending Actions
            </span>
            <p className="text-2xl sm:text-3xl font-bold text-rose-300 tabular-nums">
              {summary.pendingActionsCount}
            </p>
            <span className="text-[11px] text-emerald-100/75 block">
              restocks & expiry alerts
            </span>
          </div>
        </div>
      </Card>

      {/* 2. FAST vs POOR MOVING STOCK SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Fast Selling summary */}
        <Card className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#0E7C5B]" />
            <h3 className="text-sm font-semibold text-slate-900">
              Fast-Moving Stock (அதிக விற்பனை)
            </h3>
          </div>
          <div className="space-y-1.5">
            {summary.fastMovingProducts.slice(0, 3).map((item) => (
              <div key={item.product_id} className="p-2.5 bg-slate-50/70 rounded-lg border border-slate-100 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800">{item.product_name}</span>
                <span className="font-semibold text-[#0E7C5B] tabular-nums">{item.units_sold} {item.unit} sold</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Slow Moving summary */}
        <Card className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Slow-Moving Stock (தேங்கிய இருப்பு)
            </h3>
          </div>
          <div className="space-y-1.5">
            {summary.slowMovingProducts.slice(0, 3).map((item) => (
              <div key={item.product_id} className="p-2.5 bg-slate-50/70 rounded-lg border border-slate-100 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800">{item.product_name}</span>
                <span className="font-semibold text-amber-700 tabular-nums">{item.current_quantity} {item.unit} left</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* 3. TOMORROW'S PRIORITIES SECTION */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <ListTodo className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Tomorrow&apos;s Priorities (நாளைய முன்னுரிமைகள்)
              </h3>
              <p className="text-xs text-slate-400">Action items to complete before opening shop tomorrow</p>
            </div>
          </div>
        </div>

        {summary.tomorrowPriorities.length === 0 ? (
          <div className="py-8 text-center bg-emerald-50/50 rounded-lg border border-emerald-100 text-emerald-800">
            <CheckCircle className="w-7 h-7 text-[#0E7C5B] mx-auto mb-2" />
            <p className="text-sm font-semibold">No urgent restocks or expiry alerts</p>
            <p className="text-xs text-emerald-700 mt-1">All products are healthy and well-stocked.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {summary.tomorrowPriorities.map((item, index) => {
              const isChecked = Boolean(prioritiesState[item.id]);

              return (
                <div
                  key={item.id}
                  onClick={() => togglePriority(item.id)}
                  className={`p-3.5 rounded-lg border cursor-pointer flex items-center justify-between transition-colors select-none ${
                    isChecked
                      ? 'bg-slate-50 border-slate-200 text-slate-400 line-through opacity-60'
                      : 'bg-white border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border font-semibold text-[11px] ${
                        isChecked
                          ? 'bg-[#0E7C5B] border-[#0E7C5B] text-white'
                          : 'border-slate-300 bg-white text-slate-600'
                      }`}
                    >
                      {isChecked ? <Check className="w-3.5 h-3.5" /> : index + 1}
                    </div>
                    <div>
                      <p className={`text-xs sm:text-sm font-medium ${isChecked ? 'text-slate-500' : 'text-slate-900'}`}>
                        {item.title}
                      </p>
                      {language === 'ta' && (
                        <p className="text-xs text-slate-500 mt-0.5">{item.tamil_title}</p>
                      )}
                    </div>
                  </div>

                  <span
                    className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                      isChecked
                        ? 'bg-slate-100 text-slate-500 border-slate-200'
                        : item.type === 'EXPIRY' || item.severity === 'HIGH'
                        ? 'bg-rose-50 text-rose-700 border-rose-200/80'
                        : 'bg-amber-50 text-amber-800 border-amber-200/80'
                    }`}
                  >
                    {isChecked ? 'Done' : item.type === 'EXPIRY' ? 'Expiry' : item.severity === 'HIGH' ? 'Critical' : 'Restock'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
