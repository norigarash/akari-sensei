/**
 * 精密診断の「次にどの問題を出すか」「いつ終わるか」を決める。
 *
 * - やさしい問題（むずかしさ1）から始める
 * - 正解したら、次は1段むずかしく。間違えたら、1段やさしくする
 * - 同じ問題は2回出さない
 * - 30問を過ぎて、むずかしさが落ち着いてきたら終わる（最大50問）
 * - 出せる問題がなくなったら、その時点で終わる
 *   （今は問題が10問しかないので、最大10問で終わる）
 *
 * 画面とは切り離して、答えの記録から毎回計算しなおす。
 * そのため、前の問題に戻っても結果が変わらない。
 */
import type {
  ChoiceId,
  DiagnosisQuestion,
  Difficulty,
} from '@/data/free-diagnosis-questions';

/** これより少ない問題数では終わらない */
export const MIN_QUESTIONS = 30;
/** これより多くは出さない */
export const MAX_QUESTIONS = 50;
/** 直近この問題数のむずかしさが1段の幅に収まっていたら「落ち着いた」とみなす */
export const STABLE_WINDOW = 6;
/** 最初の問題のむずかしさ */
export const START_LEVEL: Difficulty = 1;

type Answers = Partial<Record<string, ChoiceId>>;

/** 正解なら1段上げ、不正解なら1段下げる（1〜3の範囲） */
export function nextLevel(level: Difficulty, correct: boolean): Difficulty {
  if (correct) return Math.min(level + 1, 3) as Difficulty;
  return Math.max(level - 1, 1) as Difficulty;
}

/**
 * これまでの答えから、むずかしさの移り変わりを計算する。
 * levels[i] は i 問目を出したときのむずかしさ、next は次の問題のむずかしさ。
 */
export function levelTrail(
  asked: readonly DiagnosisQuestion[],
  answers: Answers,
): { levels: Difficulty[]; next: Difficulty } {
  const levels: Difficulty[] = [];
  let level = START_LEVEL;
  for (const q of asked) {
    levels.push(level);
    const selected = answers[q.id];
    if (selected === undefined) break; // まだ答えていない問題から先は計算しない
    level = nextLevel(level, selected === q.answer);
  }
  return { levels, next: level };
}

/**
 * 次の問題を選ぶ。まだ出していない問題の中から、
 * 1. むずかしさが目標にいちばん近いもの
 * 2. 同じなら、これまでに出した数が少ない教科のもの（英語と数学をかたよらせない）
 * 3. それも同じなら、問題データの順番
 * 出せる問題がなければ null。
 */
export function pickNextQuestion(
  pool: readonly DiagnosisQuestion[],
  asked: readonly DiagnosisQuestion[],
  targetLevel: Difficulty,
): DiagnosisQuestion | null {
  const askedIds = new Set(asked.map((q) => q.id));
  const countBySubject = (subject: DiagnosisQuestion['subject']) =>
    asked.filter((q) => q.subject === subject).length;

  const candidates = pool
    .map((q, order) => ({ q, order }))
    .filter(({ q }) => !askedIds.has(q.id));
  if (candidates.length === 0) return null;

  candidates.sort(
    (a, b) =>
      Math.abs(a.q.difficulty - targetLevel) -
        Math.abs(b.q.difficulty - targetLevel) ||
      countBySubject(a.q.subject) - countBySubject(b.q.subject) ||
      a.order - b.order,
  );
  return candidates[0].q;
}

/** 診断を終えるかどうか（最後に出した問題まで答えている前提） */
export function shouldFinish(
  pool: readonly DiagnosisQuestion[],
  asked: readonly DiagnosisQuestion[],
  answers: Answers,
): boolean {
  if (asked.length >= MAX_QUESTIONS) return true;
  if (asked.length >= pool.length) return true; // 出せる問題がもうない

  if (asked.length >= MIN_QUESTIONS) {
    const { levels, next } = levelTrail(asked, answers);
    const recent = [...levels.slice(-STABLE_WINDOW), next];
    if (Math.max(...recent) - Math.min(...recent) <= 1) return true;
  }
  return false;
}

/** 今の問題データで出せる最大の問題数 */
export function maxQuestionCount(pool: readonly DiagnosisQuestion[]): number {
  return Math.min(MAX_QUESTIONS, pool.length);
}
