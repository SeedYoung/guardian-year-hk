import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export function Count({ value, decimals = 0, reduced }: { value: number; decimals?: number; reduced: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const format = (v: number) => v.toLocaleString('en-HK', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  useEffect(() => {
    if (!ref.current) return;
    if (reduced) { ref.current.textContent = format(value); return; }
    const counter = { value: 0 };
    const node = ref.current;
    const tween = gsap.to(counter, { value, delay: .3, duration: 1.6, ease: 'power2.out', onUpdate: () => { node.textContent = format(counter.value); } });
    return () => { tween.kill(); };
  }, [value, decimals, reduced]);
  return <span className="count" aria-label={format(value)}><span ref={ref} aria-hidden="true">{format(value)}</span></span>;
}
