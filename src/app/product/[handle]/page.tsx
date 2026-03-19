import { getProductByHandle } from "@/lib/shopify";
import { notFound } from "next/navigation";
import ProductDetails from "./ProductDetails"; // 引入
import ProductGallery from "./ProductGallery"; // 引入图片轮播组件

// 每 60 秒在后台静默更新一次数据
// 这叫“增量静态再生”。老外访问的是 Vercel 缓存好的静态 HTML（秒开），而 Vercel 每隔 60 秒会悄悄去 Shopify 看看有没有改价格。这保证了速度和准确性的平衡。
export const revalidate = 60;
export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);

  if (!product) notFound();

 return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* 左侧：图片轮播（我们待会写） */}
        <ProductGallery images={product?.images?.edges || []} />
        
        {/* 右侧：商品信息与多变体选择 */}
        <ProductDetails product={product} />
      </div>
    </div>
  );
}