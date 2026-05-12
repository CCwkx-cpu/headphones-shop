"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/store/auth";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { login, register } = useAuthStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!username.trim() || !password.trim()) {
      setError("请填写所有字段");
      return;
    }

    if (mode === "register") {
      if (password !== confirmPassword) {
        setError("两次密码不一致");
        return;
      }
      if (password.length < 4) {
        setError("密码至少4位");
        return;
      }
      const ok = register(username, password);
      if (ok) {
        setSuccess("注册成功！");
        setTimeout(() => onClose(), 800);
      } else {
        setError("用户名已存在");
      }
    } else {
      const ok = login(username, password);
      if (ok) {
        setTimeout(() => onClose(), 400);
      } else {
        setError("用户名或密码错误");
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60]"
          />
          <div
            className="fixed inset-0 flex items-start justify-center z-[70] pointer-events-none pt-[18vh]"
          >
            <motion.div
              key="panel"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto w-[90vw] max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
            <div className="p-8">
              <h2 className="text-2xl font-semibold text-neutral-900 mb-1">
                {mode === "login" ? "登录" : "注册"}
              </h2>
              <p className="text-neutral-400 text-sm mb-6">
                {mode === "login" ? "欢迎回来" : "创建新账户"}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm text-neutral-500 mb-1.5">用户名</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-200 focus:border-transparent transition-all"
                    placeholder="输入用户名"
                  />
                </div>

                <div>
                  <label className="block text-sm text-neutral-500 mb-1.5">密码</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-200 focus:border-transparent transition-all"
                    placeholder="输入密码"
                  />
                </div>

                {mode === "register" && (
                  <div>
                    <label className="block text-sm text-neutral-500 mb-1.5">确认密码</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-200 focus:border-transparent transition-all"
                      placeholder="再次输入密码"
                    />
                  </div>
                )}

                {error && (
                  <p className="text-red-500 text-sm bg-red-50 rounded-xl px-4 py-2">{error}</p>
                )}
                {success && (
                  <p className="text-green-500 text-sm bg-green-50 rounded-xl px-4 py-2">{success}</p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-neutral-900 text-white rounded-full font-medium hover:bg-neutral-800 transition-colors"
                >
                  {mode === "login" ? "登录" : "注册"}
                </button>
              </form>

              <p className="text-center text-neutral-400 text-sm mt-4">
                {mode === "login" ? "没有账户？" : "已有账户？"}
                <button
                  onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); setSuccess(""); }}
                  className="text-neutral-900 font-medium ml-1 hover:underline"
                >
                  {mode === "login" ? "注册" : "登录"}
                </button>
              </p>
            </div>
          </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
