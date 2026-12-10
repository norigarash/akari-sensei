'use client';

import { useState } from 'react';
import {
  freeDiagnosisQuestions,
  type Choice,
  type ChoiceId,
  type DiagnosisQuestion,
} from '@/data/free-diagnosis-questions';

/** 選択肢の記号の表示（テストでよく使う ア・イ・ウ・エ） */
const CHOICE_LABELS: Record<ChoiceId, string> = {
  a: 'ア',
  b: 'イ',
  c: 'ウ',
  d: 'エ',
};

const SUBJECT_LABELS: Record<DiagnosisQuestion['subject'], string> = {
  math: '数学',
  english: '英語',
};

/** 問題IDごとに、選んだ選択肢を記録する */
type Answers = Partial<Record<string, ChoiceId>>;

/**
 * 正解数を、記録された答えから毎回数え直す。
 * 加算式にしないので、前の問題に戻っても二重に数えられない。
 */
function countCorrect(
  questions: readonly DiagnosisQuestion[],
  answers: Answers,
): number {
  return questions.filter((q) => answers[q.id] === q.answer).length;
}

export default function DiagnosisQuiz() {
  const questions = freeDiagnosisQuestions;
  const total = questions.length;

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [finished, setFinished] = useState(false);

  const score = countCorrect(questions, answers);

  if (finished) {
    return (
      <section className="card text-center" aria-live="polite">
        <h2>診断が終わりました</h2>
        <p className="mt-3">
          {total}問中 <span className="font-bold">{score}問</span> 正解でした。
        </p>
      </section>
    );
  }

  const question = questions[index];
  const selectedId = answers[question.id];
  const answered = selectedId !== undefined;
  const isFirst = index === 0;
  const isLast = index === total - 1;

  function choose(choiceId: ChoiceId) {
    // 診断なので、一度答えた問題は答えを変えられないようにする
    setAnswers((prev) =>
      prev[question.id] !== undefined
        ? prev
        : { ...prev, [question.id]: choiceId },
    );
  }

  function goNext() {
    if (!answered) return;
    if (isLast) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
    }
    window.scrollTo({ top: 0 });
  }

  function goPrev() {
    if (isFirst) return;
    setIndex((i) => i - 1);
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="flex flex-col gap-5">
      <Progress current={index + 1} total={total} />

      <section className="card">
        <p className="text-small font-bold text-foreground-muted">
          {SUBJECT_LABELS[question.subject]}・{question.unit}
        </p>
        <p className="mt-2 whitespace-pre-line text-body font-bold">
          {question.question}
        </p>

        <ul className="mt-5 flex flex-col gap-3">
          {question.choices.map((choice) => (
            <li key={choice.id}>
              <ChoiceButton
                choice={choice}
                answered={answered}
                isSelected={choice.id === selectedId}
                isCorrect={choice.id === question.answer}
                onChoose={() => choose(choice.id)}
              />
            </li>
          ))}
        </ul>
      </section>

      <div aria-live="polite">
        {answered && <Feedback question={question} selectedId={selectedId} />}
      </div>

      <nav className="flex gap-3" aria-label="問題の移動">
        <button
          type="button"
          className="btn-secondary"
          onClick={goPrev}
          disabled={isFirst}
        >
          ← 前の問題へ
        </button>
        <button
          type="button"
          className="btn-primary flex-1"
          onClick={goNext}
          disabled={!answered}
        >
          {isLast ? '診断を終える' : '次の問題へ'}
        </button>
      </nav>
    </div>
  );
}

function Progress({ current, total }: { current: number; total: number }) {
  return (
    <div>
      <p className="font-bold">
        第{current}問 <span className="text-foreground-muted">/ {total}問</span>
      </p>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-border"
        role="progressbar"
        aria-label="診断の進み具合"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>
    </div>
  );
}

function ChoiceButton({
  choice,
  answered,
  isSelected,
  isCorrect,
  onChoose,
}: {
  choice: Choice;
  answered: boolean;
  isSelected: boolean;
  isCorrect: boolean;
  onChoose: () => void;
}) {
  let stateClass =
    'border-border bg-surface cursor-pointer hover:border-primary-lighter hover:bg-primary-soft';
  let mark: string | null = null;

  if (answered) {
    if (isCorrect) {
      stateClass = 'border-success bg-success-soft';
      mark = isSelected ? '○ 正解' : '○ 正しい答え';
    } else if (isSelected) {
      stateClass = 'border-error bg-error-soft';
      mark = '× あなたの答え';
    } else {
      stateClass = 'border-border bg-surface text-foreground-muted';
    }
  }

  return (
    <button
      type="button"
      onClick={onChoose}
      disabled={answered}
      aria-pressed={isSelected}
      className={`flex min-h-12 w-full items-center gap-3 rounded-button border-2 px-4 py-3 text-left text-body transition-colors ${stateClass}`}
    >
      <span className="font-bold">{CHOICE_LABELS[choice.id]}</span>
      <span className="flex-1">{choice.text}</span>
      {mark && (
        <span className="shrink-0 text-small font-bold text-foreground">
          {mark}
        </span>
      )}
    </button>
  );
}

function Feedback({
  question,
  selectedId,
}: {
  question: DiagnosisQuestion;
  selectedId: ChoiceId;
}) {
  const isCorrect = selectedId === question.answer;
  const selected = question.choices.find((c) => c.id === selectedId);
  const correct = question.choices.find((c) => c.id === question.answer);

  return (
    <section
      className={`rounded-card border-2 p-5 text-foreground ${
        isCorrect
          ? 'border-success bg-success-soft'
          : 'border-error bg-error-soft'
      }`}
    >
      <h2>{isCorrect ? '○ 正解！' : '× ざんねん…'}</h2>

      {!isCorrect && selected?.misconception && (
        <div className="mt-3">
          <p className="font-bold">どこでつまずいた？</p>
          <p className="mt-1">{selected.misconception.explanation}</p>
        </div>
      )}

      <div className="mt-4">
        <p className="font-bold">
          解説
          {!isCorrect && correct && (
            <>
              （正しい答え：{CHOICE_LABELS[correct.id]} {correct.text}）
            </>
          )}
        </p>
        <p className="mt-1">{question.explanation}</p>
      </div>
    </section>
  );
}
