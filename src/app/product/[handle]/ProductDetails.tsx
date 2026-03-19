'use client';

import { useState } from 'react';

// 增加 onVariantChange 回调，用来通知左侧 Gallery 换图
export default function ProductDetails({ 
  product, 
  onVariantChange 
}: { 
  product: any;
  onVariantChange?: (imageUrl: string) => void;
}) {
  const variants = product?.variants?.edges || [];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]?.node);

  // 1. 处理选择逻辑并触发回调
  const handleSelect = (variant: any) => {
    setSelectedVariant(variant);
    if (variant.image?.url && onVariantChange) {
      onVariantChange(variant.image.url);
    }
  };

  // 2. 价格格式化（更显国际范）
  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: selectedVariant?.price.currencyCode || 'USD',
  }).format(parseFloat(selectedVariant?.price.amount || '0'));

  return (
    <div className="flex flex-col py-2 w-full max-w-2xl">
      {/* 标题区域：加大字号，增强机能风冲击感 */}
      <h1 className="text-5xl md:text-6xl font-black uppercase italic tracking-tighter mb-4 leading-none">
        {product.title}
      </h1>
      
      {/* 价格：蓝色高亮，体现“核心参数”感 */}
      <p className="text-3xl font-mono text-blue-500 mb-10 tracking-tighter">
        {formattedPrice}
      </p>

      {/* 变体选择器：规格选定 */}
      <div className="mb-12">
        <h3 className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
          <span className="w-2 h-2 bg-blue-500 animate-pulse" />
          Select Configuration
        </h3>
        <div className="flex flex-wrap gap-4">
          {variants.map(({ node: v }: any) => (
            <button
              key={v.id}
              onClick={() => handleSelect(v)}
              disabled={!v.availableForSale}
              className={`min-w-[80px] px-6 py-4 border font-mono text-sm transition-all uppercase relative overflow-hidden ${
                selectedVariant?.id === v.id 
                  ? 'border-blue-500 bg-white text-black font-bold' 
                  : 'border-zinc-800 text-zinc-500 hover:border-zinc-400'
              } ${!v.availableForSale && 'opacity-20 cursor-not-allowed italic text-zinc-700'}`}
            >
              {v.title}
              {/* 选中时的装饰小角 */}
              {selectedVariant?.id === v.id && (
                <div className="absolute top-0 right-0 w-2 h-2 bg-blue-500" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 商品描述：增加 border 质感 */}
      <div className="prose prose-invert text-zinc-400 mb-12 font-light leading-relaxed border-y border-zinc-900 py-10 max-w-none">
        <div 
          className="text-sm uppercase tracking-widest text-zinc-600 mb-4 font-mono"
        >
          Product_Manual 
        </div>
        {product.description}
      </div>

      {/* 交互按钮：加入状态判断 */}
      <button 
        disabled={!selectedVariant?.availableForSale}
        className="group relative w-full h-20 bg-white text-black font-black uppercase overflow-hidden active:scale-[0.98] transition-transform disabled:bg-zinc-900 disabled:text-zinc-700 disabled:border-zinc-800 disabled:cursor-not-allowed"
      >
        <span className="relative z-10 flex items-center justify-center gap-3 text-lg">
          {selectedVariant?.availableForSale ? (
            <>
              Initialize Purchase_
              <span className="text-2xl transition-transform group-hover:translate-x-2">→</span>
            </>
          ) : (
            'Mission Aborted // Out of Stock'
          )}
        </span>
        {/* 背景滑动效果 */}
        <div className="absolute inset-0 bg-blue-600 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
      </button>

      {/* 底部的小字：增强“系统感” */}
      <div className="mt-6 flex justify-between text-[8px] font-mono text-zinc-700 uppercase tracking-widest">
        <span>Unit_ID: {selectedVariant?.id.split('/').pop()}</span>
        <span>Secure Transaction Protocol v4.0</span>
      </div>
    </div>
  );
}