import { useEffect, useRef } from 'react';

/**
 * Đóng modal/dialog khi người dùng nhấn phím Escape.
 * Luôn gọi bản onDismiss mới nhất (không bị stale closure) và chỉ lắng nghe khi `enabled` = true.
 */
export const useDismissOnEscape = (enabled: boolean, onDismiss: () => void) => {
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.repeat) return;
      event.preventDefault();
      event.stopPropagation();
      onDismissRef.current();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled]);
};
