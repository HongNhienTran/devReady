import React from 'react';
import clsx from 'clsx';

interface FormSectionProps {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

/**
 * Reusable section card for admin forms with Ocean Blue header and Warm Yellow left accent.
 */
export const FormSection: React.FC<FormSectionProps> = ({
  title,
  icon,
  children,
  className,
  bodyClassName,
}) => {
  return (
    <section
      className={clsx(
        'bg-[#FFFFFF] border border-[#D8E5F1] rounded-[14px] shadow-[0_2px_10px_rgba(23,105,170,0.05)] overflow-hidden',
        className
      )}
    >
      <div className="relative flex items-center gap-3 bg-[#EAF3FB] border-b border-[#D8E5F1] px-5 sm:px-6 py-[15px]">
        <span
          aria-hidden="true"
          className="absolute left-0 top-0 bottom-0 w-[6px] bg-[#F2BD38]"
        />
        {icon && (
          <span className="text-[#1769AA] flex items-center justify-center shrink-0">
            {icon}
          </span>
        )}
        <h2 className="text-[19px] font-bold text-[#152B43] leading-snug">
          {title}
        </h2>
      </div>

      <div className={clsx('p-[22px] sm:p-6', bodyClassName)}>{children}</div>
    </section>
  );
};
