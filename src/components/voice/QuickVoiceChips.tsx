'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';

interface QuickVoiceChipsProps {
  onSelectPrompt: (promptText: string) => void;
  language?: 'ta' | 'en' | 'tanglish';
}

const SAMPLE_PROMPTS = [
  {
    text: '20 packets Maggi வந்திருக்கு',
    tamil: 'மேகி சரக்கு வரவு',
    action: 'ADD_STOCK',
    tag: 'Stock In',
  },
  {
    text: '5 Coke sale panniten',
    tamil: 'கோக் விற்பனை',
    action: 'RECORD_SALE',
    tag: 'Sale',
  },
  {
    text: 'Coke konjam sale panniten',
    tamil: 'அளவு விடுபட்டது (Clarification)',
    action: 'NEED_CLARIFICATION',
    tag: 'Ask Qty',
  },
  {
    text: 'Coke stock evlo irukku?',
    tamil: 'கோக் இருப்பு சோதனை',
    action: 'CHECK_STOCK',
    tag: 'Check',
  },
  {
    text: 'Fast moving stock எது?',
    tamil: 'அதிக விற்பனை பொருட்கள்',
    action: 'FAST_MOVING_REPORT',
    tag: 'Fast Moving',
  },
  {
    text: 'Poor selling stock எது?',
    tamil: 'தேங்கிய மந்தமான இருப்பு',
    action: 'SLOW_MOVING_REPORT',
    tag: 'Slow Moving',
  },
  {
    text: 'Expiry date என்ன?',
    tamil: 'காலாவதியாகும் பொருட்கள்',
    action: 'EXPIRY_REPORT',
    tag: 'Expiry',
  },
  {
    text: 'எந்த stock குறைவா இருக்கு?',
    tamil: 'குறைந்த இருப்பு பட்டியல்',
    action: 'LOW_STOCK_REPORT',
    tag: 'Low Stock',
  },
];

export function QuickVoiceChips({ onSelectPrompt }: QuickVoiceChipsProps) {
  return (
    <div className="space-y-2.5 max-w-2xl mx-auto">
      <div className="flex items-center justify-center sm:justify-start gap-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
        <Sparkles className="w-3.5 h-3.5 text-[#0E7C5B]" />
        <span>Try natural voice or typed commands:</span>
      </div>
      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
        {SAMPLE_PROMPTS.map((item, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPrompt(item.text)}
            className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50/70 border border-slate-200/80 hover:border-emerald-300 text-xs font-medium text-slate-700 hover:text-slate-900 transition-colors text-left"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            <span>“{item.text}”</span>
            <span className="text-[10px] font-medium text-slate-500 bg-slate-100 group-hover:bg-emerald-100/80 group-hover:text-[#0E7C5B] px-1.5 py-0.5 rounded">
              {item.tag}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
