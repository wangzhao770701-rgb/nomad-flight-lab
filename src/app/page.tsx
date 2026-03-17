// src/app/page.tsx
import { Metadata } from "next";
import { SliceZone } from "@prismicio/react";
import { createClient } from "@/prismicio";
import { components } from "@/slices";

export default async function Page() {
  const client = createClient();
  const page = await client.getSingle("home_page"); // 获取后台首页数据

  return <SliceZone slices={page.data.slices} components={components} />;
}