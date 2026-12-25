import { useEffect, useState } from "react";

type ViewportSize = {
  width: number;
  height: number;
};

export function ViewportSizeIndicator() {
  const [size, setSize] = useState<ViewportSize | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const updateSize = () => {
      setSize({
        width: Math.round(window.innerWidth),
        height: Math.round(window.innerHeight),
      });
    };

    updateSize();
    window.addEventListener("resize", updateSize, { passive: true });

    return () => {
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  const label = size
    ? `viewport ${size.width} x ${size.height}`
    : "viewport --";

  return (
    <span
      aria-live="polite"
      className="gm-viewport-indicator folio-num"
      role="status"
    >
      {label}
    </span>
  );
}
