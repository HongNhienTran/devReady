import React, { useId } from 'react';
import clsx from 'clsx';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  labelIcon?: React.ReactNode;
  required?: boolean;
  error?: string;
  maxLength?: number;
  showCount?: boolean;
  value: string;
}

/**
 * Reusable Textarea component with Ocean Blue styling and optional character counter.
 */
export const Textarea: React.FC<TextareaProps> = ({
  label,
  labelIcon,
  required = false,
  error,
  maxLength,
  showCount = false,
  value,
  className,
  ...props
}) => {
  const textareaId = useId();

  return (
    <div className="w-full">
      <label
        htmlFor={textareaId}
        className="flex items-center gap-2 text-[14px] font-semibold text-[#152B43] mb-2"
      >
        {labelIcon && (
          <span className="text-[#1769AA] flex items-center shrink-0">{labelIcon}</span>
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

      <div className="relative">
        <textarea
          id={textareaId}
          value={value}
          maxLength={maxLength}
          aria-required={required}
          className={clsx(
            'w-full px-[14px] py-3 rounded-[10px] bg-[#FFFFFF] border text-[14.5px] text-[#152B43] placeholder:text-[#91A2B4] outline-none transition duration-150 resize-y',
            showCount && 'pb-7',
            error
              ? 'border-[#DC4C4C] focus:border-[#DC4C4C] focus:ring-[3px] focus:ring-[#DC4C4C]/15'
              : 'border-[#D8E5F1] hover:border-[#1769AA]/60 focus:border-[#1769AA] focus:ring-[3px] focus:ring-[#E8F2FC]',
            className
          )}
          {...props}
        />

        {showCount && (
          <span className="pointer-events-none absolute right-3.5 bottom-2 text-xs font-medium text-[#91A2B4] tabular-nums">
            {value.length}
            {maxLength ? ` / ${maxLength}` : ''}
          </span>
        )}
      </div>

      {error && (
        <p className="mt-1.5 text-xs font-medium text-[#DC4C4C]">{error}</p>
      )}
    </div>
  );
};

