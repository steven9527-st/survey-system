# Implementation Plan: 问卷调研系统

**Branch**: `main` | **Date**: 2026-04-18 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-survey/spec.md`

## Summary

构建一个面向普通用户的本地化问卷调研系统，参考腾讯问卷交互体验。采用 Next.js 14+ App Router + Tailwind + shadcn/ui 技术栈，所有数据通过 Dexie.js 存储在浏览器 IndexedDB 中。支持问卷的创建、编辑、发布、填写、删除全流程，提供蓝白配色 + 纸屑撒花庆祝动画的活力视觉体验。

## Technical Context

**Language/Version**: TypeScript 5.x（strict 模式）
**Primary Dependencies**: Next.js 14+ / React 18 / Tailwind CSS / shadcn/ui / Dexie.js / React Hook Form / Zod / canvas-confetti
**Storage**: IndexedDB via Dexie.js（无需后端数据库）
**Testing**: Vitest + Testing Library + Playwright（E2E）
**Target Platform**: 现代浏览器（Chrome 90+ / Safari 15+ / Edge 90+）
**Project Type**: Web Application（纯前端 SPA，无服务端 API）
**Performance Goals**: 首屏 ≤2s，交互 <100ms
**Constraints**: 离线可用、单机本地存储、无账号体系
**Scale/Scope**: 单用户、单问卷 ≤10 题、MVP 4 种题型

## Constitution Check

| 原则 | Plan 对应 | 状态 |
|------|----------|------|
| **I. 数据本地化** | IndexedDB(Dexie) 无外部请求 | ✅ PASS |
| **II. 用户友好** | ≤3步操作、响应式设计、shadcn 组件 | ✅ PASS |
| **III. 增量交付** | 按 US 分任务，每个 US 可独立演示 | ✅ PASS |

技术栈约束检查：

| 约束项 | 选择 | 状态 |
|--------|------|------|
| TypeScript strict | ✅ 采用 | ✅ PASS |
| Next.js 14+ App Router | ✅ 采用 | ✅ PASS |
| Tailwind CSS + shadcn/ui | ✅ 采用 | ✅ PASS |
| Zustand/React Context | ✅ 使用 React Context（轻量场景足够）| ✅ PASS |
| IndexedDB via Dexie.js | ✅ 采用 | ✅ PASS |
| RHF + Zod | ✅ 表单校验采用 | ✅ PASS |

**GATE 结果: ALL PASS** — 无违规需说明。

## Project Structure

### Documentation (this feature)

```text
specs/001-survey/
├── spec.md              # 功能规范 (/speckit.specify 输出)
├── plan.md              # 本文件 (/speckit.plan 输出)
├── research.md          # Phase 0: 技术选型研究
├── data-model.md        # Phase 1: 数据模型定义
├── quickstart.md        # Phase 1: 快速开发指南
├── contracts/           # Phase 1: 前端接口契约
│   └── api.yaml         # 组件间数据流契约（非 HTTP API）
├── checklists/          # 质量检查清单
│   └── requirements.md  # Spec 质量 Checklist
└── tasks.md             # Phase 2: 任务分解 (/speckit.tasks 输出)
```

### Source Code (Next.js App Router)

```text
src/
├── app/                          # Next.js App Router 页面
│   ├── layout.tsx                # 根布局（全局样式、字体）
│   ├── page.tsx                  # 首页 = 问卷列表页 (US1)
│   ├── survey/
│   │   └── [id]/
│   │       ├── edit/
│   │       │   └── page.tsx      # 问卷编辑页 (US2)
│   │       ├── fill/
│   │       │   └── page.tsx      # 问卷填写页 (US4)
│   │       └── page.tsx          # 问卷详情/预览页
│   └── globals.css               # 全局样式
├── components/                   # UI 组件
│   ├── ui/                       # shadcn/ui 基础组件
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── input.tsx
│   │   ├── toast.tsx
│   │   └── ...
│   ├── survey/                   # 问卷业务组件
│   │   ├── SurveyCard.tsx        # 问卷卡片 (US1)
│   │   ├── SurveyList.tsx        # 问卷列表 (US1)
│   │   ├── EmptyState.tsx        # 空状态引导 (US1.2)
│   │   ├── SurveyEditor.tsx      # 编辑器容器 (US2)
│   │   ├── QuestionItem.tsx      # 题目编辑组件 (US2)
│   │   ├── QuestionTypeSelector.tsx  # 题型选择器 (US2.4)
│   │   ├── OptionEditor.tsx      # 选项编辑器 (US2)
│   │   ├── SortableQuestionList.tsx # 拖拽排序 (US2.5)
│   │   ├── SurveyFiller.tsx      # 填写容器 (US4)
│   │   ├── QuestionRenderer.tsx  # 题目渲染(只读) (US4.1)
│   │   └── CelebrationOverlay.tsx # 庆祝动画覆盖层 (US4.4)
│   └── layout/                  # 布局组件
│       ├── Header.tsx            # 顶部导航
│       ├── Footer.tsx            # 底部提示 (US1.3)
│       └── StorageNotice.tsx     # 数据存储提示
├── lib/                          # 工具库与配置
│   ├── db/
│   │   ├── index.ts              # Dexie 数据库定义与初始化
│   │   ├── surveys.ts            # Survey 表操作
│   │   ├── questions.ts          # Question 表操作
│   │   ├── options.ts            # Option 表操作
│   │   ├── responses.ts          # Response 表操作
│   │   └── answers.ts            # Answer 表操作
│   ├── schemas/                  # Zod 校验 Schema
│   │   ├── survey.schema.ts
│   │   ├── question.schema.ts
│   │   └── response.schema.ts
│   ├── hooks/                    # 自定义 Hooks
│   │   ├── useSurvey.ts          # 问卷 CRUD 操作
│   │   ├── useAutoSave.ts        # 自动保存 Hook (500ms 防抖) (US2.7)
│   │   ├── useQuestions.ts       # 题目管理 Hook
│   │   └── useConfetti.ts        # 庆祝动画 Hook (US4.4)
│   ├── types/                    # TypeScript 类型定义
│   │   ├── survey.ts             # Survey/Question/Option/Response/Answer
│   │   └── constants.ts          # 常量定义（题型枚举、状态枚举、容量限制）
│   └── utils/                    # 工具函数
│       ├── id.ts                 # nanoid ID 生成
│       └── date.ts               # 日期格式化
└── __tests__/                    # 测试文件
    ├── unit/
    │   ├── db/surveys.test.ts
    │   ├── hooks/useAutoSave.test.ts
    │   └── schemas/question.schema.test.ts
    └── e2e/
        ├── survey-lifecycle.spec.ts   # 创建→编辑→发布→填写→删除 完整链路
        └── celebration.spec.ts        # 提交→庆祝动画 E2E
```

**Structure Decision**: 采用 Next.js App Router 标准目录结构。纯前端项目无 `/api` routes，所有数据操作通过 Dexie.js 直接访问 IndexedDB。组件按功能域（survey/）组织，与用户故事一一对应。
