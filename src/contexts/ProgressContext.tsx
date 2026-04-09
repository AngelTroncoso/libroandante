import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { UserProgress } from "@/types";

interface ProgressContextType {
  progress: UserProgress[];
  markVisited: (storyId: string) => void;
  markCompleted: (storyId: string) => void;
  isVisited: (storyId: string) => boolean;
  isCompleted: (storyId: string) => boolean;
  visitedCount: number;
}

const ProgressContext = createContext<ProgressContextType | null>(null);

export const useProgress = () => {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within ProgressProvider");
  return ctx;
};

export const ProgressProvider = ({ children }: { children: ReactNode }) => {
  const [progress, setProgress] = useState<UserProgress[]>(() => {
    const saved = localStorage.getItem("litmap-progress");
    return saved ? JSON.parse(saved) : [];
  });

  const save = (p: UserProgress[]) => {
    localStorage.setItem("litmap-progress", JSON.stringify(p));
    setProgress(p);
  };

  const markVisited = useCallback((storyId: string) => {
    setProgress((prev) => {
      const exists = prev.find((p) => p.storyId === storyId);
      const next = exists
        ? prev.map((p) => (p.storyId === storyId ? { ...p, visited: true } : p))
        : [...prev, { storyId, visited: true, completed: false }];
      localStorage.setItem("litmap-progress", JSON.stringify(next));
      return next;
    });
  }, []);

  const markCompleted = useCallback((storyId: string) => {
    setProgress((prev) => {
      const exists = prev.find((p) => p.storyId === storyId);
      const next = exists
        ? prev.map((p) => (p.storyId === storyId ? { ...p, completed: true, visited: true } : p))
        : [...prev, { storyId, visited: true, completed: true }];
      localStorage.setItem("litmap-progress", JSON.stringify(next));
      return next;
    });
  }, []);

  const isVisited = (storyId: string) => progress.some((p) => p.storyId === storyId && p.visited);
  const isCompleted = (storyId: string) => progress.some((p) => p.storyId === storyId && p.completed);
  const visitedCount = progress.filter((p) => p.visited).length;

  return (
    <ProgressContext.Provider value={{ progress, markVisited, markCompleted, isVisited, isCompleted, visitedCount }}>
      {children}
    </ProgressContext.Provider>
  );
};
