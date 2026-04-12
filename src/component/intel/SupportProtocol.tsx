export default function SupportProtocol() {
  return (
    <div className="mx-auto max-w-3xl space-y-10 border border-zinc-800 bg-zinc-950/60 px-5 py-8 font-mono text-xs text-zinc-400 sm:px-8">
      <header className="border-b border-zinc-800 pb-6">
        <p className="text-[10px] uppercase tracking-[0.4em] text-zinc-600">[ 03_SUPPORT ]</p>
        <h1 className="mt-2 text-xl font-bold uppercase tracking-tight text-zinc-100 sm:text-2xl">
          Protocol // Logistics
        </h1>
        <p className="mt-2 max-w-prose text-[11px] leading-relaxed text-zinc-500">
          以下为占位条款。上线前请替换为真实退换货政策与尺码说明。
        </p>
      </header>

      <section>
        <h2 className="mb-3 text-[10px] font-bold uppercase tracking-[0.35em] text-zinc-600">[ + ] SIZE_MATRIX</h2>
        <div className="overflow-x-auto border border-zinc-800">
          <table className="w-full min-w-[280px] border-collapse text-left text-[10px] uppercase tracking-wide">
            <thead>
              <tr className="border-b border-zinc-800 bg-black/50 text-zinc-500">
                <th className="px-3 py-2 font-normal">[ UNIT ]</th>
                <th className="px-3 py-2 font-normal">[ CHEST ]</th>
                <th className="px-3 py-2 font-normal">[ LENGTH ]</th>
              </tr>
            </thead>
            <tbody className="text-zinc-400">
              {[
                ["S", "88–96", "66"],
                ["M", "96–104", "68"],
                ["L", "104–112", "70"],
                ["XL", "112–120", "72"],
              ].map(([unit, chest, len]) => (
                <tr key={unit} className="border-b border-zinc-900 last:border-0">
                  <td className="px-3 py-2 tabular-nums text-cyan-500/80">{unit}</td>
                  <td className="px-3 py-2 tabular-nums">{chest}</td>
                  <td className="px-3 py-2 tabular-nums">{len}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-[10px] font-bold uppercase tracking-[0.35em] text-zinc-600">[ + ] RETURN_RMA</h2>
        <ul className="space-y-2 border border-zinc-800 bg-black/30 p-4 text-[11px] leading-relaxed text-zinc-500">
          <li>+ 签收 14 日内可申请退货；需保持吊牌与封装完好。</li>
          <li>+ 定制或改码订单不适用无理由退货。</li>
          <li>+ 发起 RMA 请邮件至 support@example.com，标题格式：RMA_[ORDER_ID]。</li>
        </ul>
      </section>
    </div>
  );
}
