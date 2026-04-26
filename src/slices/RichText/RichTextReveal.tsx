"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Wraps children in a scroll-triggered reveal:
 *   – starts blurred + shifted down
 *   – transitions to sharp + original position once the element
 *     enters the viewport (IntersectionObserver, threshold 0.12)
 *
 * Each direct child paragraph/heading gets its own staggered delay
 * via the CSS custom property `--i` that we inject on the wrapper.
 */
export default function RichTextReveal({ children }: { children: React.ReactNode }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={wrapperRef}
      data-reveal={visible ? "visible" : "hidden"}
      className="rich-text-reveal"
    >
      {children}
    </div>
  );
}
