import { Content, isFilled } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";
import RichTextReveal from "./RichTextReveal";

export type RichTextProps = SliceComponentProps<Content.RichTextSlice>;

/**
 * RichText slice — renders `slice.primary.text` (StructuredText) with a
 * scroll-triggered blur-to-sharp + translate-up reveal per block.
 *
 * Animation is purely CSS (no GSAP dependency).  Each `<p>`, `<h*>`,
 * `<ul>`, `<ol>`, `<pre>` inside `.rich-text-reveal` gets a staggered
 * delay from the `--child-index` custom property set below.
 */
export default function RichText({ slice }: RichTextProps) {
  if (!isFilled.richText(slice.primary.text)) return null;

  return (
    <section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 sm:py-16 md:py-20"
    >
      <RichTextReveal>
        <PrismicRichText
          field={slice.primary.text}
          components={{
            heading1: ({ children, key }) => (
              <h1
                key={key}
                className="rich-text-child mb-6 text-3xl font-black uppercase leading-tight tracking-tighter text-zinc-100 sm:text-4xl md:text-5xl"
              >
                {children}
              </h1>
            ),
            heading2: ({ children, key }) => (
              <h2
                key={key}
                className="rich-text-child mb-5 mt-10 text-2xl font-bold uppercase leading-tight tracking-tight text-zinc-100 sm:text-3xl"
              >
                {children}
              </h2>
            ),
            heading3: ({ children, key }) => (
              <h3
                key={key}
                className="rich-text-child mb-4 mt-8 font-mono text-[11px] font-bold uppercase tracking-[0.35em] text-cyan-400/80"
              >
                {children}
              </h3>
            ),
            heading4: ({ children, key }) => (
              <h4
                key={key}
                className="rich-text-child mb-3 mt-6 font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500"
              >
                {children}
              </h4>
            ),
            paragraph: ({ children, key }) => (
              <p
                key={key}
                className="rich-text-child mb-5 text-sm leading-relaxed text-zinc-400 sm:text-[15px]"
              >
                {children}
              </p>
            ),
            preformatted: ({ children, key }) => (
              <pre
                key={key}
                className="rich-text-child mb-5 overflow-x-auto border border-zinc-800 bg-zinc-900/60 p-4 font-mono text-xs text-zinc-300"
              >
                {children}
              </pre>
            ),
            listItem: ({ children, key }) => (
              <li
                key={key}
                className="rich-text-child mb-2 flex items-start gap-2 text-sm text-zinc-400 sm:text-[15px]"
              >
                <span className="mt-[0.45em] h-1 w-1 shrink-0 rounded-full bg-cyan-500/70" />
                {children}
              </li>
            ),
            oListItem: ({ children, key }) => (
              <li
                key={key}
                className="rich-text-child mb-2 font-mono text-sm text-zinc-400 sm:text-[15px]"
              >
                {children}
              </li>
            ),
            list: ({ children, key }) => (
              <ul key={key} className="rich-text-child mb-5 space-y-1 pl-1">
                {children}
              </ul>
            ),
            oList: ({ children, key }) => (
              <ol key={key} className="rich-text-child mb-5 list-decimal pl-5 space-y-1">
                {children}
              </ol>
            ),
            strong: ({ children, key }) => (
              <strong key={key} className="font-semibold text-zinc-200">
                {children}
              </strong>
            ),
            em: ({ children, key }) => (
              <em key={key} className="italic text-zinc-300">
                {children}
              </em>
            ),
            hyperlink: ({ children, key, node }) => (
              <a
                key={key}
                href={"url" in node.data ? node.data.url : "#"}
                target={"target" in node.data ? node.data.target ?? undefined : undefined}
                rel="noopener noreferrer"
                className="border-b border-cyan-500/50 text-cyan-400/90 transition-colors hover:border-cyan-400 hover:text-cyan-300"
              >
                {children}
              </a>
            ),
          }}
        />
      </RichTextReveal>
    </section>
  );
}
