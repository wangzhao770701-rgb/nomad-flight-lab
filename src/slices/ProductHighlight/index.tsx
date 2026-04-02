import { Content } from "@prismicio/client";
import { SliceComponentProps, PrismicRichText } from "@prismicio/react";
import { getProductByHandle } from "@/lib/shopify"; // 引入刚才写的函数
import Image from "next/image"; // Next.js 图片优化
import Link from "next/link";

export default async function ProductHighlight({ slice }: SliceComponentProps<Content.ProductHighlightSlice>) {
  // 1. 根据 Prismic 填写的 handle 去拿 Shopify 数据
  const productHandle = slice.primary.product_handle as string;
  const product = await getProductByHandle(productHandle);

  // 如果没拿到产品，渲染个占位符，不让页面崩掉
  if (!product) return <section className="py-20 text-center">产品加载中或 Handle 填写错误...</section>;

  const mainImage = product.images.edges[0]?.node;

  return (
    <section className="py-20 px-8 bg-black text-white border-b border-zinc-800">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

        {/* 左侧：文字信息 */}
        <div className="order-2 md:order-1">
          <span className="text-blue-500 font-mono text-sm tracking-[0.3em] uppercase">
            {slice.primary.title || "Featured Gear"}
          </span>

          <h2 className="text-4xl md:text-6xl font-bold mt-4 mb-6 tracking-tighter uppercase">
            {product.title}
          </h2>

          <div className="text-zinc-400 mb-8 font-light leading-relaxed">
            {/* 1. Prismic 描述兜底 */}
            <PrismicRichText field={slice.primary.description} />

            {/* 2. 价格安全展示：如果没拿到价格，显示 TBD（待定）或者隐藏 */}
            {product?.priceRange?.minVariantPrice ? (
              <p className="mt-4 text-white font-mono text-xl tracking-tighter">
                <span className="text-zinc-500 mr-2 opacity-50">PRICE//</span>
                {product.priceRange.minVariantPrice.currencyCode}{' '}
                {parseFloat(product.priceRange.minVariantPrice.amount).toFixed(2)}
              </p>
            ) : (
              <p className="mt-4 text-zinc-500 font-mono text-sm italic">
                [ PRICE_DATA_PENDING... ]
              </p>
            )}
          </div>

          <Link
            href={`/product/${product.handle}`}
            className="group relative inline-flex px-8 py-3 border border-white overflow-hidden transition-all"
          >
            <span className="relative z-10 group-hover:text-black transition-colors font-bold uppercase">
              Buy Now _
            </span>
            <div className="absolute inset-0 bg-white translate-y-[101%] group-hover:translate-y-0 transition-transform duration-300" />
          </Link>
        </div>

        {/* 右侧：Shopify 真实图片 */}
        <div className="order-1 md:order-2 relative aspect-square bg-zinc-900 border border-zinc-800 flex items-center justify-center overflow-hidden">
          {mainImage ? (
            <Image
              src={mainImage.url}
              alt={mainImage.altText || product.title}
              fill
              className="object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500"
              placeholder="blur"
              blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjMTExMTFiIi8+PC9zdmc+"
            />
          ) : (
            <div className="text-zinc-700">NO IMAGE</div>
          )}

          {/* 装饰性遮罩和边角 */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
          <div className="absolute top-4 right-4 text-[10px] text-blue-500 font-mono">
            LIVE_DATA_FEED
          </div>
        </div>

      </div>
    </section>
  );
}
