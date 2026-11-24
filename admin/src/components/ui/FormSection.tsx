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
 * High-contrast SaaS section card with bold 2px Ocean Blue frame and Warm Yellow header accent.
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
        'bg-[#FFFFFF] border-[1.5px] border-[#84AED1] rounded-[14px] shadow-[0_4px_14px_rgba(23,105,170,0.06)] overflow-visible',
        className
      )}
    >
      <div className="relative flex items-center gap-3 bg-[#EAF3FB] border-b-[1.5px] border-[#96BADA] px-5 sm:px-6 py-[15px] rounded-t-[12.5px] overflow-hidden">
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
