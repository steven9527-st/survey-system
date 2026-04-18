'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { SurveyWithQuestions, QuestionType } from '@/lib/types/survey';
import { SurveyRepo } from '@/lib/db/surveys';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

const TYPE_LABELS: Record<QuestionType, string> = {
  radio: '单选题',
  checkbox: '多选题',
  text: '填空题',
  rating: '评分题',
};

export function SurveyDetail() {
  const params = useParams();
  const router = useRouter();
  const surveyId = params.id as string;
  const [survey, setSurvey] = useState<SurveyWithQuestions | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const data = await SurveyRepo.getById(surveyId);
      setSurvey(data ?? null);
      setLoading(false);
    }
    load();
  }, [surveyId]);

  if (loading) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-12">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-gray-400">问卷不存在</p>
        <Button variant="outline" className="mt-4" onClick={() => router.push('/')}>
          返回首页
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <header className="sticky top-0 z-30 bg-white border-b">
        <div className="container mx-auto max-w-3xl px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push('/')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-semibold truncate">{survey.title}</h1>
          <span className={cn(
            'ml-auto px-2.5 py-0.5 rounded-full text-xs font-medium',
            survey.status === 'published'
              ? 'bg-green-100 text-green-700'
              : 'bg-gray-100 text-gray-600'
          )}>
            {survey.status === 'published' ? '已发布' : '草稿'}
          </span>
        </div>
      </header>

      <main className="container mx-auto max-w-3xl px-4 py-8 space-y-6">
        {survey.questions.map((question) => (
          <Card key={question.id} className="overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                  {TYPE_LABELS[question.type]}
                </span>
                {question.required && (
                  <span className="text-xs text-red-500 font-medium">* 必答</span>
                )}
              </div>

              <h3 className="text-[15px] font-medium text-gray-800 mb-3">
                {question.title}
              </h3>

              {/* 只读渲染各题型 */}
              {question.type === 'radio' && (
                <div className="space-y-2">
                  {question.options.map((opt) => (
                    <label
                      key={opt.id}
                      className="flex items-center gap-2.5 p-2 rounded-lg cursor-not-allowed opacity-70"
                    >
                      <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
                      <span className="text-sm text-gray-600">{opt.label}</span>
                    </label>
                  ))}
                </div>
              )}

              {question.type === 'checkbox' && (
                <div className="space-y-2">
                  {question.options.map((opt) => (
                    <label
                      key={opt.id}
                      className="flex items-center gap-2.5 p-2 rounded-lg cursor-not-allowed opacity-70"
                    >
                      <div className="h-4 w-4 rounded border-2 border-gray-300" />
                      <span className="text-sm text-gray-600">{opt.label}</span>
                    </label>
                  ))}
                </div>
              )}

              {question.type === 'text' && (
                <Input
                  disabled
                  placeholder={
                    question.textType === 'multi'
                      ? '请输入（多行文本）'
                      : '请输入'
                  }
                  className={cn(
                    question.textType === 'multi' && 'min-h-[80px]'
                  )}
                />
              )}

              {question.type === 'rating' && (
                <div className="flex gap-1">
                  {Array.from({ length: question.maxRating ?? 5 }, (_, i) => (
                    <Star
                      key={i}
                      className="h-6 w-6 text-yellow-300 fill-yellow-200"
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {survey.questions.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-sm">
            暂无题目，请先编辑添加
          </div>
        )}
      </main>
    </div>
  );
}
