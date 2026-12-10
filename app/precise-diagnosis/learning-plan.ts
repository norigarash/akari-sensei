/**
 * 4週間の学習プランと、ゲートのクリア判定（画面とは切り離した計算）。
 */
import {
  LEARNING_GATES,
  UNIT_TIPS,
  type LearningGate,
} from '@/data/learning-gates';
import type {
  DiagnosisQuestion,
  EnglishUnit,
  MathUnit,
} from '@/data/free-diagnosis-questions';
import type { UnitUnderstanding } from './understanding';

export interface PlanTask {
  /** チェックを保存するためのID */
  id: string;
  title: string;
  detail: string;
}

export interface PlanWeek {
  week: 1 | 2 | 3 | 4;
  theme: string;
  tasks: PlanTask[];
}

/** 1週間でとりくむ単元の最大数 */
const MAX_UNITS_PER_WEEK = 2;

const tipOf = (unit: string) => UNIT_TIPS[unit as MathUnit | EnglishUnit] ?? '';

/**
 * 理解度から、4週間の学習プランを作る。
 * - 1〜3週目：弱い単元 → ふつうの単元の順に、1週に1〜2単元ずつ
 * - 弱い・ふつうの単元が少ないときは、得意な単元の「キープ」で埋める
 * - 4週目：まとめ（間違えた問題の解き直し）と、精密診断のやり直し
 */
export function buildFourWeekPlan(
  units: readonly UnitUnderstanding[],
): PlanWeek[] {
  // 弱い単元を先に。同じ段階なら正解率が低い順。それも同じなら教科書の順（units の順）
  const rank = { weak: 0, normal: 1, strong: 2 } as const;
  const focus = units
    .map((u, order) => ({ u, order }))
    .filter(({ u }) => u.level !== 'strong')
    .sort(
      (a, b) =>
        rank[a.u.level] - rank[b.u.level] ||
        a.u.rate - b.u.rate ||
        a.order - b.order,
    )
    .map(({ u }) => u);
  const strong = units.filter((u) => u.level === 'strong');

  // 1〜3週目に、弱い・ふつうの単元を割りふる
  const perWeek = Math.min(
    MAX_UNITS_PER_WEEK,
    Math.max(1, Math.ceil(focus.length / 3)),
  );
  const weeks: PlanWeek[] = [];
  let next = 0;
  let keepIndex = 0;
  for (const week of [1, 2, 3] as const) {
    const picked = focus.slice(next, next + perWeek);
    next += picked.length;
    const tasks: PlanTask[] = picked.map((u) => ({
      id: `w${week}-${u.subject}-${u.unit}`,
      title:
        u.level === 'weak'
          ? `${u.unit}の基本をやり直そう`
          : `${u.unit}のミスをなくそう`,
      detail:
        (u.level === 'weak'
          ? '教科書の例題を3問、解説を見ながら解いてみよう。'
          : '練習問題を5問解いて、間違えたら解説をチェック！') + tipOf(u.unit),
    }));
    let theme = picked.map((u) => u.unit).join('・');

    // 弱い・ふつうの単元が足りない週は、得意な単元をキープする
    if (tasks.length === 0) {
      const keep = strong[keepIndex % Math.max(strong.length, 1)];
      keepIndex += 1;
      if (keep) {
        tasks.push({
          id: `w${week}-keep-${keep.subject}-${keep.unit}`,
          title: `${keep.unit}の得意をキープしよう`,
          detail:
            'ちょっとむずかしめの応用問題に3問チャレンジ！得意は使い続けると、もっと強くなるよ。',
        });
        theme = `${keep.unit}（得意をキープ）`;
      } else {
        tasks.push({
          id: `w${week}-preview`,
          title: '次の単元を予習しよう',
          detail: '教科書の次のページを読んで、例題を1問解いてみよう。',
        });
        theme = '次の単元の予習';
      }
    }
    weeks.push({ week, theme, tasks });
  }

  // 4週目：まとめ。1〜3週目に入りきらなかった単元もここで
  const leftover = focus.slice(next);
  weeks.push({
    week: 4,
    theme: 'まとめと確認',
    tasks: [
      ...leftover.map((u) => ({
        id: `w4-${u.subject}-${u.unit}`,
        title: `${u.unit}にもとりくもう`,
        detail:
          '1〜3週目に入りきらなかった単元だよ。例題を3問、解説を見ながら解いてみよう。' +
          tipOf(u.unit),
      })),
      {
        id: 'w4-review',
        title: '間違えた問題をもう一度解こう',
        detail:
          '診断で間違えた問題を、何も見ないで解き直してみよう。できたら大きな前進だよ！',
      },
      {
        id: 'w4-retest',
        title: '精密診断をもう一度受けよう',
        detail: '4週間でどれくらい伸びたか、一緒に確かめようね。',
      },
    ],
  });
  return weeks;
}

/**
 * 精密診断の結果から、新しくクリアしたゲートを調べる。
 * ゲートの単元のうち、問題がある単元をすべて出していて、すべて「得意」ならクリア。
 * ゲートは1段ずつ進む：前の段階をクリアしていないと、その先はクリアにしない。
 * 問題がある単元が1つもないゲートは、ここではクリアにしない（自分でチェックする）。
 */
export function autoClearedGateIds(
  units: readonly UnitUnderstanding[],
  pool: readonly DiagnosisQuestion[],
  alreadyCleared: readonly string[] = [],
  gates: readonly LearningGate[] = LEARNING_GATES,
): string[] {
  const unitsInPool = new Set(pool.map((q) => `${q.subject}:${q.unit}`));
  const result = new Map(units.map((u) => [`${u.subject}:${u.unit}`, u]));
  const passes = (gate: LearningGate) => {
    const checkable = gate.units
      .map((unit) => `${gate.subject}:${unit}`)
      .filter((key) => unitsInPool.has(key));
    return (
      checkable.length > 0 &&
      checkable.every((key) => result.get(key)?.level === 'strong')
    );
  };

  const cleared: string[] = [];
  const subjects = [...new Set(gates.map((g) => g.subject))];
  for (const subject of subjects) {
    // 教科ごとに、1段目から順に見ていく
    for (const gate of gates.filter((g) => g.subject === subject)) {
      if (alreadyCleared.includes(gate.id)) continue;
      if (!passes(gate)) break; // ここで止まる（この先は、まだ進めない）
      cleared.push(gate.id);
    }
  }
  return cleared;
}

/** そのゲートが、精密診断で判定できる（問題がある単元を含む）か */
export function isCheckableGate(
  gate: LearningGate,
  pool: readonly DiagnosisQuestion[],
): boolean {
  return gate.units.some((unit) =>
    pool.some((q) => q.subject === gate.subject && q.unit === unit),
  );
}
