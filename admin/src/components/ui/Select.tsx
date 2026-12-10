import React, { useState, useRef, useEffect, useId, useCallback } from 'react';
import { createPortal } from 'react-dom';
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

interface DropdownPosition {
  top: number;
  left: number;
  width: number;
}

/**
 * Accessible custom Select dropdown with high-contrast 2px Ocean Blue borders and Portal menu.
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
  const [dropdownPos, setDropdownPos] = useState<DropdownPosition>({
    top: 0,
    left: 0,
    width: 0,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();
  const labelId = useId();

  const selectedOption = options.find((opt) => opt.value === value);

  const updatePosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    if (!triggerEl) return;
    const rect = triggerEl.getBoundingClientRect();
    const estimatedHeight = Math.min(options.length * 42 + 12, 256);
    const spaceBelow = window.innerHeight - rect.bottom;
    const shouldOpenUpward = spaceBelow < estimatedHeight + 12 && rect.top > estimatedHeight + 12;

    setDropdownPos({
      top: shouldOpenUpward ? rect.top - estimatedHeight - 6 : rect.bottom + 6,
      left: rect.left,
      width: rect.width,
    });
  }, [options.length]);

  useEffect(() => {
    if (!isOpen) return;

    updatePosition();

    const handlePointerDownOutside = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        containerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleViewportChange = () => {
      updatePosition();
    };

    document.addEventListener('pointerdown', handlePointerDownOutside, true);
    window.addEventListener('scroll', handleViewportChange, true);
    window.addEventListener('resize', handleViewportChange);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDownOutside, true);
      window.removeEventListener('scroll', handleViewportChange, true);
      window.removeEventListener('resize', handleViewportChange);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (isOpen) {
      const currentIndex = options.findIndex((opt) => opt.value === value);
      setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
    }
  }, [isOpen, options, value]);

  const handleToggle = () => {
    if (disabled) return;
    if (!isOpen) {
      updatePosition();
    }
    setIsOpen((prev) => !prev);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (!isOpen) {
          updatePosition();
          setIsOpen(true);
        } else if (highlightedIndex >= 0 && options[highlightedIndex]) {
          onChange(options[highlightedIndex].value);
          setIsOpen(false);
        }
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) {
          updatePosition();
          setIsOpen(true);
        } else {
          setHighlightedIndex((prev) => (prev < options.length - 1 ? prev + 1 : 0));
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!isOpen) {
          updatePosition();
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
        onClick={() => !disabled && triggerRef.current?.focus()}
        className="flex items-center gap-2 text-[14px] font-semibold text-[#152B43] mb-2 cursor-pointer"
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
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-labelledby={labelId}
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-required={required}
        disabled={disabled}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        className={clsx(
          'w-full h-[45px] px-[14px] rounded-[10px] bg-[#FFFFFF] border-[1.5px] text-[14.5px] flex items-center justify-between gap-2 text-left transition duration-150 outline-none cursor-pointer',
          'disabled:opacity-60 disabled:cursor-not-allowed',
          error
            ? 'border-[#DC4C4C] focus:border-[#DC4C4C] focus:ring-[3px] focus:ring-[#DC4C4C]/15'
            : isOpen
            ? 'border-[#1769AA] bg-[#FBFDFF] ring-[3px] ring-[#1769AA]/15'
            : selectedOption
            ? 'border-[#6D9DC5] hover:border-[#1769AA] focus:border-[#1769AA] focus:ring-[3px] focus:ring-[#1769AA]/15'
            : 'border-[#8CB3D4] hover:border-[#1769AA] hover:bg-[#FBFDFF] focus:border-[#1769AA] focus:ring-[3px] focus:ring-[#1769AA]/15'
        )}
      >
        <span className="flex items-center gap-2.5 min-w-0 flex-1">
          {triggerIcon && (
            <span
              className={clsx(
                'flex items-center shrink-0',
                selectedOption ? 'text-[#1769AA]' : 'text-[#5A7188]'
              )}
            >
              {triggerIcon}
            </span>
          )}
          <span
            className={clsx(
              'truncate',
              selectedOption ? 'text-[#152B43] font-medium' : 'text-[#8296AA]'
            )}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={clsx(
            'w-[18px] h-[18px] text-[#40566D] shrink-0 transition-transform duration-150',
            isOpen && 'rotate-180 text-[#1769AA]'
          )}
          strokeWidth={2}
        />
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <ul
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={labelId}
            style={{
              position: 'fixed',
              top: `${dropdownPos.top}px`,
              left: `${dropdownPos.left}px`,
              width: `${dropdownPos.width}px`,
            }}
            className="z-[9999] max-h-[256px] overflow-y-auto rounded-[10px] bg-[#FFFFFF] border-[1.5px] border-[#7AA6CC] divide-y divide-[#EEF5FB] shadow-[0_12px_28px_rgba(13,71,122,0.16)] py-1"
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
                      ? 'bg-[#E8F2FC] text-[#0D477A] font-bold'
                      : isHighlighted
                      ? 'bg-[#E8F2FC] text-[#152B43] font-medium'
                      : 'text-[#152B43] hover:bg-[#E8F2FC]'
                  )}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && (
                    <Check className="w-4 h-4 text-[#1769AA] shrink-0" strokeWidth={2.5} />
                  )}
                </li>
              );
            })}
          </ul>,
          document.body
        )}

      {error && (
        <p className="mt-1.5 text-xs font-semibold text-[#DC4C4C]">{error}</p>
      )}
    </div>
  );
};
