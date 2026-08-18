import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
  glow?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  hoverEffect = false,
  glow = false,
  ...props
}) => {
  return (
    <div
      className={twMerge(
        clsx(
          'bg-white dark:bg-[#0f172a]/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-all duration-300 shadow-sm',
          hoverEffect && 'hover:translate-y-[-3px] hover:shadow-md hover:border-brand-500/40 dark:hover:border-brand-500/40',
          glow && 'relative overflow-hidden before:absolute before:inset-0 before:bg-gradient-to-r before:from-brand-500/5 before:to-amber-500/5 before:pointer-events-none',
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  );
};
