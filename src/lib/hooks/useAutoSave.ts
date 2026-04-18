'use client';

import { useRef, useEffect, useCallback, useState } from 'react';

interface UseAutoSaveOptions<T> {
  data: T;
  saveFn: (data: T) => Promise<void>;
  debounceMs?: number;
  enabled?: boolean;
}

interface UseAutoSaveReturn {
  isSaving: boolean;
  lastSavedAt: Date | null;
  saveError: Error | null;
  forceSave: () => void;
}

/**
 * 自动保存 Hook
 *
 * - 监听 data 变化，debounce 后自动调用 saveFn
 * - 提供 forceSave 立即保存能力
 * - 返回保存状态供 UI 展示
 */
export function useAutoSave<T>({
  data,
  saveFn,
  debounceMs = 500,
  enabled = true,
}: UseAutoSaveOptions<T>): UseAutoSaveReturn {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevDataRef = useRef<T | null>(null);
  const isSavingRef = useRef(false);

  /** 执行保存 */
  const doSave = useCallback(async (currentData: T) => {
    if (isSavingRef.current) return;

    try {
      isSavingRef.current = true;
      setIsSaving(true);
      setSaveError(null);

      await saveFn(currentData);

      setLastSavedAt(new Date());
    } catch (err) {
      setSaveError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  }, [saveFn]);

  useEffect(() => {
    if (!enabled) return;

    // 检测数据变化
    const hasChanged =
      !prevDataRef.current || JSON.stringify(prevDataRef.current) !== JSON.stringify(data);

    if (!hasChanged) return;

    // 记录当前数据作为参考点
    prevDataRef.current = data;

    // 清除之前的定时器
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    // 设置新的防抖定时器
    timerRef.current = setTimeout(() => {
      doSave(data);
    }, debounceMs);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [data, debounceMs, enabled, doSave]);

  /** 立即保存（跳过防抖） */
  const forceSave = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    doSave(data);
  }, [data, doSave]);

  return { isSaving, lastSavedAt, saveError, forceSave };
}
