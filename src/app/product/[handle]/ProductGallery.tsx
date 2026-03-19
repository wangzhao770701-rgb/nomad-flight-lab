'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';

interface GalleryProps {
  // 这里给 images 一个默认空数组，防止父组件没传数据时崩掉
  images?: { node: { url: string; altText?: string } }[];
  selectedVariantImage?: string;
}

export default function ProductGallery({ images = [], selectedVariantImage }: GalleryProps) {
  // 1. 初始化为空字符串，不再直接读取 images[0]
  const [activeImage, setActiveImage] = useState('');

  // 2. 核心逻辑：监听数据变化，动态更新主图
  useEffect(() => {
    // 优先级 1：如果选了特定的变体（比如选了黑色尺码），显示变体图
    if (selectedVariantImage) {
      setActiveImage(selectedVariantImage);
    } 
    // 优先级 2：如果没有选变体，但图片列表到了，显示第一张图
    else if (images.length > 0) {
      setActiveImage(images[0]?.node?.url || '');
    }
  }, [images, selectedVariantImage]);

  // --- 3. 安全开关：如果没有图片数据，显示一个机能风的 Loading 占位 ---
  if (!images || images.length === 0) {
    return (
      <div className="aspect-[4/5] bg-zinc-950 border border-zinc-900 flex flex-col items-center justify-center gap-4">
        <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-500 animate-spin" />
        <span className="text-[10px] font-mono text-zinc-600 tracking-[0.3em] uppercase">
          Fetching_Visual_Data...
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* --- 主图展示区 --- */}
      <div className="relative aspect-[4/5] bg-zinc-950 border border-zinc-800 overflow-hidden group">
        {activeImage && (
          <Image
            src={activeImage}
            alt="Product View"
            fill
            className="object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
            priority
          />
        )}
        
        {/* 装饰性：机能风 UI 元素 */}
        <div className="absolute inset-0 pointer-events-none">
          {/* 四角对焦线 */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-blue-500/50" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-blue-500/50" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-blue-500/50" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-blue-500/50" />
          
          {/* 模拟坐标文字 */}
          <div className="absolute bottom-4 right-4 text-[8px] font-mono text-zinc-600 uppercase tracking-widest">
            Visual_Feed // 00{images.findIndex(img => img.node.url === activeImage) + 1}
          </div>
        </div>
      </div>

      {/* --- 缩略图导航栏 --- */}
      <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
        {images.map(({ node: img }, index) => (
          <button
            key={img.url}
            onClick={() => setActiveImage(img.url)}
            className={`
              relative flex-shrink-0 w-20 aspect-square border transition-all duration-300
              ${activeImage === img.url 
                ? 'border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)] opacity-100' 
                : 'border-zinc-800 opacity-40 hover:opacity-100 hover:border-zinc-600'
              }
            `}
          >
            <Image
              src={img.url}
              alt={`Gallery View ${index}`}
              fill
              className="object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
}