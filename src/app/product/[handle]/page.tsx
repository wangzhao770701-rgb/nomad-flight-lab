import { getProductByHandle } from "@/lib/shopify";
import TacticalProductExperience from "@/component/product/TacticalProductExperience";
import { notFound } from "next/navigation";

export const revalidate = 60;

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);

  if (!product) notFound();

  return <TacticalProductExperience product={product} />;
}
