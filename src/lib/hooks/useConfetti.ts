'use client';

import { useCallback } from 'react';
import confetti from 'canvas-confetti';

interface ConfettiOptions {
  particleCount?: number;
  spread?: number;
  colors?: string[];
  origin?: { x: number; y: number };
}

const DEFAULT_COLORS = ['#3B82F6', '#2563EB', '#60A5FA', '#93C5FD', '#FFFFFF'];

export function useConfetti() {
  const fire = useCallback((options?: ConfettiOptions) => {
    confetti({
      particleCount: options?.particleCount ?? 150,
      spread: options?.spread ?? 70,
      colors: options?.colors ?? DEFAULT_COLORS,
      origin: options?.origin ?? { x: 0.5, y: 0.6 },
    });
  }, []);

  const fireSuccessCelebration = useCallback(() => {
    // 左侧发射
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { x: 0.3, y: 0.7 },
      colors: DEFAULT_COLORS,
    });

    // 右侧发射
    setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { x: 0.7, y: 0.7 },
        colors: DEFAULT_COLORS,
      });
    }, 200);

    // 中间大爆发
    setTimeout(() => {
      confetti({
        particleCount: 120,
        spread: 100,
        origin: { x: 0.5, y: 0.5 },
        colors: DEFAULT_COLORS,
      });
    }, 400);
  }, []);

  return { fire, fireSuccessCelebration };
}
