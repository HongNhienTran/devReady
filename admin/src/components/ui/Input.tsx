import React from 'react';
import clsx from 'clsx';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  labelIcon?: React.ReactNode;
  required?: boolean;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  variant?: 'default' | 'ocean';
}

export const Input: React.FC<InputProps> = ({
  label,
  labelIcon,
  required = false,
  error,
  leftIcon,
  rightIcon,
  variant = 'default',
  className,
  ...props
}) => {
  const isOcean = variant === 'ocean';

  return (
    <div className={clsx('w-full', isOcean ? '' : 'space-y-1.5')}>
      {label && (
        <label
          className={clsx(
            'flex items-center gap-2',
            isOcean
              ? 'text-[14px] font-semibold text-[#152B43] mb-2'
              : 'text-xs font-semibold text-slate-700 dark:text-slate-300'
          )}
        >
          {labelIcon && (
            <span className={clsx('flex items-center shrink-0', isOcean ? 'text-[#1769AA]' : '')}>
              {labelIcon}
            </span>
          )}
          <span>
            {label}
            {required && (
              <span className="text-[#DC4C4C] ml-1" aria-hidden="true">
                *
              </span>
            )}
          </span>
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <div
            className={clsx(
              'absolute left-3.5 pointer-events-none',
              isOcean ? 'text-[#91A2B4]' : 'text-slate-400'
            )}
          >
            {leftIcon}
          </div>
        )}
        <input
          className={clsx(
            isOcean
              ? 'w-full h-[45px] px-[14px] rounded-[10px] bg-[#FFFFFF] border-[1.5px] text-[#152B43] text-[14.5px] placeholder:text-[#8296AA] outline-none transition duration-150'
              : 'w-full h-11 px-3.5 rounded-xl bg-white dark:bg-slate-800/90 border text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition shadow-2xs',
            leftIcon && 'pl-10',
            rightIcon && 'pr-10',
            error
              ? isOcean
                ? 'border-[#DC4C4C] focus:border-[#DC4C4C] focus:ring-[3px] focus:ring-[#DC4C4C]/15'
                : 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
              : isOcean
              ? 'border-[#8CB3D4] hover:border-[#1769AA] focus:border-[#1769AA] focus:ring-[3px] focus:ring-[#1769AA]/15'
              : 'border-slate-300 dark:border-slate-700',
            className
          )}
          {...props}
        />
        {rightIcon && (
          <div
            className={clsx(
              'absolute right-3.5 flex items-center',
              isOcean ? 'text-[#40566D]' : 'text-slate-400'
            )}
          >
            {rightIcon}
          </div>
        )}
      </div>
      {error && (
        <p className={clsx('text-xs font-medium', isOcean ? 'mt-1.5 text-[#DC4C4C]' : 'text-rose-500')}>
          {error}
        </p>
      )}
    </div>
  );
};
