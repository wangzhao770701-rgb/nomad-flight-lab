"use client";

import { useEffect, useRef, useState } from "react";
import { Content } from "@prismicio/client";
import gsap from "gsap";

export default function InteractiveHeroClient({ slice }: { slice: Content.HeroSlice }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const paramsRef = useRef<HTMLDivElement>(null);

  const [reticleState, setReticleState] = useState<"default" | "info" | "product">("default");
  const [isDesktopPointer, setIsDesktopPointer] = useState(false);
  
  // 预设参数，用于文字干扰动画
  const defaultParams = ["#TC-V2.4", "Ti-6Al-4V", "24kN"];
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*";

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setIsDesktopPointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const reticle = reticleRef.current;
    if (!container || !reticle || !isDesktopPointer) return;

    // 隐藏原生光标
    container.style.cursor = "none";

    // 鼠标移动跟随
    const onMouseMove = (e: MouseEvent) => {
      // 减去宽高的一半让中心对齐
      gsap.to(reticle, {
        x: e.clientX - 16,
        y: e.clientY - 16,
        duration: 0.15,
        ease: "power2.out",
      });
    };

    container.addEventListener("mousemove", onMouseMove);
    
    // 鼠标移出容器恢复默认
    const onMouseLeave = () => {
      gsap.to(reticle, { opacity: 0, duration: 0.2 });
    };
    
    const onMouseEnter = () => {
      gsap.to(reticle, { opacity: 1, duration: 0.2 });
    };

    container.addEventListener("mouseleave", onMouseLeave);
    container.addEventListener("mouseenter", onMouseEnter);

    return () => {
      container.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("mouseleave", onMouseLeave);
      container.removeEventListener("mouseenter", onMouseEnter);
      container.style.cursor = "auto";
    };
  }, [isDesktopPointer]);

  // 准星状态样式映射
  const getReticleStyle = () => {
    switch (reticleState) {
      case "info":
        // 左侧信息区：不显示准星，改为默认鼠标或者只保留最微弱的白点
        return "opacity-0";
      case "product":
        // 右侧产品区：霓虹绿，稍微放大
        return "border-[#00FF41] scale-125 shadow-[0_0_15px_rgba(0,255,65,0.5)]";
      default:
        // 默认白灰
        return "border-white/50 scale-100";
    }
  };

  // 触发数据重组特效
  const triggerScramble = () => {
    if (!paramsRef.current) return;
    const targets = paramsRef.current.querySelectorAll(".scramble-text");
    
    targets.forEach((target, i) => {
      const finalWord = defaultParams[i];
      let iterations = 0;
      const maxIterations = 10;
      
      const interval = setInterval(() => {
        target.textContent = finalWord
          .split("")
          .map((char, index) => {
            if (index < (iterations / maxIterations) * finalWord.length) {
              return finalWord[index];
            }
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("");
          
        iterations++;
        if (iterations >= maxIterations) {
          clearInterval(interval);
          target.textContent = finalWord;
        }
      }, 30);
    });
  };

  return (
      <section
      ref={containerRef}
        className="relative flex min-h-[85svh] sm:min-h-screen w-full flex-col overflow-x-clip overflow-y-hidden bg-zinc-950 border-y border-slate-800"
    >
      {/* --- 全局准星 Reticle (四个角括号样式) --- */}
      {isDesktopPointer ? (
      <div
        ref={reticleRef}
        className={`pointer-events-none fixed top-0 left-0 z-50 h-10 w-10 transition-all duration-300 ease-out opacity-0 flex items-center justify-center ${getReticleStyle()}`}
      >
        <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-current" />
        <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-current" />
        <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-current" />
        <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-current" />
        <div className={`h-1 w-1 rounded-full ${reticleState === 'product' ? 'bg-[#00FF41]' : 'bg-white/50'}`} />
      </div>
      ) : null}

      {/* ================= 全屏背景与覆盖层 ================= */}
      {/* 1. 高清机能风挂件主图 (全屏背景) */}
      <div 
        className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1616423640778-28d1b53229bd?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center transition-all duration-700 grayscale contrast-150"
      />
      
      {/* 2. 鼠标移入核心区的质感增强层 (mix-blend & backdrop-filter) */}
      <div className={`absolute inset-0 bg-[#00FF41]/5 mix-blend-color-dodge transition-opacity duration-500 pointer-events-none ${reticleState === 'product' ? 'opacity-100' : 'opacity-0'}`} />
      <div className={`absolute inset-0 backdrop-saturate-150 transition-opacity duration-500 pointer-events-none ${reticleState === 'product' ? 'opacity-100' : 'opacity-0'}`} />

      {/* 3. 透明度 20% 的黑色网格纹理与扫描线 */}
      <div className="absolute inset-0 z-0 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] opacity-20" />
      <div className="absolute inset-0 z-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] opacity-20" />

      {/* ================= HUD 元素 ================= */}
      {/* 顶部 Logo */}
      <div className="absolute top-5 left-4 sm:top-8 sm:left-8 md:top-10 md:left-10 z-20 pointer-events-none">
        <h2 className="text-sm sm:text-base md:text-xl font-mono font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] text-white/90 drop-shadow-md">
          [ SYSTEM_ARCHIVE ]
        </h2>
      </div>

      {/* 右下角参数标签与按钮 */}
      <div className="absolute bottom-5 right-4 sm:bottom-8 sm:right-8 md:bottom-10 md:right-10 z-20 flex flex-col items-end gap-2 sm:gap-4">
        <div className="text-[10px] sm:text-[11px] font-mono text-[#00FF41] uppercase tracking-[0.2em] sm:tracking-[0.3em] bg-black/60 px-3 py-1.5 sm:px-4 sm:py-2 border border-[#00FF41]/30 backdrop-blur-md">
          [OBJECT_REF: Ti-V2]
        </div>
        <button className="group relative h-10 sm:h-12 px-5 sm:px-8 flex items-center justify-center overflow-hidden border border-white/50 bg-white/10 hover:border-white transition-all backdrop-blur-md">
          <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
          <span className="relative z-10 text-[10px] sm:text-xs font-mono font-bold tracking-[0.15em] sm:tracking-[0.2em] text-white uppercase">
            SYSTEM_READY _
          </span>
        </button>
      </div>

      {/* ================= 左侧：信息区交互 (1/3 区域) ================= */}
      {/* 仅用于捕捉鼠标事件的热区 */}
      <div
        className="absolute top-0 left-0 h-full w-[33%] z-10"
        onMouseEnter={() => {
          if (!isDesktopPointer) return;
          setReticleState("info");
          triggerScramble();
        }}
        onMouseLeave={() => {
          if (!isDesktopPointer) return;
          setReticleState("default");
        }}
      />

      {/* 实际渲染的数据流面板，根据 reticleState 显示隐藏 */}
      <div
        className={`absolute z-10 flex flex-col gap-5 sm:gap-8 w-[calc(100%-2rem)] max-w-sm sm:w-80 bg-zinc-950/80 p-4 sm:p-8 backdrop-blur-md border border-slate-800 transition-opacity duration-500 pointer-events-none left-4 sm:left-8 md:left-10 ${isDesktopPointer ? "top-1/2 -translate-y-1/2" : "bottom-5"} ${!isDesktopPointer || reticleState === "info" ? "opacity-100" : "opacity-0"}`}
      >
        <div className="flex flex-col gap-2">
          <h1 className="text-xl sm:text-3xl font-mono font-black tracking-tighter uppercase text-white leading-[1.1]">
            {slice?.primary?.main_title || "[ TACTICAL_CARABINER ]"}
          </h1>
        </div>

        <div className="h-px w-full bg-slate-800/80" />

        {/* 参数矩阵 (等宽字体，带 Scramble 动画) */}
        <div ref={paramsRef} className="flex flex-col gap-4">
          <div className="flex justify-between items-center border-b border-slate-800/50 pb-2">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.3em]">REF</span>
            <span className="scramble-text text-[12px] font-mono text-[#00FF41]">#TC-V2.4</span>
          </div>
          <div className="flex justify-between items-center border-b border-slate-800/50 pb-2">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.3em]">MAT</span>
            <span className="scramble-text text-[12px] font-mono text-white">Ti-6Al-4V</span>
          </div>
          <div className="flex justify-between items-center border-b border-slate-800/50 pb-2">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.3em]">WT</span>
            <span className="scramble-text text-[12px] font-mono text-white">24kN</span>
          </div>
        </div>
      </div>

      {/* ================= 中间/右侧：产品核心交互热区 ================= */}
      <div
        className="absolute top-0 right-0 h-full w-[67%] z-10"
        onMouseEnter={() => {
          if (!isDesktopPointer) return;
          setReticleState("product");
        }}
        onMouseLeave={() => {
          if (!isDesktopPointer) return;
          setReticleState("default");
        }}
      />

    </section>
  );
}