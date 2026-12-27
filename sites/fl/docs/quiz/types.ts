import type { ChapterMeta as BaseChapterMeta, MockExamGroup } from "@jstqb/shared/quiz/types";

export type { Difficulty, Quiz, QuizFigure, StoredAnswer, StoredAnswers } from "@jstqb/shared/quiz/types";

export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6;

export type ChapterMeta = BaseChapterMeta<ChapterId>;

export const STORAGE_KEY = "quiz-answers";

// 模擬試験の問題数（ドリル一覧のボタンと /quiz/random-N/ ページに使う）
export const MOCK_EXAM_SIZE = 40;

// 模擬試験の合格点。1 問 1 点で 40 点満点
export const MOCK_EXAM_PASS_MARK = 26;

// 模擬試験の出題配分。ISTQB Exam Structures & Rules Tables v1.19（CTFL v4.0）の学習目標のグループごとの
// 出題数に合わせる（章ごとに 8／6／4／11／9／2 問、K1・K2・K3 は 8／24／8 問）。
// 学習目標はレッスンに、K レベルは難易度（K1→easy、K2→normal、K3→hard）に置き換えている。
export const MOCK_EXAM_QUOTA: MockExamGroup[] = [
  // 第1章: 8 問
  { lessons: ["lesson01", "lesson02"], difficulty: "easy", count: 1 }, // 1.1.1・1.2.2
  { lessons: ["lesson05"], difficulty: "easy", count: 1 }, // 1.5.2
  { lessons: ["lesson01", "lesson02"], difficulty: "normal", count: 1 }, // 1.1.2・1.2.1・1.2.3
  { lessons: ["lesson03"], difficulty: "normal", count: 1 }, // 1.3.1
  { lessons: ["lesson04"], difficulty: "normal", count: 3 }, // 1.4.1〜1.4.5
  { lessons: ["lesson05"], difficulty: "normal", count: 1 }, // 1.5.1・1.5.3
  // 第2章: 6 問
  { lessons: ["lesson06"], difficulty: "easy", count: 2 }, // 2.1.2、2.1.3
  { lessons: ["lesson08", "lesson09"], difficulty: "normal", count: 1 }, // 2.2.1・2.2.2
  { lessons: ["lesson09", "lesson10"], difficulty: "normal", count: 1 }, // 2.2.3・2.3.1
  { lessons: ["lesson06", "lesson07"], difficulty: "normal", count: 1 }, // 2.1.1・2.1.6
  { lessons: ["lesson07"], difficulty: "normal", count: 1 }, // 2.1.4・2.1.5
  // 第3章: 4 問
  { lessons: ["lesson11", "lesson12", "lesson13"], difficulty: "easy", count: 2 }, // 3.1.1・3.2.1・3.2.3・3.2.5
  { lessons: ["lesson11"], difficulty: "normal", count: 1 }, // 3.1.2・3.1.3
  { lessons: ["lesson12", "lesson13"], difficulty: "normal", count: 1 }, // 3.2.2・3.2.4
  // 第4章: 11 問
  { lessons: ["lesson14"], difficulty: "normal", count: 1 }, // 4.1.1
  { lessons: ["lesson19"], difficulty: "normal", count: 2 }, // 4.3.1〜4.3.3
  { lessons: ["lesson20"], difficulty: "normal", count: 2 }, // 4.4.1〜4.4.3
  { lessons: ["lesson21"], difficulty: "normal", count: 1 }, // 4.5.1・4.5.2
  { lessons: ["lesson15", "lesson16", "lesson17", "lesson18", "lesson21"], difficulty: "hard", count: 5 }, // 4.2.1〜4.2.4・4.5.3
  // 第5章: 9 問
  { lessons: ["lesson22", "lesson24", "lesson25", "lesson26"], difficulty: "easy", count: 1 }, // 5.1.2・5.1.6・5.2.1・5.3.1
  { lessons: ["lesson22", "lesson23"], difficulty: "normal", count: 1 }, // 5.1.1・5.1.3
  { lessons: ["lesson24", "lesson25"], difficulty: "normal", count: 1 }, // 5.1.7・5.2.2
  { lessons: ["lesson25"], difficulty: "normal", count: 1 }, // 5.2.3・5.2.4
  { lessons: ["lesson26"], difficulty: "normal", count: 1 }, // 5.3.2・5.3.3
  { lessons: ["lesson27"], difficulty: "normal", count: 1 }, // 5.4.1
  { lessons: ["lesson23", "lesson24", "lesson28"], difficulty: "hard", count: 3 }, // 5.1.4・5.1.5・5.5.1
  // 第6章: 2 問
  { lessons: ["lesson29"], difficulty: "normal", count: 1 }, // 6.1.1
  { lessons: ["lesson30"], difficulty: "easy", count: 1 }, // 6.2.1
];

export const chapters: ChapterMeta[] = [
  { id: 1, title: "テストの基礎", lessonRange: ["lesson01", "lesson05"] },
  { id: 2, title: "ソフトウェア開発ライフサイクル全体を通してのテスト", lessonRange: ["lesson06", "lesson10"] },
  { id: 3, title: "静的テスト", lessonRange: ["lesson11", "lesson13"] },
  { id: 4, title: "テスト分析と設計", lessonRange: ["lesson14", "lesson21"] },
  { id: 5, title: "テスト活動のマネジメント", lessonRange: ["lesson22", "lesson28"] },
  { id: 6, title: "テストツール", lessonRange: ["lesson29", "lesson30"] },
];
