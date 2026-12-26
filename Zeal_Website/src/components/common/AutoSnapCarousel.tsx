import React, { useEffect, useRef, useState } from 'react';

export interface AutoSnapCarouselProps {
  children: React.ReactNode;
  itemCount: number;
  intervalMs?: number;
  gridStyle?: React.CSSProperties;
  trackClassName?: string;
  dotColor?: string;
}

/**
 * Renders children in their normal desktop grid on >768px, and automatically transforms into
 * a full-width 1-card-per-view horizontal snap slider with 5-second auto-advance & dots on <=768px.
 */
export const AutoSnapCarousel: React.FC<AutoSnapCarouselProps> = ({
  children,
  itemCount,
  intervalMs = 5000,
  gridStyle,
  trackClassName = '',
  dotColor = '#7C3AED',
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const pausedUntilRef = useRef(0);

  useEffect(() => {
    if (itemCount <= 1) return;

    const timer = window.setInterval(() => {
      if (typeof window === 'undefined' || window.innerWidth > 768) return;
      if (Date.now() < pausedUntilRef.current) return;

      const el = trackRef.current;
      if (!el || el.clientWidth <= 0) return;

      setActiveIndex((prev) => {
        const next = (prev + 1) % itemCount;
        el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
        return next;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [itemCount, intervalMs]);

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth <= 0 || window.innerWidth > 768) return;
    const idx = Math.min(itemCount - 1, Math.max(0, Math.round(el.scrollLeft / el.clientWidth)));
    setActiveIndex(idx);
  };

  const handleTouchPause = () => {
    pausedUntilRef.current = Date.now() + intervalMs;
  };

  const jumpToSlide = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    pausedUntilRef.current = Date.now() + intervalMs;
    setActiveIndex(idx);
    el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
  };

  return (
    <div className="zp-auto-slider-wrap">
      <div
        ref={trackRef}
        className={`zp-auto-slider-track ${trackClassName}`.trim()}
        style={gridStyle}
        onScroll={handleScroll}
        onTouchStart={handleTouchPause}
        onTouchEnd={handleTouchPause}
      >
        {children}
      </div>

      {itemCount > 1 && (
        <div className="zp-auto-slider-dots" aria-label="Slider Pagination">
          {Array.from({ length: itemCount }).map((_, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => jumpToSlide(idx)}
                className={`zp-auto-slider-dot ${isActive ? 'is-active' : ''}`}
                style={isActive ? { background: dotColor } : undefined}
                aria-label={`Slide ${idx + 1} of ${itemCount}`}
                aria-current={isActive}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
