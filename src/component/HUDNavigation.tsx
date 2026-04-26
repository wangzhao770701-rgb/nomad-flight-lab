"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useCartStore } from "@/store/useCartStore";
import CartSidebar from "@/component/CartSidebar";

gsap.registerPlugin(useGSAP);

type NavLinkItem = {
  href: string;
  label: string;
};

function HUDCartButton({ totalItems, onClick }: { totalItems: number; onClick: () => void }) {
  const hasItems = totalItems > 0;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`打开购物车，当前 ${totalItems} 件商品`}
      className="group relative flex h-12 w-12 touch-manipulation items-center justify-center rounded-[18px] border border-zinc-800/50 bg-black/40 transition-all hover:border-cyan-500/50 hover:bg-cyan-950/20 active:scale-95"
      style={{ perspective: "1000px" }}
    >
      {/* 3D 翻转/发光内部容器 */}
      <div className="relative flex h-full w-full items-center justify-center transition-transform duration-500 ease-out group-hover:rotate-y-12 group-hover:rotate-x-12 group-hover:scale-110">
        <div className="relative h-6 w-6">
          <div className="absolute inset-x-0.5 bottom-0.5 h-3 rounded-[6px] border border-white/80 bg-zinc-950 transition-colors group-hover:border-cyan-400" />
          <div className="absolute left-1 top-0 h-2 w-3 rounded-t-full border border-b-0 border-white/50 transition-colors group-hover:border-cyan-400/70" />
          <div className="absolute bottom-0 left-0.5 h-1.5 w-1.5 rounded-full border border-white/60 bg-black transition-colors group-hover:border-cyan-400" />
          <div className="absolute bottom-0 right-0.5 h-1.5 w-1.5 rounded-full border border-white/60 bg-black transition-colors group-hover:border-cyan-400" />
          {hasItems ? (
            <>
              <div className="absolute left-[5px] top-[9px] h-1.5 w-1.5 rounded-[1px] bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
              <div className="absolute left-[11px] top-[8px] h-2 w-2 rounded-full bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.8)]" />
              <div className="absolute left-[16px] top-[10px] h-1.5 w-1.5 rotate-12 rounded-[1px] bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            </>
          ) : null}
        </div>
      </div>
      
      {/* 数量徽标 */}
      <div className="absolute -bottom-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full border border-zinc-800 bg-white px-1 text-[9px] font-black text-black shadow-[0_0_10px_rgba(255,255,255,0.2)] transition-colors group-hover:border-cyan-500 group-hover:bg-cyan-400 group-hover:shadow-[0_0_15px_rgba(34,211,238,0.5)]">
        {totalItems}
      </div>
    </button>
  );
}

export default function HUDNavigation({ navLinks }: { navLinks: NavLinkItem[] }) {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [indicatorHref, setIndicatorHref] = useState<string | null>(null);
  const pathname = usePathname();
  const { items } = useCartStore();
  const totalItems = items.reduce((total, item) => total + item.quantity, 0);
  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const activeHref = useMemo(() => {
    if (!navLinks.length) return "/";
    const matched = navLinks.find((link) => pathname.startsWith(link.href));
    return matched?.href ?? navLinks[0].href;
  }, [pathname, navLinks]);

  const moveIndicatorTo = (href: string, immediate = false) => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    const link = linkRefs.current[href];
    if (!nav || !indicator || !link) return;
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    gsap.to(indicator, {
      x: linkRect.left - navRect.left,
      width: linkRect.width,
      duration: immediate ? 0 : 0.38,
      ease: "power3.out",
      overwrite: true,
    });
  };

  useEffect(() => {
    const handleOpenCart = () => setIsCartOpen(true);
    window.addEventListener("open-cart", handleOpenCart);
    return () => window.removeEventListener("open-cart", handleOpenCart);
  }, []);

  useEffect(() => {
    setIsMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (pathname === "/") {
      setIndicatorHref(null);
    }
  }, [pathname]);

  useGSAP(
    () => {
      if (!navLinks.length || !indicatorHref || pathname === "/") return;
      moveIndicatorTo(indicatorHref, true);
      const onResize = () => moveIndicatorTo(indicatorHref, true);
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    },
    { dependencies: [indicatorHref, pathname, navLinks.length], scope: navRef }
  );

  return (
    <>
      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-black/45 backdrop-blur-xl transition-all duration-300 supports-[backdrop-filter]:bg-black/20">
        <div className="mx-auto grid h-20 w-full max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-4 px-4 sm:px-6 md:gap-8">
          {/* 左侧：Logo */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2 transition-opacity hover:opacity-80 sm:gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950/80 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] transition-all group-hover:border-blue-500/50">
            <div className="h-3 w-3 border-2 border-white/90 group-hover:border-blue-400 group-hover:shadow-[0_0_10px_rgba(96,165,250,0.5)]" />
          </div>
          <div className="hidden min-w-0 flex-col sm:flex">
            <span className="text-[10px] font-mono uppercase tracking-[0.4em] text-blue-500">
              Database_
            </span>
            <span className="truncate text-sm font-black uppercase tracking-[0.1em] text-white">
              [SYSTEM_ARCHIVE]
            </span>
          </div>
        </Link>

          {/* 中间：统一原子化菜单样式 */}
          <nav
            ref={navRef}
            className="relative hidden h-full w-full items-center justify-end md:flex"
            aria-label="Primary"
            onMouseLeave={() => {
              if (indicatorHref && pathname !== "/") {
                moveIndicatorTo(indicatorHref);
              }
            }}
          >
            <div className="flex items-center gap-1 lg:gap-4">
              {navLinks.map((link) => {
                const isActive = activeHref === link.href;
                return (
                  <Link
                    key={link.href}
                    ref={(node) => {
                      linkRefs.current[link.href] = node;
                    }}
                    href={link.href}
                    onMouseEnter={() => {
                      if (indicatorHref && pathname !== "/") {
                        moveIndicatorTo(link.href);
                      }
                    }}
                    onFocus={() => {
                      if (indicatorHref && pathname !== "/") {
                        moveIndicatorTo(link.href);
                      }
                    }}
                    onClick={() => {
                      setIndicatorHref(link.href);
                      moveIndicatorTo(link.href);
                    }}
                    className={`group relative px-3 py-2 font-mono text-[10px] uppercase transition-[letter-spacing,color] duration-300 ease-out lg:text-[11px] ${
                      isActive
                        ? "tracking-[0.32em] text-zinc-100"
                        : "tracking-[0.24em] text-zinc-500 hover:tracking-[0.34em] hover:text-cyan-300/95"
                    }`}
                  >
                    <span className="relative block h-[1.1em] overflow-hidden">
                      <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full group-focus-visible:-translate-y-full">
                        {link.label}
                      </span>
                      <span className="absolute inset-0 translate-y-full text-cyan-300 transition-transform duration-300 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0">
                        {link.label}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
            {navLinks.length > 0 && indicatorHref && pathname !== "/" ? (
              <span
                ref={indicatorRef}
                className="pointer-events-none absolute bottom-4 left-0 h-[1.5px] w-14 rounded-full bg-cyan-300/85 shadow-[0_0_12px_rgba(34,211,238,0.45)]"
              />
            ) : null}
          </nav>

          {/* 右侧：Action */}
          <div className="flex items-center justify-end gap-2 sm:gap-4">
            <div className="relative md:hidden">
              <button
                type="button"
                aria-label="Open site links"
                aria-expanded={isMobileNavOpen}
                onClick={() => setIsMobileNavOpen((prev) => !prev)}
                className="group flex h-10 w-10 touch-manipulation items-center justify-center rounded-xl border border-zinc-800/60 bg-zinc-950/70 text-zinc-500 transition-colors hover:border-cyan-500/60 hover:text-cyan-300/90 active:scale-95"
              >
                <span className="relative h-[10px] w-[14px]">
                  <span className="absolute left-0 top-0 h-px w-full bg-current transition-transform duration-300 group-hover:translate-x-[1px]" />
                  <span className="absolute left-0 top-1/2 h-px w-3/4 -translate-y-1/2 bg-current transition-all duration-300 group-hover:w-full" />
                  <span className="absolute bottom-0 left-0 h-px w-1/2 bg-current transition-all duration-300 group-hover:w-[80%]" />
                </span>
              </button>
              <div
                className={`absolute right-0 top-12 z-20 min-w-[11rem] space-y-1 rounded-xl border border-zinc-800 bg-zinc-950/95 p-2 shadow-[0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-sm transition-all duration-300 origin-top-right ${
                  isMobileNavOpen
                    ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                    : "pointer-events-none -translate-y-2 scale-95 opacity-0"
                }`}
              >
                {navLinks.map((link) => {
                  const isActive = activeHref === link.href;
                  return (
                    <Link
                      key={`mobile-${link.href}`}
                      href={link.href}
                      className={`block rounded-lg px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors ${
                        isActive
                          ? "bg-cyan-950/40 text-cyan-300"
                          : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            </div>
            <div className="hidden h-6 w-px shrink-0 bg-zinc-800 sm:block" />
            <HUDCartButton totalItems={totalItems} onClick={() => setIsCartOpen(true)} />
          </div>
        </div>
      </header>
    </>
  );
}