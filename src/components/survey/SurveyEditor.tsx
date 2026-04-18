'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CheckCircle2, Link2, Copy } from 'lucide-react';
import { SurveyRepo } from '@/lib/db/surveys';
import type { SurveyWithQuestions } from '@/lib/types/survey';
import { useQuestions } from '@/lib/hooks/useQuestions';
import { useAutoSave } from '@/lib/hooks/useAutoSave';
import { useSurvey } from '@/lib/hooks/useSurvey';
import { QuestionTypeSelector } from './QuestionTypeSelector';
import { QuestionItem } from './QuestionItem';
import { SortableQuestionList } from './SortableQuestionList';
import { toast } from 'sonner';

export function SurveyEditor() {
  const router = useRouter();
  const params = useParams();
  const surveyId = params.id as string;

  const [survey, setSurvey] = useState<SurveyWithQuestions | null>(null);
  const [publishUrl, setPublishUrl] = useState<string | null>(null);

  const {
    questions,
    addQuestion,
    removeQuestion,
    updateQuestion,
    reorderQuestions,
    addOption,
    removeOption,
    updateOptionLabel,
    refresh: refreshQuestions,
    canAddQuestion,
  } = useQuestions({ surveyId });

  const { publishSurvey, unpublishSurvey } = useSurvey();

  // 加载问卷数据
  useEffect(() => {
    async function load() {
      const data = await SurveyRepo.getById(surveyId);
      if (!data) {
        router.push('/');
        return;
      }
      setSurvey(data);
    }
    load();
  }, [surveyId, router]);

  // 自动保存
  useAutoSave({
    data: questions as unknown as typeof questions,
    saveFn: async () => {
      // useAutoSave 的 saveFn 用于防抖触发保存
      // 实际的 DB 写入在各个 update/add/remove 操作中已实时完成
      // 这里仅作为兜底的批量同步点
    },
    debounceMs: 500,
    enabled: true,
  });

  /** 更新问卷标题 */
  const handleTitleUpdate = async (title: string) => {
    if (!survey) return;
    await SurveyRepo.update(surveyId, { title });
    setSurvey((prev) => prev ? { ...prev, title } : null);
  };

  /** 发布问卷 */
  const handlePublish = async () => {
    const result = await publishSurvey(surveyId);
    if (result.success) {
      setPublishUrl(result.data.url);
      setSurvey((prev) => prev ? { ...prev, status: 'published' } : null);
      toast.success('问卷已发布');
    } else {
      toast.error(result.error);
    }
  };

  /** 取消发布 */
  const handleUnpublish = async () => {
    await unpublishSurvey(surveyId);
    setPublishUrl(null);
    setSurvey((prev) => prev ? { ...prev, status: 'draft' } : null);
    toast.success('已取消发布');
  };

  /** 复制填写链接 */
  const copyLink = async () => {
    if (!publishUrl) return;
    try {
      await navigator.clipboard.writeText(publishUrl);
      toast.success('链接已复制');
    } catch {
      // fallback for non-secure contexts
      const input = document.createElement('input');
      input.value = publishUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      toast.success('链接已复制');
    }
  };

  if (!survey) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-12">
        <div className="animate-pulse space-y-6">
          <div className="h-12 bg-gray-100 rounded-xl" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-100 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* 顶部操作栏 */}
      <header className="sticky top-0 z-30 bg-white border-b backdrop-blur-md bg-white/90">
        <div className="container mx-auto max-w-3xl px-4 py-3 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0"
            onClick={() => router.push('/')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <Input
            value={survey.title}
            onChange={(e) => handleTitleUpdate(e.target.value)}
            onBlur={(e) => handleTitleUpdate(e.target.value)}
            className="text-lg font-semibold border-none shadow-none focus-visible:ring-0 h-auto px-1"
          />

          <div className="ml-auto flex items-center gap-2">
            {survey.status === 'draft' ? (
              <Button
                onClick={handlePublish}
                disabled={questions.length === 0}
                size="sm"
                className="gap-1.5 bg-green-600 hover:bg-green-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                发布问卷
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleUnpublish}
                  className="text-orange-600 border-orange-200 hover:bg-orange-50"
                >
                  取消发布
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-3xl px-4 py-8">
        {/* 发布成功后的填写链接区域 */}
        {publishUrl && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2 text-green-700">
              <Link2 className="h-4 w-4" />
              <span className="text-sm font-medium">填写链接</span>
              <code className="text-sm text-green-600 bg-green-100 px-2 py-0.5 rounded">
                {publishUrl.replace(window.location.origin, '')}
              </code>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={copyLink}
              className="gap-1.5 text-green-700 hover:bg-green-100"
            >
              <Copy className="h-3.5 w-3.5" />
              复制链接
            </Button>
          </div>
        )}

        {/* 添加题目按钮 */}
        <QuestionTypeSelector
          onAdd={addQuestion}
          currentCount={questions.length}
        />

        {/* 题目列表 */}
        {questions.length > 0 && (
          <div className="mt-6">
            <SortableQuestionList
              questions={questions}
              onReorder={reorderQuestions}
            >
              {(question, index) => (
                <QuestionItem
                  key={question.id}
                  question={question}
                  index={index}
                  isMaxQuestions={!canAddQuestion}
                  onUpdate={(id, changes) => updateQuestion(id, changes)}
                  onDelete={removeQuestion}
                  onAddOption={addOption}
                  onRemoveOption={removeOption}
                  onUpdateOptionLabel={updateOptionLabel}
                />
              )}
            </SortableQuestionList>
          </div>
        )}

        {/* 空状态提示 */}
        {questions.length === 0 && (
          <div className="mt-8 text-center py-12 text-gray-400">
            <p className="text-sm">点击上方「添加题目」开始创建你的问卷</p>
          </div>
        )}

        {/* 底部信息 */}
        <p className="text-center text-xs text-gray-300 mt-12 pb-4">
          所有修改自动保存到本地浏览器 · 支持拖拽排序题目
        </p>
      </main>
    </div>
  );
}


