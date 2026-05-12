"use client";

import Link from "next/link";
import Image from "next/image";
import { Product } from "@/data/products";
import { motion } from "framer-motion";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  // 获取第一个颜色的图片
  const firstColor = product.colors[0];
  const imageUrl = product.images[firstColor.value] || Object.values(product.images)[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.25, 0.1, 0, 1] }}
      className="group relative bg-neutral-900 rounded-3xl overflow-hidden"
    >
      {/* 产品图片区域 */}
      <Link href={`/product/${product.id}`} className="block">
        <div className="aspect-[4/3] relative bg-neutral-800 overflow-hidden">
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            unoptimized // 因为使用外部图片
          />
        </div>
      </Link>

      {/* 产品信息 */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-2">
          <div>
            <p className="text-white/40 text-xs uppercase tracking-wider mb-1">
              {product.brand}
            </p>
            <h3 className="text-white font-semibold text-xl">{product.name}</h3>
          </div>
          <div className="text-right">
            <span className="text-white font-semibold text-lg">
              ¥{product.price.toLocaleString()}
            </span>
            {product.originalPrice && (
              <p className="text-white/30 text-sm line-through">
                ¥{product.originalPrice.toLocaleString()}
              </p>
            )}
          </div>
        </div>

        {/* 颜色选项 */}
        <div className="flex gap-2 mt-4 mb-5">
          {product.colors.slice(0, 4).map((color) => (
            <div
              key={color.value}
              className="w-5 h-5 rounded-full border border-white/10"
              style={{ backgroundColor: color.hex }}
              title={color.name}
            />
          ))}
        </div>

        {/* 按钮组 */}
        <div className="flex gap-3">
          <Link
            href={`/product/${product.id}`}
            className="flex-1 py-2.5 bg-white text-black text-center rounded-full font-medium text-sm hover:bg-white/90 transition-colors"
          >
            查看详情
          </Link>
          <Link
            href={`/showroom/${product.id}`}
            className="flex-1 py-2.5 bg-white/10 text-white text-center rounded-full font-medium text-sm hover:bg-white/20 transition-colors"
          >
            3D 查看
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
