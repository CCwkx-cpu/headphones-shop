import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  username: string;
  isAdmin: boolean;
}

interface AuthState {
  user: User | null;
  isLoggedIn: boolean;
  login: (username: string, password: string) => boolean;
  register: (username: string, password: string) => boolean;
  logout: () => void;
  getUsers: () => Record<string, string>;
}

// 模拟用户数据库
const getUsers = (): Record<string, string> => {
  if (typeof window === "undefined") return {};
  const stored = localStorage.getItem("headphone-users");
  return stored ? JSON.parse(stored) : { admin: "admin", wkx: "123456" };
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoggedIn: false,

      login: (username: string, password: string) => {
        const users = getUsers();
        if (users[username] === password) {
          set({
            user: { username, isAdmin: username === "admin" },
            isLoggedIn: true,
          });
          return true;
        }
        return false;
      },

      register: (username: string, password: string) => {
        const users = getUsers();
        if (users[username]) return false;
        users[username] = password;
        localStorage.setItem("headphone-users", JSON.stringify(users));
        set({
          user: { username, isAdmin: false },
          isLoggedIn: true,
        });
        return true;
      },

      logout: () => set({ user: null, isLoggedIn: false }),

      getUsers,
    }),
    { name: "headphone-auth" }
  )
);
