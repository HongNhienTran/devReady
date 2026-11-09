/**
 * Utilities quản lý chế độ toàn màn hình (F11 / Fullscreen)
 * Dành cho các phiên học tập Flashcard, làm bài thi Quiz và phỏng vấn.
 */

export const requestStudyFullscreen = async (): Promise<boolean> => {
  try {
    if (!document.fullscreenElement && !(document as any).webkitFullscreenElement) {
      const elem = document.documentElement;
      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      } else if ((elem as any).webkitRequestFullscreen) {
        await (elem as any).webkitRequestFullscreen();
      } else if ((elem as any).msRequestFullscreen) {
        await (elem as any).msRequestFullscreen();
      }
      return true;
    }
    return true;
  } catch (err) {
    console.warn('>>> Trình duyệt chặn tự động Fullscreen hoặc cần thao tác người dùng:', err);
    return false;
  }
};

export const exitStudyFullscreen = async (): Promise<void> => {
  try {
    if (document.fullscreenElement || (document as any).webkitFullscreenElement) {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        await (document as any).webkitExitFullscreen();
      } else if ((document as any).msExitFullscreen) {
        await (document as any).msExitFullscreen();
      }
    }
  } catch (err) {
    console.warn('>>> Không thể thoát Fullscreen:', err);
  }
};

export const isStudyFullscreen = (): boolean => {
  return Boolean(document.fullscreenElement || (document as any).webkitFullscreenElement);
};

