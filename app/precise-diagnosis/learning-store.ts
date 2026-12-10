/**
 * 目標・学習プランのチェック・クリアしたゲートを、このブラウザの中に保存する。
 *
 * localStorage を使う。サーバーには送らないし、Cookie も使わない。
 * ログインがないので、別のスマホやブラウザには引きつがれない。
 */

const STORAGE_KEY = 'akari-sensei:learning:v1';

export interface SmallGoal {
  id: string;
  text: string;
  done: boolean;
}

export interface LearningState {
  /** 大きな目標（例：志望校に合格する） */
  bigGoal: string;
  /** 小さな目標（例：今月中に連立方程式をマスターする） */
  smallGoals: SmallGoal[];
  /** 学習プランで、できたタスクのID */
  doneTasks: string[];
  /** クリアしたゲートのID */
  clearedGates: string[];
}

export const EMPTY_LEARNING_STATE: LearningState = {
  bigGoal: '',
  smallGoals: [],
  doneTasks: [],
  clearedGates: [],
};

const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string');

/** 保存した内容を読む。読めないとき・形がおかしいときは空の状態にする */
export function loadLearningState(): LearningState {
  if (typeof window === 'undefined') return EMPTY_LEARNING_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_LEARNING_STATE;
    const data = JSON.parse(raw) as Partial<LearningState>;
    return {
      bigGoal: typeof data.bigGoal === 'string' ? data.bigGoal : '',
      smallGoals: Array.isArray(data.smallGoals)
        ? data.smallGoals.filter(
            (g): g is SmallGoal =>
              typeof g?.id === 'string' &&
              typeof g?.text === 'string' &&
              typeof g?.done === 'boolean',
          )
        : [],
      doneTasks: isStringArray(data.doneTasks) ? data.doneTasks : [],
      clearedGates: isStringArray(data.clearedGates) ? data.clearedGates : [],
    };
  } catch {
    return EMPTY_LEARNING_STATE;
  }
}

export function saveLearningState(state: LearningState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 保存できない（プライベートモードなど）ときは、何もしない
  }
}

export function clearLearningState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 何もしない
  }
}
