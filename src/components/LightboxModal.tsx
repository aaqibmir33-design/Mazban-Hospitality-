import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem } from '../types';
import { ResilientImage } from './ResilientImage';

interface LightboxModalProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % items.length);
      if (e.key === 'ArrowLeft')
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, items.length, onClose, onChangeIndex]);

  if (activeIndex === null || !items[activeIndex]) return null;
  const current = items[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/95 p-4 md:p-8"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-[#171717] border border-[#C8A45D]/30 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#C8A45D]/20">
          <div className="min-w-0">
            <p className="text-xs tracking-wider text-[#C8A45D]">
              {current.category}
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="tabular-nums">
                {activeIndex + 1} / {items.length}
              </span>
            </p>
            <h3 className="font-serif text-xl md:text-2xl text-[#F8F4EA] truncate">
              {current.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery viewer"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#F8F4EA]/80 hover:text-[#C8A45D] transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="relative bg-black flex items-center justify-center aspect-[16/10] max-h-[70vh] w-full">
          <ResilientImage
            src={current.imageUrl}
            alt={current.title}
            className="w-full h-full object-contain"
          />
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  onChangeIndex((activeIndex - 1 + items.length) % items.length)
                }
                aria-label="Previous photograph"
                className="absolute left-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center bg-[#171717]/80 border border-[#C8A45D]/40 text-[#F8F4EA] hover:bg-[#641E2B] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                aria-label="Next photograph"
                className="absolute right-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center bg-[#171717]/80 border border-[#C8A45D]/40 text-[#F8F4EA] hover:bg-[#641E2B] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#C8A45D]/20 bg-[#171717]">
          <p className="text-sm text-[#F8F4EA]/80 leading-relaxed">{current.caption}</p>
        </div>
      </div>
    </div>
  );
}
