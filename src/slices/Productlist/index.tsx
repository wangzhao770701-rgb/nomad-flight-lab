import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";
import ArchiveGrid, { type ArchiveItem } from "@/component/intel/ArchiveGrid";
import { getProducts } from "@/lib/shopify";

/**
 * Props for `Productlist`.
 */
export type ProductlistProps = SliceComponentProps<Content.ProductlistSlice>;

/**
 * Component for "Productlist" Slices.
 */
export default async function Productlist({ slice }: ProductlistProps) {
  const products = await getProducts();
  const rowCount = Math.max(1, Number(slice.primary.row_num ?? 2));
  const desktopColumns = 3;
  const maxItems = rowCount * desktopColumns;
  const items: ArchiveItem[] = products.slice(0, maxItems).map((p) => {
    const img = p.images?.edges?.[0]?.node?.url;
    const amount = p.priceRange?.minVariantPrice?.amount ?? "0";
    const cur = p.priceRange?.minVariantPrice?.currencyCode ?? "USD";
    const priceLabel = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: cur,
    }).format(parseFloat(amount));
    return {
      handle: p.handle,
      title: p.title,
      imageUrl: img || "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8",
      priceLabel,
    };
  });

  return (
    <section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      className="space-y-4"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-600">
        ARCHIVE_GRID // rows: {rowCount}
      </p>
      <ArchiveGrid items={items} />
    </section>
  );
}
