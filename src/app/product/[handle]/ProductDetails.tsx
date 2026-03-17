'use client'; // 必须声明，我们要用 useState

import { useState } from 'react';
import Image from 'next/image';

export default function ProductDetails({ product }: { product: any }) {
  // 1. 设置当前选中的变体（默认选第一个）
  const [selectedVariant, setSelectedVariant] = useState(product.variants.edges[0].node);
  
  // 2. 设置大图（如果变体有图就用变体的，否则用产品主图）
  const [displayImage, setDisplayImage] = useState(
    selectedVariant.image?.url || product.images.edges[0].node.url
  );

  const handleVariantChange = (variant: any) => {
    setSelectedVariant(variant);
    // 如果这个尺码/颜色有关联图片，点击时自动切换大图
    if (variant.image?.url) {
      setDisplayImage(variant.image.url);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
      {/* 左侧：动态大图 */}
      <div className="relative aspect-[4/5] bg-zinc-900 border border-white/10 group overflow-hidden">
        <Image
          src={displayImage}
          alt={product.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* 机能风装饰：显示当前选中变体 ID */}
        <div className="absolute bottom-4 left-4 font-mono text-[10px] text-blue-500 bg-black/50 px-2 py-1">
          VAR_ID: {selectedVariant.id.split('/').pop()}
        </div>
      </div>

      {/* 右侧：详情与选择 */}
      <div className="flex flex-col">
        <h1 className="text-4xl font-black uppercase italic tracking-tighter mb-2">
          {product.title}
        </h1>
        
        <p className="text-2xl font-mono text-blue-500 mb-8">
          {selectedVariant.price.currencyCode} {selectedVariant.price.amount}
        </p>

        {/* 变体选择区域 */}
        <div className="mb-10">
          <h3 className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-4">Select Configuration // 规格选择</h3>
          <div className="flex flex-wrap gap-3">
            {product.variants.edges.map(({ node: variant }: any) => (
              <button
                key={variant.id}
                onClick={() => handleVariantChange(variant)}
                disabled={!variant.availableForSale}
                className={`
                  px-6 py-3 border font-mono text-sm transition-all
                  ${selectedVariant.id === variant.id 
                    ? 'border-blue-500 bg-blue-500/10 text-white shadow-[0_0_15px_rgba(0,112,243,0.3)]' 
                    : 'border-zinc-800 text-zinc-500 hover:border-zinc-500'}
                  ${!variant.availableForSale && 'opacity-30 cursor-not-allowed stripe-bg'}
                `}
              >
                {variant.title}
              </button>
            ))}
          </div>
        </div>

        <div className="prose prose-invert text-zinc-400 mb-10 font-light">
          {product.description}
        </div>

        <button className="w-full py-4 bg-white text-black font-black uppercase hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center gap-2 group">
          Add to Tactical Bag
          <span className="group-hover:translate-x-1 transition-transform">→</span>
        </button>
      </div>
    </div>
  );
}