import { useEffect, useRef, useState, type ReactNode } from 'react';

const A4_WIDTH_PX = 794; // 210mm at 96dpi
const A4_HEIGHT_PX = 1123; // 297mm at 96dpi

/**
 * Scales a true A4 sheet (794×1123px) down smoothly so the entire document
 * fits inside its container without horizontal clipping or scrollbars.
 * When printing, @media print resets transform to 1:1 true 210mm × 297mm.
 */
export function ScaledA4Frame({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [contentHeight, setContentHeight] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    const updateScale = () => {
      const container = containerRef.current;
      const content = contentRef.current;
      if (!container) return;
      const availableWidth = container.clientWidth;
      const nextScale = availableWidth > 0 ? Math.min(1, availableWidth / A4_WIDTH_PX) : 1;
      setScale(nextScale);
      if (content) {
        setContentHeight(Math.max(A4_HEIGHT_PX, content.scrollHeight));
      }
    };

    updateScale();

    const observer = new ResizeObserver(updateScale);
    if (containerRef.current) observer.observe(containerRef.current);
    if (contentRef.current) observer.observe(contentRef.current);

    window.addEventListener('resize', updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [children]);

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      <div
        className="a4-scale-outer mx-auto"
        style={{
          width: `${Math.round(A4_WIDTH_PX * scale)}px`,
          height: `${Math.round(contentHeight * scale)}px`,
        }}
      >
        <div
          ref={contentRef}
          className="a4-print-root origin-top-left"
          style={{
            width: `${A4_WIDTH_PX}px`,
            transform: `scale(${scale})`,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
