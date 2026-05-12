"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/auth";
import { useUserStore } from "@/store/userStore";
import { products, getProductById } from "@/data/products";
import { Header } from "@/components/Header";
import { Cart } from "@/components/Cart";

export default function UserPage() {
  const router = useRouter();
  const { user, isLoggedIn, logout } = useAuthStore();
  const { favorites, compareList, browseHistory, toggleFavorite, removeFromCompare, getRecommendations } =
    useUserStore();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<"history" | "favorites" | "compare" | "recommend">("recommend");

  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn) {
      router.replace("/");
    } else if (user?.isAdmin) {
      router.replace("/admin");
    }
  }, [isLoggedIn, user, router]);

  if (!mounted || !isLoggedIn || user?.isAdmin) return null;

  const sortedHistory = [...browseHistory].sort((a, b) => b.lastVisit - a.lastVisit);

  const favoriteProducts = favorites.map((id) => getProductById(id)).filter(Boolean);
  const compareProducts = compareList.map((id) => getProductById(id)).filter(Boolean);
  const recommendedIds = getRecommendations();
  const recommendedProducts = recommendedIds.map((id) => getProductById(id)).filter(Boolean);

  const tabs = [
    { key: "recommend" as const, label: "为你推荐", count: recommendedProducts.length },
    { key: "history" as const, label: "浏览记录", count: sortedHistory.length },
    { key: "favorites" as const, label: "我的收藏", count: favorites.length },
    { key: "compare" as const, label: "对比列表", count: compareList.length },
  ];

  return (
    <main className="min-h-screen bg-neutral-50">
      <Header />
      <Cart />

      <div className="pt-28 pb-16 px-6">
        <div className="max-w-5xl mx-auto">
          {/* User header */}
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-neutral-200 rounded-full flex items-center justify-center">
                <span className="text-neutral-700 text-2xl font-semibold">
                  {user?.username?.[0]?.toUpperCase() || "U"}
                </span>
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-neutral-900">{user?.username}</h1>
                <p className="text-neutral-400 text-sm mt-1">普通用户</p>
              </div>
            </div>
            <button
              onClick={() => { logout(); router.push("/"); }}
              className="px-5 py-2.5 text-sm text-neutral-500 hover:bg-neutral-100 rounded-full transition-colors"
            >
              退出登录
            </button>
          </div>

          {/* Stats cards */}
          <div className="grid grid-cols-4 gap-4 mb-10">
            <StatCard label="浏览商品" value={browseHistory.length} unit="件" />
            <StatCard label="收藏商品" value={favorites.length} unit="件" />
            <StatCard label="对比中" value={compareList.length} unit="件" />
            <StatCard
              label="总浏览时长"
              value={Math.round(browseHistory.reduce((s, e) => s + e.duration, 0))}
              unit="秒"
            />
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6 bg-neutral-100 rounded-2xl p-1 w-fit">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab.key
                    ? "bg-white text-neutral-900 shadow-sm"
                    : "text-neutral-400 hover:text-neutral-600"
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className="ml-1.5 text-xs opacity-60">({tab.count})</span>
                )}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div>
            {/* Recommendations */}
            {activeTab === "recommend" && (
              <div className="grid md:grid-cols-2 gap-6">
                {recommendedProducts.length === 0 ? (
                  <div className="col-span-2 text-center py-16">
                    <p className="text-neutral-400 text-sm">
                      浏览更多商品后，我们会为你生成个性化推荐
                    </p>
                  </div>
                ) : (
                  recommendedProducts.map((product) =>
                    product && (
                      <Link
                        key={product.id}
                        href={`/showroom/${product.id}`}
                        className="group bg-white rounded-2xl border border-neutral-100 p-5 hover:shadow-md transition-all flex gap-4"
                      >
                        <div className="w-24 h-24 bg-neutral-100 rounded-xl overflow-hidden shrink-0">
                          <img
                            src={product.images[product.colors[0].value]}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-neutral-400">{product.brand}</p>
                          <h3 className="text-lg font-semibold text-neutral-900 mt-0.5">
                            {product.name}
                          </h3>
                          <p className="text-sm text-neutral-400 mt-1 line-clamp-2">
                            {product.description}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-neutral-900 font-semibold">${product.price}</span>
                            {product.originalPrice && (
                              <span className="text-neutral-300 text-sm line-through">
                                ${product.originalPrice}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    )
                  )
                )}
              </div>
            )}

            {/* Browse history */}
            {activeTab === "history" && (
              <div>
                {sortedHistory.length === 0 ? (
                  <EmptyState message="暂无浏览记录" />
                ) : (
                  <div className="space-y-3">
                    {sortedHistory.map((entry) => {
                      const product = getProductById(entry.productId);
                      if (!product) return null;
                      return (
                        <motion.div
                          key={entry.productId}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white rounded-2xl border border-neutral-100 p-4 flex items-center gap-4"
                        >
                          <div className="w-16 h-16 bg-neutral-100 rounded-xl overflow-hidden shrink-0">
                            <img
                              src={product.images[product.colors[0].value]}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-neutral-400">{product.brand}</p>
                            <h3 className="font-semibold text-neutral-900">{product.name}</h3>
                            <p className="text-xs text-neutral-400 mt-0.5">
                              访问 {entry.visitCount} 次 · 停留 {Math.round(entry.duration)}秒
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleFavorite(entry.productId)}
                              className={`p-2 rounded-full transition-colors ${
                                favorites.includes(entry.productId)
                                  ? "text-red-500 bg-red-50"
                                  : "text-neutral-300 hover:text-red-400 hover:bg-red-50"
                              }`}
                            >
                              <svg className="w-5 h-5" fill={favorites.includes(entry.productId) ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                              </svg>
                            </button>
                            <Link
                              href={`/showroom/${product.id}`}
                              className="px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-100 rounded-full transition-colors"
                            >
                              查看
                            </Link>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Favorites */}
            {activeTab === "favorites" && (
              <div>
                {favoriteProducts.length === 0 ? (
                  <EmptyState message="还没有收藏商品" />
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {favoriteProducts.map((product, i) =>
                      product && (
                        <motion.div
                          key={product.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="bg-white rounded-2xl border border-neutral-100 p-4 flex items-center gap-4"
                        >
                          <div className="w-16 h-16 bg-neutral-100 rounded-xl overflow-hidden shrink-0">
                            <img
                              src={product.images[product.colors[0].value]}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-neutral-400">{product.brand}</p>
                            <h3 className="font-semibold text-neutral-900 text-sm">{product.name}</h3>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleFavorite(product.id)}
                              className="p-2 rounded-full text-red-500 bg-red-50 transition-colors"
                            >
                              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                              </svg>
                            </button>
                            <Link
                              href={`/showroom/${product.id}`}
                              className="px-3 py-1.5 text-sm text-neutral-600 hover:bg-neutral-100 rounded-full transition-colors"
                            >
                              查看
                            </Link>
                          </div>
                        </motion.div>
                      )
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Compare */}
            {activeTab === "compare" && (
              <div>
                {compareProducts.length === 0 ? (
                  <EmptyState message="还没有添加对比商品，去商品页面添加吧" />
                ) : (
                  <>
                    <p className="text-sm text-neutral-400 mb-4">最多对比 3 件商品</p>
                    <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-neutral-100">
                              <th className="text-left p-4 text-neutral-400 font-medium w-32">对比项</th>
                              {compareProducts.map((p) =>
                                p && (
                                  <th key={p.id} className="p-4 text-center min-w-[160px]">
                                    <div className="flex flex-col items-center gap-2">
                                      <div className="w-12 h-12 bg-neutral-100 rounded-lg overflow-hidden">
                                        <img
                                          src={p.images[p.colors[0].value]}
                                          alt={p.name}
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                      <span className="text-neutral-900 font-medium">{p.name}</span>
                                      <button
                                        onClick={() => removeFromCompare(p.id)}
                                        className="text-xs text-neutral-300 hover:text-red-400 transition-colors"
                                      >
                                        移除
                                      </button>
                                    </div>
                                  </th>
                                )
                              )}
                            </tr>
                          </thead>
                          <tbody>
                            {["品牌", "价格", "驱动单元", "频率响应", "续航时间", "重量"].map((label) => (
                              <tr key={label} className="border-b border-neutral-50">
                                <td className="p-4 text-neutral-400">{label}</td>
                                {compareProducts.map((p) =>
                                  p && (
                                    <td key={p.id} className="p-4 text-center text-neutral-700">
                                      {label === "品牌"
                                        ? p.brand
                                        : label === "价格"
                                        ? `$${p.price}`
                                        : p.specs[label as keyof typeof p.specs] || "-"}
                                    </td>
                                  )
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function StatCard({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="bg-white rounded-2xl border border-neutral-100 p-5">
      <p className="text-xs text-neutral-400">{label}</p>
      <p className="text-3xl font-semibold text-neutral-900 mt-1 tracking-tight">
        {value}
        <span className="text-sm font-normal text-neutral-400 ml-1">{unit}</span>
      </p>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-16">
      <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg className="w-8 h-8 text-neutral-300" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m6 4.125l2.25 2.25m0 0l2.25 2.25M12 13.875l2.25-2.25M12 13.875l-2.25 2.25M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
        </svg>
      </div>
      <p className="text-neutral-400 text-sm">{message}</p>
    </div>
  );
}
