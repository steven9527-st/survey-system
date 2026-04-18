'use client';

import { useEffect, useState } from 'react';
import { RotateCcw, PartyPopper } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CELEBRATION_AUTO_HIDE_MS } from '@/lib/types/constants';
import { cn } from '@/lib/utils';

interface CelebrationOverlayProps {
  visible: boolean;
  onClose?: () => void;
  onRetake?: () => void;
  autoHideMs?: number;
}

export function CelebrationOverlay({
  visible,
  onClose,
  onRetake,
  autoHideMs = CELEBRATION_AUTO_HIDE_MS,
}: CelebrationOverlayProps) {
  const [show, setShow] = useState(false);
  const [animatingOut, setAnimatingOut] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!visible) return;

    // 触发进入动画
    setAnimatingOut(false);
    setShow(true);

    // 自动隐藏
    const timer = setTimeout(() => {
      handleAutoClose();
    }, autoHideMs);

    return () => clearTimeout(timer);
  }, [visible]);

  const handleAutoClose = () => {
    setAnimatingOut(true);
    setTimeout(() => {
      setShow(false);
      onClose?.();
    }, 300); // 等待退出动画完成
  };

  if (!visible && !show) return null;

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-all duration-300',
        show && !animatingOut ? 'opacity-100' : 'opacity-0 pointer-events-none'
      )}
    >
      <div
        className={cn(
          'bg-white rounded-2xl shadow-2xl p-10 max-w-md mx-4 text-center transform transition-all duration-300',
          show && !animatingOut
            ? 'scale-100 translate-y-0 opacity-100'
            : 'scale-95 translate-y-4 opacity-0'
        )}
      >
        {/* 庆祝图标 */}
        <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-yellow-100 to-orange-100 rounded-full flex items-center justify-center">
          <PartyPopper className="h-10 w-10 text-orange-500" />
        </div>

        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          感谢你的参与！🎉
        </h2>
        <p className="text-gray-500 text-sm mb-8">
          你的反馈已成功提交
        </p>

        <div className="flex justify-center gap-3">
          {onRetake && (
            <Button
              variant="outline"
              onClick={() => {
                setShow(false);
                onClose?.();
                onRetake();
              }}
              className="gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              再填一份
            </Button>
          )}
          <Button
            onClick={handleAutoClose}
            className="bg-blue-600 hover:bg-blue-700"
          >
            关闭
          </Button>
        </div>
      </div>
    </div>
  );
}
