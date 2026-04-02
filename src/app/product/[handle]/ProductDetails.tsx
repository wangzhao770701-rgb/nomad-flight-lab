'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Product } from '@/lib/shopify';
import { useCartStore } from '@/store/useCartStore';

export default function ProductDetails({ 
  product, 
  onVariantChange 
}: { 
  product: Product;
  onVariantChange?: (imageUrl: string) => void;
}) {
  const variants = product?.variants?.edges || [];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]?.node);
  const { addItem } = useCartStore();

  // 1. 处理选择逻辑并触发回调
  const handleSelect = (variant: Product['variants']['edges'][number]['node']) => {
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

  const handleAddToCart = () => {
    if (!selectedVariant?.availableForSale) {
      return;
    }

    addItem({
      id: selectedVariant.id,
      name:
        selectedVariant.title && selectedVariant.title !== 'Default Title'
          ? `${product.title} / ${selectedVariant.title}`
          : product.title,
      price: parseFloat(selectedVariant.price.amount || '0'),
      quantity: 1,
      currencyCode: selectedVariant.price.currencyCode || 'USD',
    });
    
    // 我们现在不需要在这里控制购物车侧边栏了，因为全局的 Navbar 内部有 CartSidebar
    // 可以派发一个自定义事件让 Navbar 知道要打开侧边栏
    window.dispatchEvent(new CustomEvent('open-cart'));
  };

  return (
    <>
      <div
        className="flex w-full max-w-2xl flex-col py-2"
        style={{ WebkitTapHighlightColor: 'transparent' }}
      >
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-start">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase tracking-[0.35em] text-zinc-500"
          >
            <Link href="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <span className="text-zinc-700">/</span>
            <span>Product</span>
            <span className="text-zinc-700">/</span>
            <span className="text-white">{product.title}</span>
          </nav>
        </div>
        <h1 className="text-5xl md:text-6xl font-black uppercase italic tracking-tighter mb-4 leading-none">
          {product.title}
        </h1>
        
        <p className="text-3xl font-mono text-blue-500 mb-10 tracking-tighter">
          {formattedPrice}
        </p>

        <div className="mb-12">
          <h3 className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-500 animate-pulse" />
            Select Configuration
          </h3>
          <div className="flex flex-wrap gap-4">
            {variants.map(({ node: v }) => (
              <button
                key={v.id}
                type="button"
                onClick={() => handleSelect(v)}
                disabled={!v.availableForSale}
                className={`min-w-[80px] touch-manipulation rounded-[20px] px-6 py-4 border font-mono text-sm transition-all uppercase relative overflow-hidden active:scale-[0.98] ${
                  selectedVariant?.id === v.id 
                    ? 'border-blue-500 bg-white text-black font-bold' 
                    : 'border-zinc-800 text-zinc-500 hover:border-zinc-400'
                } ${!v.availableForSale && 'opacity-20 cursor-not-allowed italic text-zinc-700'}`}
              >
                {v.title}
                {selectedVariant?.id === v.id && (
                  <div className="absolute top-0 right-0 w-2 h-2 bg-blue-500" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="prose prose-invert text-zinc-400 mb-12 font-light leading-relaxed border-y border-zinc-900 py-10 max-w-none">
          <div 
            className="text-sm uppercase tracking-widest text-zinc-600 mb-4 font-mono"
          >
            Product_Manual 
          </div>
          {product.description}
        </div>

        <button 
          type="button"
          onClick={handleAddToCart}
          disabled={!selectedVariant?.availableForSale}
          className="group relative h-20 w-full touch-manipulation overflow-hidden rounded-[28px] bg-white font-black uppercase text-black transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:border-zinc-800 disabled:bg-zinc-900 disabled:text-zinc-700"
        >
          <span className="relative z-10 flex items-center justify-center gap-3 text-lg">
            {selectedVariant?.availableForSale ? (
              <>
                Add To Cart_
                <span className="text-2xl transition-transform group-hover:translate-x-2">→</span>
              </>
            ) : (
              'Mission Aborted // Out of Stock'
            )}
          </span>
          <div className="absolute inset-0 bg-blue-600 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
        </button>

        <div className="mt-6 flex justify-between text-[8px] font-mono text-zinc-700 uppercase tracking-widest">
          <span>Unit_ID: {selectedVariant?.id.split('/').pop()}</span>
          <span>Secure Transaction Protocol v4.0</span>
        </div>
      </div>
    </>
  );
}
