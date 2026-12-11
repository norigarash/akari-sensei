'use client';

import { useState } from 'react';
import {
  DiagnosisResult,
  Feedback,
  ProgressBar,
  QuestionCard,
  QuestionNav,
  type Answers,
} from '@/app/_components/diagnosis-ui';
import {
  freeDiagnosisQuestions,
  type ChoiceId,
  type DiagnosisQuestion,
  type Difficulty,
} from '@/data/free-diagnosis-questions';
import {
  START_LEVEL,
  levelTrail,
  maxQuestionCount,
  pickNextQuestion,
  shouldFinish,
} from './adaptive';
import { WithSubjectChoice } from '@/app/_components/subject-picker';
import {
  filterBySubjects,
  type SubjectChoice,
} from '@/app/_components/subject-store';
import LearningJourney from './learning-journey';
import { computeUnderstanding } from './understanding';
import UnderstandingMap from './understanding-map';

const LEVEL_LABELS: Record<Difficulty, string> = {
  1: 'やさしい',
  2: 'ふつう',
  3: 'むずかしい',
};

export default function PreciseQuiz() {
  return (
    <WithSubjectChoice>
      {(choice) => <QuizBody choice={choice} />}
    </WithSubjectChoice>
  );
}

function QuizBody({ choice }: { choice: SubjectChoice }) {
  // 精密診断で使う問題（今は無料診断の問題のうち、選んだ教科だけ）
  const pool: readonly DiagnosisQuestion[] = filterBySubjects(
    freeDiagnosisQuestions,
    choice,
  );
  // 出した問題のIDを、出した順に並べたもの
  const [askedIds, setAskedIds] = useState<string[]>(() => {
    const first = pickNextQuestion(pool, [], START_LEVEL);
    return first ? [first.id] : [];
  });
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [finished, setFinished] = useState(false);

  const asked = askedIds
    .map((id) => pool.find((q) => q.id === id))
    .filter((q): q is DiagnosisQuestion => q !== undefined);
  const maxCount = maxQuestionCount(pool);

  if (finished || asked.length === 0) {
    const { next } = levelTrail(asked, answers);
    const units = computeUnderstanding(asked, answers, pool);
    return (
      <DiagnosisResult
        questions={asked}
        answers={answers}
        title={
          <>
            <span className="whitespace-nowrap">おつかれさま！</span>
            <span className="whitespace-nowrap">精密診断が終わったよ</span>
          </>
        }
        summaryExtra={
          <p className="mt-4">
            <span className="whitespace-nowrap">最後にたどりついた</span>
            <span className="whitespace-nowrap">むずかしさは</span>
            {/* 「ふつう」★★ と「だよ。」は、まとめて1行にする */}
            <span className="whitespace-nowrap">
              <span className="font-bold">
                「{LEVEL_LABELS[next]}」
                <LevelStars level={next} />
              </span>
              だよ。
            </span>
          </p>
        }
      >
        {/* 結果のあとに、単元ごとの理解度マップを出す（並びは教科書の順） */}
        <UnderstandingMap units={units} />
        {/* そのあとに、4週間の学習プラン・目標・ゲート */}
        <LearningJourney units={units} pool={pool} choice={choice} />
      </DiagnosisResult>
    );
  }

  const question = asked[index];
  const selectedId = answers[question.id];
  const answered = selectedId !== undefined;
  const isFirst = index === 0;
  const isNewest = index === asked.length - 1;
  const level = levelTrail(asked, answers).levels[index];
  // 最後に出した問題に答えていて、もう次がないときは「診断を終える」
  const isLast = isNewest && answered && shouldFinish(pool, asked, answers);

  function choose(choiceId: ChoiceId) {
    // 診断なので、一度答えた問題は答えを変えられないようにする
    if (answered) return;
    setAnswers((prev) =>
      prev[question.id] !== undefined
        ? prev
        : { ...prev, [question.id]: choiceId },
    );
  }

  function goNext() {
    if (!answered) return;
    if (!isNewest) {
      // 前に戻っていたときは、もう出してある次の問題へ進むだけ
      setIndex((i) => i + 1);
    } else if (shouldFinish(pool, asked, answers)) {
      setFinished(true);
    } else {
      const next = pickNextQuestion(
        pool,
        asked,
        levelTrail(asked, answers).next,
      );
      if (next) {
        setAskedIds((ids) => [...ids, next.id]);
        setIndex((i) => i + 1);
      } else {
        setFinished(true);
      }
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
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <p className="font-bold">
            第{index + 1}問{' '}
            <span className="text-foreground-muted">（最大{maxCount}問）</span>
          </p>
          <p className="font-bold text-foreground-sub">
            むずかしさ <LevelStars level={level} />
          </p>
        </div>
        <ProgressBar
          current={index + 1}
          max={maxCount}
          label="精密診断の進み具合"
        />
      </div>

      <QuestionCard
        question={question}
        selectedId={selectedId}
        onChoose={choose}
      />

      <div aria-live="polite">
        {answered && (
          <Feedback
            question={question}
            questionNumber={index + 1}
            selectedId={selectedId}
          />
        )}
      </div>

      <QuestionNav
        canGoPrev={!isFirst}
        canGoNext={answered}
        isLast={isLast}
        onPrev={goPrev}
        onNext={goNext}
      />
    </div>
  );
}

/** むずかしさを ★ で表示する（読み上げでは「3段階中2」） */
function LevelStars({ level }: { level: Difficulty }) {
  return (
    <span role="img" aria-label={`3段階中${level}`} className="text-primary">
      {'★'.repeat(level)}
      <span className="text-border">{'★'.repeat(3 - level)}</span>
    </span>
  );
}
