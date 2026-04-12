export default function SystemDossier() {
  return (
    <div className="relative mx-auto max-w-3xl border border-zinc-800 bg-zinc-950/80 px-6 py-10 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)] sm:px-10">
      <div
        className="pointer-events-none absolute inset-0 animate-[crt-jitter_4.2s_steps(2)_infinite] opacity-[0.12] mix-blend-overlay"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(255,255,255,0.04) 1px, rgba(255,255,255,0.04) 2px)",
        }}
      />
      <header className="relative border-b border-dashed border-zinc-700 pb-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-zinc-600">ISO_REF // DRAFT</p>
        <h1 className="mt-2 text-2xl font-black uppercase tracking-tighter text-zinc-100 sm:text-3xl">
          机密文件 · SYSTEM
        </h1>
        <p className="mt-3 max-w-prose font-mono text-xs leading-relaxed text-zinc-500">
          Nomad Flight Lab 将「修仙」的松弛感压进机能骨架：不是玄学周边，而是一套可迁移的装备逻辑——面料、负重、气候
          与移动办公节律，全部写进同一份 cold protocol。
        </p>
      </header>

      <section className="relative mt-8 space-y-6 font-mono text-xs leading-relaxed text-zinc-400">
        <div>
          <h2 className="mb-2 text-[10px] font-bold uppercase tracking-[0.35em] text-zinc-600">[ 01_MANIFESTO ]</h2>
          <p>
            我们相信城市是野外的一种。Archive 里陈列的不是 SKU，而是可执行的 layer：外壳、中层、贴身传感。每一件单品都带编号与场记，像战术简报一样冷淡、可读。
          </p>
        </div>
        <div>
          <h2 className="mb-2 text-[10px] font-bold uppercase tracking-[0.35em] text-zinc-600">[ 02_FIELD_NOTE ]</h2>
          <p>
            模特图与场记将迁移到 Prismic SliceZone（此处为静态占位）。后续可在后台拼接长卷轴、灰阶冲洗与坐标水印，保持「港片夜景 + 工业档案」的混合质感。
          </p>
        </div>
        <div className="border border-zinc-800 bg-black/40 p-4 text-[10px] text-zinc-500">
          <p className="uppercase tracking-widest text-zinc-600">Checksum</p>
          <p className="mt-2 tabular-nums">SIG: 7F-A2-01 // REV: 2026-Q2 // CLEARANCE: L3</p>
        </div>
      </section>

    </div>
  );
}
