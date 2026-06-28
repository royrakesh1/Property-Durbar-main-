import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PropertySlider99AcresProps<T> {
  items: T[];
  renderCard: (item: T) => React.ReactNode;
  emptyMessage?: string;
  categoryTitle?: string;
}

export function PropertySlider99Acres<T>({
  items,
  renderCard,
  emptyMessage = "No matching properties found in this tier.",
  categoryTitle = ""
}: PropertySlider99AcresProps<T>) {
  const [startIndex, setStartIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(4);

  useEffect(() => {
    const updateCount = () => {
      const w = window.innerWidth;
      if (w >= 1280) {
        setVisibleCount(4); // 4 side-by-side on desktop
      } else if (w >= 1024) {
        setVisibleCount(3); // 3 on medium desktop
      } else if (w >= 768) {
        setVisibleCount(2); // 2 on tablet
      } else {
        setVisibleCount(1); // 1 on mobile
      }
    };
    updateCount();
    window.addEventListener('resize', updateCount);
    return () => window.removeEventListener('resize', updateCount);
  }, []);

  // Guarantee we don't go out of bounds if filters reduce item count
  useEffect(() => {
    if (startIndex >= items.length) {
      setStartIndex(0);
    }
  }, [items.length, startIndex]);

  // Maximum index we can scroll to so that we always fill the viewport
  const maxIndex = Math.max(0, items.length - visibleCount);

  const handlePrev = () => {
    // 99acres style page swap: shift by visibleCount
    setStartIndex((prev) => Math.max(0, prev - visibleCount));
  };

  const handleNext = () => {
    // 99acres style page swap: shift by visibleCount
    setStartIndex((prev) => {
      const nextIndex = prev + visibleCount;
      return nextIndex > maxIndex ? maxIndex : nextIndex;
    });
  };

  const canPrev = startIndex > 0;
  const canNext = startIndex < maxIndex;

  if (items.length === 0) {
    return (
      <div className="text-center py-10 bg-white/50 border border-dashed border-slate-250/55 rounded-2xl text-slate-400 text-xs font-semibold">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="relative group/slider w-full">
      {/* Dynamic Counter & Controls indicator on hover or header */}
      <div className="absolute -top-11 right-0 flex items-center gap-1.5 select-none">
        <span className="text-[10px] text-slate-400 font-bold bg-slate-100 rounded-md px-2 py-0.5 border border-slate-200">
          Page {Math.floor(startIndex / visibleCount) + 1} of {Math.ceil(items.length / visibleCount)}
        </span>
        <span className="text-[10px] text-slate-400 font-bold bg-indigo-50 border border-indigo-100/50 rounded-md px-2 py-0.5 text-indigo-700">
          Showing {startIndex + 1}-{Math.min(startIndex + visibleCount, items.length)} of {items.length}
        </span>
      </div>

      {/* Outer wrapper with Arrow triggers */}
      <div className="relative overflow-hidden px-1.5 py-2">
        
        {/* Left Arrow Button */}
        {canPrev && (
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-1 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white hover:bg-slate-50 border border-slate-205 shadow-md flex items-center justify-center text-slate-700 hover:text-indigo-650 transition duration-150 cursor-pointer hover:scale-105 active:scale-95 text-xs font-bold"
            title="Scroll Left"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>
        )}

        {/* Right Arrow Button */}
        {canNext && (
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-1 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white hover:bg-slate-50 border border-slate-205 shadow-md flex items-center justify-center text-slate-700 hover:text-indigo-650 transition duration-150 cursor-pointer hover:scale-105 active:scale-95 text-xs font-bold"
            title="Scroll Right"
          >
            <ChevronRight className="w-5 h-5 stroke-[2.5]" />
          </button>
        )}

        {/* Sliding Viewport Container */}
        <div className="overflow-hidden w-full">
          <div 
            className="flex transition-transform duration-500 ease-out gap-4"
            style={{ 
              transform: `translateX(calc(-1 * ${startIndex} * (100% + 16px) / ${visibleCount}))`,
            }}
          >
            {items.map((item, index) => (
              <div 
                key={`slider-item-${index}`} 
                style={{ 
                  width: `calc((100% - ${(visibleCount - 1) * 16}px) / ${visibleCount})`,
                  flexShrink: 0 
                }}
                className="transition-all duration-300"
              >
                {renderCard(item)}
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Progress Page Dots indicator */}
      {items.length > visibleCount && (
        <div className="flex items-center justify-center gap-1.5 mt-3 select-none">
          {Array.from({ length: Math.ceil(items.length / visibleCount) }).map((_, dotIdx) => {
            const pageStart = dotIdx * visibleCount;
            const isCurrent = Math.floor(startIndex / visibleCount) === dotIdx;
            return (
              <button
                key={`dot-${dotIdx}`}
                type="button"
                onClick={() => setStartIndex(Math.min(pageStart, maxIndex))}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isCurrent ? 'w-5 bg-indigo-600' : 'w-1.5 bg-slate-200 hover:bg-slate-350'
                }`}
                title={`Go to page ${dotIdx + 1}`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
