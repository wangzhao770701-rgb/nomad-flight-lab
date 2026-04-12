"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { SliceZone } from "@prismicio/react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import { components } from "@/slices";
import type { Product } from "@/lib/shopify";
import { useCartStore } from "@/store/useCartStore";
import type { HomePageDocumentData } from "../../../prismicio-types";

gsap.registerPlugin(useGSAP);

type VariantNode = Product["variants"]["edges"][number]["node"];

function TacticalSpecsTable({ product }: { product: Product }) {
  const idTail = product.id.split("/").pop() ?? "—";
  const rows = useMemo(
    () => [
      { key: "[ HANDLE ]", val: product.handle },
      { key: "[ NODE_ID ]", val: idTail },
      { key: "[ SHELL ]", val: "[ COMPOSITE / FIELD-RATED ]" },
      { key: "[ WEIGHT ]", val: "[ SEE_MANUAL ]" },
      { key: "[ WEATHER ]", val: "[ UNCLASSIFIED ]" },
    ],
    [product.handle, product.id, idTail]
  );

  return (
    <div className="border border-zinc-800 bg-black/40">
      <table className="w-full border-collapse font-mono text-[10px] uppercase tracking-wide text-zinc-400">
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b border-zinc-900 last:border-0">
              <td className="w-[42%] px-3 py-2 text-zinc-600">{row.key}</td>
              <td className="px-3 py-2 text-zinc-300">{row.val}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TacticalAcquireButton({
  disabled,
  onAcquire,
}: {
  disabled: boolean;
  onAcquire: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  const pulse = () => {
    const el = ref.current;
    if (!el) return;
    gsap
      .timeline()
      .to(el, { scale: 0.96, duration: 0.08, ease: "power2.in" })
      .to(el, {
        scale: 1,
        duration: 0.35,
        ease: "elastic.out(1,0.35)",
      })
      .to(
        el,
        {
          boxShadow: "0 0 0 0 rgba(34,211,238,0)",
          duration: 0.01,
        },
        "<"
      )
      .to(el, {
        boxShadow: "0 0 24px 2px rgba(34,211,238,0.35)",
        duration: 0.2,
        ease: "power2.out",
      })
      .to(el, { boxShadow: "0 0 0 0 rgba(34,211,238,0)", duration: 0.5, ease: "power2.out" });
  };

  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        pulse();
        onAcquire();
      }}
      className="group relative mt-8 w-full touch-manipulation overflow-hidden border border-cyan-900/50 bg-zinc-950 py-4 font-mono text-xs font-bold uppercase tracking-[0.25em] text-cyan-100 transition-colors hover:border-cyan-500/60 hover:bg-cyan-950/20 disabled:cursor-not-allowed disabled:border-zinc-800 disabled:text-zinc-600"
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {disabled ? "[ OFFLINE ] // OUT_OF_STOCK" : "[ ACQUIRE ] // ADD_TO_CART"}
      </span>
      <span
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-disabled:opacity-0"
        style={{
          background:
            "linear-gradient(105deg, transparent 40%, rgba(34,211,238,0.12) 50%, transparent 60%)",
        }}
      />
    </button>
  );
}

export default function TacticalProductExperience({ product }: { product: Product }) {
  const variants = product.variants?.edges ?? [];
  const [selectedVariant, setSelectedVariant] = useState<VariantNode | undefined>(
    variants[0]?.node
  );
  const [manualImage, setManualImage] = useState<string | null>(null);
  const { addItem } = useCartStore();

  const images = product.images?.edges ?? [];
  const activeImage =
    manualImage ||
    selectedVariant?.image?.url ||
    images[0]?.node?.url ||
    "";

  const heroClipRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = heroClipRef.current;
      if (!el) return;
      gsap.fromTo(
        el,
        { clipPath: "inset(0 50% 0 50%)" },
        { clipPath: "inset(0 0% 0 0%)", duration: 0.85, ease: "power3.out", delay: 0.08 }
      );
    },
    { scope: heroClipRef, dependencies: [product.handle] }
  );

  useEffect(() => {
    setSelectedVariant(product.variants?.edges?.[0]?.node);
    setManualImage(null);
  }, [product.handle, product.id]);

  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: selectedVariant?.price.currencyCode || "USD",
  }).format(parseFloat(selectedVariant?.price.amount || "0"));

  const rawDescription = (product.descriptionHtml?.trim() || product.description || "").trim();
  const descriptionIsHtml = rawDescription.includes("<") && rawDescription.includes(">");

  const handleAddToCart = () => {
    if (!selectedVariant?.availableForSale) return;
    addItem({
      id: selectedVariant.id,
      name:
        selectedVariant.title && selectedVariant.title !== "Default Title"
          ? `${product.title} / ${selectedVariant.title}`
          : product.title,
      price: parseFloat(selectedVariant.price.amount || "0"),
      quantity: 1,
      currencyCode: selectedVariant.price.currencyCode || "USD",
    });
    window.dispatchEvent(new CustomEvent("open-cart"));
  };

  /** Prismic SliceZone: pass slices when `product_page` (or similar) exists; UID 建议与 Shopify handle 对齐。 */
  const prismicSlices = useMemo<HomePageDocumentData["slices"]>(() => [], []);

  const colorLockLabel = selectedVariant?.title ?? "NULL";

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 pb-20 pt-6 lg:flex-row lg:gap-12 lg:px-8">
      <aside className="lg:sticky lg:top-24 lg:w-[min(46%,28rem)] lg:self-start lg:shrink-0">
        <div
          ref={heroClipRef}
          className="relative aspect-[4/5] overflow-hidden border border-zinc-800 bg-zinc-950"
        >
          {activeImage ? (
            <Image
              src={activeImage}
              alt={product.title}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 420px"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center font-mono text-[10px] text-zinc-600">
              [ NO_VISUAL_FEED ]
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 border border-white/5" />
          <div className="pointer-events-none absolute bottom-3 right-3 font-mono text-[9px] uppercase tracking-widest text-zinc-600">
            FEED_LIVE
          </div>
        </div>

        {images.length > 0 ? (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-webkit-overflow-scrolling:touch]">
            {images.map(({ node: img }) => (
              <button
                key={img.url}
                type="button"
                onClick={() => setManualImage(img.url)}
                className={`relative h-16 w-16 shrink-0 overflow-hidden border transition-colors ${
                  activeImage === img.url ? "border-cyan-500/70" : "border-zinc-800 hover:border-zinc-600"
                }`}
              >
                <Image src={img.url} alt="" fill className="object-cover" sizes="64px" />
              </button>
            ))}
          </div>
        ) : null}
      </aside>

      <div className="min-w-0 flex-1 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:pr-1">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-600"
        >
          <Link href="/" className="hover:text-zinc-300">
            ROOT
          </Link>
          <span className="text-zinc-800">/</span>
          <Link href="/archive" className="hover:text-zinc-300">
            ARCHIVE
          </Link>
          <span className="text-zinc-800">/</span>
          <span className="text-zinc-400">{product.handle}</span>
        </nav>

        <header className="border-b border-zinc-900 pb-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-zinc-600">
            [ NAME ] // Shopify.product.title — Prismic 对齐后可改为 document.data.name
          </p>
          <h1 className="mt-2 text-3xl font-black uppercase leading-none tracking-tighter text-zinc-100 sm:text-4xl md:text-5xl">
            {product.title}
          </h1>
          <p className="mt-4 font-mono text-2xl tabular-nums tracking-tight text-cyan-500/90">
            <span className="mr-2 text-sm text-zinc-600">[ PRICE ]</span>
            {formattedPrice}
          </p>
        </header>

        <section className="border-b border-zinc-900 py-8">
          <h2 className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.35em] text-zinc-600">
            [ + ] SPEC_TABLE
          </h2>
          <TacticalSpecsTable product={product} />
        </section>

        <section className="border-b border-zinc-900 py-8">
          <h2 className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.35em] text-zinc-600">
            [ COLOR_CHANNEL ] // 预留 · 与 variant / metafield 联动
          </h2>
          <p className="mb-4 font-mono text-[10px] text-zinc-600">
            COLOR_LOCK: <span className="text-cyan-500/80">{colorLockLabel}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {variants.map(({ node: v }) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setSelectedVariant(v);
                  setManualImage(null);
                }}
                disabled={!v.availableForSale}
                className={`min-h-[44px] min-w-[44px] touch-manipulation border px-4 py-2 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                  selectedVariant?.id === v.id
                    ? "border-cyan-500/70 bg-cyan-950/30 text-cyan-100"
                    : "border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300"
                } ${!v.availableForSale ? "cursor-not-allowed opacity-30" : ""}`}
              >
                {v.title}
              </button>
            ))}
          </div>
        </section>

        <section className="border-b border-zinc-900 py-8">
          <h2 className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.35em] text-zinc-600">
            [ DESCRIPTION ] // description 或 descriptionHtml
          </h2>
          {descriptionIsHtml ? (
            <div
              className="prose prose-invert max-w-none text-sm leading-relaxed text-zinc-400 prose-p:my-2 prose-headings:font-mono prose-headings:text-xs prose-headings:uppercase prose-headings:tracking-widest"
              dangerouslySetInnerHTML={{ __html: rawDescription }}
            />
          ) : (
            <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-zinc-400">
              {rawDescription || "[ NO_DESCRIPTION_LOADED ]"}
            </div>
          )}
        </section>

        <TacticalAcquireButton
          disabled={!selectedVariant?.availableForSale}
          onAcquire={handleAddToCart}
        />

        <p className="mt-4 font-mono text-[9px] uppercase tracking-widest text-zinc-700">
          SECURE_TX // v4 · UNIT_{selectedVariant?.id.split("/").pop() ?? "—"}
        </p>

        <section className="mt-14 border-t border-zinc-900 pt-10">
          <h2 className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.35em] text-zinc-600">
            [ EXTENDED_INTEL ] // Prismic &lt;SliceZone /&gt;
          </h2>
          <p className="mb-6 max-w-prose font-mono text-[10px] leading-relaxed text-zinc-600">
            在 Prismic 建立与 handle 同 UID 的文档后，将下方 slices 替换为 document.data.slices 即可挂载切片（模特图、长文等）。
          </p>
          <SliceZone slices={prismicSlices} components={components} />
        </section>
      </div>
    </div>
  );
}
