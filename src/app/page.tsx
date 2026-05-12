import { Header } from "@/components/Header";
import { Cart } from "@/components/Cart";
import { ProductCard } from "@/components/ProductCard";
import { AIGuide } from "@/components/AIGuide";
import { products } from "@/data/products";

export default function Home() {
  return (
    <main className="min-h-screen bg-neutral-50">
      <Header />
      <Cart />

      {/* Hero 区域 */}
      <section className="pt-32 pb-16 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-semibold text-neutral-900 mb-4 tracking-tight">
            高端耳机
          </h1>
          <h2 className="text-3xl md:text-5xl font-semibold text-neutral-400 mb-8 tracking-tight">
            重新定义聆听体验
          </h2>
          <div className="flex gap-4 justify-center">
            <a
              href="#products"
              className="px-8 py-3 bg-neutral-900 text-white rounded-full font-medium hover:bg-neutral-800 transition-colors"
            >
              查看产品
            </a>
          </div>
        </div>
      </section>

      {/* AI 导购区 */}
      <AIGuide />

      {/* 产品展示区 */}
      <section id="products" className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-neutral-400 text-sm uppercase tracking-widest mb-2">
              Products
            </p>
            <h2 className="text-3xl md:text-5xl font-semibold text-neutral-900 tracking-tight">
              探索系列
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-neutral-200 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-neutral-400 text-sm">
              © 2026 HeadPhone Shop. All rights reserved.
            </p>
            <div className="flex gap-8 text-neutral-400 text-sm">
              <a href="#" className="hover:text-neutral-900 transition-colors">隐私政策</a>
              <a href="#" className="hover:text-neutral-900 transition-colors">使用条款</a>
              <a href="#" className="hover:text-neutral-900 transition-colors">联系我们</a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
