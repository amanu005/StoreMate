'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  Calendar,
  Clock,
  Download,
  Mic,
  Package,
  ShoppingCart,
} from 'lucide-react';
import { useStoreMate } from '@/lib/store';
import { Card } from '@/components/ui/Card';
import { VoiceMicHero } from '@/components/voice/VoiceMicHero';

export default function DashboardPage() {
  const {
    products,
    transactions,
    sales,
    shop,
    language,
    setVoiceModalOpen,
    getDailySummary,
  } = useStoreMate();

  const [range, setRange] = useState<'7D' | '30D' | '90D'>('7D');
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const dailySummary = getDailySummary();

  const todaySalesAmount = dailySummary.totalSales;
  const todayItemsSold = dailySummary.itemsSold;
  const totalProductsCount = products.length;
  const lowStockCount = dailySummary.lowStockCount;
  const avgOrderValue = sales.length > 0 ? Math.round(todaySalesAmount / sales.length) : 0;

  const totalStockUnits = useMemo(
    () => products.reduce((sum, p) => sum + p.quantity, 0),
    [products]
  );

  // Category breakdown for the 3-column summary strip (Commerza "Sales by region" style)
  const topCategories = useMemo(() => {
    const map: Record<string, { name: string; units: number }> = {};
    for (const p of products) {
      const cat = p.category.split('&')[0].trim() || 'General';
      if (!map[cat]) map[cat] = { name: cat, units: 0 };
      map[cat].units += p.quantity;
    }
    const sorted = Object.values(map)
      .sort((a, b) => b.units - a.units)
      .slice(0, 3);
    const total = sorted.reduce((s, c) => s + c.units, 0) || 1;
    return sorted.map((c) => ({
      ...c,
      pct: Math.round((c.units / total) * 100),
    }));
  }, [products]);

  // Smooth curved area chart data (matching sample spline + active column highlight)
  const chartData = useMemo(() => {
    const baseSeries =
      range === '7D'
        ? [1350, 2150, 2480, 3120, 2680, 1740, Math.max(todaySalesAmount, 2240)]
        : range === '30D'
        ? [1480, 1890, 2260, 2650, 2490, 2790, 2340, 3240, 2910, 2560, 2180, Math.max(todaySalesAmount, 2450)]
        : [1650, 2100, 2450, 2890, 2620, 3150, 3420, 2960, 2740, 3080, 2850, Math.max(todaySalesAmount, 2680)];

    const yMax = Math.max(4000, Math.ceil(Math.max(...baseSeries) / 1000) * 1000);
    const totalPeriodSales = baseSeries.reduce((a, b) => a + b, 0);
    const avgVal = Math.round(totalPeriodSales / baseSeries.length);
    const chartLeft = 62;
    const chartRight = 510;
    const chartTop = 20;
    const chartBottom = 152;
    const chartHeight = chartBottom - chartTop;
    const stepX = baseSeries.length > 1 ? (chartRight - chartLeft) / (baseSeries.length - 1) : 0;

    const peakIdx = baseSeries.reduce(
      (best, v, idx, arr) => (v > arr[best] ? idx : best),
      0
    );

    const weekDayNames = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

    const points = baseSeries.map((val, i) => {
      const x = Math.round(chartLeft + i * stepX);
      const y = chartBottom - Math.round((val / yMax) * chartHeight);
      const daysAgo = baseSeries.length - 1 - i;
      const d = new Date(Date.now() - daysAgo * 86400000);
      const label = d.toLocaleDateString('en-IN', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      const shortLabel =
        range === '7D'
          ? weekDayNames[i % 7]
          : d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
      return { x, y, val, label, shortLabel };
    });

    // Catmull-Rom to Cubic Bezier smooth path
    const buildSmoothLine = (pts: { x: number; y: number }[]) => {
      if (pts.length === 0) return '';
      if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i === 0 ? i : i - 1];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];

        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = Math.min(chartBottom, Math.max(chartTop, p1.y + (p2.y - p0.y) / 6));
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = Math.min(chartBottom, Math.max(chartTop, p2.y - (p3.y - p1.y) / 6));

        d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x} ${p2.y}`;
      }
      return d;
    };

    const linePath = buildSmoothLine(points);
    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x} ${chartBottom} L ${points[0].x} ${chartBottom} Z`
        : '';

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => {
      const tickVal = Math.round(yMax * frac);
      return {
        y: chartBottom - Math.round(frac * chartHeight),
        label: tickVal === 0 ? '₹0' : `₹${(tickVal / 1000).toFixed(tickVal % 1000 === 0 ? 0 : 1)}k`,
      };
    });

    const xTickIndices =
      points.length <= 7
        ? points.map((_, i) => i)
        : [0, Math.floor(points.length * 0.25), Math.floor(points.length * 0.5), Math.floor(points.length * 0.75), points.length - 1];

    const defaultActiveIdx = range === '7D' ? Math.min(4, points.length - 1) : peakIdx;

    return {
      points,
      linePath,
      areaPath,
      totalPeriodSales,
      avgVal,
      yTicks,
      xTickIndices,
      defaultActiveIdx,
      chartLeft,
      chartRight,
      chartTop,
      chartBottom,
    };
  }, [todaySalesAmount, range]);

  const topProducts = useMemo(() => {
    if (dailySummary.topSellingProducts.length > 0) {
      return dailySummary.topSellingProducts.slice(0, 4).map((item) => ({
        id: item.product_id,
        name: item.product_name,
        subtitle: `${item.quantity} sold today`,
        amount: item.total_amount,
      }));
    }
    return products.slice(0, 4).map((p) => ({
      id: p.id,
      name: p.name,
      subtitle: `${p.quantity} ${p.unit} in stock`,
      amount: p.selling_price,
    }));
  }, [dailySummary.topSellingProducts, products]);

  return (
    <div className="space-y-5">
      {/* 1. Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {language === 'ta' ? 'கடை நிலவரம்' : 'Store overview'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5" suppressHydrationWarning>
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}{' '}
            •{' '}
            {lowStockCount > 0
              ? `${lowStockCount} ${language === 'ta' ? 'பொருட்களுக்கு கவனம் தேவை' : 'items need your attention today'}`
              : language === 'ta'
              ? 'அனைத்து கையிருப்பும் சரியாக உள்ளது'
              : 'All stock levels look healthy today'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center bg-white border border-slate-200/80 rounded-lg p-0.5 text-xs">
            {(['7D', '30D', '90D'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  range === r
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <Link
            href="/daily-summary"
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>{language === 'ta' ? 'அறிக்கை' : 'Summary'}</span>
          </Link>
        </div>
      </div>

      {/* 2. Crisp 4-Column KPI Strip (Commerza style with footer action links) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {/* KPI 1: Today's Sales */}
        <Card className="overflow-hidden flex flex-col justify-between">
          <div className="p-4">
            <p className="text-xs font-medium text-slate-500">
              {language === 'ta' ? 'இன்றைய விற்பனை' : 'Net sales'}
            </p>
            <div className="flex items-baseline gap-2 mt-1.5">
              <p className="text-2xl font-bold text-slate-900 tracking-tight tabular-nums" suppressHydrationWarning>
                ₹{todaySalesAmount.toLocaleString('en-IN')}
              </p>
              <span className="text-[11px] font-semibold text-[#0E7C5B]">
                ↗ Live
              </span>
            </div>
          </div>
          <div className="px-4 py-2 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">{sales.length} orders today</span>
            <Link href="/sales" className="font-medium text-[#0E7C5B] hover:underline inline-flex items-center gap-1">
              <span>View</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </Card>

        {/* KPI 2: Items Sold */}
        <Card className="overflow-hidden flex flex-col justify-between">
          <div className="p-4">
            <p className="text-xs font-medium text-slate-500">
              {language === 'ta' ? 'விற்ற பொருட்கள்' : 'Items sold'}
            </p>
            <div className="flex items-baseline gap-2 mt-1.5">
              <p className="text-2xl font-bold text-slate-900 tracking-tight tabular-nums">
                {todayItemsSold}
              </p>
              <span className="text-[11px] font-semibold text-[#0E7C5B]">
                ↗ Today
              </span>
            </div>
          </div>
          <div className="px-4 py-2 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 tabular-nums">₹{avgOrderValue} avg bill</span>
            <Link href="/sales" className="font-medium text-[#0E7C5B] hover:underline inline-flex items-center gap-1">
              <span>Record</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </Card>

        {/* KPI 3: Total Products */}
        <Card className="overflow-hidden flex flex-col justify-between">
          <div className="p-4">
            <p className="text-xs font-medium text-slate-500">
              {language === 'ta' ? 'மொத்த பொருட்கள்' : 'Products'}
            </p>
            <div className="flex items-baseline gap-2 mt-1.5">
              <p className="text-2xl font-bold text-slate-900 tracking-tight tabular-nums">
                {totalProductsCount}
              </p>
              <span className="text-[11px] font-medium text-slate-500">
                Active SKUs
              </span>
            </div>
          </div>
          <div className="px-4 py-2 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 tabular-nums">{totalStockUnits} total units</span>
            <Link href="/inventory" className="font-medium text-[#0E7C5B] hover:underline inline-flex items-center gap-1">
              <span>Catalog</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </Card>

        {/* KPI 4: Low Stock Alerts */}
        <Card className="overflow-hidden flex flex-col justify-between">
          <div className="p-4">
            <p className="text-xs font-medium text-slate-500">
              {language === 'ta' ? 'குறைந்த இருப்பு' : 'Low stock alerts'}
            </p>
            <div className="flex items-baseline gap-2 mt-1.5">
              <p className="text-2xl font-bold text-slate-900 tracking-tight tabular-nums">
                {lowStockCount}
              </p>
              <span
                className={`text-[11px] font-semibold ${
                  lowStockCount > 0 ? 'text-amber-600' : 'text-[#0E7C5B]'
                }`}
              >
                {lowStockCount > 0 ? 'Needs restock' : 'Healthy'}
              </span>
            </div>
          </div>
          <div className="px-4 py-2 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 tabular-nums">
              {dailySummary.expiringProducts.length} expiring soon
            </span>
            <Link href="/notifications" className="font-medium text-[#0E7C5B] hover:underline inline-flex items-center gap-1">
              <span>Restock</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </Card>
      </div>

      {/* 3. Interactive Voice Assistant Section */}
      <VoiceMicHero />

      {/* 4. Middle Row: Lollipop Sales Chart (2/3) + Dark Forest Today's Queue Card (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Sales Chart + Category Breakdown */}
        <Card className="lg:col-span-2 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-slate-900">
                  {language === 'ta' ? 'விற்பனை நிலவரம்' : 'Net sales'}
                </h2>
                <div className="flex items-center flex-wrap gap-2 mt-1">
                  <p className="text-xl sm:text-2xl font-bold text-slate-900 tabular-nums" suppressHydrationWarning>
                    ₹{chartData.totalPeriodSales.toLocaleString('en-IN')}
                  </p>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#0E7C5B]">
                    ↗ 8.24%
                  </span>
                </div>
              </div>

              <div className="inline-flex items-center bg-slate-50 border border-slate-200/80 rounded-lg p-0.5 text-[11px] shrink-0">
                {(
                  [
                    { key: '7D', label: 'Weekly' },
                    { key: '30D', label: 'Monthly' },
                    { key: '90D', label: '90D' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    onClick={() => {
                      setRange(item.key);
                      setHoveredPointIdx(null);
                    }}
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      range === item.key
                        ? 'bg-white text-slate-900 font-semibold shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Smooth Curved Emerald Area Chart (Sample Reference Style) */}
            {(() => {
              const activeIdx =
                hoveredPointIdx !== null && chartData.points[hoveredPointIdx]
                  ? hoveredPointIdx
                  : chartData.defaultActiveIdx;
              const activePt = chartData.points[activeIdx];
              const bandWidth = 54;
              const bandX = activePt.x - bandWidth / 2;
              const pillWidth = 74;
              const pillNearRight = activePt.x + 14 + pillWidth > 528;
              const pillX = pillNearRight ? activePt.x - 14 - pillWidth : activePt.x + 14;
              const pillY = Math.max(12, activePt.y - 12);

              return (
                <div
                  className="relative w-full"
                  onMouseLeave={() => setHoveredPointIdx(null)}
                >
                  {/* Mobile Active Point Readout */}
                  <div className="sm:hidden flex items-center justify-between bg-emerald-50/70 border border-emerald-200/70 rounded-lg px-2.5 py-1.5 mb-2 text-xs">
                    <span className="text-slate-600 font-medium" suppressHydrationWarning>
                      {activePt.shortLabel}
                    </span>
                    <span className="font-bold text-[#0E7C5B] tabular-nums" suppressHydrationWarning>
                      ₹{activePt.val.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <svg viewBox="0 0 540 192" className="w-full h-auto block" aria-label="Sales chart">
                    <defs>
                      <linearGradient id="smoothAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="activeColBand" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity="0" />
                        <stop offset="55%" stopColor="#10B981" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#0E7C5B" stopOpacity="0.92" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal dashed gridlines + Y-axis labels */}
                    {chartData.yTicks.map((tick) => (
                      <g key={tick.y}>
                        <text
                          x="36"
                          y={tick.y + 3.5}
                          textAnchor="end"
                          className="fill-slate-400 text-[10.5px] tabular-nums"
                        >
                          {tick.label}
                        </text>
                        <line
                          x1={chartData.chartLeft}
                          y1={tick.y}
                          x2={chartData.chartRight}
                          y2={tick.y}
                          stroke="#E2E8F0"
                          strokeDasharray="2 3"
                          strokeWidth="1"
                        />
                      </g>
                    ))}

                    {/* Soft gradient area fill under curve */}
                    <path d={chartData.areaPath} fill="url(#smoothAreaGrad)" />

                    {/* Active Day Vertical Highlight Band */}
                    <rect
                      x={bandX}
                      y={24}
                      width={bandWidth}
                      height={158}
                      rx="6"
                      fill="url(#activeColBand)"
                    />

                    {/* Subtle vertical inner sheen line inside highlight band */}
                    <line
                      x1={activePt.x}
                      y1={activePt.y + 12}
                      x2={activePt.x}
                      y2={148}
                      stroke="#FFFFFF"
                      strokeOpacity="0.55"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />

                    {/* Smooth Emerald Curve */}
                    <path
                      d={chartData.linePath}
                      fill="none"
                      stroke="#0E7C5B"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Interactive hover/tap columns */}
                    {chartData.points.map((pt, i) => (
                      <rect
                        key={i}
                        x={pt.x - 16}
                        y={16}
                        width="32"
                        height={166}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredPointIdx(i)}
                        onClick={() => setHoveredPointIdx(i)}
                      />
                    ))}

                    {/* Active White-Centered Emerald Dot */}
                    <circle
                      cx={activePt.x}
                      cy={activePt.y}
                      r="6"
                      fill="#FFFFFF"
                      stroke="#0E7C5B"
                      strokeWidth="3.5"
                      className="pointer-events-none"
                    />

                    {/* Floating Emerald Value Pill Badge */}
                    <g className="pointer-events-none">
                      <rect
                        x={pillX}
                        y={pillY}
                        width={pillWidth}
                        height="22"
                        rx="11"
                        fill="#0E7C5B"
                      />
                      <text
                        x={pillX + pillWidth / 2}
                        y={pillY + 14.5}
                        textAnchor="middle"
                        className="fill-white text-[10.5px] font-semibold tabular-nums"
                      >
                        ₹{activePt.val.toLocaleString('en-IN')}
                      </text>
                    </g>

                    {/* X-axis day/date labels */}
                    {chartData.xTickIndices.map((idx) => {
                      const pt = chartData.points[idx];
                      if (!pt) return null;
                      const isActiveLabel = idx === activeIdx;
                      return (
                        <text
                          key={idx}
                          x={pt.x}
                          y="172"
                          textAnchor="middle"
                          className={`text-[10.5px] font-medium pointer-events-none ${
                            isActiveLabel ? 'fill-white font-semibold' : 'fill-slate-500'
                          }`}
                          suppressHydrationWarning
                        >
                          {pt.shortLabel}
                        </text>
                      );
                    })}
                  </svg>
                </div>
              );
            })()}
          </div>

          {/* Bottom 3-Column Category Strip */}
          <div className="pt-4 mt-2 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-700 mb-3">
              {language === 'ta' ? 'வகை வாரியாக இருப்பு' : 'Stock by category'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {topCategories.map((cat) => (
                <div key={cat.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 truncate pr-2">{cat.name}</span>
                    <span className="text-slate-400 tabular-nums">{cat.pct}%</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 tabular-nums">
                    {cat.units} units
                  </p>
                  <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0E7C5B] rounded-full"
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Right: Commerza Dark Green Today's Queue Card */}
        <Card variant="hero" className="p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-emerald-200/90">
                {language === 'ta' ? 'இன்றைய செயல் பட்டியல்' : "Today's queue"}
              </p>
              <p className="text-3xl font-bold tracking-tight text-white mt-1.5 tabular-nums">
                {dailySummary.tomorrowPriorities.length}
              </p>
              <p className="text-xs text-emerald-100/80 mt-0.5">
                {language === 'ta'
                  ? 'கவனம் தேவைப்படும் பொருட்கள்'
                  : 'actions waiting in your store queue'}
              </p>
            </div>

            <div className="space-y-2">
              {dailySummary.tomorrowPriorities.length === 0 ? (
                <div className="rounded-lg bg-white/[0.07] border border-white/10 px-3 py-3 text-xs text-emerald-100">
                  All products are stocked and up to date.
                </div>
              ) : (
                dailySummary.tomorrowPriorities.slice(0, 4).map((prio) => (
                  <div
                    key={prio.id}
                    className="rounded-lg bg-white/[0.07] border border-white/10 px-3 py-2.5 flex items-start gap-2.5"
                  >
                    {prio.type === 'EXPIRY' ? (
                      <Calendar className="w-4 h-4 text-emerald-200 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-emerald-200 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-white truncate">
                        {language === 'ta' ? prio.tamil_title : prio.title}
                      </p>
                      <p className="text-[11px] text-emerald-200/75 mt-0.5">
                        {prio.severity === 'HIGH' ? 'High priority' : 'Restock recommended'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-4 mt-4 space-y-2">
            <Link
              href="/notifications"
              className="w-full h-9 rounded-lg bg-white hover:bg-emerald-50 text-[#0B4F3A] text-xs font-semibold flex items-center justify-center transition-colors"
            >
              {language === 'ta' ? 'பட்டியலைப் பார்க்க' : 'Review action queue'}
            </Link>
            <button
              onClick={() => setVoiceModalOpen(true)}
              className="w-full h-8 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>{language === 'ta' ? 'குரல் மூலம் பதிவு செய்' : 'Update via Voice'}</span>
            </button>
          </div>
        </Card>
      </div>

      {/* 5. Bottom Row: Recent Activity Table (2/3) + Top Products (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Activity Table */}
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-900">
              {language === 'ta' ? 'சமீபத்திய செயல்பாடுகள்' : 'Recent activity'}
            </h2>
            <Link
              href="/sales"
              className="text-xs font-medium text-[#0E7C5B] hover:underline inline-flex items-center gap-1"
            >
              <span>{language === 'ta' ? 'அனைத்தும்' : 'View all'}</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                  <th className="pb-2.5 pr-3">#</th>
                  <th className="pb-2.5 pr-3">Product</th>
                  <th className="pb-2.5 pr-3">Time</th>
                  <th className="pb-2.5 pr-3">Type</th>
                  <th className="pb-2.5 pr-3 text-right">Qty</th>
                  <th className="pb-2.5 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-[13px]">
                {transactions.slice(0, 5).map((tx, idx) => {
                  const isStockIn = tx.type === 'IN';
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 pr-3 text-slate-400 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                              isStockIn
                                ? 'bg-sky-50 text-sky-600'
                                : 'bg-emerald-50 text-[#0E7C5B]'
                            }`}
                          >
                            {isStockIn ? (
                              <ArrowDownRight className="w-3.5 h-3.5" />
                            ) : (
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            )}
                          </span>
                          <span className="font-medium text-slate-900 truncate max-w-[160px] sm:max-w-[220px]">
                            {tx.product_name}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-slate-500 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1" suppressHydrationWarning>
                          <Clock className="w-3 h-3 text-slate-400" />
                          {new Date(tx.created_at).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                            isStockIn
                              ? 'bg-sky-50 text-sky-700 border-sky-200/70'
                              : 'bg-emerald-50 text-[#0E7C5B] border-emerald-200/70'
                          }`}
                        >
                          {isStockIn ? 'Stock In' : 'Sale'}
                          {tx.source === 'VOICE' ? ' · Voice' : ''}
                        </span>
                      </td>
                      <td
                        className={`py-2.5 pr-3 text-right font-semibold tabular-nums whitespace-nowrap ${
                          isStockIn ? 'text-sky-600' : 'text-[#0E7C5B]'
                        }`}
                      >
                        {isStockIn ? `+${tx.quantity}` : `-${tx.quantity}`}
                      </td>
                      <td className="py-2.5 text-right text-slate-500 tabular-nums whitespace-nowrap">
                        {tx.balance_after}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Top Products */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-900">
              {language === 'ta' ? 'முக்கிய பொருட்கள்' : 'Top products'}
            </h2>
            <Link
              href="/inventory"
              className="text-xs font-medium text-[#0E7C5B] hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="space-y-2.5">
            {topProducts.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50/70 border border-slate-100"
              >
                <div className="flex items-center gap-2.5 min-w-0 pr-2">
                  <div className="w-7 h-7 rounded-md bg-white border border-slate-200/80 flex items-center justify-center text-slate-500 shrink-0">
                    {dailySummary.topSellingProducts.length > 0 ? (
                      <ShoppingCart className="w-3.5 h-3.5 text-[#0E7C5B]" />
                    ) : (
                      <Package className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-slate-400">{item.subtitle}</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-900 tabular-nums shrink-0">
                  ₹{item.amount}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
