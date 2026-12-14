'use client';

import React from 'react';
import { VoiceIntentResult, Product } from '@/types';
import { Button } from '@/components/ui/Button';
import { Check, X, ShoppingCart, Package } from 'lucide-react';

interface IntentConfirmationCardProps {
  intent: VoiceIntentResult;
  products: Product[];
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
  language?: 'ta' | 'en' | 'tanglish';
}

export function IntentConfirmationCard({
  intent,
  products,
  onConfirm,
  onCancel,
  isLoading = false,
  language = 'tanglish',
}: IntentConfirmationCardProps) {
  const matchedProduct = intent.matched_product_id
    ? products.find((p) => p.id === intent.matched_product_id)
    : products.find((p) => p.name.toLowerCase().includes(intent.product.toLowerCase()));

  const currentQty = matchedProduct ? matchedProduct.quantity : null;
  let newQty = currentQty;
  if (currentQty !== null) {
    if (intent.action === 'ADD_STOCK') newQty = currentQty + intent.quantity;
    if (intent.action === 'RECORD_SALE') newQty = Math.max(0, currentQty - intent.quantity);
  }

  const isSale = intent.action === 'RECORD_SALE';
  const isAdd = intent.action === 'ADD_STOCK';
  const actionName = isSale ? 'Sale' : isAdd ? 'Stock In' : 'Action';
  const actionNameTamil = isSale ? 'விற்பனை' : isAdd ? 'சரக்கு வரவு' : 'செயல்பாடு';

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4 max-w-lg mx-auto text-left">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          I understood
        </span>
        <span className="text-xs font-medium text-slate-500">
          {language === 'ta' ? 'புரிந்துகொண்டது' : 'Ready to confirm'}
        </span>
      </div>

      <div className="bg-slate-50/80 rounded-lg p-4 border border-slate-200/70 space-y-3">
        <div className="flex items-center gap-2">
          <div
            className={`w-6 h-6 rounded-md flex items-center justify-center ${
              isSale ? 'bg-emerald-100 text-[#0E7C5B]' : 'bg-sky-100 text-sky-700'
            }`}
          >
            {isSale ? <ShoppingCart className="w-3.5 h-3.5" /> : <Package className="w-3.5 h-3.5" />}
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {actionName} {language === 'ta' && `(${actionNameTamil})`}
          </span>
        </div>

        <div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
            {intent.product} <span className="text-slate-400 font-normal">·</span>{' '}
            <span className={isSale ? 'text-[#0E7C5B]' : 'text-sky-700'}>
              {intent.quantity} {intent.unit || 'units'}
            </span>
          </h3>
          {matchedProduct?.tamil_name && (
            <p className="text-xs text-slate-500 mt-0.5">{matchedProduct.tamil_name}</p>
          )}
        </div>

        {isSale && intent.total_price ? (
          <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Total Amount: ₹{intent.unit_price} × {intent.quantity}
            </span>
            <strong className="text-slate-900 text-sm font-bold tabular-nums">
              ₹{intent.total_price}
            </strong>
          </div>
        ) : null}

        {currentQty !== null && newQty !== null && (
          <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs text-slate-500">
            <span>
              Current Stock: {currentQty} {intent.unit}
            </span>
            <div className="flex items-center gap-1 font-semibold text-slate-800 tabular-nums">
              <span>New:</span>
              <span
                className={
                  newQty <= (matchedProduct?.minimum_quantity || 0)
                    ? 'text-amber-600'
                    : 'text-[#0E7C5B]'
                }
              >
                {newQty} {intent.unit}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Button
          variant="outline"
          size="md"
          onClick={onCancel}
          disabled={isLoading}
          leftIcon={<X className="w-4 h-4" />}
        >
          {language === 'ta' ? 'ரத்து' : 'Cancel'}
        </Button>
        <Button
          variant="primary"
          size="md"
          onClick={onConfirm}
          isLoading={isLoading}
          leftIcon={<Check className="w-4 h-4" />}
        >
          {language === 'ta' ? 'உறுதி செய்' : 'Confirm'}
        </Button>
      </div>
    </div>
  );
}
