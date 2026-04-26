import type { Metadata } from "next";
import { isFilled } from "@prismicio/client";
import { SliceZone } from "@prismicio/react";
import { notFound } from "next/navigation";
import { createClient } from "@/prismicio";
import { components } from "@/slices";

export const dynamicParams = false;
export const revalidate = 60;

export async function generateStaticParams() {
  const client = createClient();
  const pages = await client.getAllByType("secondpage");
  return pages
    .filter((page) => Boolean(page.uid))
    .map((page) => ({ uid: page.uid as string }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ uid: string }>;
}): Promise<Metadata> {
  const { uid } = await params;
  const client = createClient();
  const page = await client
    .getByUID("secondpage", uid)
    .catch(() => null);
  if (!page) return { title: "Not Found" };
  const metaTitle = isFilled.keyText(page.data.meta_title)
    ? page.data.meta_title
    : uid.toUpperCase();
  const metaDescription = isFilled.keyText(page.data.meta_description)
    ? page.data.meta_description
    : "Nomad Flight Lab — tactical archive & protocols.";
  return {
    title: `${metaTitle} | Nomad Flight Lab`,
    description: metaDescription,
  };
}

function IntelFrame({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
      <div className="mb-10 border-b border-zinc-900 pb-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.45em] text-zinc-600">
          ROUTE_LOCKED // {heading}
        </p>
        <h1 className="mt-2 text-2xl font-black uppercase tracking-tighter text-zinc-100 sm:text-3xl">
          {heading}
        </h1>
      </div>
      {children}
    </div>
  );
}

export default async function IntelUidPage({ params }: { params: Promise<{ uid: string }> }) {
  const { uid } = await params;
  const client = createClient();
  const page = await client
    .getByUID("secondpage", uid)
    .catch(() => null);
  if (!page) notFound();
  const heading = isFilled.keyText(page.data.meta_title)
    ? page.data.meta_title
    : uid.toUpperCase();

  return (
    <IntelFrame heading={heading}>
      <SliceZone slices={page.data.slices} components={components} />
    </IntelFrame>
  );
}
