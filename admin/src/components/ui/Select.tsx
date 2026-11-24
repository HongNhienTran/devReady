import React, { useState, useRef, useEffect, useId } from 'react';
import clsx from 'clsx';
import { ChevronDown, Check } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label: string;
  labelIcon?: React.ReactNode;
  triggerIcon?: React.ReactNode;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Accessible custom Select dropdown styled with the Ocean Blue admin design system.
 */
export const Select: React.FC<SelectProps> = ({
  label,
  labelIcon,
  triggerIcon,
  options,
  value,
  onChange,
  placeholder = 'Chọn...',
  required = false,
  error,
  disabled = false,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const labelId = useId();

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen) {
      const currentIndex = options.findIndex((opt) => opt.value === value);
      setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
    }
  }, [isOpen, options, value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
        } else if (highlightedIndex >= 0 && options[highlightedIndex]) {
          onChange(options[highlightedIndex].value);
          setIsOpen(false);
        }
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
        } else {
          setHighlightedIndex((prev) => (prev < options.length - 1 ? prev + 1 : 0));
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
        } else {
          setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : options.length - 1));
        }
        break;
      case 'Escape':
        setIsOpen(false);
        break;
      case 'Tab':
        setIsOpen(false);
        break;
      default:
        break;
    }
  };

  return (
    <div ref={containerRef} className={clsx('w-full relative', className)}>
      <label
        id={labelId}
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

      <button
        type="button"
        role="combobox"
        aria-labelledby={labelId}
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-required={required}
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={clsx(
          'w-full h-[45px] px-[14px] rounded-[10px] bg-[#FFFFFF] border text-[14.5px] flex items-center justify-between gap-2 text-left transition duration-150 outline-none cursor-pointer',
          'disabled:opacity-60 disabled:cursor-not-allowed',
          error
            ? 'border-[#DC4C4C] focus:border-[#DC4C4C] focus:ring-[3px] focus:ring-[#DC4C4C]/15'
            : isOpen
            ? 'border-[#1769AA] ring-[3px] ring-[#E8F2FC]'
            : 'border-[#D8E5F1] hover:border-[#1769AA]/60 focus:border-[#1769AA] focus:ring-[3px] focus:ring-[#E8F2FC]'
        )}
      >
        <span className="flex items-center gap-2.5 min-w-0 flex-1">
          {triggerIcon && (
            <span className="text-[#40566D] flex items-center shrink-0">
              {triggerIcon}
            </span>
          )}
          <span
            className={clsx(
              'truncate',
              selectedOption ? 'text-[#152B43] font-medium' : 'text-[#91A2B4]'
            )}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={clsx(
            'w-[18px] h-[18px] text-[#152B43] shrink-0 transition-transform duration-150',
            isOpen && 'rotate-180 text-[#1769AA]'
          )}
          strokeWidth={2}
        />
      </button>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          className="absolute z-30 left-0 right-0 mt-1.5 max-h-60 overflow-y-auto rounded-[10px] bg-[#FFFFFF] border border-[#D8E5F1] shadow-[0_10px_25px_rgba(13,71,122,0.12)] py-1.5"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isHighlighted = index === highlightedIndex;
            return (
              <li
                key={option.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={clsx(
                  'px-3.5 py-2.5 text-[14px] flex items-center justify-between gap-2 cursor-pointer transition-colors duration-100',
                  isSelected
                    ? 'bg-[#E8F2FC] text-[#0D477A] font-semibold'
                    : isHighlighted
                    ? 'bg-[#E8F2FC] text-[#152B43]'
                    : 'text-[#40566D] hover:bg-[#E8F2FC]'
                )}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && (
                  <Check className="w-4 h-4 text-[#1769AA] shrink-0" strokeWidth={2.2} />
                )}
              </li>
            );
          })}
        </ul>
      )}

      {error && (
        <p className="mt-1.5 text-xs font-medium text-[#DC4C4C]">{error}</p>
      )}
    </div>
  );
};
