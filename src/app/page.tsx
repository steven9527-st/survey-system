'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SurveyList } from '@/components/survey/SurveyList';
import { useSurvey } from '@/lib/hooks/useSurvey';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText, CheckCircle2, Edit3 } from 'lucide-react';

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  bg,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  color: string;
  bg: string;
}) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 flex items-center gap-3">
      <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center shrink-0`}>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div>
        <p className="text-[22px] font-bold text-[#1E293B] leading-none mb-0.5">{value}</p>
        <p className="text-[12px] text-[#94A3B8]">{label}</p>
      </div>
    </div>
  );
}

function Num({ children }: { children: number }) {
  return <span className="text-[#3B82F6] font-semibold">{children}</span>;
}

function StatsSubtitle({
  total,
  published,
  draft,
}: {
  total: number;
  published: number;
  draft: number;
}) {
  return (
    <p className="text-[12px] text-[#94A3B8] mt-0.5">
      共 <Num>{total}</Num> 份问卷，其中 <Num>{published}</Num> 份已发布，<Num>{draft}</Num> 份草稿
    </p>
  );
}

export default function HomePage() {
  const { surveys, isLoading, deleteSurvey, publishSurvey, unpublishSurvey } = useSurvey();

  const publishedCount = surveys.filter((s) => s.status === 'published').length;
  const draftCount = surveys.filter((s) => s.status === 'draft').length;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-6 max-w-5xl">
        {/* 页面标题 */}
        <div className="mb-4">
          <h2 className="text-[15px] font-semibold text-[#1E293B]">我的问卷</h2>
          {isLoading ? (
            <Skeleton className="h-4 w-48 mt-0.5" />
          ) : Array.isArray(surveys) ? (
            <StatsSubtitle
              total={surveys.length}
              published={publishedCount}
              draft={draftCount}
            />
          ) : (
            <p className="text-[12px] text-[#94A3B8] mt-0.5">管理和发布你创建的问卷</p>
          )}
        </div>

        {/* 统计 Bento 行 */}
        {isLoading ? (
          <div className="grid grid-cols-3 gap-3 mb-5">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[68px] rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3 mb-5">
            <StatCard
              icon={FileText}
              label="全部问卷"
              value={surveys.length}
              color="text-[#3B82F6]"
              bg="bg-[#EFF6FF]"
            />
            <StatCard
              icon={CheckCircle2}
              label="已发布"
              value={publishedCount}
              color="text-[#D97706]"
              bg="bg-[#FFFBEB]"
            />
            <StatCard
              icon={Edit3}
              label="草稿"
              value={draftCount}
              color="text-[#94A3B8]"
              bg="bg-[#F8FAFC]"
            />
          </div>
        )}

        {/* 分隔线 + 列表标题 */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[12px] font-medium text-[#64748B] uppercase tracking-wide">问卷列表</span>
          <div className="flex-1 h-px bg-[#E2E8F0]" />
        </div>

        {/* 问卷列表 */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-[160px] rounded-lg" />
            ))}
          </div>
        ) : (
          <SurveyList
            surveys={surveys}
            onDelete={deleteSurvey}
            onPublish={publishSurvey}
            onUnpublish={unpublishSurvey}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
