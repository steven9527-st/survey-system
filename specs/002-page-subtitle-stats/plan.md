# Implementation Plan: 首页标题区统计副标题

**Branch**: `feature/002-page-subtitle-stats` | **Date**: 2026-04-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-page-subtitle-stats/spec.md`

## Summary

将首页 `src/app/page.tsx` 中标题「我的问卷」下方的静态副标题文案，替换为一个**基于现有 `surveys` 数据派生**的统计摘要组件，格式：
「共 **X** 份问卷，其中 **Y** 份已发布，**Z** 份草稿」。

技术路径：**纯前端渲染改造**，复用现有 `useSurvey()` hook 暴露的 `surveys` 数组，不引入新的状态、请求、数据模型。

## Technical Context

| 项 | 值 |
|----|----|
| **Language/Version** | TypeScript 5.x（strict） |
| **Framework** | Next.js 14 App Router |
| **UI** | Tailwind CSS（复用现有设计 token） |
| **State** | 复用 `useSurvey()` hook，无新增 |
| **Storage** | 不涉及 |
| **Testing** | 组件级视觉验收（人工）+ 可选 Vitest 单测 |
| **Scope** | 单文件改动（`src/app/page.tsx`）+ 1 个新组件 |

## Constitution Check

| 原则 | Plan 对应 | 状态 |
|------|----------|------|
| **I. 数据本地化** | 纯前端派生，无外部请求 | ✅ PASS |
| **II. 用户友好** | 信息层级清晰，数字高亮辅助阅读 | ✅ PASS |
| **III. 增量交付** | 独立小功能，可随时回退 | ✅ PASS |

技术栈约束检查：

| 约束项 | 本功能 | 状态 |
|--------|--------|------|
| 无新增依赖 | ✅ 零新增 npm 包 | ✅ PASS |
| 复用现有 Tailwind token | ✅ 沿用 `#3B82F6` / `#94A3B8` | ✅ PASS |
| 不引入新状态管理 | ✅ 使用 `useMemo` 派生 | ✅ PASS |

**GATE 结果: ALL PASS**

## Design

### 组件结构

新增一个轻量本地组件 `StatsSubtitle`（放在 `src/app/page.tsx` 内部，不外提为公共组件，遵循 YAGNI 原则）：

```tsx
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

function Num({ children }: { children: number }) {
  return <span className="text-[#3B82F6] font-semibold">{children}</span>;
}
```

### 数据流

```
useSurvey() ──▶ surveys[]
                 │
                 ├─ useMemo ──▶ total = surveys.length
                 ├─ useMemo ──▶ published = filter(s => s.status === 'published').length
                 └─ useMemo ──▶ draft = filter(s => s.status === 'draft').length
                                          │
                                          ▼
                                   <StatsSubtitle ... />
```

**注**：现有代码中 `publishedCount` / `draftCount` 已经计算过，**直接复用**，无需新增计算逻辑。仅需把三个数字传给新组件。

### 状态分支

| 状态 | 渲染内容 |
|------|---------|
| `isLoading === true` | 骨架屏占位（`Skeleton` 组件，高度 16px） |
| 正常状态 | `<StatsSubtitle total={...} published={...} draft={...} />` |
| 数据异常（兜底） | 回退到原文案「管理和发布你创建的问卷」 |

### 视觉规格

| 元素 | 规格 |
|------|------|
| 整句字号 | `text-[12px]` |
| 普通文字色 | `text-[#94A3B8]` |
| 数字颜色 | `text-[#3B82F6]` |
| 数字字重 | `font-semibold` |
| 与标题间距 | `mt-0.5`（保持与原副标题一致） |

## Project Structure

### Documentation (this feature)

```text
specs/002-page-subtitle-stats/
├── spec.md     # ✅ 功能规范（已完成）
├── plan.md     # ✅ 本文件
└── tasks.md    # ⏳ 下一步：任务分解
```

### Source Code (impacted)

```text
src/
└── app/
    └── page.tsx    # 唯一改动文件
                    # - 新增本地组件 StatsSubtitle / Num
                    # - 替换第 50 行原副标题
                    # - 处理 isLoading 骨架屏分支
```

## Risks & Mitigations

| 风险 | 等级 | 缓解 |
|------|-----|-----|
| 副标题变长后在窄屏溢出 | 低 | 保持单行，长度可控（最长约 30 字符） |
| 数字高亮破坏阅读流 | 低 | `font-semibold` 不过度强调，颜色与项目品牌色一致 |
| useSurvey hook 返回异常 | 低 | 保留兜底文案 |

## Out of Scope

遵循 spec.md 同款约束：不做多维度统计、不做筛选交互、不改统计卡、不做 i18n。

## Acceptance Checklist（交付门禁）

- [ ] 功能符合 spec.md 4 个验收场景
- [ ] 无新增 npm 依赖
- [ ] TypeScript 编译无报错
- [ ] ESLint 无新增 warning
- [ ] 本地 `npm run dev` 打开首页视觉正确
- [ ] 数字颜色严格为 `#3B82F6`
