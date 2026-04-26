"use client"; // Next.js 必须声明

import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useCartStore } from "../store/useCartStore";

const CartIllustration = ({ hasItems }: { hasItems: boolean }) => (
  <div className="relative h-16 w-16">
    <div className="absolute inset-x-3 bottom-3 h-7 rounded-[14px] border-2 border-white/90 bg-zinc-950" />
    <div className="absolute left-4 top-2 h-4 w-7 rounded-t-full border-2 border-b-0 border-white/60" />
    <div className="absolute bottom-0 left-4 h-3 w-3 rounded-full border border-white/70 bg-black" />
    <div className="absolute bottom-0 right-4 h-3 w-3 rounded-full border border-white/70 bg-black" />
    {hasItems ? (
      <>
        <div className="absolute left-[18px] top-[26px] h-2.5 w-2.5 rounded-sm bg-blue-400" />
        <div className="absolute left-[29px] top-[24px] h-3 w-3 rounded-full bg-pink-400" />
        <div className="absolute left-[40px] top-[27px] h-2.5 w-2.5 rotate-12 rounded-sm bg-emerald-400" />
      </>
    ) : null}
  </div>
);

const CartSidebar = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const sidebarRef = useRef(null);
  const overlayRef = useRef(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const { items, incrementItem, decrementItem, removeItem } = useCartStore();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const currencyCode = items[0]?.currencyCode || "USD";

  useEffect(() => {
    gsap.ticker.fps(60);
    gsap.set(sidebarRef.current, { willChange: "transform" });
    gsap.set(overlayRef.current, { willChange: "opacity" });
    if (isOpen) {
      gsap.to(sidebarRef.current, { x: 0, duration: 0.5, ease: "expo.out" });
      gsap.to(overlayRef.current, { opacity: 1, display: "block", duration: 0.3 });
    } else {
      gsap.to(sidebarRef.current, { x: "100%", duration: 0.4, ease: "power2.in" });
      gsap.to(overlayRef.current, { opacity: 0, display: "none", duration: 0.3 });
    }
  }, [isOpen]);

  const handleCheckout = async () => {
    if (isCheckingOut || items.length === 0) return;

    setIsCheckingOut(true);
    try {
      const lineItems = items.map((item) => ({
        variantId: item.id,
        quantity: item.quantity,
      }));

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lineItems }),
      });

      const data = (await response.json()) as {
        checkoutUrl?: string;
        error?: string;
      };

      if (!response.ok || !data.checkoutUrl) {
        console.error("[Checkout] Failed:", data.error || "No checkout URL returned.");
        alert("Unable to start checkout. Please try again.");
        return;
      }

      window.location.href = data.checkoutUrl;
    } catch (error) {
      console.error("[Checkout] Unexpected error:", error);
      alert("Unable to start checkout. Please try again.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <>
      <div 
        ref={overlayRef}
        onClick={onClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-md z-[99] hidden opacity-0"
      />

      <div 
        ref={sidebarRef}
        className="fixed top-0 right-0 z-[100] flex h-screen w-full max-w-[420px] translate-x-full flex-col justify-between border-l border-white/10 bg-zinc-950/95 p-5 sm:p-8"
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="mb-8 flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-3">
                <CartIllustration hasItems={items.length > 0} />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.35em] text-zinc-500">
                  Cart Status
                </p>
                <h2 className="mt-2 text-2xl font-black uppercase tracking-tight text-white">
                  {totalItems === 0 ? "Empty Cart" : `${totalItems} Items Ready`}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="h-11 min-w-11 rounded-full border border-white/10 text-zinc-500 transition-all hover:border-white/30 hover:text-white active:scale-95"
            >
              ✕
            </button>
          </div>

          <div className="mb-6 grid grid-cols-2 gap-3">
            <div className="rounded-3xl border border-white/8 bg-white/[0.03] px-4 py-3">
              <div className="text-[10px] font-mono uppercase tracking-[0.35em] text-zinc-500">
                Total Qty
              </div>
              <div className="mt-2 text-lg font-black text-white">{totalItems}</div>
            </div>
            <div className="rounded-3xl border border-white/8 bg-white/[0.03] px-4 py-3">
              <div className="text-[10px] font-mono uppercase tracking-[0.35em] text-zinc-500">
                Total Price
              </div>
              <div className="mt-2 text-lg font-black text-white">
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: currencyCode,
                }).format(totalPrice)}
              </div>
            </div>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
            {items.length === 0 ? (
              <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-[32px] border border-dashed border-white/10 bg-white/[0.02] px-6 text-center">
                <CartIllustration hasItems={false} />
                <p className="mt-5 text-sm font-medium uppercase tracking-[0.3em] text-zinc-400">
                  Cart Is Empty
                </p>
                <p className="mt-3 max-w-[240px] text-sm leading-6 text-zinc-500">
                  Pick your favorite gear first. Added products will appear here.
                </p>
              </div>
            ) : (
              items.map(item => (
                <div
                  key={item.id}
                  className="rounded-[28px] border border-white/8 bg-white/[0.03] p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.01)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold uppercase text-white">{item.name}</p>
                      <p className="mt-2 text-xs font-mono uppercase tracking-[0.25em] text-zinc-500">
                        Unit Price
                      </p>
                      <p className="mt-1 text-sm font-mono text-zinc-300">
                        {new Intl.NumberFormat("en-US", {
                          style: "currency",
                          currency: item.currencyCode || currencyCode,
                        }).format(item.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="rounded-full border border-white/10 px-3 py-2 text-[10px] font-mono uppercase tracking-[0.25em] text-zinc-500 transition-all hover:border-red-400/40 hover:text-red-300 active:scale-95"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-4">
                    <div className="inline-flex items-center rounded-full border border-white/10 bg-black/30 p-1">
                      <button
                        type="button"
                        onClick={() => decrementItem(item.id)}
                        disabled={item.quantity <= 1}
                        className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-full text-lg text-zinc-300 transition-all hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent active:scale-95"
                      >
                        −
                      </button>
                      <span className="min-w-10 text-center text-sm font-black text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => incrementItem(item.id)}
                        className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-full text-lg text-zinc-300 transition-all hover:bg-white/10 active:scale-95"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-zinc-500">
                        Subtotal
                      </p>
                      <p className="mt-1 text-sm font-black text-white">
                        {new Intl.NumberFormat("en-US", {
                          style: "currency",
                          currency: item.currencyCode || currencyCode,
                        }).format(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleCheckout}
          disabled={items.length === 0 || isCheckingOut}
          className="mt-6 touch-manipulation rounded-full bg-white py-4 font-black uppercase tracking-[0.2em] text-black transition-all hover:bg-zinc-200 active:scale-[0.98]"
        >
          {isCheckingOut ? "Creating Checkout..." : "Initiate Checkout"}
        </button>
      </div>
    </>
  );
};

export default CartSidebar;
