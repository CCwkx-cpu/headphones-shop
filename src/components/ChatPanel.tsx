"use client";

import { useState, useRef, useEffect } from "react";
import { Product } from "@/data/products";
import { motion, AnimatePresence } from "framer-motion";

interface ChatPanelProps {
  product: Product;
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function ChatPanel({ product }: ChatPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: `你好！我是 ${product.name} 的产品顾问。有什么想了解的吗？`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getResponse = async (userMessage: string): Promise<string> => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes("价格") || lowerMessage.includes("多少钱")) {
      return `${product.name} 售价 ¥${product.price.toLocaleString()}。`;
    }

    if (lowerMessage.includes("颜色") || lowerMessage.includes("配色")) {
      return `可选颜色：${product.colors.map((c) => c.name).join("、")}。`;
    }

    if (lowerMessage.includes("续航") || lowerMessage.includes("电池")) {
      return `续航时间：${product.specs["续航时间"] || "详见规格表"}。`;
    }

    if (lowerMessage.includes("降噪")) {
      return `降噪深度可达 ${product.specs["降噪深度"] || "业界领先水平"}。`;
    }

    if (lowerMessage.includes("蓝牙") || lowerMessage.includes("连接")) {
      return `支持蓝牙 ${product.specs["蓝牙版本"] || "最新版本"}。`;
    }

    return `关于 ${product.name}，你想了解哪方面的信息？`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 300 + Math.random() * 500));

    const response = await getResponse(userMessage);
    setMessages((prev) => [...prev, { role: "assistant", content: response }]);
    setIsLoading(false);
  };

  return (
    <>
      {/* 聊天按钮 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-12 h-12 bg-neutral-900 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-neutral-800 transition-colors z-20"
      >
        {isOpen ? (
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
        ) : (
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
              d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
            />
          </svg>
        )}
      </button>

      {/* 聊天面板 */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 w-80 max-w-[calc(100vw-3rem)] bg-white border border-neutral-200 rounded-2xl shadow-2xl z-20 overflow-hidden"
          >
            {/* 头部 */}
            <div className="p-4 border-b border-neutral-100">
              <h3 className="text-neutral-900 font-medium">产品咨询</h3>
            </div>

            {/* 消息列表 */}
            <div className="h-64 overflow-y-auto p-4 space-y-3 bg-neutral-50">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-2 rounded-2xl text-sm ${
                      message.role === "user"
                        ? "bg-neutral-900 text-white"
                        : "bg-white text-neutral-700 border border-neutral-200"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white text-neutral-400 px-4 py-2 rounded-2xl text-sm border border-neutral-200">
                    ...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* 输入框 */}
            <form onSubmit={handleSubmit} className="p-3 border-t border-neutral-100 flex gap-2 bg-white">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="输入问题..."
                className="flex-1 bg-neutral-100 border-none rounded-full px-4 py-2 text-neutral-900 text-sm placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-200"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="w-9 h-9 bg-neutral-900 text-white rounded-full flex items-center justify-center disabled:opacity-30 transition-opacity"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-4 h-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.5 10.5L12 3m0 0l7.5 7.5M12 3v18"
                  />
                </svg>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
