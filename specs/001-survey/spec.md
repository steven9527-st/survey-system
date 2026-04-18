# Spec - 问卷调研系统

## Overview

一个面向普通用户的在线问卷调研系统，支持问卷的创建、编辑、删除和填写。参考腾讯问卷的核心交互体验，采用蓝白配色方案，提供有活力的视觉设计。所有数据存储在用户本地浏览器中。

## User Roles

| 角色 | 描述 |
|------|------|
| **创建者** | 创建、编辑、删除、管理问卷 |
| **填答者** | 打开问卷链接并完成作答（同一人可兼任） |

## User Stories & Acceptance Criteria

### US1: 问卷列表管理

**As a** 创建者，**I want to** 查看我创建的所有问卷列表，**so that** 我能快速找到和管理我的问卷。

**Acceptance Scenarios**:

- **Scenario 1.1**: 显示问卷列表
  - **Given** 用户已打开系统首页
  - **When** 页面加载完成
  - **Then** 系统展示已创建的问卷卡片列表，每张卡片显示：标题、题目数量、创建时间、状态（草稿/已发布）
  - **And** 列表按创建时间倒序排列

- **Scenario 1.2**: 空状态引导
  - **Given** 用户尚未创建任何问卷
  - **When** 页面加载完成
  - **Then** 系统显示空状态插画 + 引导文字"开始创建你的第一份问卷吧"
  - **And** "新建问卷"按钮醒目可见

- **Scenario 1.3**: 数据存储提示
  - **Given** 用户已打开系统首页（列表页）
  - **When** 页面加载完成
  - **Then** 页面底部显示提示文字"💡 数据仅保存在本机浏览器中，请勿清除浏览器数据"

### US2: 新建问卷

**As a** 创建者，**I want to** 从零创建一份新问卷，**so that** 我可以收集我想要的信息。

**Acceptance Scenarios**:

- **Scenario 2.1**: 创建问卷骨架
  - **Given** 用户在问卷列表页点击"新建问卷"
  - **When** 系统进入问卷编辑页
  - **Then** 系统自动生成一份空白问卷，包含：默认标题"未命名问卷"、唯一 ID、草稿状态、创建时间戳
  - **And** 问卷立即出现在列表中

- **Scenario 2.2**: 编辑问卷标题
  - **Given** 用户正在编辑问卷
  - **When** 用户修改问卷标题并失焦/回车确认
  - **Then** 标题实时更新到本地存储
  - **And** 列表页同步显示新标题

- **Scenario 2.3**: 添加题目
  - **Given** 用户正在编辑问卷
  - **When** 用户点击"添加题目"按钮并选择题型
  - **Then** 系统在题目区域插入对应题型的新题目
  - **And** 新题目包含：题号、默认题干（如"请输入题目标题"）、该题型对应的选项配置区

- **Scenario 2.4**: 支持的题型
  - **Given** 用户正在添加题目
  - **When** 用户展开题型选择菜单
  - **Then** 系统提供以下基础题型：
    - 单选题（Radio）— 必选一项，支持自定义选项
    - 多选题（Checkbox）— 可选多项，支持自定义选项
    - 填空题（Text Input）— 短文本输入，支持单行/多行
    - 评分题（Rating）— 1-5 分或 1-10 分星级评分

- **Scenario 2.5**: 题目排序调整
  - **Given** 问卷中已有多个题目
  - **When** 用户拖拽题目到新位置
  - **Then** 题目顺序实时更新
  - **And** 题号自动重新编号

- **Scenario 2.6**: 删除单个题目
  - **Given** 问卷中存在某道题目
  - **When** 用户点击该题目的删除按钮并确认
  - **Then** 该题目从问卷中被移除
  - **And** 其余题目自动重新编号

- **Scenario 2.7**: 自动保存草稿
  - **Given** 用户正在编辑问卷
  - **When** 用户进行任何编辑操作（标题修改、题目增删改、选项编辑等）
  - **Then** 系统在 500ms 防抖后自动保存变更到 IndexedDB（无需手动保存按钮）
  - **And** 草稿状态保持为"草稿"
  - **And** 用户刷新或意外关闭页面后，重新打开可恢复至上次编辑状态

- **Scenario 2.8**: 题目容量硬约束
  - **Given** 用户正在编辑问卷，当前问卷已有 10 道题目
  - **When** 用户点击"添加题目"按钮
  - **Then** 系统阻止添加并提示"一份问卷最多支持 10 道题目"
  - **And** "添加题目"按钮置灰不可点击

- **Scenario 2.9**: 选项容量硬约束
  - **Given** 用户正在编辑单选/多选题，当前题目已有 4 个选项
  - **When** 用户点击"添加选项"
  - **Then** 系统阻止添加并提示"一道题目最多支持 4 个选项"
  - **And** "添加选项"按钮置灰不可点击

### US3: 发布问卷

**As a** 创建者，**I want to** 将编辑好的问卷发布出去供他人填写，**so that** 我可以收集数据。

**Acceptance Scenarios**:

- **Scenario 3.1**: 发布操作
  - **Given** 一份问卷至少包含一道题目
  - **When** 用户点击"发布问卷"按钮
  - **Then** 问卷状态从"草稿"变为"已发布"
  - **And** 系统生成唯一的填写链接（基于当前页面 URL + 问卷 ID）

- **Scenario 3.2**: 发布校验
  - **Given** 一份问卷没有任何题目
  - **When** 用户尝试发布问卷
  - **Then** 系统阻止发布并提示"请至少添加一道题目后再发布"

- **Scenario 3.3**: 取消发布（回到草稿）
  - **Given** 一份已发布的问卷
  - **When** 用户执行"取消发布"操作并确认
  - **Then** 问卷状态恢复为"草稿"
  - **And** 原有的填写数据保留不清除

### US4: 填写问卷

**As a** 填答者，**I want to** 打开链接并完成问卷作答，**so that** 我可以提交我的回答。

**Acceptance Scenarios**:

- **Scenario 4.1**: 打开填写页面
  - **Given** 一份已发布的问卷
  - **When** 填答者通过链接访问
  - **Then** 系统以只读模式展示问卷完整内容（不可编辑题目）
  - **And** 每道题目显示对应的答题控件

- **Scenario 4.2**: 完成必答校验
  - **Given** 填答者正在填写问卷
  - **When** 填答者点击"提交"时存在未完成的必答项
  - **Then** 系统高亮标记未完成的题目
  - **And** 自动滚动到第一个未完成的题目位置
  - **And** 提示"还有 N 道题目未完成"

- **Scenario 4.3**: 成功提交
  - **Given** 填答者已完成所有必答题目
  - **When** 填答者点击"提交"
  - **Then** 系统将答卷保存到本地 IndexedDB
  - **And** 触发庆祝动画效果
  - **And** 允许填答者再次填写并提交同一份问卷（不限制重复提交）

- **Scenario 4.4**: 庆祝动画（纸屑撒花）
  - **Given** 填答者成功提交了答卷
  - **When** 提交成功
  - **Then** 全屏触发 `canvas-confetti` 纸屑撒花效果：五彩纸片从屏幕中心爆开并向四周飘落
  - **And** 动画持续约 3 秒后自动淡出消失
  - **And** 居中展示感谢语卡片："感谢你的参与！🎉"（蓝白配色，圆角阴影）
  - **And** 提供"再填一份"按钮可立即重新填写

### US5: 删除问卷

**As a** 创建者，**I want to** 删除不再需要的问卷，**so that** 我可以保持列表整洁。

**Acceptance Scenarios**:

- **Scenario 5.1**: 删除确认
  - **Given** 选中了一份要删除的问卷
  - **When** 用户点击删除按钮
  - **Then** 系统弹出二次确认对话框："确定要删除「{问卷名}」吗？删除后可在 5 秒内撤销恢复。"
  - **And** 提供"取消"和"确认删除"两个选项

- **Scenario 5.2**: 执行删除
  - **Given** 用户在确认对话框中点击"确认删除"
  - **When** 确认操作执行
  - **Then** 该问卷及其所有关联数据（题目、答卷）从本地存储中移除
  - **And** 列表立即更新，被删问卷不再显示
  - **And** 展示撤销提示条（Toast），提供 5 秒内"撤销删除"的机会

## Non-Functional Requirements

### NFR-1: 数据安全与隐私
- 所有数据仅存储在浏览器本地（IndexedDB via Dexie.js）
- 不向任何外部服务器发送数据
- 页面底部显示"数据仅保存在本机浏览器中"提示文字
- 不提供导入/导出功能，用户自行负责浏览器数据备份

### NFR-1.1: 容量硬约束
- 单份问卷最多 **10 道题目**
- 单道选择题最多 **4 个选项**
- 超限时 UI 阻止操作并给出明确提示文案

### NFR-2: 视觉体验
- 配色方案：主色调蓝色系（`#2563EB` / `#3B82F6`），背景白色/浅灰
- 整体风格活泼有活力，使用圆角、渐变、微动效提升质感
- 响应式布局，适配桌面端（≥1024px）和平板端（≥768px）

### NFR-3: 性能
- 首屏加载时间 ≤ 2 秒（本地环境）
- 交互响应延迟 < 100ms
- 问卷列表支持流畅滚动（100+ 条目不卡顿）

### NFR-4: 可用性
- 无需登录即可使用
- 操作路径不超过 3 步完成核心任务
- 错误信息用通俗中文描述

## Key Entities

```mermaid
erDiagram
    Survey ||--o{ Question : contains
    Question ||--o{ Option : has
    Survey ||--o{ Response : receives
    Response ||--o{ Answer : includes

    Survey {
        string id PK
        string title
        string status
        datetime createdAt
        datetime updatedAt
    }

    Question {
        string id PK
        string surveyId FK
        number orderIndex
        string type
        string title
        boolean required
    }

    Option {
        string id PK
        string questionId FK
        string label
        number sortOrder
    }

    Response {
        string id PK
        string surveyId FK
        datetime submittedAt
    }

    Answer {
        string id PK
        string responseId FK
        string questionId FK
        string value
    }
```

## Assumptions & Constraints

| 假设/约束 | 说明 |
|-----------|------|
| 单机使用 | 不需要多设备同步，不需要账号体系 |
| 浏览器兼容 | 目标 Chrome 90+ / Safari 15+ / Edge 90+ |
| 本地存储 | 使用 IndexedDB（Dexie.js 封装），自动保存，500ms 防抖 |
| 题型范围 | MVP 仅覆盖 4 种基础题型（后续可扩展） |
| 容量限制 | 硬约束：单问卷 ≤10 题，单题选项 ≤4 个 |
| 庆祝动画 | 使用 `canvas-confetti` 库实现全屏纸屑撒花效果 |
| 重复提交 | 允许同一浏览器对同一问卷多次提交，每次均触发庆祝动画 |

## Out of Scope

以下功能明确排除在本次范围内：
- [ ] 多用户协作 / 权限管理
- [ ] 问卷模板库 / 复制问卷
- [ ] 逻辑跳转（根据答案跳转到不同题目）
- [ ] 数据统计图表 / 结果分析面板
- [ ] 问卷分享到社交平台
- [ ] 导出结果为 Excel/PDF
- [ ] 暗色模式切换
