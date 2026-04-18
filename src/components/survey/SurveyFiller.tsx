'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { SurveyRepo } from '@/lib/db/surveys';
import { ResponseRepo } from '@/lib/db/responses';
import type { SurveyWithQuestions, QuestionWithOptions } from '@/lib/types/survey';
import type { AnswerValue } from '@/lib/schemas/response.schema';
import type { Answer } from '@/lib/types/survey';
import { QuestionRenderer } from './QuestionRenderer';
import { CelebrationOverlay } from './CelebrationOverlay';
import { useConfetti } from '@/lib/hooks/useConfetti';
import { toast } from 'sonner';

export function SurveyFiller() {
  const params = useParams();
  const router = useRouter();
  const surveyId = params.id as string;

  const [survey, setSurvey] = useState<SurveyWithQuestions | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [celebrated, setCelebrated] = useState(false);

  const { fireSuccessCelebration } = useConfetti();
  const errorRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // 加载问卷数据
  useEffect(() => {
    async function load() {
      try {
        const data = await SurveyRepo.getById(surveyId);
        if (!data) {
          router.push('/');
          return;
        }

        // 校验：必须是已发布状态才能填写
        if (data.status !== 'published') {
          toast.error('该问卷尚未发布，无法填写');
          router.push('/');
          return;
        }

        setSurvey(data);
      } catch {
        router.push('/');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [surveyId, router]);

  /** 更新答案 */
  const handleAnswerChange = (questionId: string, value: AnswerValue) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    // 清除该题的错误
    if (errors[questionId]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
    }
  };

  /** 必答校验 */
  const validate = (): boolean => {
    if (!survey) return false;

    const newErrors: Record<string, string> = {};

    for (const q of survey.questions) {
      if (!q.required) continue;

      const answer = answers[q.id];
      let hasAnswer = false;

      switch (q.type) {
        case 'radio':
        case 'text':
          hasAnswer = !!answer && String(answer).trim().length > 0;
          break;
        case 'checkbox':
          hasAnswer = Array.isArray(answer) && answer.length > 0;
          break;
        case 'rating':
          hasAnswer = typeof answer === 'number' && answer > 0;
          break;
      }

      if (!hasAnswer) {
        newErrors[q.id] = '此题为必答题，请完成作答';
      }
    }

    setErrors(newErrors);

    // 滚动到第一个错误项
    const firstErrorKey = Object.keys(newErrors)[0];
    if (firstErrorKey) {
      const el = errorRefs.current[firstErrorKey];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    return Object.keys(newErrors).length === 0;
  };

  /** 提交答卷 */
  const handleSubmit = async () => {
    if (!validate()) {
      toast.error('请完成所有必答题');
      return;
    }

    setSubmitting(true);

    try {
      // 构建答案数组（responseId 由 ResponseRepo.submit 内部添加）
      // 构建答案数组（responseId 由 ResponseRepo.submit 内部填充）
      const rawAnswers = Object.entries(answers).map(([questionId, value]) => ({
        questionId,
        value,
        responseId: '',
      }));
      await ResponseRepo.submit(
        { surveyId, submittedAt: new Date() },
        rawAnswers as Omit<Answer, 'id'>[]
      );

      // 触发庆祝动画
      fireSuccessCelebration();
      setCelebrated(true);
    } catch (err) {
      toast.error(`提交失败: ${String(err)}`);
    } finally {
      setSubmitting(false);
    }
  };

  /** 再填一份：清空答案和错误 */
  const handleRetake = () => {
    setAnswers({});
    setErrors({});
    setCelebrated(false);
  };

  if (loading) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-12">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!survey) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50/50 to-white">
      {/* 顶部标题栏 */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b">
        <div className="container mx-auto max-w-3xl px-4 py-4">
          <h1 className="text-lg font-semibold text-gray-800 truncate">{survey.title}</h1>
          <p className="text-xs text-gray-400 mt-0.5">请如实填写以下问题</p>
        </div>
      </header>

      <main className="container mx-auto max-w-3xl px-4 py-8 space-y-4 pb-32">
        {survey.questions.map((q, index) => (
          <div
            key={q.id}
            ref={(el) => { errorRefs.current[q.id] = el; }}
          >
            <QuestionRenderer
              question={q}
              index={index + 1}
              value={answers[q.id]}
              onChange={handleAnswerChange}
              error={errors[q.id]}
            />
          </div>
        ))}
      </main>

      {/* 底部固定提交按钮 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 safe-area-bottom">
        <div className="container mx-auto max-w-3xl">
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full h-12 text-base bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl shadow-lg shadow-blue-200"
          >
            {submitting ? '提交中...' : '提交答卷'}
          </Button>
        </div>
      </div>

      {/* 庆祝覆盖层 */}
      <CelebrationOverlay
        visible={celebrated}
        onRetake={handleRetake}
      />
    </div>
  );
}
