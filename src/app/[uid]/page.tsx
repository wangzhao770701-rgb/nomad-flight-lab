import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArchiveGrid, { type ArchiveItem } from "@/component/intel/ArchiveGrid";
import SupportProtocol from "@/component/intel/SupportProtocol";
import SystemDossier from "@/component/intel/SystemDossier";
import { getProducts } from "@/lib/shopify";

export const dynamicParams = false;
export const revalidate = 60;

const INTEL_UIDS = ["archive", "system", "support"] as const;
type IntelUid = (typeof INTEL_UIDS)[number];

function isIntelUid(uid: string): uid is IntelUid {
  return (INTEL_UIDS as readonly string[]).includes(uid);
}

export function generateStaticParams() {
  return INTEL_UIDS.map((uid) => ({ uid }));
}

const titles: Record<IntelUid, string> = {
  archive: "01_ARCHIVE",
  system: "02_SYSTEM",
  support: "03_SUPPORT",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ uid: string }>;
}): Promise<Metadata> {
  const { uid } = await params;
  if (!isIntelUid(uid)) return { title: "Not Found" };
  return {
    title: `${titles[uid]} | Nomad Flight Lab`,
    description: "Nomad Flight Lab — tactical archive & protocols.",
  };
}

function IntelFrame({ uid, children }: { uid: IntelUid; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
      <div className="mb-10 border-b border-zinc-900 pb-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.45em] text-zinc-600">
          ROUTE_LOCKED // {titles[uid]}
        </p>
        <h1 className="mt-2 text-2xl font-black uppercase tracking-tighter text-zinc-100 sm:text-3xl">
          {uid === "archive" && "Archive · 全件索引"}
          {uid === "system" && "System · 机密卷宗"}
          {uid === "support" && "Support · 后勤协议"}
        </h1>
      </div>
      {children}
    </div>
  );
}

export default async function IntelUidPage({ params }: { params: Promise<{ uid: string }> }) {
  const { uid } = await params;
  if (!isIntelUid(uid)) notFound();

  if (uid === "archive") {
    const products = await getProducts();
    const items: ArchiveItem[] = products.map((p) => {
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
      <IntelFrame uid="archive">
        <ArchiveGrid items={items} />
      </IntelFrame>
    );
  }

  if (uid === "system") {
    return (
      <IntelFrame uid="system">
        <SystemDossier />
      </IntelFrame>
    );
  }

  return (
    <IntelFrame uid="support">
      <SupportProtocol />
    </IntelFrame>
  );
}
