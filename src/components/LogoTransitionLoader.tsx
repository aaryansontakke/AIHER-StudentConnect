import { useEffect, useState } from 'react';

export function LogoTransitionLoader({
  active,
  label,
}: {
  active: boolean;
  label?: string;
}) {
  const [rendered, setRendered] = useState(active);

  useEffect(() => {
    if (active) {
      setRendered(true);
      return;
    }
    const timer = window.setTimeout(() => setRendered(false), 220);
    return () => window.clearTimeout(timer);
  }, [active]);

  if (!rendered) return null;

  return (
    <div
      className={`adani-page-loader fixed inset-0 z-[70] flex items-center justify-center bg-white/85 backdrop-blur-md transition-opacity duration-200 ${
        active ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      role="status"
      aria-live="polite"
      aria-label={label ? `Loading ${label}` : 'Loading page'}
    >
      <div className="adani-loader-logo relative flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
        {/* Soft pulse halo */}
        <div
          className="adani-loader-ring pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(94,79,162,0.18) 0%, rgba(0,119,182,0.08) 55%, transparent 75%)',
          }}
        />

        {/* Circular spinning Adani gradient arc around the emblem */}
        <div className="adani-orbit-ring pointer-events-none absolute inset-0 rounded-full" />

        {/* Spinning circular emblem cropped cleanly from /aiher-logo.jpg */}
        <div className="adani-emblem-spin relative z-10 h-20 w-20 overflow-hidden rounded-full sm:h-24 sm:w-24">
          <img
            src="/aiher-logo.jpg"
            alt="AIHER Emblem"
            className="adani-logo-blend pointer-events-none absolute top-1/2 left-[-15.5%] h-[126%] w-auto max-w-none -translate-y-1/2 select-none"
          />
        </div>
      </div>
    </div>
  );
}
