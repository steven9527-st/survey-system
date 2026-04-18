import { QuestionType, SurveyStatus } from '../types/survey';

/** 题型枚举 */
export const QUESTION_TYPES: { value: QuestionType; label: string; icon: string }[] = [
  { value: 'radio', label: '单选题', icon: 'circle' },
  { value: 'checkbox', label: '多选题', icon: 'check-square' },
  { value: 'text', label: '填空题', icon: 'type' },
  { value: 'rating', label: '评分题', icon: 'star' },
];

/** 问卷状态枚举 */
export const SURVEY_STATUSES: { value: SurveyStatus; label: string; color: string }[] = [
  { value: 'draft', label: '草稿', color: 'bg-gray-100 text-gray-600' },
  { value: 'published', label: '已发布', color: 'bg-green-100 text-green-700' },
];

/** 容量限制常量 */
export const LIMITS = {
  /** 单问卷最大题目数 */
  MAX_QUESTIONS: 10,
  /** 单选题/多选题最大选项数 */
  MAX_OPTIONS: 4,
  /** 标题最大长度 */
  MAX_TITLE_LENGTH: 100,
  /** 题干最大长度 */
  MAX_QUESTION_TITLE_LENGTH: 200,
  /** 选项文字最大长度 */
  MAX_OPTION_LABEL_LENGTH: 50,
} as const;

/** 默认评分范围 */
export const DEFAULT_RATING_MAX = 5;

/** 自动保存防抖时间(ms) */
export const AUTO_SAVE_DEBOUNCE_MS = 500;

/** 删除撤销窗口时间(ms) */
export const UNDO_TIMEOUT_MS = 5000;

/** 庆祝动画自动隐藏时间(ms) */
export const CELEBRATION_AUTO_HIDE_MS = 3000;
