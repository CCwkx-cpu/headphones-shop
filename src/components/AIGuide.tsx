"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { products } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";

interface Message {
  role: "ai" | "user";
  content: string;
  productIds?: string[];
}

const questions = [
  "你好！我是你的 AI 导购助手。告诉我你的需求，我帮你找到最适合的耳机。",
];

const keywords: Record<string, (p: typeof products[0]) => number> = {
  "降噪": (p) => (p.features.some((f) => f.includes("降噪")) ? 3 : 0),
  "安静": (p) => (p.features.some((f) => f.includes("降噪")) ? 3 : 0),
  "运动": (p) => (p.name.includes("Sport") || p.features.some((f) => f.includes("防水")) ? 3 : 0),
  "跑步": (p) => (p.name.includes("Sport") ? 3 : 0),
  "健身": (p) => (p.name.includes("Sport") || p.features.some((f) => f.includes("防水")) ? 2 : 0),
  "游戏": (p) => (p.features.some((f) => f.includes("低延迟")) ? 3 : 0),
  "专业": (p) => (p.price >= 300 ? 2 : 0),
  "监听": (p) => (p.name.includes("Studio") ? 3 : 0),
  "音质": (p) => (p.price >= 200 ? 2 : 0),
  "hifi": (p) => (p.name.includes("Studio") ? 3 : p.price >= 200 ? 1 : 0),
  "发烧": (p) => (p.name.includes("Studio") ? 3 : 0),
  "便宜": (p) => (p.price <= 200 ? 3 : 0),
  "性价比": (p) => (p.price <= 200 ? 2 : 0),
  "学生": (p) => (p.price <= 200 ? 2 : (p.price <= 300 ? 1 : 0)),
  "预算有限": (p) => (p.price <= 200 ? 3 : 0),
  "无线": (p) => (p.features.some((f) => f.includes("蓝牙") || f.includes("无线")) ? 2 : 0),
  "蓝牙": (p) => (p.features.some((f) => f.includes("蓝牙")) ? 3 : 0),
  "便携": (p) => (p.name.includes("Air") || p.name.includes("Sport") ? 2 : 0),
  "续航": (p) => (p.specs["续航时间"] ? (parseInt(p.specs["续航时间"]) >= 30 ? 2 : 1) : 0),
  "防水": (p) => (p.features.some((f) => f.includes("防水")) ? 3 : 0),
  "高端": (p) => (p.price >= 300 ? 3 : p.price >= 200 ? 1 : 0),
  "送礼": (p) => (p.price >= 299 ? 2 : 0),
  "礼物": (p) => (p.price >= 299 ? 2 : 0),
};

const defaultReplies = [
  "根据你的需求，我推荐以下几款耳机：",
  "让我为你找到最匹配的选择：",
  "这些可能适合你：",
];

function matchProducts(input: string): string[] {
  const lower = input.toLowerCase();
  const scores = products.map((p) => {
    let score = 0;
    for (const [kw, fn] of Object.entries(keywords)) {
      if (lower.includes(kw)) {
        score += fn(p);
      }
    }
    // bonus for more features mentioned
    const mentionedFeatures = p.features.filter((f) =>
      lower.split("").some((_, i) => f.includes(lower.slice(i, i + 2)))
    ).length;
    score += mentionedFeatures;
    return { id: p.id, score };
  });

  scores.sort((a, b) => b.score - a.score);
  const maxScore = scores[0]?.score || 0;

  if (maxScore === 0) {
    // return top 2 by default if no keywords matched
    return products.slice(0, 2).map((p) => p.id);
  }

  const threshold = Math.max(1, maxScore * 0.4);
  return scores.filter((s) => s.score >= threshold).slice(0, 3).map((s) => s.id);
}

function generateReply(input: string): { content: string; productIds: string[] } {
  const matched = matchProducts(input);
  const reply = defaultReplies[Math.floor(Math.random() * defaultReplies.length)];
  const tagged = matched
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean)
    .map((p) => p!.name);

  if (matched.length === 0) {
    return {
      content: "抱歉，我没有找到完全匹配的耳机。你可以告诉我更多关于你的偏好吗？比如预算、用途（运动/监听/日常）、需要的功能（降噪/防水/长续航）等。",
      productIds: [],
    };
  }

  return {
    content: `${reply}\n\n🎧 ${tagged.join("、")}`,
    productIds: matched,
  };
}

export function AIGuide() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: Message = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const { content, productIds } = generateReply(userMsg.content);
      setMessages((prev) => [...prev, { role: "ai", content, productIds }]);
      setIsTyping(false);
    }, 800 + Math.random() * 600);
  };

  return (
    <section className="py-16 px-6 bg-white border-t border-neutral-100">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <p className="text-neutral-400 text-sm uppercase tracking-widest mb-2">
            AI Guide
          </p>
          <h2 className="text-3xl md:text-4xl font-semibold text-neutral-900 tracking-tight">
            AI 智能导购
          </h2>
          <p className="text-neutral-400 text-sm mt-2">
            告诉我你的需求，我来帮你找到最适合的耳机
          </p>
        </div>

        <div className="bg-neutral-50 rounded-3xl overflow-hidden border border-neutral-100">
          <div className="h-[360px] overflow-y-auto p-6 space-y-4">
            {messages.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 bg-neutral-900 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-white text-xs font-bold">AI</span>
                </div>
                <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-neutral-600 shadow-sm border border-neutral-100 max-w-sm">
                  你好！我是你的 AI 导购助手 🤖<br />
                  告诉我你的需求（比如预算、用途、功能偏好），我帮你找到最适合的耳机！
                  <br /><br />
                  <span className="text-neutral-400 text-xs">
                    试试说：&ldquo;我想要一款降噪好的耳机，预算300左右&rdquo; 或 &ldquo;推荐适合运动用的&rdquo;
                  </span>
                </div>
              </motion.div>
            )}

            <AnimatePresence>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}
                >
                  {msg.role === "ai" && (
                    <div className="w-8 h-8 bg-neutral-900 rounded-full flex items-center justify-center shrink-0">
                      <span className="text-white text-xs font-bold">AI</span>
                    </div>
                  )}
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm shadow-sm border border-neutral-100 max-w-sm whitespace-pre-line ${
                      msg.role === "user"
                        ? "bg-neutral-900 text-white rounded-tr-sm"
                        : "bg-white text-neutral-600 rounded-tl-sm"
                    }`}
                  >
                    {msg.content}
                  </div>
                  {msg.role === "user" && (
                    <div className="w-8 h-8 bg-neutral-200 rounded-full flex items-center justify-center shrink-0">
                      <span className="text-neutral-500 text-xs font-bold">U</span>
                    </div>
                  )}
                </motion.div>
              ))}

              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3"
                >
                  <div className="w-8 h-8 bg-neutral-900 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-white text-xs font-bold">AI</span>
                  </div>
                  <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-neutral-100">
                    <div className="flex gap-1.5">
                      <span className="w-2 h-2 bg-neutral-300 rounded-full animate-bounce" />
                      <span className="w-2 h-2 bg-neutral-300 rounded-full animate-bounce [animation-delay:0.15s]" />
                      <span className="w-2 h-2 bg-neutral-300 rounded-full animate-bounce [animation-delay:0.3s]" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={bottomRef} />
          </div>

          <div className="p-4 bg-white border-t border-neutral-100">
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="说说你的需求，例如：适合跑步戴的耳机..."
                className="flex-1 bg-neutral-50 border border-neutral-200 rounded-full px-5 py-3 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-200 focus:border-transparent transition-all"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                className="px-5 py-3 bg-neutral-900 text-white rounded-full text-sm font-medium hover:bg-neutral-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                发送
              </button>
            </div>
          </div>
        </div>

        {messages.some((m) => m.productIds && m.productIds.length > 0) && (
          <div className="mt-10">
            <p className="text-neutral-500 text-sm text-center mb-4">为你推荐</p>
            <div className="grid md:grid-cols-2 gap-6">
              {(() => {
                const lastAiMsg = [...messages].reverse().find((m) => m.role === "ai" && m.productIds?.length);
                if (!lastAiMsg?.productIds) return null;
                return lastAiMsg.productIds.map((pid) => {
                  const product = products.find((p) => p.id === pid);
                  if (!product) return null;
                  return (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={0}
                    />
                  );
                });
              })()}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
