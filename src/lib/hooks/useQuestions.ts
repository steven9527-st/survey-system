'use client';

import { useState, useCallback } from 'react';
import type { Question, Option, QuestionType, QuestionWithOptions } from '@/lib/types/survey';
import { QuestionRepo } from '@/lib/db/questions';
import { OptionRepo } from '@/lib/db/options';
import { LIMITS } from '@/lib/types/constants';

interface UseQuestionsOptions {
  surveyId: string;
}

interface UseQuestionsReturn {
  questions: QuestionWithOptions[];
  addQuestion: (type: QuestionType) => Promise<void>;
  removeQuestion: (id: string) => Promise<void>;
  updateQuestion: (id: string, changes: Partial<Question>) => void;
  reorderQuestions: (activeIndex: number, overIndex: number) => void;
  addOption: (questionId: string) => Promise<void>;
  removeOption: (optionId: string) => void;
  updateOptionLabel: (optionId: string, label: string) => void;
  refresh: () => Promise<void>;
  isLoading: boolean;
  canAddQuestion: boolean;
}

/** 题型对应的默认标题 */
const DEFAULT_TITLES: Record<QuestionType, string> = {
  radio: '请输入单选题标题',
  checkbox: '请输入多选题标题',
  text: '请输入填空题标题',
  rating: '请输入评分题标题',
};

export function useQuestions({ surveyId }: UseQuestionsOptions): UseQuestionsReturn {
  const [questions, setQuestions] = useState<QuestionWithOptions[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!surveyId) return;
    try {
      setIsLoading(true);
      const list = await QuestionRepo.listBySurvey(surveyId);
      setQuestions(list);
    } finally {
      setIsLoading(false);
    }
  }, [surveyId]);

  /** 添加新题目 */
  const addQuestion = useCallback(
    async (type: QuestionType): Promise<void> => {
      // 容量校验
      if (questions.length >= LIMITS.MAX_QUESTIONS) return;

      const orderIndex = questions.length;
      const id = await QuestionRepo.create({
        surveyId,
        orderIndex,
        type,
        title: DEFAULT_TITLES[type],
        required: false,
        ...(type === 'rating' ? { maxRating: 5 } : {}),
        ...(type === 'text' ? { textType: 'single' as const } : {}),
      });

      await refresh();
    },
    [questions.length, surveyId, refresh]
  );

  /** 删除题目 */
  const removeQuestion = useCallback(
    async (id: string) => {
      await QuestionRepo.delete(id);

      // 其余题目重新编号
      const remaining = questions.filter((q) => q.id !== id).map((q, i) => ({
        id: q.id,
        orderIndex: i,
      }));

      if (remaining.length > 0) {
        await QuestionRepo.reorder(remaining);
      }

      await refresh();
    },
    [questions, refresh]
  );

  /** 更新题目属性 */
  const updateQuestion = useCallback(
    async (id: string, changes: Partial<Question>) => {
      await QuestionRepo.update(id, changes);

      // 局部更新，避免全量刷新
      setQuestions((prev) =>
        prev.map((q) =>
          q.id === id ? { ...q, ...changes } : q
        )
      );
    },
    []
  );

  /** 拖拽排序 */
  const reorderQuestions = useCallback(
    (activeIndex: number, overIndex: number) => {
      if (activeIndex === overIndex) return;

      setQuestions((prev) => {
        const newQuestions = [...prev];
        const [moved] = newQuestions.splice(activeIndex, 1);
        newQuestions.splice(overIndex, 0, moved);

        // 更新 orderIndex
        const reindexed = newQuestions.map((q, i) => ({ id: q.id, orderIndex: i }));
        QuestionRepo.reorder(reindexed);

        return newQuestions;
      });
    },
    []
  );

  /** 添加选项（仅 radio/checkbox） */
  const addOption = useCallback(
    async (questionId: string): Promise<void> => {
      const count = await OptionRepo.countByQuestion(questionId);
      if (count >= LIMITS.MAX_OPTIONS) throw new Error(`最多 ${LIMITS.MAX_OPTIONS} 个选项`);

      const options = questions.find((q) => q.id === questionId)?.options ?? [];
      const sortOrder = options.length;

      const id = await OptionRepo.create({
        questionId,
        label: `选项 ${sortOrder + 1}`,
        sortOrder,
      });

      // 局部更新
      setQuestions((prev) =>
        prev.map((q) =>
          q.id === questionId
            ? { ...q, options: [...q.options, { id, questionId, label: `选项 ${sortOrder + 1}`, sortOrder }] }
            : q
        )
      );
    },
    [questions]
  );

  /** 移除选项 */
  const removeOption = useCallback(async (optionId: string) => {
    await OptionRepo.delete(optionId);

    setQuestions((prev) =>
      prev.map((q) => ({
        ...q,
        options: q.options.filter((o) => o.id !== optionId),
      }))
    );
  }, []);

  /** 更新选项标签 */
  const updateOptionLabel = useCallback(async (optionId: string, label: string) => {
    await OptionRepo.update(optionId, label);

    setQuestions((prev) =>
      prev.map((q) => ({
        ...q,
        options: q.options.map((o) =>
          o.id === optionId ? { ...o, label } : o
        ),
      }))
    );
  }, []);

  return {
    questions,
    addQuestion,
    removeQuestion,
    updateQuestion,
    reorderQuestions,
    addOption,
    removeOption,
    updateOptionLabel,
    refresh,
    isLoading,
    canAddQuestion: questions.length < LIMITS.MAX_QUESTIONS,
  };
}
