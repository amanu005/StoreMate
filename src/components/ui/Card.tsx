'use client';

import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'flat' | 'outline' | 'hero' | 'highlight';
}

export function Card({
  children,
  className,
  variant = 'default',
  ...props
}: CardProps) {
  const baseStyles = 'rounded-xl transition-colors duration-150';

  const variants = {
    default: 'bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]',
    flat: 'bg-slate-50/70 border border-slate-200/70',
    outline: 'bg-white border border-slate-200',
    hero: 'bg-[#0B4F3A] text-white border border-emerald-950/20 shadow-sm',
    highlight: 'bg-emerald-50/70 border border-emerald-200/80',
  };

  return (
    <div className={twMerge(clsx(baseStyles, variants[variant], className))} {...props}>
      {children}
    </div>
  );
}
