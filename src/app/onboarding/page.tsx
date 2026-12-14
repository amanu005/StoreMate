'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Store, User, Building2, CheckCircle2, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { useStoreMate } from '@/lib/store';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import confetti from 'canvas-confetti';

export default function OnboardingPage() {
  const router = useRouter();
  const { updateShop, updateProfile, language } = useStoreMate();

  const [step, setStep] = useState(1);
  const [shopName, setShopName] = useState('Murugan Stores');
  const [ownerName, setOwnerName] = useState('Karthik Raja');
  const [businessType, setBusinessType] = useState('Kirana & Provision Store');

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      // Complete onboarding
      updateShop({ name: shopName, business_type: businessType });
      updateProfile({ full_name: ownerName });
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
      router.push('/');
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-5">
        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Step {step} of 4</span>
            <span className="tabular-nums">{Math.round((step / 4) * 100)}% completed</span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0E7C5B] rounded-full transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* Step Card */}
        <Card className="p-6 space-y-5">
          {/* Step 1: Shop Name */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#0E7C5B] flex items-center justify-center">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  What is your shop&apos;s name?
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  உங்கள் கடையின் பெயர் என்ன? (e.g. Sri Murugan Stores)
                </p>
              </div>
              <Input
                label="Shop Name"
                placeholder="Enter your shop name"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                autoFocus
              />
            </div>
          )}

          {/* Step 2: Owner Name */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  What is your name?
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  கடை உரிமையாளர் பெயர் (Used for voice greetings)
                </p>
              </div>
              <Input
                label="Owner Name"
                placeholder="e.g. Karthik"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                autoFocus
              />
            </div>
          )}

          {/* Step 3: Business Type */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Select your business type
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  வணிக வகை தேர்வு செய்யவும்
                </p>
              </div>
              <Select
                label="Business Type"
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                options={[
                  { value: 'Kirana & Provision Store', label: 'Kirana & Provision Store (மளிகைக் கடை)' },
                  { value: 'Supermarket & Mini Mart', label: 'Supermarket & Mini Mart' },
                  { value: 'General Store', label: 'General Store (ஸ்டேஷனரி)' },
                  { value: 'Petty Shop & Tea Stall', label: 'Petty Shop & Tea Stall (பெட்டிக்கடை)' },
                ]}
              />
            </div>
          )}

          {/* Step 4: Ready to Start */}
          {step === 4 && (
            <div className="space-y-4 text-center py-2">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#0E7C5B] flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Everything is set
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Welcome, <strong className="text-slate-900">{ownerName}</strong>! Your shop <strong className="text-[#0E7C5B]">“{shopName}”</strong> is ready with Tamil voice controls.
                </p>
              </div>
              <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-lg text-xs text-[#0E7C5B] font-medium">
                Try speaking: “5 Coke sale panniten”
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-3.5 border-t border-slate-100">
            {step > 1 ? (
              <Button
                variant="outline"
                size="md"
                onClick={handleBack}
                leftIcon={<ArrowLeft className="w-4 h-4" />}
              >
                Back
              </Button>
            ) : <div />}

            <Button
              variant="primary"
              size="md"
              onClick={handleNext}
              rightIcon={step === 4 ? <CheckCircle2 className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            >
              {step === 4 ? 'Start using StoreMate' : 'Continue'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
