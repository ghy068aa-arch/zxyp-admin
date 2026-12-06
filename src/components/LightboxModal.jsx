import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export function LightboxModal({ images = [], currentIndex = 0, title = '图片核验', onClose, onChangeIndex }) {
  useEffect(() => {
    if (!images.length) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (e.key === 'ArrowLeft' && images.length > 1) {
        onChangeIndex?.((currentIndex - 1 + images.length) % images.length);
      }
      if (e.key === 'ArrowRight' && images.length > 1) {
        onChangeIndex?.((currentIndex + 1) % images.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [images.length, currentIndex, onClose, onChangeIndex]);

  if (!images || images.length === 0) return null;
  const activeSrc = images[currentIndex] || images[0];

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="modal-enter relative flex max-h-[90vh] max-w-4xl flex-col items-center rounded-panel bg-white p-4 shadow-float"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex w-full items-center justify-between gap-4 border-b border-line pb-2.5">
          <div className="text-sm font-semibold text-ink">
            {title}
            <span className="ml-2 text-xs font-normal text-ink-secondary tabular-nums">
              {currentIndex + 1} / {images.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-press rounded-lg p-1.5 text-ink-secondary hover:bg-canvas hover:text-ink"
            aria-label="关闭大图预览"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative flex max-h-[70vh] min-h-[320px] w-full items-center justify-center overflow-hidden rounded-xl bg-[#F4F4F4]">
          <img
            src={activeSrc}
            alt={`${title}-${currentIndex + 1}`}
            className="max-h-[70vh] max-w-full object-contain"
          />
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onChangeIndex?.((currentIndex - 1 + images.length) % images.length)}
                className="btn-press absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-ink shadow hover:bg-white"
                aria-label="上一张"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex?.((currentIndex + 1) % images.length)}
                className="btn-press absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-ink shadow hover:bg-white"
                aria-label="下一张"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {images.length > 1 && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {images.map((src, idx) => (
              <button
                key={src + idx}
                type="button"
                onClick={() => onChangeIndex?.(idx)}
                className={`h-12 w-12 overflow-hidden rounded-lg border-2 transition ${
                  idx === currentIndex ? 'border-coral' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
