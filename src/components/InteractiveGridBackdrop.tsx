import { useEffect, useRef } from 'react';

const CELL_SIZE = 80;

interface ActiveCell {
  col: number;
  row: number;
  alpha: number;
}

/**
 * CloudBlitz-style interactive 80px background grid that illuminates
 * 2-3 nearby grid cells at a time with a smooth fading purple trail.
 */
export function InteractiveGridBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cells = new Map<string, ActiveCell>();
    let hoveredKey: string | null = null;
    let lastCol = -1;
    let lastRow = -1;
    let rafId = 0;

    const activateCell = (col: number, row: number, targetAlpha: number) => {
      if (col < 0 || row < 0) return;
      const key = `${col},${row}`;
      const existing = cells.get(key);
      cells.set(key, {
        col,
        row,
        alpha: existing ? Math.max(existing.alpha, targetAlpha) : targetAlpha,
      });
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const col = Math.floor(e.clientX / CELL_SIZE);
      const row = Math.floor(e.clientY / CELL_SIZE);
      const key = `${col},${row}`;
      hoveredKey = key;

      // Primary hovered cell
      activateCell(col, row, 1.0);

      // 2 adjacent neighbor cells based on pointer offset inside the square
      const offsetX = (e.clientX % CELL_SIZE) / CELL_SIZE;
      const offsetY = (e.clientY % CELL_SIZE) / CELL_SIZE;
      const dx = offsetX >= 0.5 ? 1 : -1;
      const dy = offsetY >= 0.5 ? 1 : -1;

      activateCell(col + dx, row, 0.65);
      activateCell(col, row + dy, 0.48);

      // Keep previous cell glowing as part of the 2-3 cell trail
      if (lastCol >= 0 && lastRow >= 0 && (lastCol !== col || lastRow !== row)) {
        activateCell(lastCol, lastRow, 0.8);
      }

      lastCol = col;
      lastRow = row;
    };

    const handleMouseLeave = () => {
      hoveredKey = null;
    };

    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (const [key, cell] of cells.entries()) {
        const isCurrent = key === hoveredKey;
        if (!isCurrent) {
          cell.alpha -= 0.022;
        } else {
          cell.alpha = 1;
        }

        if (cell.alpha <= 0.01) {
          cells.delete(key);
          continue;
        }

        const x = cell.col * CELL_SIZE;
        const y = cell.row * CELL_SIZE;

        ctx.fillStyle = `rgba(124, 70, 193, ${0.15 * cell.alpha})`;
        ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);

        ctx.strokeStyle = `rgba(102, 51, 168, ${0.42 * cell.alpha})`;
        ctx.lineWidth = 1.25;
        ctx.strokeRect(x + 0.5, y + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);
      }

      rafId = window.requestAnimationFrame(render);
    };

    resize();
    rafId = window.requestAnimationFrame(render);

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 print:hidden"
    />
  );
}
