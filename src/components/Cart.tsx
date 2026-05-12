"use client";

import { useCartStore } from "@/store/cart";
import { motion, AnimatePresence } from "framer-motion";

export function Cart() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, getTotalPrice } =
    useCartStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 背景遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
          />

          {/* 购物车面板 */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white border-l border-neutral-100 z-50 flex flex-col shadow-2xl"
          >
            {/* 头部 */}
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <h2 className="text-neutral-900 font-semibold text-xl">购物车</h2>
              <button
                onClick={closeCart}
                className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-full transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* 商品列表 */}
            <div className="flex-1 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="text-center text-neutral-400 py-16">
                  <div className="text-5xl mb-4 opacity-50">🛒</div>
                  <p className="text-lg">购物车是空的</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={`${item.product.id}-${item.color.value}`}
                      className="bg-neutral-50 rounded-2xl p-4 flex gap-4"
                    >
                      <div className="w-20 h-20 bg-white rounded-xl flex items-center justify-center text-3xl border border-neutral-100">
                        🎧
                      </div>
                      <div className="flex-1">
                        <h3 className="text-neutral-900 font-medium">{item.product.name}</h3>
                        <p className="text-neutral-400 text-sm">{item.color.name}</p>
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  item.color.value,
                                  item.quantity - 1
                                )
                              }
                              className="w-7 h-7 rounded-full bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-100 transition-colors text-sm"
                            >
                              -
                            </button>
                            <span className="text-neutral-900 w-6 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  item.color.value,
                                  item.quantity + 1
                                )
                              }
                              className="w-7 h-7 rounded-full bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-100 transition-colors text-sm"
                            >
                              +
                            </button>
                          </div>
                          <span className="text-neutral-900 font-medium">
                            ¥{(item.product.price * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => removeItem(item.product.id, item.color.value)}
                        className="text-neutral-300 hover:text-neutral-600 transition-colors self-start"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                          className="w-5 h-5"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 底部 */}
            {items.length > 0 && (
              <div className="p-6 border-t border-neutral-100">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-neutral-500">总计</span>
                  <span className="text-neutral-900 font-semibold text-2xl">
                    ¥{getTotalPrice().toLocaleString()}
                  </span>
                </div>
                <button className="w-full py-3 bg-neutral-900 text-white rounded-full font-medium hover:bg-neutral-800 transition-colors">
                  结算
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
