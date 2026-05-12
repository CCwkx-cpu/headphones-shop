"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Header } from "@/components/Header";
import { Cart } from "@/components/Cart";
import { getProductById, ProductColor } from "@/data/products";
import { useCartStore } from "@/store/cart";
import { motion } from "framer-motion";

export default function ProductPage() {
  const params = useParams();
  const product = getProductById(params.id as string);
  const [selectedColor, setSelectedColor] = useState<ProductColor>(
    product?.colors[0] || { name: "黑色", value: "black", hex: "#2d2d2d" }
  );
  const [quantity, setQuantity] = useState(1);
  const { addItem, openCart } = useCartStore();

  if (!product) {
    return (
      <main className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl text-neutral-900 mb-4">产品未找到</h1>
          <Link href="/" className="text-neutral-500 hover:text-neutral-900">
            返回首页
          </Link>
        </div>
      </main>
    );
  }

  // 获取当前选中颜色的图片
  const currentImage = product.images[selectedColor.value] || Object.values(product.images)[0];

  const handleAddToCart = () => {
    addItem(product, selectedColor, quantity);
    openCart();
  };

  return (
    <main className="min-h-screen bg-neutral-50">
      <Header />
      <Cart />

      <div className="pt-24 pb-16 px-6">
        <div className="max-w-6xl mx-auto">
          {/* 面包屑 */}
          <div className="flex items-center gap-2 text-sm text-neutral-400 mb-8">
            <Link href="/" className="hover:text-neutral-900 transition-colors">
              首页
            </Link>
            <span>/</span>
            <span className="text-neutral-900">{product.name}</span>
          </div>

          <div className="grid lg:grid-cols-2 gap-16">
            {/* 左侧：产品图片 */}
            <div className="space-y-4">
              <div className="aspect-square bg-white rounded-3xl overflow-hidden relative">
                <Image
                  src={currentImage}
                  alt={`${product.name} - ${selectedColor.name}`}
                  fill
                  className="object-cover"
                  unoptimized
                  key={selectedColor.value} // 颜色变化时重新加载图片
                />
              </div>
              <div className="grid grid-cols-4 gap-3">
                {product.colors.map((color) => (
                  <div
                    key={color.value}
                    onClick={() => setSelectedColor(color)}
                    className={`aspect-square bg-white rounded-2xl overflow-hidden cursor-pointer transition-all ${
                      selectedColor.value === color.value
                        ? "ring-2 ring-neutral-900 ring-offset-2"
                        : "hover:ring-1 hover:ring-neutral-200"
                    }`}
                  >
                    <Image
                      src={product.images[color.value] || Object.values(product.images)[0]}
                      alt={color.name}
                      width={200}
                      height={200}
                      className="w-full h-full object-cover"
                      unoptimized
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* 右侧：产品信息 */}
            <div className="py-8">
              <div className="mb-8">
                <p className="text-neutral-400 text-sm uppercase tracking-wider mb-2">
                  {product.brand}
                </p>
                <h1 className="text-4xl font-semibold text-neutral-900 mb-4 tracking-tight">
                  {product.name}
                </h1>
                <div className="flex items-baseline gap-4">
                  <span className="text-3xl font-semibold text-neutral-900">
                    ¥{product.price.toLocaleString()}
                  </span>
                  {product.originalPrice && (
                    <span className="text-neutral-300 line-through text-lg">
                      ¥{product.originalPrice.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-neutral-600 text-lg leading-relaxed mb-8">
                {product.description}
              </p>

              {/* 颜色选择 */}
              <div className="mb-8">
                <p className="text-neutral-400 text-sm mb-4">
                  颜色 — {selectedColor.name}
                </p>
                <div className="flex gap-3">
                  {product.colors.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setSelectedColor(color)}
                      className={`w-10 h-10 rounded-full transition-all ${
                        selectedColor.value === color.value
                          ? "scale-110 ring-2 ring-neutral-900 ring-offset-2"
                          : "hover:scale-105"
                      }`}
                      style={{
                        backgroundColor: color.hex,
                        border: color.hex === '#f0f0f0' || color.hex === '#e8e8e8' || color.hex === '#a0a0a0' ? '1px solid rgba(0,0,0,0.1)' : 'none'
                      }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              {/* 数量选择 */}
              <div className="mb-8">
                <p className="text-neutral-400 text-sm mb-4">数量</p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center bg-white border border-neutral-200 rounded-full">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-11 h-11 text-neutral-600 hover:text-neutral-900 transition-colors text-lg"
                    >
                      -
                    </button>
                    <span className="w-12 text-center text-neutral-900 text-lg">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-11 h-11 text-neutral-600 hover:text-neutral-900 transition-colors text-lg"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-4 mb-12">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 py-4 bg-neutral-900 text-white rounded-full font-medium hover:bg-neutral-800 transition-colors"
                >
                  加入购物车
                </button>
                <Link
                  href={`/showroom/${product.id}`}
                  className="flex-1 py-4 bg-white border border-neutral-200 text-neutral-900 rounded-full font-medium hover:bg-neutral-50 transition-colors text-center"
                >
                  3D 查看
                </Link>
              </div>

              {/* 特色功能 */}
              <div>
                <p className="text-neutral-400 text-sm uppercase tracking-wider mb-4">
                  特性
                </p>
                <div className="space-y-3">
                  {product.features.map((feature) => (
                    <div
                      key={feature}
                      className="flex items-center gap-3 text-neutral-700"
                    >
                      <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full" />
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 规格参数 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-20"
          >
            <p className="text-neutral-400 text-sm uppercase tracking-wider mb-6">
              技术规格
            </p>
            <div className="bg-white rounded-3xl divide-y divide-neutral-100">
              {Object.entries(product.specs).map(([key, value]) => (
                <div
                  key={key}
                  className="flex justify-between py-5 px-8"
                >
                  <span className="text-neutral-500">{key}</span>
                  <span className="text-neutral-900">{value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
