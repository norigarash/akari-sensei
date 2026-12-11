'use client';

/**
 * 教科の選択。学習プランの最初に出して、あとからいつでも変えられる。
 * 選んだ教科だけが、診断・理解度マップ・目標・ゲート・学習プランに出る。
 */
import type { ReactNode } from 'react';
import {
  SUBJECT_CHOICES,
  saveSubjectChoice,
  useSubjectChoice,
  type SubjectChoice,
} from './subject-store';

export const CHOICE_LABELS: Record<SubjectChoice, string> = {
  both: '英語と数学の両方',
  english: '英語だけ',
  math: '数学だけ',
};

/** 無料診断の問題数のめやす（両方で10問、1教科だけなら5問） */
export const FREE_QUESTION_COUNTS: Record<SubjectChoice, number> = {
  both: 10,
  english: 5,
  math: 5,
};

const CHOICE_NOTES: Record<SubjectChoice, string> = {
  both: '欲張りさんだね、いいと思う！無料診断は10問だよ。',
  english: '英語にしぼってがんばるんだね。無料診断は5問だよ。',
  math: '数学にしぼってがんばるんだね。無料診断は5問だよ。',
};

/** 教科を選ぶボタン（ラジオボタンの形） */
function ChoiceButtons({
  value,
  onSelect,
}: {
  value: SubjectChoice | null;
  onSelect: (choice: SubjectChoice) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="学ぶ教科"
      className="mt-4 flex flex-col gap-3"
    >
      {SUBJECT_CHOICES.map((choice) => {
        const selected = value === choice;
        return (
          <button
            key={choice}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onSelect(choice)}
            className={`min-h-12 rounded-button border-2 px-4 py-3 text-left ${
              selected
                ? 'border-primary bg-primary-soft'
                : 'border-border bg-surface'
            }`}
          >
            <span className="font-bold">{CHOICE_LABELS[choice]}</span>
            <span className="mt-1 block text-foreground-sub">
              {CHOICE_NOTES[choice]}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** 最初に出す、教科の選択画面 */
export function SubjectPicker() {
  return (
    <section className="card border-2 border-primary-lighter">
      <h2>どの教科からはじめる？</h2>
      <p className="mt-2">
        あかり先生と一緒にがんばる教科を選んでね。選んだ教科だけで、診断も、理解度マップも、学習プランも作るよ。
      </p>
      <p className="mt-2 text-foreground-sub">
        迷ったら、とりあえずで大丈夫！あとからいつでも変えられるからね。
      </p>
      <ChoiceButtons value={null} onSelect={saveSubjectChoice} />
    </section>
  );
}

/** あとから教科を変えるための、折りたたみ */
export function SubjectChanger({ choice }: { choice: SubjectChoice }) {
  return (
    <details className="rounded-card bg-primary-soft px-4 py-3">
      <summary className="min-h-12 cursor-pointer py-3 font-bold">
        いまの教科：{CHOICE_LABELS[choice]}（変える）
      </summary>
      <p className="text-foreground-sub">
        教科を変えると、診断は最初からやり直しになるよ。目標やチェックの記録は残るから安心してね。
      </p>
      <ChoiceButtons value={choice} onSelect={saveSubjectChoice} />
    </details>
  );
}

/**
 * 教科を選んでから、中身を出す。
 * 教科を変えたときは key で作り直して、診断を最初からやり直す。
 */
export function WithSubjectChoice({
  children,
}: {
  children: (choice: SubjectChoice) => ReactNode;
}) {
  const choice = useSubjectChoice();
  if (choice === null) return <SubjectPicker />;
  return (
    <div className="flex flex-col gap-5">
      <SubjectChanger choice={choice} />
      <div key={choice}>{children(choice)}</div>
    </div>
  );
}
