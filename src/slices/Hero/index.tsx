// src/slices/Hero/index.tsx
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";
import { PrismicText, PrismicRichText } from "@prismicio/react";
export default function Hero({ slice }: SliceComponentProps<Content.HeroSlice>): JSX.Element {
  return (
    <section className="relative h-[80vh] flex items-center justify-start px-8 border-b border-tech-border">
      <div className="z-10 max-w-4xl">
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic">
          {slice.primary.main_title}
        </h1>
        <p className="mt-4 text-zinc-400 text-xl font-mono uppercase tracking-widest">
          <PrismicText field={slice.primary.description} />
        </p>
        <div className="mt-8">
          <button className="px-8 py-4 bg-tech-blue text-white font-bold hover:bg-white hover:text-black transition-all duration-300">
            DISCOVER GEAR _
          </button>
        </div>
      </div>
      {/* 装饰性网格 */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 pointer-events-none" />
    </section>
  );
}