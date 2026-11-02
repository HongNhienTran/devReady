import Lenis from 'lenis';

let lenisInstance: Lenis | null = null;
let rafId: number | null = null;

/**
 * Khởi tạo hệ thống cuộn mượt (Smooth Momentum Inertial Scrolling) với Lenis
 * Mang lại trải nghiệm lướt êm ái chuẩn 60-120fps giống các trang công nghệ cao cấp (Linear, Vercel)
 */
export function initSmoothScroll(): Lenis {
  if (typeof window === 'undefined') {
    return null as unknown as Lenis;
  }

  if (lenisInstance) {
    return lenisInstance;
  }

  lenisInstance = new Lenis({
    duration: 1.15, // Thời lượng chuyển động quán tính
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Exponential deceleration curve
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1.0,
    touchMultiplier: 1.6,
    infinite: false,
    autoResize: true,
  });

  function raf(time: number) {
    if (lenisInstance) {
      lenisInstance.raf(time);
      rafId = requestAnimationFrame(raf);
    }
  }

  rafId = requestAnimationFrame(raf);
  return lenisInstance;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function destroySmoothScroll(): void {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}

/**
 * Cuộn mượt hoặc ngay lập tức lên đầu trang
 */
export function scrollToTop(immediate = false): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, {
      duration: immediate ? 0 : 1.0,
      immediate,
    });
  } else if (typeof window !== 'undefined') {
    window.scrollTo({
      top: 0,
      behavior: immediate ? 'auto' : 'smooth',
    });
  }
}

