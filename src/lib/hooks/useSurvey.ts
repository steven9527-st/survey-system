'use client';

import { useState, useCallback, useEffect } from 'react';
import type { SurveyWithQuestions } from '@/lib/types/survey';
import { SurveyRepo } from '@/lib/db/surveys';
import { LIMITS } from '@/lib/types/constants';
import { toast } from 'sonner';

type PublishResult =
  | { success: true; data: { url: string } }
  | { success: false; error: string };

interface UseSurveyReturn {
  surveys: SurveyWithQuestions[];
  isLoading: boolean;
  error: Error | null;
  createSurvey: (title?: string) => Promise<Survey>;
  updateSurvey: (id: string, changes: Partial<Survey>) => void;
  publishSurvey: (id: string) => Promise<PublishResult>;
  unpublishSurvey: (id: string) => Promise<{ success: true } | { success: false; error: string }>;
  deleteSurvey: (id: string, onUndo?: () => void) => Promise<void>;
  refresh: () => void;
}

export function useSurvey(): UseSurveyReturn {
  const [surveys, setSurveys] = useState<SurveyWithQuestions[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      const list = await SurveyRepo.listAll();
      // 为每个问卷附加题目数量
      const enriched: SurveyWithQuestions[] = [];
      for (const s of list) {
        const detail = await SurveyRepo.getById(s.id);
        if (detail) enriched.push(detail);
      }
      setSurveys(enriched);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  /** 创建新问卷 */
  const createSurvey = useCallback(async (title?: string): Promise<Survey> => {
    const survey = await SurveyRepo.create(title);
    await refresh();
    return survey;
  }, [refresh]);

  /** 更新问卷 */
  const updateSurvey = useCallback(
    async (id: string, changes: Partial<Survey>) => {
      await SurveyRepo.update(id, changes);
      // 局部更新：避免全量刷新
      setSurveys((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, ...changes, updatedAt: new Date() } : s
        )
      );
    },
    []
  );

  /** 发布问卷（校验至少一题） */
  const publishSurvey = useCallback(
    async (id: string): Promise<PublishResult> => {
      try {
        const survey = await SurveyRepo.getById(id);
        if (!survey) return { success: false, error: '问卷不存在' };

        if (survey.questions.length === 0) {
          return { success: false, error: '请至少添加一道题目' };
        }

        await SurveyRepo.update(id, { status: 'published' });
        await refresh();

        const url = `${window.location.origin}/survey/${id}/fill`;
        return { success: true, data: { url } };
      } catch (err) {
        return { success: false, error: String(err) };
      }
    },
    [refresh]
  );

  /** 取消发布 */
  const unpublishSurvey = useCallback(
    async (id: string): Promise<{ success: true } | { success: false; error: string }> => {
      try {
        await SurveyRepo.update(id, { status: 'draft' });
        await refresh();
        return { success: true };
      } catch (err) {
        return { success: false, error: String(err) };
      }
    },
    [refresh]
  );

  /**
   * 删除问卷（含撤销功能）
   * @param id - 问卷ID
   * @param onUndo - 撤销回调（可选）
   */
  const deleteSurvey = useCallback(
    async (id: string, onUndo?: () => void) => {
      try {
        const target = surveys.find((s) => s.id === id);
        if (!target) return;

        const title = target.title;

        // 先保存快照用于撤销
        const snapshot = await SurveyRepo.getSnapshot(id);

        // 执行级联删除
        await SurveyRepo.delete(id);

        // 从列表中移除
        setSurveys((prev) => prev.filter((s) => s.id !== id));

        // 显示撤销 Toast
        if (onUndo && snapshot) {
          toast.success(`「${title}」已删除`, {
            duration: UNDO_TIMEOUT_MS,
            action: {
              label: '撤销',
              onClick: async () => {
                await SurveyRepo.restoreFromSnapshot(snapshot);
                await refresh();
                onUndo?.();
              },
            },
          });
        }
      } catch (err) {
        toast.error(`删除失败: ${String(err)}`);
      }
    },
    [surveys, refresh]
  );

  return {
    surveys,
    isLoading,
    error,
    createSurvey,
    updateSurvey,
    publishSurvey,
    unpublishSurvey,
    deleteSurvey,
    refresh,
  };
}

// Import types used inline
import type { Survey } from '@/lib/types/survey';
import { UNDO_TIMEOUT_MS } from '@/lib/types/constants';
