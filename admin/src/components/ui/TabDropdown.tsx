import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, LucideIcon } from 'lucide-react';
import clsx from 'clsx';

export interface TabDropdownItem<T extends string> {
  id: T;
  label: string;
  icon?: LucideIcon;
  count?: number;
  description?: string;
}

interface TabDropdownProps<T extends string> {
  items: TabDropdownItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  className?: string;
}

/**
 * Dropdown menu chọn tab con gọn gàng, tối giản.
 */
export function TabDropdown<T extends string>({
  items,
  activeId,
  onChange,
  className,
}: TabDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeItem = items.find((item) => item.id === activeId) || items[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  if (!activeItem) return null;

  return (
    <div ref={containerRef} className={clsx('relative inline-block', className)}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={clsx(
          'inline-flex items-center gap-2.5 h-10 px-4 rounded-xl bg-white border border-b-[2px] text-sm font-bold transition-all cursor-pointer shadow-2xs',
          isOpen
            ? 'border-blue-500 ring-2 ring-blue-500/15 text-slate-900'
            : 'border-slate-200 border-b-slate-300/90 hover:border-slate-300 text-slate-900 hover:bg-slate-50/70'
        )}
      >
        <span className="whitespace-nowrap">{activeItem.label}</span>
        {activeItem.count !== undefined && (
          <span className="rounded-full px-2 py-0.5 text-[11px] font-bold bg-slate-100 text-slate-700">
            {activeItem.count}
          </span>
        )}
        <ChevronDown
          className={clsx(
            'w-4 h-4 text-slate-500 transition-transform duration-200 shrink-0',
            isOpen && 'rotate-180 text-blue-600'
          )}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 top-full mt-2 min-w-[250px] rounded-2xl bg-white border border-slate-200/95 shadow-xl shadow-slate-900/10 p-1.5 z-30 animate-fadeIn"
        >
          {items.map((item) => {
            const isSelected = item.id === activeId;

            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(item.id);
                  setIsOpen(false);
                }}
                className={clsx(
                  'w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer',
                  isSelected
                    ? 'bg-blue-50 text-blue-700 font-bold'
                    : 'text-slate-700 font-semibold hover:bg-slate-50 hover:text-slate-900'
                )}
              >
                <span className="text-sm truncate">{item.label}</span>

                <div className="flex items-center gap-2 shrink-0">
                  {item.count !== undefined && (
                    <span
                      className={clsx(
                        'rounded-full px-2 py-0.5 text-[11px] font-bold',
                        isSelected ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                      )}
                    >
                      {item.count}
                    </span>
                  )}
                  {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
