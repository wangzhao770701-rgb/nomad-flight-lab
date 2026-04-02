"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useCartStore } from "@/store/useCartStore";
import CartSidebar from "@/component/CartSidebar";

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

export default function HUDNavigation() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { items } = useCartStore();
  const totalItems = items.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    const handleOpenCart = () => setIsCartOpen(true);
    window.addEventListener('open-cart', handleOpenCart);
    return () => window.removeEventListener('open-cart', handleOpenCart);
  }, []);

  return (
    <>
      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <header className="fixed inset-x-0 top-0 z-50 flex h-20 items-center justify-between border-b border-white/5 bg-black/40 px-6 backdrop-blur-xl transition-all duration-300 supports-[backdrop-filter]:bg-black/20">
        
        {/* 左侧：硬核 Logo */}
        <Link 
          href="/" 
          className="group flex items-center gap-3 transition-opacity hover:opacity-80"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950/80 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] transition-all group-hover:border-blue-500/50">
            <div className="h-3 w-3 border-2 border-white/90 group-hover:border-blue-400 group-hover:shadow-[0_0_10px_rgba(96,165,250,0.5)]" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-mono uppercase tracking-[0.4em] text-blue-500">
              Database_
            </span>
            <span className="text-sm font-black uppercase tracking-[0.1em] text-white">
              [SYSTEM_ARCHIVE]
            </span>
          </div>
        </Link>

        {/* 右侧：等宽菜单 & 购物车 */}
        <div className="flex items-center gap-6">
          <nav className="hidden md:flex items-center gap-6">
            {['Equipments', 'Materials', 'Intel'].map((item) => (
              <Link
                key={item}
                href="#"
                className="text-[11px] font-mono uppercase tracking-widest text-zinc-500 transition-colors hover:text-white"
              >
                {item}
              </Link>
            ))}
          </nav>
          
          <div className="h-6 w-px bg-zinc-800 hidden md:block" />

          <HUDCartButton 
            totalItems={totalItems} 
            onClick={() => setIsCartOpen(true)} 
          />
        </div>

      </header>
    </>
  );
}