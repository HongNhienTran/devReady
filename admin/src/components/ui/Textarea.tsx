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
 * Reusable Textarea component with high-contrast 2px Ocean Blue border and character counter.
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
            'w-full px-[14px] py-3 rounded-[10px] bg-[#FFFFFF] border-[1.5px] text-[14.5px] text-[#152B43] placeholder:text-[#8296AA] outline-none transition duration-150 resize-y',
            showCount && 'pb-7',
            error
              ? 'border-[#DC4C4C] focus:border-[#DC4C4C] focus:ring-[3px] focus:ring-[#DC4C4C]/15'
              : value
              ? 'border-[#6D9DC5] hover:border-[#1769AA] focus:border-[#1769AA] focus:ring-[3px] focus:ring-[#1769AA]/15'
              : 'border-[#8CB3D4] hover:border-[#1769AA] focus:border-[#1769AA] focus:ring-[3px] focus:ring-[#1769AA]/15',
            className
          )}
          {...props}
        />

        {showCount && (
          <span className="pointer-events-none absolute right-3.5 bottom-2 text-xs font-medium text-[#6E859C] tabular-nums">
            {value.length}
            {maxLength ? ` / ${maxLength}` : ''}
          </span>
        )}
      </div>

      {error && (
        <p className="mt-1.5 text-xs font-semibold text-[#DC4C4C]">{error}</p>
      )}
    </div>
  );
};
