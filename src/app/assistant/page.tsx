'use client';

import React from 'react';
import { Sparkles, Mic, Volume2, ShieldCheck, Zap } from 'lucide-react';
import { useStoreMate } from '@/lib/store';
import { VoiceMicHero } from '@/components/voice/VoiceMicHero';
import { Card } from '@/components/ui/Card';

export default function VoiceAssistantPage() {
  const { language } = useStoreMate();

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Title & Subtitle */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {language === 'ta' ? 'குரல் உதவியாளர்' : 'Voice Assistant'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Speak naturally in Tamil or Tanglish (தமிழ் அல்லது Tanglish-ல் பேசவும்)
        </p>
      </div>

      {/* Main Interactive Voice Component */}
      <VoiceMicHero showChips={true} />

      {/* How it works feature grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
        <Card className="p-4 space-y-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Mic className="w-4 h-4" />
          </div>
          <h4 className="text-sm font-semibold text-slate-900">
            1. Speak Naturally
          </h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            No rigid syntax required. Say “20 kilo rice வந்திருக்கு” or “5 Coke sale panniten”.
          </p>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h4 className="text-sm font-semibold text-slate-900">
            2. Structured Preview
          </h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            AI interprets and shows a safety card. Database is only modified when you confirm.
          </p>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#0E7C5B] flex items-center justify-center">
            <Volume2 className="w-4 h-4" />
          </div>
          <h4 className="text-sm font-semibold text-slate-900">
            3. Voice Feedback
          </h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Instant spoken confirmation with updated stock balances after every action.
          </p>
        </Card>
      </div>
    </div>
  );
}
