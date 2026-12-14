'use client';

import React, { useState } from 'react';
import { 
  Bell, 
  CheckCheck, 
  AlertTriangle, 
  Sparkles, 
  Package, 
  TrendingUp, 
  Clock, 
  Trash2, 
  Check,
  Plus
} from 'lucide-react';
import { useStoreMate } from '@/lib/store';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function NotificationsPage() {
  const { 
    notifications, 
    markNotificationAsRead, 
    markAllNotificationsAsRead, 
    clearNotification, 
    addStock, 
    products, 
    language 
  } = useStoreMate();

  const [activeFilter, setActiveFilter] = useState<'ALL' | 'UNREAD' | 'LOW_STOCK'>('ALL');
  const [restockedMap, setRestockedMap] = useState<Record<string, boolean>>({});

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === 'UNREAD') return !n.is_read;
    if (activeFilter === 'LOW_STOCK') return n.type === 'LOW_STOCK' || n.type === 'CRITICAL_STOCK';
    return true;
  });

  const handleRestockFromNotif = async (notifId: string, productId?: string) => {
    if (!productId) return;
    await addStock(productId, 10, 'MANUAL', 'Restocked from Low-Stock Alert');
    markNotificationAsRead(notifId);
    setRestockedMap((prev) => ({ ...prev, [notifId]: true }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {language === 'ta' ? 'செயல் பட்டியல் & அறிவிப்புகள்' : 'Action Queue & Alerts'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {notifications.filter((n) => !n.is_read).length} unread alerts requiring attention
          </p>
        </div>

        <Button
          variant="outline"
          size="md"
          onClick={markAllNotificationsAsRead}
          leftIcon={<CheckCheck className="w-4 h-4 text-[#0E7C5B]" />}
        >
          {language === 'ta' ? 'அனைத்தும் படித்ததாகக் குறிக்கவும்' : 'Mark all read'}
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setActiveFilter('ALL')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            activeFilter === 'ALL'
              ? 'bg-[#0E7C5B] text-white'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setActiveFilter('UNREAD')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            activeFilter === 'UNREAD'
              ? 'bg-[#0E7C5B] text-white'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80'
          }`}
        >
          Unread ({notifications.filter((n) => !n.is_read).length})
        </button>
        <button
          onClick={() => setActiveFilter('LOW_STOCK')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            activeFilter === 'LOW_STOCK'
              ? 'bg-[#0E7C5B] text-white'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80'
          }`}
        >
          Low Stock ({notifications.filter((n) => n.type === 'LOW_STOCK' || n.type === 'CRITICAL_STOCK').length})
        </button>
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <Card className="p-10 text-center text-slate-400 space-y-2.5">
          <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center mx-auto text-slate-500">
            <Bell className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-700">No notifications in this filter</p>
          <p className="text-xs text-slate-400">All alerts have been reviewed or resolved.</p>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {filteredNotifications.map((notif) => {
            const isLowStock = notif.type === 'LOW_STOCK' || notif.type === 'CRITICAL_STOCK';
            const isCritical = notif.type === 'CRITICAL_STOCK';
            const isRestocked = Boolean(restockedMap[notif.id]);

            return (
              <Card
                key={notif.id}
                className={`p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  !notif.is_read ? 'border-l-4 border-l-[#0E7C5B] bg-white' : 'bg-slate-50/70 border-slate-200/70'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      isCritical
                        ? 'bg-rose-50 text-rose-600 border border-rose-200/70'
                        : isLowStock
                        ? 'bg-amber-50 text-amber-700 border border-amber-200/70'
                        : 'bg-indigo-50 text-indigo-600 border border-indigo-200/70'
                    }`}
                  >
                    {isLowStock ? <AlertTriangle className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold text-slate-900 leading-snug">
                        {notif.title}
                      </h4>
                      {!notif.is_read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0E7C5B]" />
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {notif.message}
                    </p>

                    {language === 'ta' && notif.tamil_message && (
                      <p className="text-xs font-medium text-[#0E7C5B] bg-emerald-50/70 px-2.5 py-1 rounded-md">
                        {notif.tamil_message}
                      </p>
                    )}

                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400 pt-0.5">
                      <Clock className="w-3 h-3" />
                      <span suppressHydrationWarning>
                        {new Date(notif.created_at).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right action controls */}
                <div className="flex items-center gap-2 sm:self-center shrink-0 pl-12 sm:pl-0">
                  {isLowStock && notif.product_id && (
                    <Button
                      size="sm"
                      variant={isRestocked ? 'secondary' : 'primary'}
                      disabled={isRestocked}
                      onClick={() => handleRestockFromNotif(notif.id, notif.product_id)}
                      leftIcon={isRestocked ? <Check className="w-3.5 h-3.5 text-[#0E7C5B]" /> : <Plus className="w-3.5 h-3.5" />}
                      className="whitespace-nowrap"
                    >
                      {isRestocked ? 'Restocked (+10)' : '+10 Restock'}
                    </Button>
                  )}

                  {!notif.is_read && (
                    <button
                      onClick={() => markNotificationAsRead(notif.id)}
                      className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200/80 text-slate-500 hover:text-[#0E7C5B] hover:border-emerald-300 hover:bg-emerald-50/60 rounded-lg transition-colors"
                      title="Mark as read"
                      aria-label="Mark as read"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={() => clearNotification(notif.id)}
                    className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200/80 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Delete notification"
                    aria-label="Delete notification"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
