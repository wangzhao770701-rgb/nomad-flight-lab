import { getProductByHandle } from "@/lib/shopify";
import { notFound } from "next/navigation";
import ProductDetails from "./ProductDetails"; // 引入

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);

  if (!product) notFound();

  return (
    <div className="min-h-screen pt-24 pb-20 px-8 max-w-7xl mx-auto">
      <ProductDetails product={product} />
    </div>
  );
}