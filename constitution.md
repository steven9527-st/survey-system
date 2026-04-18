# 问卷调研系统 - Project Constitution

> 本文档定义问卷调研系统的核心开发原则和治理规范。

## Core Principles

### I. 数据本地化 (Local-First)

**数据主权归用户所有，不上传云端**：
- 所有数据存储在浏览器本地（LocalStorage / IndexedDB）
- 采用 Mock 数据驱动开发，模拟完整的数据生命周期
- 数据导入/导出使用 JSON/CSV 文件，用户可随时备份和迁移
- 计算过程透明可见，无黑盒逻辑

### II. 用户友好 (User-Centric)

面向普通用户，零学习成本：
- 界面简洁直观，操作路径不超过 3 步完成核心任务
- 响应式设计，支持桌面端和移动端
- 提供清晰的引导提示和即时反馈
- 错误信息用通俗语言描述，附带解决建议

### III. 增量交付 (Incremental Delivery)

每个功能都是可独立运行的价值切片：
- P1 功能完成后即可演示和使用
- P2/P3 在此基础上叠加，不破坏已有功能
- 每个用户故事对应独立的测试套件
- 任务标记 `[P]` 表示可并行执行

## Frontend Design System

本项目使用 **UI UX Pro Max Skill** 生成和维护设计系统。

> Skill 来源: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill.git

### 选定风格

| 场景 | 风格 | 说明 |
|------|------|------|
| 整体 UI | **Flat Design** | 扁平化设计，色彩鲜明，清晰易读，适合普通用户 |
| 数据展示 / 结果页 | **Bento Box Grid** | 卡片式网格布局，信息层次清晰，现代感强 |

### 设计原则

- 颜色：使用明亮但不刺眼的功能性色彩，主色调配合中性背景
- 排版：清晰易读，层级分明（标题 / 正文 / 辅助信息三层）
- 组件：扁平化按钮、卡片无复杂阴影，icon 线条风格
- 数据展示：结果统计页采用 Bento Grid 布局，卡片内展示数字 + 图表
- 交互反馈：简洁动效，响应及时，避免复杂过渡动画

### 反模式（禁止）

- 禁止使用复杂渐变或玻璃态效果（与 Flat Design 冲突）
- 禁止在表单页使用密集信息布局
- 禁止超过 3 种主色调同时出现在一个页面

## Tech Stack Constraints

- **语言**: TypeScript（严格模式）
- **框架**: Next.js 14+ (App Router)
- **样式**: Tailwind CSS + shadcn/ui
- **状态管理**: React Context / Zustand（轻量）
- **本地存储**: IndexedDB（通过 Dexie.js）+ LocalStorage（配置）
- **Mock 数据**: MSW (Mock Service Worker) 或静态 JSON
- **表单**: React Hook Form + Zod 校验
- **图表**: Recharts（结果统计展示）
- **测试**: Vitest + Testing Library + Playwright（E2E）

## Development Workflow

1. `/speckit.constitution` → 定义项目原则（本文件）
2. `/speckit.specify` → 描述需求，生成 `specs/{feature}/spec.md`
3. `/speckit.clarify` → 补充遗漏细节（可选）
4. `/speckit.plan` → 技术规划，生成 `plan.md` + `data-model.md` + `contracts/`
5. `/speckit.tasks` → 分解任务，生成 `tasks.md`
6. `/speckit.implement` → 按任务编码实施

## Governance

- 所有功能实现必须关联到 spec 中的具体用户故事编号
- Mock 数据结构需与 data-model.md 中的实体定义一致
- spec 变更需要重新走 clarify 流程并记录变更日志
- Constitution 修改需要升级版本号并说明理由

**Version**: 1.1 | **Ratified**: 2026-04-18 | **Last Amended**: 2026-04-18 | **Change**: 添加 Frontend Design System 章节，选定 Flat Design + Bento Box Grid 风格
