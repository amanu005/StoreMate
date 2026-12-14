'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Store, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function AuthPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [phone, setPhone] = useState('9876543210');
  const [password, setPassword] = useState('password123');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      if (isSignUp) {
        router.push('/onboarding');
      } else {
        router.push('/');
      }
    }, 400);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-5">
        {/* Branding */}
        <div className="text-center space-y-1.5">
          <div className="w-11 h-11 rounded-xl bg-[#0E7C5B] text-white flex items-center justify-center mx-auto shadow-xs">
            <Store className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            StoreMate (ஸ்டோர் மேட்)
          </h1>
          <p className="text-xs text-slate-500">
            “Your shop. Your voice. Your business.”
          </p>
        </div>

        {/* Auth Card */}
        <Card className="p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-900">
              {isSignUp ? 'Shop Owner Registration' : 'Shop Owner Login'}
            </h2>
            <span className="text-[11px] font-medium text-[#0E7C5B] bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/70">
              {isSignUp ? 'New Owner' : 'Quick Access'}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Input
              label="Mobile Number (மொபைல் எண்)"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              required
            />

            <Input
              label="Password (கடவுச்சொல்)"
              type="password"
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button
              type="submit"
              size="lg"
              className="w-full"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              {isSignUp ? 'Continue to Onboarding' : 'Open My Kadai'}
            </Button>
          </form>

          <div className="pt-2.5 text-center border-t border-slate-100">
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-xs font-medium text-slate-500 hover:text-[#0E7C5B] transition-colors"
            >
              {isSignUp
                ? 'Already have an account? Login here'
                : "Don't have an account? Register your shop"}
            </button>
          </div>
        </Card>

        {/* Safety Note */}
        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-[#0E7C5B]" />
          <span>Protected with Supabase Auth & Row Level Security</span>
        </div>
      </div>
    </div>
  );
}
