import { create } from "zustand";
import { persist } from "zustand/middleware";

interface BrowseEntry {
  productId: string;
  duration: number; // total dwell time in seconds
  lastVisit: number; // timestamp
  visitCount: number;
}

interface UserState {
  favorites: string[];
  compareList: string[];
  browseHistory: BrowseEntry[];
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  addToCompare: (productId: string) => void;
  removeFromCompare: (productId: string) => void;
  isComparing: (productId: string) => boolean;
  trackView: (productId: string, duration: number) => void;
  getRecommendations: () => string[];
  clearHistory: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      favorites: [],
      compareList: [],
      browseHistory: [],

      toggleFavorite: (productId) => {
        const { favorites } = get();
        if (favorites.includes(productId)) {
          set({ favorites: favorites.filter((id) => id !== productId) });
        } else {
          set({ favorites: [...favorites, productId] });
        }
      },

      isFavorite: (productId) => get().favorites.includes(productId),

      addToCompare: (productId) => {
        const { compareList } = get();
        if (compareList.length >= 3) return;
        if (!compareList.includes(productId)) {
          set({ compareList: [...compareList, productId] });
        }
      },

      removeFromCompare: (productId) => {
        set({ compareList: get().compareList.filter((id) => id !== productId) });
      },

      isComparing: (productId) => get().compareList.includes(productId),

      trackView: (productId, duration) => {
        const { browseHistory } = get();
        const now = Date.now();
        const existing = browseHistory.find((e) => e.productId === productId);
        if (existing) {
          set({
            browseHistory: browseHistory.map((e) =>
              e.productId === productId
                ? {
                    ...e,
                    duration: e.duration + duration,
                    lastVisit: now,
                    visitCount: e.visitCount + 1,
                  }
                : e
            ),
          });
        } else {
          set({
            browseHistory: [
              ...browseHistory,
              { productId, duration, lastVisit: now, visitCount: 1 },
            ],
          });
        }
      },

      getRecommendations: () => {
        const { browseHistory, favorites } = get();
        const interested = new Set([
          ...favorites,
          ...browseHistory
            .sort((a, b) => b.duration * b.visitCount - a.duration * a.visitCount)
            .slice(0, 3)
            .map((e) => e.productId),
        ]);

        // Simple category-based expansion: if user likes a product type, recommend similar
        const recommendations: string[] = [];
        const productCategories: Record<string, string[]> = {
          "pro-1": ["studio-3", "air-2"],
          "air-2": ["sport-4", "pro-1"],
          "studio-3": ["pro-1"],
          "sport-4": ["air-2", "pro-1"],
        };

        for (const pid of interested) {
          const related = productCategories[pid] || [];
          for (const r of related) {
            if (!interested.has(r) && !recommendations.includes(r)) {
              recommendations.push(r);
            }
          }
        }

        // If no personalized recs, return popular products
        if (recommendations.length === 0) {
          return ["pro-1", "air-2", "studio-3", "sport-4"];
        }

        return recommendations.slice(0, 4);
      },

      clearHistory: () => set({ browseHistory: [] }),
    }),
    { name: "headphone-user-data" }
  )
);
