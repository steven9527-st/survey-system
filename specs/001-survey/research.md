# Research: 问卷调研系统技术选型

**Date**: 2026-04-18
**Feature**: 001-survey
**Purpose**: 解决 plan.md Technical Context 中的技术选型决策

---

## R-01: 本地存储方案 — 为什么选 Dexie.js 而非其他？

### 决策: Dexie.js（IndexedDB 封装库）

### Rationale

| 维度 | Dexie.js | LocalStorage | In-Memory State |
|------|---------|-------------|-----------------|
| 容量 | ~50MB+（充足） | ~5MB（可能不够） | 刷新即丢失 |
| 查询能力 | 支持索引、where、count、sortBy | 仅 key-value | 内存遍历 |
| 类型安全 | TypeScript 友好，Schema 定义清晰 | string 序列化 | 需自行管理 |
| 异步 | Promise-based API | 同步阻塞主线程 | N/A |

Constitution 要求"所有数据存本地"，问卷系统有 5 张关联表（Survey/Question/Option/Response/Answer），需要关系查询和索引支持。Dexie.js 的声明式 Schema 和 LINQ 风格查询完美匹配此需求。

### 替代方案评估
- **LocalStorage**: 容量小（5MB），无法做复杂查询，JSON 序列化大数据时性能差 → 排除
- **In-Memory (Zustand)**: 刷新页面丢失，不符合"刷新恢复"要求 → 排除
- **原生 IndexedDB API**: API 繁琐，回调地狱，代码量是 Dexie 的 3-5 倍 → 排除

---

## R-02: 表单方案 — RHF + Zod 组合

### 决策: React Hook Form（状态管理） + Zod（校验规则）

### Rationale
- **RHF**: 减少不必要的重渲染（受控 vs 非受控），性能优于 Formik；内置校验集成简单
- **Zod**: TypeScript-first schema 校验，类型推断自动推导，与 RHF 通过 `@hookform/resolvers/zod` 无缝对接
- **组合优势**: Zod 定义一份 schema 同时用于：
  1. 编辑时的表单校验（前端验证）
  2. 写入 IndexedDB 前的数据清洗
  3. TypeScript 类型自动生成（`z.infer<typeof schema>`）

### 场景匹配
- 问卷编辑：每个题目是一个 mini-form → RHF 的 `useFieldArray` 天然适合动态增删题目和选项
- 问卷填写：必答校验 → Zod 的 `.refine()` 可实现"至少完成 N 道题"的跨字段校验
- 容量约束（≤10题、≤4选项）：Zod 的 `.max()` 约束直接在 schema 层拦截

### 替代方案
- **Formik**: 更重的 bundle size，性能不如 RHF → 排除
- **手动 useState**: 需要手写大量校验逻辑，容易遗漏边界情况 → 排除

---

## R-03: 拖拽排序方案

### 决策: @dnd-kit/core + @dnd-kit/sortable

### Rationale
- 现代 DnD 库，支持触屏和鼠标，无障碍友好
- 比 react-beautiful-dnd 更轻量且维护活跃
- 与 shadcn/ui 生态兼容性好
- 支持键盘操作（符合 Constitution II 用户友好原则）

### 替代方案
- **react-beautiful-dnd (Atlassian)**: 已停止维护，不推荐新项目使用
- **react-sortable-hoc**: HOC 模式老旧，不支持 React 18 concurrent features

---

## R-04: 庆祝动画方案 — canvas-confetti

### 决策: canvas-confetti（已由 Clarify 阶段确认）

### Rationale
- 最流行的纸屑撒花库，GitHub 9k+ stars
- 基于 Canvas 渲染，性能优异
- API 极简：一行代码 `confetti({ particleCount: 150, spread: 70 })` 即可触发
- 支持自定义颜色（可适配蓝白主题色）
- 轻量：gzip 后约 6KB

### 动画流程设计
```
提交成功 → 触发 confetti() → 显示感谢卡片（淡入） → 3s 后卡片淡出
                                        ↓
                              "再填一份"按钮始终可见
```

---

## R-05: ID 生成策略

### 决策: nanoid（短 ID，23 字符 URL-safe）

### Rationale
- 比 UUID 短（36字符 vs 21字符），更适合作为 URL 参数
- 碰撞概率极低（需要生成 117 个亿个 ID 才有 1% 冲突可能）
- Web 标准，无依赖（或可选依赖 `nanoid` 包）
- 用于 Survey ID（URL 路径参数）、Question ID、Response ID 等

---

## R-06: 项目初始化方式

### 决策: create-next-app + 手动安装额外依赖

### 初始化命令
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

### 额外依赖清单
```json
{
  "dependencies": {
    "dexie": "^4.0",
    "react-hook-form": "^7.53",
    "@hookform/resolvers": "^3.9",
    "zod": "^3.23",
    "canvas-confetti": "^1.9",
    "@dnd-kit/core": "^6.1",
    "@dnd-kit/sortable": "^8.0",
    "@dnd-kit/utilities": "^3.2",
    "nanoid": "^5.0",
    "lucide-react": "^0.460"
  },
  "devDependencies": {
    "@testing-library/react": "^16.0",
    "@testing-library/jest-dom": "^6.6",
    "vitest": "^2.1",
    "@playwright/test": "^1.49"
  }
}
```

### shadcn/ui 初始化
```bash
npx shadcn@latest init
npx shadcn@latest add button card dialog input label radio-group checkbox textarea toast sonner
```

---

## Summary: 技术决策矩阵

| # | 决策点 | 选择 | 关键原因 |
|---|--------|------|----------|
| R-01 | 本地存储 | Dexie.js | 关系查询 + TS 支持 + 大容量 |
| R-02 | 表单管理 | RHF + Zod | 性能 + Schema 复用 + 类型安全 |
| R-03 | 拖拽排序 | @dnd-kit | 维护活跃 + 无障碍 + 轻量 |
| R-04 | 庆祝动画 | canvas-confetti | 一行调用 + Canvas 高性能 + 轻量 |
| R-05 | ID 生成 | nanoid | 短 ID 适合 URL + 低碰撞率 |
| R-06 | 项目脚手架 | create-next-app + shadcn | 官方标准 + 组件生态 |

**结论**: 所有 NEEDS CLARIFICATION 已解决，可以进入 Phase 1 设计阶段。
