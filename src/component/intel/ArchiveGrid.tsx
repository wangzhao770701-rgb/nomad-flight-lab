"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export type ArchiveItem = {
  handle: string;
  title: string;
  imageUrl: string;
  priceLabel: string;
};

export default function ArchiveGrid({ items }: { items: ArchiveItem[] }) {
  const [active, setActive] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <p className="font-mono text-xs text-zinc-600">
        [ NO_SIGNAL ] // Archive empty. Check Shopify catalog.
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-px bg-zinc-900 md:grid-cols-3">
      {items.map((item) => (
        <li key={item.handle} className="bg-zinc-950">
          <Link
            href={`/product/${item.handle}`}
            className="group relative block aspect-[3/4] overflow-hidden border border-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/60"
            onMouseEnter={() => setActive(item.handle)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(item.handle)}
            onBlur={() => setActive(null)}
          >
            <Image
              src={item.imageUrl}
              alt=""
              fill
              sizes="(max-width: 768px) 50vw, 33vw"
              className={`object-cover transition-[filter,transform] duration-150 ease-out group-hover:scale-[1.02] ${
                active === item.handle
                  ? "grayscale invert contrast-125"
                  : "grayscale-0"
              }`}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-80" />
            <div className="absolute inset-x-0 bottom-0 border-t border-zinc-800/80 bg-black/60 px-3 py-2 backdrop-blur-sm">
              <p className="truncate font-mono text-[10px] uppercase tracking-widest text-zinc-300">
                {item.title}
              </p>
              <p className="mt-0.5 font-mono text-[9px] tabular-nums text-zinc-600">{item.priceLabel}</p>
            </div>
            {active === item.handle ? (
              <span className="pointer-events-none absolute left-2 top-2 font-mono text-[9px] uppercase tracking-[0.2em] text-cyan-400/90">
                LOADING...
              </span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
