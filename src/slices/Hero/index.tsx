// src/slices/Hero/index.tsx
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";
import InteractiveHeroClient from "./InteractiveHeroClient";

export default function Hero({ slice }: SliceComponentProps<Content.HeroSlice>) {
  return <InteractiveHeroClient slice={slice} />;
}
