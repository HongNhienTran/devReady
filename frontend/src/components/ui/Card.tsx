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
          'glass-panel rounded-2xl p-6 transition-all duration-300',
          hoverEffect && 'hover:translate-y-[-4px] hover:shadow-xl hover:shadow-brand-500/10 hover:border-brand-500/40',
          glow && 'relative overflow-hidden before:absolute before:inset-0 before:bg-gradient-to-r before:from-brand-500/10 before:to-devie-purple/10 before:pointer-events-none',
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  );
};
