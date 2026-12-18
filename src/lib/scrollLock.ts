let activeLockCount = 0;
let originalBodyOverflow = "";

/**
 * Mengunci scroll body dengan reference counting agar modal bertingkat
 * (misal PythonDetailModal + ImageLightbox) selalu memulihkan scroll dengan benar.
 */
export function lockBodyScroll(): () => void {
  if (typeof document === "undefined") {
    return () => {};
  }

  if (activeLockCount === 0) {
    originalBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  activeLockCount += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeLockCount = Math.max(0, activeLockCount - 1);
    if (activeLockCount === 0) {
      document.body.style.overflow = originalBodyOverflow;
    }
  };
}
