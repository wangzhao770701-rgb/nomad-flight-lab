"use client";

import { useMemo, useRef } from "react";
import { Content, isFilled } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import { SliceComponentProps } from "@prismicio/react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import type {
  LookbookParallaxSliceDefaultItem,
  LookbookParallaxSliceDefaultPrimary,
} from "../../../prismicio-types";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type LookbookParallaxProps = SliceComponentProps<Content.LookbookParallaxSlice>;

type LookbookFrame = LookbookParallaxSliceDefaultItem | LookbookParallaxSliceDefaultPrimary;

function normalizeParallaxSpeed(value: number | null | undefined, fallback: number): number {
  if (value == null || Number.isNaN(Number(value))) return fallback;
  const n = Number(value);
  if (n > 2) return Math.min(n / 100, 1.5);
  return Math.min(Math.max(n, 0.05), 1.5);
}

function collectFrames(slice: Content.LookbookParallaxSlice): LookbookFrame[] {
  const rawItems = slice.items;
  const rows = (Array.isArray(rawItems) ? rawItems : []).filter((row) =>
    isFilled.image(row.image)
  );
  if (rows.length > 0) return rows;
  if (isFilled.image(slice.primary.image)) return [slice.primary];
  return [];
}

/** Asymmetric grid spans (cycles for more than 4 cells). */
const CELL_LAYOUT = [
  "col-span-12 md:col-span-7 md:row-span-2 min-h-[260px] md:min-h-[min(70vh,32rem)]",
  "col-span-12 sm:col-span-6 md:col-span-5 min-h-[220px] md:min-h-[min(34vh,18rem)]",
  "col-span-12 sm:col-span-6 md:col-span-6 min-h-[220px]",
  "col-span-12 md:col-span-5 md:col-start-8 min-h-[200px] md:min-h-[min(30vh,16rem)]",
];

const noiseDataUri =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export default function LookbookParallax({ slice }: LookbookParallaxProps) {
  const rootRef = useRef<HTMLElement>(null);
  const linkUnitRef = useRef<HTMLSpanElement>(null);
  const linkCoordRef = useRef<HTMLSpanElement>(null);

  const frames = useMemo(() => collectFrames(slice), [slice]);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      let hudSignature = "";
      const swapLinkedHud = (unit: string, coords: string) => {
        const next = `${unit}||${coords}`;
        if (next === hudSignature) return;
        hudSignature = next;
        const u = linkUnitRef.current;
        const c = linkCoordRef.current;
        if (!u || !c) return;
        gsap.to([u, c], {
          opacity: 0,
          y: 8,
          duration: 0.14,
          stagger: 0.03,
          ease: "power2.in",
          overwrite: "auto",
          onComplete: () => {
            u.textContent = unit;
            c.textContent = coords;
            gsap.fromTo(
              [u, c],
              { opacity: 0, y: -12 },
              {
                opacity: 1,
                y: 0,
                duration: 0.32,
                stagger: 0.06,
                ease: "power3.out",
                overwrite: "auto",
              }
            );
          },
        });
      };

      const scroller = document.querySelector<HTMLElement>(".product-slide-scroller");
      const products: HTMLElement[] = Array.from(
        document.querySelectorAll(".product-slide-item")
      ).filter((n): n is HTMLElement => n instanceof HTMLElement);

      const syncHudToNearestProduct = () => {
        if (!scroller || products.length === 0) return;
        const sr = scroller.getBoundingClientRect();
        const mid = sr.left + sr.width / 2;
        let best: HTMLElement | null = null;
        let bestDist = Infinity;
        for (const el of products) {
          const er = el.getBoundingClientRect();
          const centerX = er.left + er.width / 2;
          const d = Math.abs(centerX - mid);
          if (d < bestDist) {
            bestDist = d;
            best = el;
          }
        }
        if (best !== null) {
          swapLinkedHud(best.dataset.lookbookUnit ?? "", best.dataset.lookbookCoords ?? "");
        }
      };

      let detachProductScroller: (() => void) | undefined;
      if (scroller && products.length) {
        products.forEach((el) => {
          const unit = el.dataset.lookbookUnit ?? "";
          const coords = el.dataset.lookbookCoords ?? "";
          ScrollTrigger.create({
            trigger: el,
            scroller,
            horizontal: true,
            start: "left 52%",
            end: "right 48%",
            onEnter: () => swapLinkedHud(unit, coords),
            onEnterBack: () => swapLinkedHud(unit, coords),
          });
        });

        let raf = 0;
        const onScrollerScroll = () => {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(() => syncHudToNearestProduct());
        };
        scroller.addEventListener("scroll", onScrollerScroll, { passive: true });
        queueMicrotask(() => {
          syncHudToNearestProduct();
          ScrollTrigger.refresh();
        });

        detachProductScroller = () => {
          cancelAnimationFrame(raf);
          scroller.removeEventListener("scroll", onScrollerScroll);
        };
      }

      const cells = gsap.utils.toArray<HTMLElement>(root.querySelectorAll("[data-lookbook-cell]"));
      cells.forEach((cell) => {
        const bg = cell.querySelector<HTMLElement>(".lookbook-parallax-bg");
        const fg = cell.querySelector<HTMLElement>(".lookbook-parallax-fg");
        const unitLabel = cell.querySelector<HTMLElement>(".lookbook-cell-unit");
        if (!bg || !fg) return;

        const bgSpeed = normalizeParallaxSpeed(
          bg.dataset.speed != null ? Number(bg.dataset.speed) : undefined,
          0.5
        );
        const travel = 72;
        gsap.fromTo(
          bg,
          { y: -travel * bgSpeed },
          {
            y: travel * bgSpeed,
            ease: "none",
            scrollTrigger: {
              trigger: cell,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );

        const fgSpeed = 1.2;
        gsap.fromTo(
          fg,
          { y: travel * fgSpeed },
          {
            y: -travel * fgSpeed,
            ease: "none",
            scrollTrigger: {
              trigger: cell,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );

        if (unitLabel) {
          gsap.to(unitLabel, {
            x: 4,
            y: -3,
            duration: 2.6 + Math.random() * 0.6,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        }
      });

      ScrollTrigger.refresh();

      if (linkUnitRef.current && linkCoordRef.current) {
        const u = linkUnitRef.current;
        const c = linkCoordRef.current;
        gsap.to(u, {
          x: 3,
          duration: 2.2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        gsap.to(c, {
          x: -4,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      return () => {
        detachProductScroller?.();
      };
    },
    { scope: rootRef, dependencies: [slice], revertOnUpdate: true }
  );

  if (frames.length === 0) {
    return null;
  }

  const first = frames[0]!;
  const initialUnit = first.unit_code?.trim() || "[UNIT_NULL]";
  const initialCoords = first.coordinates?.trim() || "X:000.00  Y:000.00";

  return (
    <section
      ref={rootRef}
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      className="relative border-b border-zinc-900/80 bg-zinc-950 py-16 text-zinc-200 sm:py-20"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(80,80,90,0.12),transparent_55%),radial-gradient(ellipse_at_80%_100%,rgba(40,45,55,0.2),transparent_50%)]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <div>
            <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.35em] text-zinc-500">
              Field_Log // HK_90s_LUT
            </span>
            <h2 className="text-2xl font-bold uppercase tracking-tighter text-zinc-100 sm:text-3xl md:text-4xl">
              Lookbook_Parallax
            </h2>
          </div>
          <p className="max-w-xs text-right font-mono text-[9px] leading-relaxed text-zinc-600">
            SCROLL-linked telemetry reads from .product-slide-item (DOM). No slice props.
          </p>
        </header>

        <div
          className="pointer-events-none absolute right-4 top-24 z-20 w-[min(100%,14rem)] space-y-2 border border-zinc-800/60 bg-black/40 p-3 font-mono text-[9px] uppercase tracking-widest text-zinc-400 backdrop-blur-sm sm:right-8 sm:top-28"
          aria-live="polite"
        >
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-1 text-zinc-600">
            <span>LINK_STATE</span>
            <span className="text-lime-400/80">●</span>
          </div>
          <p className="text-zinc-500">Active unit</p>
          <span ref={linkUnitRef} className="block text-zinc-100">
            {initialUnit}
          </span>
          <p className="pt-1 text-zinc-500">Coords</p>
          <span ref={linkCoordRef} className="block text-zinc-300">
            {initialCoords}
          </span>
        </div>

        <div className="grid grid-cols-12 gap-3 md:gap-4">
          {frames.map((frame, index) => {
            const speed = normalizeParallaxSpeed(frame.data_speed, 0.5);
            const unit = frame.unit_code?.trim() || `[CELL_${String(index + 1).padStart(2, "0")}]`;
            const coords = frame.coordinates?.trim() || "X:—  Y:—";
            const layout = CELL_LAYOUT[index % CELL_LAYOUT.length]!;

            return (
              <article
                key={`lookbook-cell-${index}-${isFilled.image(frame.image) ? frame.image.url : "empty"}`}
                data-lookbook-cell
                className={`relative overflow-hidden border border-zinc-800/90 bg-zinc-900/20 ${layout}`}
              >
                <div
                  className="lookbook-parallax-bg absolute inset-0 will-change-transform"
                  data-speed={speed}
                >
                  <PrismicNextImage
                    field={frame.image}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover opacity-[0.78] saturate-[0.65] contrast-[1.05]"
                    priority={index === 0}
                  />
                  <div
                    className="absolute inset-0 mix-blend-overlay opacity-[0.14]"
                    style={{ backgroundImage: noiseDataUri }}
                  />
                  <div
                    className="absolute inset-0 opacity-[0.35]"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.18) 2px, rgba(0,0,0,0.18) 3px)",
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-zinc-950/25" />
                </div>

                <div className="lookbook-parallax-fg pointer-events-none relative flex h-full min-h-[200px] flex-col justify-between p-4 sm:p-5 will-change-transform">
                  <div className="flex justify-between gap-2 font-mono text-[9px] text-zinc-500">
                    <span className="tabular-nums">GRID_{String(index + 1).padStart(2, "0")}</span>
                    <span className="text-zinc-600">PARALLAX_ON</span>
                  </div>

                  <div className="mt-auto space-y-2 border-t border-zinc-700/40 pt-3">
                    <div className="lookbook-cell-unit inline-block font-mono text-xs font-bold tracking-tight text-zinc-100">
                      {unit.startsWith("[") ? unit : `[${unit}]`}
                    </div>
                    <p className="font-mono text-[10px] leading-relaxed tracking-wide text-zinc-500">
                      {coords}
                    </p>
                    <div className="flex items-center gap-2 pt-1 font-mono text-[9px] text-zinc-600">
                      <span className="h-px flex-1 bg-zinc-700/80" />
                      <span className="tabular-nums">SPD_BG_{speed.toFixed(2)}</span>
                      <span className="tabular-nums text-zinc-500">FG_1.20</span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
