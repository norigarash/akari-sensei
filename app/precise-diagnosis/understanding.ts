/**
 * 理解度マップの計算。
 * 出した問題と答えから、単元ごとの正解率を出して「得意・ふつう・弱い」に分ける。
 */
import type {
  ChoiceId,
  DiagnosisQuestion,
  Subject,
} from '@/data/free-diagnosis-questions';

/** 正解率がこれ以上なら「得意」 */
export const STRONG_RATE = 0.8;
/** 正解率がこれ以上なら「ふつう」（これより下は「弱い」） */
export const NORMAL_RATE = 0.5;
/** 出した問題がこれより少ない単元は「まだ少ないよ」と出す */
export const ENOUGH_QUESTIONS = 3;

export type UnderstandingLevel = 'strong' | 'normal' | 'weak';

export interface UnitUnderstanding {
  subject: Subject;
  unit: string;
  /** その単元で出した問題数 */
  total: number;
  /** そのうち正解した数 */
  correct: number;
  /** 正解率（0〜1） */
  rate: number;
  level: UnderstandingLevel;
  /** 問題数が十分あるか（false なら「まだ少ないよ」） */
  enough: boolean;
}

export function levelOf(rate: number): UnderstandingLevel {
  if (rate >= STRONG_RATE) return 'strong';
  if (rate >= NORMAL_RATE) return 'normal';
  return 'weak';
}

/**
 * 単元ごとの理解度を計算する。
 * 単元は、教科書の順（unitOrder の問題データに出てくる順）に並べる。
 * 答え方で出る順番が変わっても、マップの並びは変わらない。
 * 出していない単元は入れない。
 */
export function computeUnderstanding(
  asked: readonly DiagnosisQuestion[],
  answers: Partial<Record<string, ChoiceId>>,
  unitOrder: readonly DiagnosisQuestion[],
): UnitUnderstanding[] {
  // 単元ごとに、問題データで最初に出てくる位置を覚えておく
  const orderOf = new Map<string, number>();
  unitOrder.forEach((q, i) => {
    const key = `${q.subject}:${q.unit}`;
    if (!orderOf.has(key)) orderOf.set(key, i);
  });
  const positionOf = (subject: Subject, unit: string) =>
    orderOf.get(`${subject}:${unit}`) ?? Number.MAX_SAFE_INTEGER;

  const byUnit = new Map<
    string,
    { subject: Subject; unit: string; total: number; correct: number }
  >();
  for (const q of asked) {
    const selected = answers[q.id];
    if (selected === undefined) continue; // 答えていない問題は数えない
    const key = `${q.subject}:${q.unit}`;
    const entry = byUnit.get(key) ?? {
      subject: q.subject,
      unit: q.unit,
      total: 0,
      correct: 0,
    };
    entry.total += 1;
    if (selected === q.answer) entry.correct += 1;
    byUnit.set(key, entry);
  }

  return [...byUnit.values()]
    .sort(
      (a, b) => positionOf(a.subject, a.unit) - positionOf(b.subject, b.unit),
    )
    .map((e) => {
      const rate = e.correct / e.total;
      return {
        ...e,
        rate,
        level: levelOf(rate),
        enough: e.total >= ENOUGH_QUESTIONS,
      };
    });
}
