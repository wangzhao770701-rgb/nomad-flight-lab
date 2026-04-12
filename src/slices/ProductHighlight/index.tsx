import { Content, isFilled } from "@prismicio/client";
import { SliceComponentProps, PrismicRichText } from "@prismicio/react";
import { getProductByHandle } from "@/lib/shopify";
import Image from "next/image";
import Link from "next/link";

export default async function ProductGrid({ slice }: SliceComponentProps<Content.ProductHighlightSlice>) {
  const rawHandles = slice.primary.product_handle;
  const entries = Array.isArray(rawHandles) ? rawHandles : [];

  const productData = await Promise.all(
    entries.map(async (entry) => {
      const handle = entry.handle?.trim();
      if (!handle) {
        return { entry, product: null as Awaited<ReturnType<typeof getProductByHandle>> };
      }
      const product = await getProductByHandle(handle);
      if (!product) {
        console.warn(`[ProductHighlight] shopifyProduct is null for handle: "${handle}"`);
      }
      return { entry, product };
    })
  );

  const rows = productData.filter((row) => row.entry.handle?.trim());

  if (rows.length === 0) {
    return null;
  }

  return (
    <section className="py-16 sm:py-20 bg-black text-white border-b border-zinc-900 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mb-8 sm:mb-10 flex justify-between items-end gap-4">
        <div>
          <span className="text-blue-500 font-mono text-xs tracking-[0.3em] uppercase block mb-2">
            Tactical Equipment
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tighter uppercase">
            Gear_Collection //
          </h2>
        </div>
        <div className="hidden md:block text-zinc-500 font-mono text-[10px] shrink-0">
          SCROLL_TO_EXPLORE ⮕
        </div>
      </div>

      {/* 与早期 slice 一致：横向一排大卡 + 溢出滚动，移动端卡片宽度随屏宽留出边距 */}
      <div className="product-slide-scroller flex overflow-x-auto overscroll-x-contain snap-x snap-mandatory gap-4 sm:gap-5 scroll-smooth pb-10 pl-4 pr-4 sm:pl-8 sm:pr-8 [-webkit-overflow-scrolling:touch]">
        {rows.map(({ entry, product }, index) => {
          const mainImage = product?.images.edges[0]?.node;
          const handle = entry.handle!.trim();

          const card = (
            <article className="flex h-full min-h-0 flex-col border border-zinc-800 bg-zinc-950/50 overflow-hidden snap-start shrink-0 w-[min(17.5rem,calc(100vw-2.5rem))] sm:w-[17.5rem] md:w-[20rem] transition-colors duration-500 hover:border-blue-500 group">
              <div className="flex justify-between items-center px-3 py-2 border-b border-zinc-900 bg-black">
                <span className="text-[10px] font-mono text-zinc-500 truncate max-w-[75%]">
                  {handle}
                </span>
                <span className="text-[10px] font-mono text-zinc-600 tabular-nums shrink-0 ml-2">
                  ID_{index.toString().padStart(3, "0")}
                </span>
              </div>

              <div className="relative aspect-square overflow-hidden bg-zinc-900">
                {mainImage ? (
                  <Image
                    src={mainImage.url}
                    alt={mainImage.altText || product?.title || handle}
                    fill
                    sizes="(max-width: 640px) 85vw, 320px"
                    className="object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-zinc-600 font-mono text-xs px-4 text-center">
                    NO_SIGNAL
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
              </div>

              <div className="p-4 flex flex-col flex-1 min-h-0">
                <h3 className="text-base sm:text-lg font-bold uppercase tracking-tighter mb-2 truncate">
                  {product?.title ?? handle}
                </h3>

                {isFilled.richText(entry.description) ? (
                  <div className="text-xs sm:text-sm text-zinc-400 font-light mb-4 line-clamp-3 min-h-0 [&_p]:my-0 [&_p+p]:mt-2">
                    <PrismicRichText field={entry.description} />
                  </div>
                ) : (
                  <div className="flex-1 min-h-[0.5rem]" />
                )}

                <div className="flex justify-between items-center gap-3 pt-4 mt-auto border-t border-zinc-900">
                  {product?.priceRange?.minVariantPrice ? (
                    <span className="font-mono text-sm tabular-nums">
                      <span className="text-zinc-600 mr-1">$</span>
                      {parseFloat(product.priceRange.minVariantPrice.amount).toFixed(2)}
                    </span>
                  ) : (
                    <span className="font-mono text-sm text-zinc-600">—</span>
                  )}
                  <span className="text-[10px] font-bold uppercase border-b border-blue-500 pb-1 text-zinc-300 group-hover:text-blue-400 transition-colors shrink-0">
                    View Details +
                  </span>
                </div>
              </div>
            </article>
          );

          const cardClass =
            "product-slide-item block h-full min-h-0 outline-none rounded-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black";

          const lookbookUnit = `[${handle.toUpperCase().replace(/-/g, "_")}]`;
          const lookbookCoords = `X:${(114.22 + index * 4.17).toFixed(2)}  Y:${(28.04 - index * 1.33).toFixed(2)}`;

          return (
            <Link
              key={`${handle}-${index}`}
              href={`/product/${handle}`}
              className={cardClass}
              data-lookbook-unit={lookbookUnit}
              data-lookbook-coords={lookbookCoords}
            >
              {card}
            </Link>
          );
        })}

        <div className="snap-start shrink-0 w-2 sm:w-6" aria-hidden />
      </div>
    </section>
  );
}
