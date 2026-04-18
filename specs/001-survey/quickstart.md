# Quickstart Guide: 问卷调研系统

**Date**: 2026-04-18
**Prerequisites**: Node.js 18+ / pnpm 或 npm

---

## Step 1: 项目初始化

```bash
cd /Users/pengtenghui/Documents/文档/0-spec-coding/Nextjs-project

# 创建 Next.js 项目
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm

# 安装核心依赖
pnpm add dexie react-hook-form @hookform/resolvers zod canvas-confetti \
  @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities nanoid lucide-react

# 安装开发依赖
pnpm add -D @testing-library/react @testing-library/jest-dom vitest @playwright/test

# 初始化 shadcn/ui
npx shadcn@latest init   # 选择 New York style, Zinc neutral color, CSS variables yes
# 安装需要的 shadcn 组件
npx shadcn@latest add button card dialog input label radio-group checkbox textarea toast sonner
```

## Step 2: 目录结构创建

按 `plan.md` 中定义的 Source Code 结构创建以下空目录：

```bash
mkdir -p src/{components/{ui,survey,layout},lib/{db,schemas,hooks,types,utils},contexts,__tests__/{unit/db,hooks,e2e}}
```

## Step 3: 开发顺序建议

按照 `tasks.md`（待 `/speckit.tasks` 生成）中的任务顺序执行，推荐实施顺序：

```
P0: 基础设施层（必须先完成）
  ├── 1.1 Dexie 数据库初始化 (lib/db/index.ts)
  ├── 1.2 TypeScript 类型定义 (lib/types/)
  ├── 1.3 Zod Schema 定义 (lib/schemas/)
  └── 1.4 常量定义 (lib/types/constants.ts)

P1: US1 问卷列表（第一个可视化的页面）
  ├── 2.1 首页布局 + Header/Footer
  ├── 2.2 SurveyCard 组件
  ├── 2.3 SurveyList + EmptyState
  └── 2.4 数据存储提示 Footer

P2: US2 新建/编辑问卷（核心功能，最复杂）
  ├── 3.1 SurveyEditor 编辑器框架
  ├── 3.2 QuestionTypeSelector 题型选择
  ├── 3.3 QuestionItem + OptionEditor (4种题型)
  ├── 3.4 拖拽排序 (@dnd-kit)
  ├── 3.5 自动保存 Hook (useAutoSave)
  └── 3.6 容量约束校验 (≤10题, ≤4选项)

P3: US3 发布问卷
  ├── 4.1 发布/取消发布逻辑
  └── 4.2 发布校验 + 状态切换

P4: US4 填写问卷 + 庆祝动画
  ├── 5.1 SurveyFiller 只读渲染
  ├── 5.2 QuestionRenderer (4种答题控件)
  ├── 5.3 必答校验 + 提交
  └── 5.4 canvas-confetti 庆祝动画

P5: US5 删除问卷
  ├── 6.1 确认对话框
  └── 6.2 删除执行 + Toast 撤销
```

## Step 4: 开发时验证

```bash
# 启动开发服务器
pnpm dev
# 访问 http://localhost:3000

# 运行单元测试
pnpm vitest

# 运行 E2E 测试
pnpm playwright test
```

## Step 5: 配色主题确认

本项目使用蓝白配色（NFR-2），在 `globals.css` 中设置 CSS 变量：

```css
:root {
  /* 主色 - 活力蓝 */
  --primary: 256 100% 56%;        /* #3B82F6 */
  --primary-foreground: 255 255 255;
  /* 强调色 - 深蓝 */
  --accent: 217 91% 60%;          /* #2563EB */
  /* 背景 */
  --background: 0 0% 100%;         /* #FFFFFF */
  --card: 0 0% 98%;               /* #FAFAFA */
  /* 边框 */
  --border: 214 32% 91%;          /* #E2E8F0 */
}
```

shadcn/ui init 时选择 **Neutral** 作为基础色，然后手动调整 primary 为蓝色系。

---

## Tips

1. **先跑通 P0 再写 UI** — 确保 Dexie 能正常读写再开始组件开发
2. **用 DevTools 查看 IndexedDB** — Chrome DevTools > Application > IndexedDB > SurveyDB
3. **庆祝动画单独测试** — 在浏览器控制台运行 `import('canvas-confetti').then(m => m.default())` 验证加载
4. **自动保存防抖测试** — 打开编辑页，修改标题后立即关闭标签页，重新打开看是否保留
