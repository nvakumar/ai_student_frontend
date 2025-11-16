import React, { useEffect, useState } from "react";

export default function AnimatedCounter({ value = 0, suffix = "" }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf;
    const start = performance.now();
    const from = display;
    const to = Number(value);
    const duration = 600;

    function step(ts) {
      const t = Math.min(1, (ts - start) / duration);
      const cur = Math.round(from + (to - from) * (1 - Math.cos(t * Math.PI)) / 2);
      setDisplay(cur);
      if (t < 1) raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <div className="text-3xl font-semibold">{display}{suffix}</div>;
}
