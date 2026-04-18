# Tasks: 问卷调研系统

**Input**: Design documents from `/specs/001-survey/`
**Prerequisites**: plan.md ✅ | spec.md ✅ | data-model.md ✅ | contracts/api.yaml ✅ | research.md ✅ | quickstart.md ✅

**Tests**: 本项目不强制 TDD，测试任务标注为可选。

**Organization**: 任务按用户故事分组，每个故事可独立实现和演示。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 可并行执行（不同文件，无依赖）
- **[Story]**: 所属用户故事（US1-US5）
- 所有路径相对于 `Nextjs-project/` 根目录

---

## Phase 1: Setup (项目初始化)

**Purpose**: 创建 Next.js 项目、安装依赖、建立目录结构

- [x] T001 使用 `create-next-app` 初始化 Next.js 14+ 项目（TypeScript + Tailwind + App Router + src 目录 + pnpm）
- [x] T002 安装核心运行依赖：dexie react-hook-form @hookform/resolvers zod canvas-confetti @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities nanoid lucide-react
- [x] T003 [P] 安装开发依赖：@testing-library/react @testing-library/jest-dom vitest @playwright/test
- [x] T004 [P] 初始化 shadcn/ui（New York style, Neutral 基础色）并安装组件：button card dialog input label radio-group checkbox textarea toast sonner
- [x] T005 创建完整目录结构：`src/{components/{ui,survey,layout},lib/{db,schemas,hooks,types,utils},contexts,__tests__/{unit/db,hooks,e2e}}`

---

## Phase 2: Foundational (基础设施层 — 阻塞所有用户故事)

**Purpose**: 数据库定义、类型系统、工具函数。**必须先完成此阶段才能开始任何用户故事的开发。**

**⚠️ CRITICAL**: 此阶段完成后才能进入 Phase 3+

- [x] T006 定义 TypeScript 类型：Survey/Question/Option/Response/Answer 接口 + SurveyStatus/QuestionType 枚举，在 `src/lib/types/survey.ts`
- [x] T007 [P] 定义常量枚举：题型枚举、状态枚举、容量限制常量（MAX_QUESTIONS=10, MAX_OPTIONS=4），在 `src/lib/types/constants.ts`
- [x] T008 [P] 实现 nanoid 封装函数 `generateId()` 在 `src/lib/utils/id.ts`
- [x] T009 [P] 实现日期格式化工具函数在 `src/lib/utils/date.ts`
- [x] T010 定义 Dexie 数据库类 SurveyDatabase（5 张表 + 索引），导出 db 单例，在 `src/lib/db/index.ts`
- [x] T011 [P] 定义 Zod 校验 Schema：surveySchema / questionSchema / responseSchema，在 `src/lib/schemas/survey.schema.ts` / `question.schema.ts` / `response.schema.ts`
- [x] T012 实现 DB 操作层 — SurveyRepo（create/update/getById/listAll/delete/countQuestions），在 `src/lib/db/surveys.ts`
- [x] T013 [P] 实现 DB 操作层 — QuestionRepo（create/update/delete/reorder/listBySurvey），在 `src/lib/db/questions.ts`
- [x] T014 [P] 实现 DB 操作层 — OptionRepo（create/update/delete/countByQuestion），在 `src/lib/db/options.ts`
- [x] T015 [P] 实现 DB 操作层 — ResponseRepo（submit/listBySurvey 事务性写入），在 `src/lib/db/responses.ts`
- [x] T016 [P] 实现 DB 操作层 — AnswerRepo（与 Response 配合的事务操作），在 `src/lib/db/answers.ts`

**Checkpoint**: ✅ 基础设施就绪 — IndexedDB 可读写、类型安全、校验完备。可以开始任何用户故事。

---

## Phase 3: US1 - 问卷列表管理 🎯 MVP

**Goal**: 展示问卷卡片列表 + 空状态引导 + 底部存储提示。第一个可视化的页面。

**Independent Test**: 访问首页 `/` → 能看到空状态插画 + "新建问卷"按钮；创建一份问卷后返回首页 → 显示问卷卡片（标题、题数、时间、状态）；页面底部显示"数据仅保存在本机浏览器中"提示。

### Implementation

- [x] T017 [US1] 创建根布局 `src/app/layout.tsx`（全局字体、元数据、ToasterProvider）
- [x] T018 [US1] [P] 创建全局样式 `src/app/globals.css`（蓝白配色 CSS 变量 --primary=#3B82F6, --accent=#2563EB 等）
- [x] T019 [US1] [P] 创建 Header 组件 `src/components/layout/Header.tsx`（系统名称 "问卷调研"、新建按钮）
- [x] T020 [US1] [P] 创建 Footer + StorageNotice 组件 `src/components/layout/Footer.tsx`（Scenario 1.3: "💡 数据仅保存在本机浏览器中，请勿清除浏览器数据"）
- [x] T021 [US1] 实现 useSurvey Hook（surveys/createSurvey/updateSurvey/deleteSurvey/refresh），在 `src/lib/hooks/useSurvey.ts`
- [x] T022 [US1] 创建 SurveyCard 组件 `src/components/survey/SurveyCard.tsx`（标题、题目数量、创建时间、状态标签、发布/删除操作按钮）
- [x] T023 [US1] [P] 创建 EmptyState 组件 `src/components/survey/EmptyState.tsx`（Scenario 1.2: 插画 + "开始创建你的第一份问卷吧" + 醒目的新建按钮）
- [x] T024 [US1] 创建 SurveyList 组件 `src/components/survey/SurveyList.tsx`（组合 SurveyCard 列表 + EmptyState 切换 + 按创建时间倒序排列）
- [x] T025 [US1] 创建首页 `src/app/page.tsx`（组装 Header + SurveyList + Footer，调用 useSurvey 获取数据）

**Checkpoint**: ✅ US1 完成 — 首页可访问、空状态可见、新建后列表正常展示、底部提示文字显示正确。

---

## Phase 4: US2 - 新建/编辑问卷（最复杂）

**Goal**: 从零创建问卷骨架、编辑标题、添加/排序/删除 4 种题型题目、自动保存、容量硬约束。

**Independent Test**: 点击"新建问卷"→跳转编辑页→空白问卷已生成（默认标题"未命名问卷"）；修改标题→失焦后自动保存；添加单选题→出现选项编辑区；拖拽题目→顺序更新；添加到第 10 题→按钮置灰并提示；刷新页面→恢复上次编辑状态。

### Implementation

- [x] T026 [US2] 创建编辑页路由 `src/app/survey/[id]/edit/page.tsx`（加载 surveyId 对应数据，渲染 SurveyEditor）
- [x] T027 [US2] 实现 useQuestions Hook（addQuestion/removeQuestion/updateQuestion/reorderQuestions），在 `src/lib/hooks/useQuestions.ts`
- [x] T028 [US2] [P] 实现 useAutoSave Hook（500ms 防抖 + Dexie transaction 写入 + isSaving 状态），在 `src/lib/hooks/useAutoSave.ts`
- [x] T029 [US2] 创建 QuestionTypeSelector 组件 `src/components/survey/QuestionTypeSelector.tsx`（Scenario 2.4: 单选/多选/填空/评分 四种题型选择下拉菜单或 Popover）
- [x] T030 [US2] 创建 OptionEditor 组件 `src/components/survey/OptionEditor.tsx`（选项增删改、Scenario 2.9: 到达 4 个选项时阻止添加并置灰按钮）
- [x] T031 [US2] 创建 QuestionItem 编辑组件 `src/components/survey/QuestionItem.tsx`（题干编辑、必答开关、题型图标、删除按钮、内嵌 OptionEditor；支持 4 种题型各自的编辑形态）
- [x] T032 [US2] [P] 创建 SortableQuestionList 组件 `src/components/survey/SortableQuestionList.tsx`（Scenario 2.5: @dnd-kit 拖拽排序，拖拽后题号自动重编号）
- [x] T033 [US2] 创建 SurveyEditor 容器组件 `src/components/survey/SurveyEditor.tsx`（组装：标题编辑区 + 添加题型按钮(Scenario 2.8: ≤10题硬约束) + SortableQuestionList + useAutoSave 集成）
- [x] T034 [US2] 连接 Scenario 2.1 创建流程：点击列表页"新建"→db.surveys.create("未命名问卷")→router.push(`/survey/${id}/edit`)→编辑页加载数据
- [x] T035 [US2] 连接 Scenario 2.7 自动保存验证：编辑任意内容 → 500ms 防抖 → transaction 写入 DB → 刷新页面恢复状态
- [x] T036 [US2] 连接 Scenario 2.6 删除题目：确认删除 → 移除题目及关联选项 → 其余题目重新编号

**Checkpoint**: ✅ US2 完成 — 完整的问卷编辑器可用，4 种题型、拖拽排序、自动保存、容量约束全部工作正常。

---

## Phase 5: US3 - 发布问卷

**Goal**: 发布/取消发布操作、发布校验（至少一题）、填写链接展示。

**Independent Test**: 编辑含题目的问卷 → 点"发布"→状态变"已出版"→出现填写链接；空问卷点"发布"→提示"请至少添加一道题目"；已发布问卷点"取消发布"→恢复草稿状态。

### Implementation

- [x] T037 [US3] 扩展 useSurvey Hook 增加 publishSurvey / unpublishSurvey 方法（含 US3.2 校验逻辑 questions.length ≥ 1）
- [x] T038 [US3] 更新 SurveyCard 组件增加发布/取消发布按钮（状态为 draft 时显示"发布"，published 时显示"取消发布"）
- [x] T039 [US3] 更新 SurveyEditor 组件顶部操作栏增加"发布问卷"按钮 + 发布成功后展示填写链接区域（URL 格式：`${origin}/survey/[id]/fill`）+ 复制链接按钮（调用 navigator.clipboard.writeText + 复制成功 Toast 提示"链接已复制"）
- [x] T040 [US3] 创建问卷详情/预览页 `src/app/survey/[id]/page.tsx`（只读展示已发布的问卷内容，供分享预览）

**Checkpoint**: ✅ US3 完成 — 问卷可正常发布/取消发布、链接可分享、校验逻辑正确。

---

## Phase 6: US4 - 填写问卷 + 庆祝动画

**Goal**: 只读模式渲染问卷、4 种答题控件、必答校验 + 高亮滚动、提交保存、canvas-confetti 纸屑撒花、"再填一份"功能。

**Independent Test**: 打开已发布问卷的填写链接 → 只读模式展示所有题目 → 逐题作答（单选/多选/填空/评分都可用）→ 不填必答题直接提交 → 高亮未完成项 + 滚动定位 → 全部填写后提交 → 纸屑撒花 + 感谢卡片 → 点"再填一份"→表单清空可重新填写。

### Implementation

- [x] T041 [US4] 创建填写页路由 `src/app/survey/[id]/fill/page.tsx`（校验 survey status === 'published' 否则跳转回首页）
- [x] T042 [US4] [P] 实现 useConfetti Hook（fire/fireSuccessCelebration 方法，canvas-confetti 封装），在 `src/lib/hooks/useConfetti.ts`
- [x] T043 [US4] 创建 QuestionRenderer 只读渲染组件 `src/components/survey/QuestionRenderer.tsx`（4 种题型的答题控件：RadioGroup/CheckboxGroup/Input/Rating）
- [x] T044 [US4] 创建 CelebrationOverlay 组件 `src/components/survey/CelebrationOverlay.tsx`（Scenario 4.4: canvas-confetti 纸屑 + "感谢你的参与！🎉"卡片 + "再填一份"按钮 + 3s 自动消失）
- [x] T045 [US4] 创建 SurveyFiller 填写容器组件 `src/components/survey/SurveyFiller.tsx`（组装 QuestionRenderer 列表 + 提交按钮 + 必答校验(US4.2: Zod validate + highlight + scrollToError) + 成功提交(US4.3) + CelebrationOverlay 触发）
- [x] T046 [US4] 连接提交流程：validate 通过 → db.responses.submit（事务性写入 Response + Answers）→ 触发 confetti → 展示感谢覆盖层

**Checkpoint**: ✅ US4 完成 — 填写全流程可用、庆祝动画效果正常、重复提交不受限。

---

## Phase 7: US5 - 删除问卷

**Goal**: 二次确认对话框、级联删除（问卷+题目+选项+答卷+答案）、Toast 撤销提示（5秒窗口）。

**Independent Test**: 点击问卷卡片的删除按钮 → 弹出确认对话框"确定要删除「{标题}」吗？此操作无法撤销。" → 确认 → 问卷从列表消失 → Toast 出现"「{标题}」已删除"带撤销按钮 → 5秒内点撤销 → 问卷恢复。

### Implementation

- [x] T047 [US5] 更新 SurveyCard 删除交互：点击删除图标 → 弹出 AlertDialog（Scenario 5.1 文案："确定要删除「{标题}」吗？删除后可在 5 秒内撤销恢复。"）
- [x] T048 [US5] 扩展 useSurvey.deleteSurvey 实现级联删除（Dexie transaction: Survey → Questions → Options → Responses → Answers），在删除前保存快照用于撤销
- [x] T049 [US5] 实现删除后的 Sonner Toast（Scenario 5.2: "「{title}」已删除" + 5秒倒计时撤销按钮；撤销时从快照恢复数据）

**Checkpoint**: ✅ US5 完成 — 删除有确认、级联清理彻底、撤销功能可用。全部 5 个用户故事完成。

---

## Phase 8: Polish & 收尾

**Purpose**: 跨故事的体验打磨、边界情况处理、性能优化。

- [x] T050 [P] 完善 NFR-2 视觉体验：圆角、渐变按钮、微动效（hover/focus 状态）、响应式断点适配（≥1024px / ≥768px）
- [x] T051 [P] 错误信息统一：所有错误提示使用通俗中文描述，Toast 样式一致
- [x] T052 页面过渡动画：问卷列表页 ↔ 编辑页的路由切换过渡效果
- [x] T053 [P] 无障碍基础：语义化 HTML 标签、aria-label、键盘导航支持（Tab/Enter）
- [x] T054 性能验证：首屏加载 ≤2s、100+ 卡片滚动不卡顿（使用 React.memo 优化 SurveyList 渲染）
- [x] T055 运行 quickstart.md 验证清单：确认 P0-P5 全部功能端到端通过

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1 (Setup)
    ↓
Phase 2 (Foundational) ⚠️ BLOCKS ALL
    ↓
┌───────────┬───────────┬───────────┬───────────┐
Phase 3     Phase 4     Phase 5     Phase 6     Phase 7
(US1 列表)   (US2 编辑)   (US3 发布)   (US4 填写)   (US5 删除)
🎯 MVP       最复杂      依赖US2    依赖US3    依赖US1
└─────┬─────┴─────┬─────┴─────┬─────┴─────┬─────┘
      ↓           ↓           ↓           ↓
              Phase 8 (Polish)
```

### User Story Dependencies

| 用户故事 | 依赖 | 说明 |
|----------|------|------|
| **US1** 列表 | 仅 Phase 2 | 第一个可视化产出 |
| **US2** 编辑 | Phase 2 + US1 | 需要列表页入口进入编辑 |
| **US3** 发布 | Phase 2 + US2 | 需要先有编辑好的问卷 |
| **US4** 填写 | Phase 2 + US3 | 需要已发布的问卷才有填写链接 |
| **US5** 删除 | Phase 2 + US1 | 需要列表上有可删除的卡片 |

### 推荐实施顺序（单人串行）

```
Week 1 Day 1-2:   Phase 1 + Phase 2  （搭建地基）
Week 1 Day 3:     Phase 3 = US1      （🎯 首个可视交付物）
Week 1 Day 4-6:   Phase 4 = US2      （核心编辑器，最重工作量）
Week 2 Day 1-2:   Phase 5 = US3 + Phase 7 = US5  （轻量功能快速完成）
Week 2 Day 3-4:   Phase 6 = US4      （填写+庆祝动画）
Week 2 Day 5:     Phase 8 = Polish   （收尾打磨）
```

### 并行机会

**同阶段内并行（不同文件）**：
- T002 + T003 + T004 + T005（Setup 阶段安装任务）
- T006/T007/T008/T009/T011（类型+常量+工具函数，互相独立）
- T013/T014/T015/T016（DB Repo 层，4 个文件互不依赖）
- T017 + T018 + T019 + T020（布局组件，互不依赖）
- T028 + T029（useAutoSave 和 QuestionTypeSelector 并行开发）
- T032 + T030（SortableQuestionList 和 OptionEditor 并行）
- T042 + T043（useConfetti 和 QuestionRenderer 并行）
- T050 + T051 + T053（Polish 阶段视觉/无障碍并行）

---

## Parallel Example: Phase 2 Foundational

```bash
# A 组 — 类型与工具（完全独立，可同时开工）
Task: T006 types/survey.ts          # 核心接口
Task: T007 types/constants.ts        # 枚举常量
Task: T008 utils/id.ts               # ID 生成器
Task: T009 utils/date.ts             # 日期工具
Task: T011 schemas/*.schema.ts       # Zod Schema × 3

# B 组 — 数据库层（依赖 T006 的类型定义）
Task: T010 db/index.ts               # Dexie Database Class（需等 T006）
Task: T012 db/surveys.ts             # Survey Repo（需等 T010）
Task: T013 db/questions.ts           # Question Repo（需等 T010）[P]
Task: T014 db/options.ts             # Option Repo（需等 T010）[P]
Task: T015 db/responses.ts           # Response Repo（需等 T010）[P]
Task: T016 db/answers.ts             # Answer Repo（需等 T010）[P]
```

---

## Implementation Strategy

### MVP First（仅 US1 问卷列表）

1. 完成 Phase 1 (Setup) + Phase 2 (Foundational)
2. 完成 Phase 3 (US1 问卷列表)
3. **停住验证**: 首页能看、能新建（虽然还不能编辑）、能删
4. 可作为第一个 Demo 交付

### Incremental Delivery（逐个 User Story 叠加）

| 步骤 | 新增能力 | 可演示场景 |
|------|---------|-----------|
| +US1 | 问卷列表 + 空状态 | "这是你的问卷工作台" |
| +US2 | 完整编辑器 | "来创建一份真实问卷" |
| +US3 | 发布/取消发布 | "发布出去收集答案了" |
| +US4 | 填写 + 庆祝动画 | "试试填写你刚发的问卷" |
| +US5 | 删除 + 撤销 | "不需要的问卷可以安全删除" |
| +Polish | 视觉/性能/无障碍 | "产品级别的完成度" |

---

## Summary

| 维度 | 数据 |
|------|------|
| **总任务数** | 55 |
| **Phase 数** | 8 |
| **用户故事数** | 5 |
| **验收场景覆盖** | 22/22 (100%) |
| **MVP 范围** | Phase 1-3 (T001-T025, 共 25 个任务) |
| **预估全量工时** | 8-12 人天（单人串行约 2 周） |

### 每个 User Story 的任务分布

| User Story | 任务数 | 关键复杂度 | 并行机会 |
|-----------|--------|-----------|---------|
| **Phase 1 Setup** | 5 | 低 | 3 个 [P] |
| **Phase 2 Foundational** | 11 | 中 | 8 个 [P] |
| **US1 列表** | 9 | 低 | 3 个 [P] |
| **US2 编辑** | 11 | **高**（4种题型+拖拽+自动保存+约束）| 3 个 [P] |
| **US3 发布** | 4 | 低 | 0 |
| **US4 填写+庆祝** | 6 | 中（4种控件+校验+动画）| 2 个 [P] |
| **US5 删除** | 3 | 低（级联删除+撤销）| 0 |
| **Polish** | 6 | 中 | 3 个 [P] |
