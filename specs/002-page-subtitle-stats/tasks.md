# Tasks: 首页标题区统计副标题

**Feature Branch**: `feature/002-page-subtitle-stats`
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## 实施概览

| 项 | 值 |
|----|----|
| **预计总工时** | 30 分钟 |
| **关键里程碑** | M1 组件落地可渲染 → M2 loading/兜底完善 → M3 视觉与交付验证 |
| **改动文件数** | 1（`src/app/page.tsx`）|
| **新增依赖** | 0 |

## 任务列表

### Milestone 1：组件落地（核心渲染）

- [ ] **T1. 新增本地组件 `StatsSubtitle` 和 `Num`**
  - 文件：`src/app/page.tsx`
  - 位置：在现有 `StatCard` 函数下方追加
  - 输入 props：`{ total: number; published: number; draft: number }`
  - 渲染：`共 X 份问卷，其中 Y 份已发布，Z 份草稿`，X/Y/Z 用 `<Num>` 包裹
  - `<Num>` 样式：`text-[#3B82F6] font-semibold`
  - 外层 `<p>` 样式：沿用原副标题的 `text-[12px] text-[#94A3B8] mt-0.5`
  - _验收：对应 spec Scenario 1.1、NFR-1_

- [ ] **T2. 替换页面标题区的静态副标题**
  - 文件：`src/app/page.tsx` 第 50 行附近
  - 改动：将 `<p className="text-[12px] text-[#94A3B8] mt-0.5">管理和发布你创建的问卷</p>` 替换为 `<StatsSubtitle total={surveys.length} published={publishedCount} draft={draftCount} />`
  - 注意：`publishedCount` / `draftCount` 第 39-40 行已存在，直接复用
  - _验收：对应 spec US1、Scenario 1.1、Scenario 1.4_

### Milestone 2：Loading 与兜底

- [ ] **T3. 补充 isLoading 骨架屏分支**
  - 文件：`src/app/page.tsx` 标题区
  - 改动：当 `isLoading === true`，副标题位置渲染 `<Skeleton className="h-4 w-48 mt-0.5" />`
  - 实现方式：三元判断 `isLoading ? <Skeleton .../> : <StatsSubtitle .../>`
  - _验收：对应 spec Scenario 1.3_

- [ ] **T4. 添加数据异常兜底**
  - 文件：`src/app/page.tsx`
  - 改动：当 `surveys` 为 `undefined` 或非数组时，副标题回退到原文案 `管理和发布你创建的问卷`
  - 实现：在 T3 三元基础上增加 `Array.isArray(surveys) ? <StatsSubtitle /> : <p>原文案</p>`
  - _验收：对应 spec Edge Cases「数据加载失败」_

### Milestone 3：验证与交付

- [ ] **T5. TypeScript / ESLint 检查**
  - 命令：`npx tsc --noEmit` 与 `npm run lint`
  - 标准：无新增 error / warning
  - 若 `@/components/ui/skeleton` 已导入则复用，否则沿用现有第 7 行 import
  - _验收：对应 plan.md 交付门禁 3、4_

- [ ] **T6. 本地视觉验收**
  - 环境：开发服务器已在 `http://localhost:3001` 运行
  - 步骤：
    1. 首页加载后确认副标题显示为「共 0 份问卷，其中 0 份已发布，0 份草稿」（空数据场景）
    2. 数字颜色确认为品牌蓝 `#3B82F6`
    3. 刷新页面观察 loading 骨架屏是否出现
    4. （可选）手动创建一份问卷，观察副标题数字变化
  - _验收：对应 spec Scenario 1.1 / 1.2 / 1.3 / 1.4_

- [ ] **T7. 自检 Acceptance Checklist**
  - 对照 `plan.md` 末尾 6 项交付门禁逐条打勾
  - _验收：plan.md Acceptance Checklist_

## 任务依赖图

```
T1 ──▶ T2 ──▶ T3 ──▶ T4 ──▶ T5 ──▶ T6 ──▶ T7
(组件)  (替换)  (loading) (兜底)  (静检)  (视觉)  (自检)
```

**串行执行**，无并行任务（改动范围太小，拆并行反而增加负担）。

## 提交策略

全部任务完成后**一次性提交**（改动量小，不拆多次 commit）：

```bash
git add src/app/page.tsx specs/002-page-subtitle-stats/
git commit -m "feat(home): 首页副标题改为实时统计摘要

- 新增 StatsSubtitle 组件，格式「共 X 份问卷，其中 Y 份已发布，Z 份草稿」
- 数字使用品牌蓝 #3B82F6 高亮
- 补充 loading 骨架屏与数据异常兜底
- 附 spec.md / plan.md / tasks.md 文档

Closes #002"
```

## Done 定义

- [x] 全部 T1-T7 勾选完成
- [x] 本地浏览器视觉符合 spec 4 个场景
- [x] 无 TypeScript / ESLint 错误
- [x] 改动已提交到 `feature/002-page-subtitle-stats` 分支
- [x] 已推送远程，发起 PR
