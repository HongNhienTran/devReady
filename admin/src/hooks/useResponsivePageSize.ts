import { useState, useEffect } from 'react';

interface ResponsivePageSizeOptions {
  /** Estimated height (px) of a single row/item in the list */
  rowHeight?: number;
  /** Vertical space (px) reserved for topbar, filters, table header, pagination footer, and padding */
  reservedHeight?: number;
  /** Minimum items per page on compact viewports */
  min?: number;
  /** Maximum items per page on large viewports */
  max?: number;
}

function computePageSize({
  rowHeight = 64,
  reservedHeight = 360,
  min = 4,
  max = 14,
}: ResponsivePageSizeOptions): number {
  if (typeof window === 'undefined') return min;
  const available = window.innerHeight - reservedHeight;
  const count = Math.floor(available / rowHeight);
  return Math.max(min, Math.min(max, count));
}

export function useResponsivePageSize(
  options: ResponsivePageSizeOptions = {}
): number {
  const { rowHeight = 64, reservedHeight = 360, min = 4, max = 14 } = options;
  const [pageSize, setPageSize] = useState<number>(() =>
    computePageSize({ rowHeight, reservedHeight, min, max })
  );

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const handleResize = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        const next = computePageSize({ rowHeight, reservedHeight, min, max });
        setPageSize((prev) => (prev !== next ? next : prev));
      }, 120);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [rowHeight, reservedHeight, min, max]);

  return pageSize;
}
