import { useRef, type ReactNode } from 'react';

type MagneticProps = {
  children: ReactNode;
  className?: string;
  strength?: number;
  innerStrength?: number;
};

/**
 * Double-layer magnetic container: outer surface pulls toward cursor while
 * any nested `[data-magnetic-inner]` child pulls slightly further for depth.
 */
export function Magnetic({
  children,
  className = '',
  strength = 0.28,
  innerStrength = 0.16,
}: MagneticProps) {
  const outerRef = useRef<HTMLDivElement>(null);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = outerRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const r = el.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);

    el.style.transition = 'transform 0.15s ease-out';
    el.style.transform = `translate3d(${x * strength}px, ${y * strength}px, 0)`;

    const inner = el.querySelector<HTMLElement>('[data-magnetic-inner]');
    if (inner) {
      inner.style.transition = 'transform 0.15s ease-out';
      inner.style.transform = `translate3d(${x * innerStrength}px, ${y * innerStrength}px, 0)`;
    }
  };

  const onMouseLeave = () => {
    const el = outerRef.current;
    if (!el) return;

    el.style.transition = 'transform 0.65s cubic-bezier(0.22, 1.4, 0.36, 1)';
    el.style.transform = 'translate3d(0, 0, 0)';

    const inner = el.querySelector<HTMLElement>('[data-magnetic-inner]');
    if (inner) {
      inner.style.transition = 'transform 0.65s cubic-bezier(0.22, 1.4, 0.36, 1)';
      inner.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  return (
    <div
      ref={outerRef}
      className={`magnetic ${className}`.trim()}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      {children}
    </div>
  );
}
