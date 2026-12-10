import JaText from '@/app/_components/ja-text';
import { SUBJECT_LABELS } from '@/app/_components/diagnosis-ui';
import type { Subject } from '@/data/free-diagnosis-questions';
import {
  ENOUGH_QUESTIONS,
  NORMAL_RATE,
  STRONG_RATE,
  type UnderstandingLevel,
  type UnitUnderstanding,
} from './understanding';

const SUBJECT_ORDER: readonly Subject[] = ['math', 'english'];

/** 色だけで分からないよう、ことばでも「得意・ふつう・弱い」を出す */
const LEVEL_STYLES: Record<
  UnderstandingLevel,
  { label: string; bar: string; chip: string }
> = {
  strong: {
    label: '得意',
    bar: 'bg-success',
    chip: 'border-success bg-success-soft',
  },
  normal: {
    label: 'ふつう',
    bar: 'bg-primary',
    chip: 'border-primary bg-primary-soft',
  },
  weak: { label: '弱い', bar: 'bg-error', chip: 'border-error bg-error-soft' },
};

const percent = (rate: number) => Math.round(rate * 100);

/** 精密診断の結果画面に出す、単元ごとの理解度マップ */
export default function UnderstandingMap({
  units,
}: {
  units: readonly UnitUnderstanding[];
}) {
  const hasWeak = units.some((u) => u.level === 'weak');
  const hasFew = units.some((u) => !u.enough);

  return (
    <section className="card" aria-labelledby="understanding-map-title">
      <h2 id="understanding-map-title">理解度マップ</h2>
      <p className="mt-2 text-foreground-sub">
        単元ごとに、どれくらい分かっているかをまとめたよ。正解した割合で色分けしてあるからね。
      </p>

      {/* 色の説明 */}
      <ul className="mt-3 flex flex-wrap gap-2" aria-label="色の意味">
        <LegendChip level="strong" range={`${percent(STRONG_RATE)}%以上`} />
        <LegendChip
          level="normal"
          range={`${percent(NORMAL_RATE)}〜${percent(STRONG_RATE) - 1}%`}
        />
        <LegendChip level="weak" range={`${percent(NORMAL_RATE)}%未満`} />
      </ul>

      {SUBJECT_ORDER.map((subject) => {
        const inSubject = units.filter((u) => u.subject === subject);
        if (inSubject.length === 0) return null;
        return (
          <div key={subject} className="mt-6">
            <h3 className="font-bold text-foreground-sub">
              {SUBJECT_LABELS[subject]}
            </h3>
            <ul className="mt-3 flex flex-col gap-4">
              {inSubject.map((u) => (
                <li key={u.unit}>
                  <UnitBar unit={u} />
                </li>
              ))}
            </ul>
          </div>
        );
      })}

      <div className="mt-6 flex flex-col gap-2 rounded-button bg-primary-soft p-4">
        <p>
          {hasWeak
            ? '赤い単元は、伸びしろたっぷりってこと！ここを1つずつつぶしていけば、ぐんと点数が上がるよ。一緒にがんばろう！'
            : '赤い単元がひとつもないなんて、すごい！この調子で、得意をもっと増やしていこうね。'}
        </p>
        {hasFew && (
          <p className="text-foreground-sub">
            「まだ少ないよ」の単元は、出した問題が{ENOUGH_QUESTIONS}
            問より少なくて、まだはっきりとは言えないの。参考くらいに見てね。問題が増えたら、もっと正確に見てあげるからね。
          </p>
        )}
      </div>
    </section>
  );
}

function LegendChip({
  level,
  range,
}: {
  level: UnderstandingLevel;
  range: string;
}) {
  const style = LEVEL_STYLES[level];
  return (
    <li className={`rounded-full border-2 px-3 py-1 font-bold ${style.chip}`}>
      {style.label}
      <span className="font-normal text-foreground-sub">（{range}）</span>
    </li>
  );
}

function UnitBar({ unit }: { unit: UnitUnderstanding }) {
  const style = LEVEL_STYLES[unit.level];
  const pct = percent(unit.rate);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-bold">
          <JaText text={unit.unit} />
        </span>
        <span className="shrink-0 font-bold">
          {pct}%・{style.label}
        </span>
      </div>
      <div
        className="mt-1 h-3 overflow-hidden rounded-full bg-border"
        role="img"
        aria-label={`${unit.unit}：正解率${pct}%、${style.label}`}
      >
        {/* 0% でも色が分かるよう、少しだけ見せる */}
        <div
          className={`h-full rounded-full ${style.bar}`}
          style={{ width: `${Math.max(pct, 4)}%` }}
        />
      </div>
      <p className="mt-1 text-foreground-sub">
        {unit.total}問中{unit.correct}問 正解
        {!unit.enough && (
          <span className="font-bold text-foreground">　まだ少ないよ</span>
        )}
      </p>
    </div>
  );
}
