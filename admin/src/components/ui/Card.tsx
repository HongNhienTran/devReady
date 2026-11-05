import React from 'react';
import clsx from 'clsx';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  hoverEffect = false,
  ...props
}) => {
  return (
    <div
      className={clsx(
        'rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm transition-all duration-300',
        hoverEffect && 'hover:shadow-md hover:border-brand-500/30 dark:hover:border-brand-500/30',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
