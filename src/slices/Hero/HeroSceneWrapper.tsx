"use client";

import dynamic from "next/dynamic";

const HeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="text-[10px] font-mono text-zinc-600 tracking-[0.3em] uppercase animate-pulse">
        Initializing_3D_Engine...
      </div>
    </div>
  )
});

export default function HeroSceneWrapper() {
  return <HeroScene />;
}