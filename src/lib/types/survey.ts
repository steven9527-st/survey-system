export type SurveyStatus = 'draft' | 'published';
export type QuestionType = 'radio' | 'checkbox' | 'text' | 'rating';

export interface Survey {
  id: string;
  title: string;
  status: SurveyStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface Question {
  id: string;
  surveyId: string;
  orderIndex: number;
  type: QuestionType;
  title: string;
  required: boolean;
  maxRating?: number;
  textType?: 'single' | 'multi';
}

export interface Option {
  id: string;
  questionId: string;
  label: string;
  sortOrder: number;
}

export interface Response {
  id: string;
  surveyId: string;
  submittedAt: Date;
}

export interface Answer {
  id: string;
  responseId: string;
  questionId: string;
  value: string | string[] | number;
}

/** 聚合类型：问卷含嵌套题目和选项 */
export interface SurveyWithQuestions extends Survey {
  questions: (Question & { options: Option[] })[];
}

/** 题目含嵌套选项 */
export interface QuestionWithOptions extends Question {
  options: Option[];
}

/** 答卷含嵌套答案 */
export interface ResponseWithAnswers extends Response {
  answers: Answer[];
}
