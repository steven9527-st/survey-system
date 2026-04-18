# Data Model: 问卷调研系统

**Date**: 2026-04-18
**Source**: [spec.md](./spec.md) Key Entities + Clarify decisions
**Storage**: IndexedDB via Dexie.js

---

## Database Schema (Dexie.js)

```typescript
// lib/db/index.ts
import Dexie, { type Table } from 'dexie';

// ==================== Enums ====================
export type SurveyStatus = 'draft' | 'published';
export type QuestionType = 'radio' | 'checkbox' | 'text' | 'rating';

// ==================== Entity Definitions ====================

export interface Survey {
  id: string;                // PK, nanoid(21)
  title: string;             // 问卷标题
  status: SurveyStatus;      // draft | published
  createdAt: Date;           // 创建时间
  updatedAt: Date;           // 最后更新时间
}

export interface Question {
  id: string;                // PK, nanoid(21)
  surveyId: string;          // FK → Survey.id (indexed)
  orderIndex: number;        // 排序序号 (0-based)
  type: QuestionType;        // 题型: radio | checkbox | text | rating
  title: string;             // 题干文字
  required: boolean;         // 是否必答
  /** rating 类型的最大分值 (默认 5) */
  maxRating?: number;
  /** text 类型的行数模式: single | multi */
  textType?: 'single' | 'multi';
}

export interface Option {
  id: string;                // PK, nanoid(21)
  questionId: string;        // FK → Question.id (indexed)
  label: string;             // 选项文字
  sortOrder: number;         // 排序序号 (0-based)
}

export interface Response {
  id: string;                // PK, nanoid(21)
  surveyId: string;          // FK → Survey.id (indexed)
  submittedAt: Date;         // 提交时间戳
}

export interface Answer {
  id: string;                // PK, nanoid(21)
  responseId: string;        // FK → Response.id (indexed)
  questionId: string;        // FK → Question.id (indexed)
  /** 存储值:
   *   - radio:   string (选中的 option.label 或 option.id)
   *   - checkbox: string[] (选中的 option.label[] 或 option.id[])
   *   - text:    string (填写的文本内容)
   *   - rating:  number (评分值 1-maxRating)
   */
  value: string | string[] | number;
}

// ==================== Dexie Database Class ====================

export class SurveyDatabase extends Dexie {
  surveys!: Table<Survey>;
  questions!: Table<Question>;
  options!: Table<Option>;
  responses!: Table<Response>;
  answers!: Table<Answer>;

  constructor() {
    super('SurveyDB');
    this.version(1).stores({
      surveys:    'id, status, createdAt',
      questions:  'id, surveyId, *type',       // *type 为 multi-entry index
      options:    'id, questionId',
      responses:  'id, surveyId, submittedAt',
      answers:    'id, responseId, questionId',
    });
  }
}

export const db = new SurveyDatabase();
```

---

## Index 设计说明

| Table | Index 字段 | 用途 |
|-------|-----------|------|
| **surveys** | `id`(PK), `status`, `createdAt` | 按状态筛选、按时间倒序列表 |
| **questions** | `id`(PK), `surveyId`, `*type`(multiEntry) | 按问卷查题、按题型统计 |
| **options** | `id`(PK), `questionId` | 按题目查选项 |
| **responses** | `id`(PK), `surveyId`, `submittedAt` | 按问卷查答卷、按时间排序 |
| **answers** | `id`(PK), `responseId`, `questionId` | 按答卷查答案、按题目统计 |

> **注意**: `*type` 是 Dexie 的 multiEntry index，允许一个字段包含多个索引值。这里预留用于未来按题型搜索。

---

## Entity Relationship Diagram

```mermaid
erDiagram
    Survey ||--o{ Question : "has (1..10)"
    Question ||--o{ Option : "has (radio/checkbox only, 0..4)"
    Survey ||--o{ Response : "receives (unlimited)"
    Response ||--o{ Answer : "contains"

    Survey {
        string id PK "nanoid(21)"
        string title
        enum_status status "draft | published"
        date createdAt
        date updatedAt
    }

    Question {
        string id PK "nanoid(21)"
        string surveyId FK
        int orderIndex "0-based"
        enum_type type "radio|checkbox|text|rating"
        string title
        boolean required
        int maxRating "rating only"
        string textType "text only"
    }

    Option {
        string id PK "nanoid(21)"
        string questionId FK
        string label
        int sortOrder "0-based"
    }

    Response {
        string id PK "nanoid(21)"
        string surveyId FK
        date submittedAt
    }

    Answer {
        string id PK "nanoid(21)"
        string responseId FK
        string questionId FK
        union_value value "string | string[] | number"
    }
```

---

## State Transitions

### Survey Status Lifecycle

```mermaid
stateDiagram-v2
    [*] --> draft : 创建问卷(US2.1)
    draft --> published : 点击发布(US3.1)
    published --> draft : 取消发布(US3.3)
    draft --> [*] : 删除问卷(US5.2)
    published --> [*] : 删除问卷(US5.2)
```

**转换规则**:

| 当前状态 | 目标状态 | 条件 | 触发场景 |
|----------|---------|------|----------|
| `*`(不存在) | `draft` | 无 | US2.1 创建骨架 |
| `draft` | `published` | questions.length ≥ 1 | US3.1 发布 |
| `draft` | `published` | questions.length === 0 | ❌ 阻止（US3.2 校验）|
| `published` | `draft` | 用户确认 | US3.3 取消发布 |
| `draft/published` | `*`(删除) | 用户二次确认 | US5.2 删除 |

---

## Validation Rules (容量硬约束)

| 规则 | 来源 | 实现 |
|------|------|------|
| 单问卷 ≤10 题 | NFR-1.1 | `Question` 表写入前 `count(surveyId) < 10` |
| 单选题 ≤4 选项 | NFR-1.1 | `Option` 表写入前 `count(questionId) < 4` |
| 发布 ≥1 题 | US3.2 | 发布按钮点击时 `questions.length > 0` |
| 必答项不能为空 | US4.2 | 提交时逐题检查 required=true 的题目是否有值 |

---

## Auto-Save Strategy (Scenario 2.7)

```
用户编辑事件 (title change / question add / option edit / drag reorder)
  ↓
useAutoSave Hook 捕获变更
  ↓
debounce 500ms (使用 lodash.debounce 或自实现)
  ↓
Dexie transaction 批量写入:
  db.surveys.put(updatedSurvey)
  db.questions.bulkPut(updatedQuestions)
  db.options.bulkPut(updatedOptions)
  ↓
更新 updatedAt = new Date()
```

**关键设计决策**:
- 使用 **transaction 保证原子性** — 题目和选项的保存在同一事务中
- **debounce 500ms** 平衡实时性和性能（Constitution 确认）
- 不显示"已保存"提示（符合 Constitution II — 零干扰）
- 刷新恢复：进入编辑页时从 DB 加载最新数据
