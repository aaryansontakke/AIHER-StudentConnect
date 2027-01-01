import { useEffect, useRef, useState, type ReactNode } from 'react';

const A4_WIDTH_PX = 794; // 210mm at 96dpi
const A4_HEIGHT_PX = 1123; // 297mm at 96dpi

/**
 * Scales a true A4 sheet (794×1123px) down smoothly so the entire document
 * fits inside any screen width (320px phones up to desktop) without clipping.
 * Uses absolute positioning inside a sized wrapper so the 794px sheet never
 * stretches mobile CSS grid tracks. Printing resets to 1:1 210mm × 297mm.
 */
export function ScaledA4Frame({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.45);
  const [contentHeight, setContentHeight] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    const updateScale = () => {
      const container = containerRef.current;
      const content = contentRef.current;
      if (!container) return;
      const availableWidth = container.clientWidth;
      const nextScale =
        availableWidth > 0 ? Math.min(1, availableWidth / A4_WIDTH_PX) : 0.45;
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
    <div ref={containerRef} className="w-full max-w-full overflow-hidden">
      <div
        className="a4-scale-outer relative mx-auto overflow-hidden"
        style={{
          width: `${Math.floor(A4_WIDTH_PX * scale)}px`,
          height: `${Math.ceil(contentHeight * scale)}px`,
        }}
      >
        <div
          ref={contentRef}
          className="a4-print-root absolute top-0 left-0 origin-top-left"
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
