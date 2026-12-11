'use client';

import Link from 'next/link';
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
} from '@/data/free-diagnosis-questions';
import { maxQuestionCount } from '@/app/precise-diagnosis/adaptive';
import { WithSubjectChoice } from '@/app/_components/subject-picker';
import {
  filterBySubjects,
  type SubjectChoice,
} from '@/app/_components/subject-store';
import {
  trackDiagnosisCompleted,
  trackQuestionAnswered,
} from './progress-tracking';

export default function DiagnosisQuiz() {
  return (
    <WithSubjectChoice>
      {(choice) => <QuizBody choice={choice} />}
    </WithSubjectChoice>
  );
}

/** 選んだ教科の問題だけを出す（両方で10問、1教科だけなら5問） */
function QuizBody({ choice }: { choice: SubjectChoice }) {
  const questions = filterBySubjects(freeDiagnosisQuestions, choice);
  const total = questions.length;

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [finished, setFinished] = useState(false);

  if (finished) {
    return (
      <DiagnosisResult
        questions={questions}
        answers={answers}
        title={
          <>
            {/* 幅が足りないときは「！」のあとで折り返す */}
            <span className="whitespace-nowrap">おつかれさま！</span>
            <span className="whitespace-nowrap">診断が終わったよ</span>
          </>
        }
      >
        <PreciseDiagnosisGuide pool={questions} />
      </DiagnosisResult>
    );
  }

  const question = questions[index];
  const selectedId = answers[question.id];
  const answered = selectedId !== undefined;
  const isFirst = index === 0;
  const isLast = index === total - 1;

  function choose(choiceId: ChoiceId) {
    // 診断なので、一度答えた問題は答えを変えられないようにする
    if (answered) return;
    setAnswers((prev) =>
      prev[question.id] !== undefined
        ? prev
        : { ...prev, [question.id]: choiceId },
    );
    // 何問目まで答えたかを記録する（1問につき1回だけ）
    trackQuestionAnswered(index + 1);
  }

  function goNext() {
    if (!answered) return;
    if (isLast) {
      setFinished(true);
      trackDiagnosisCompleted();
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
      <div>
        <p className="font-bold">
          第{index + 1}問{' '}
          <span className="text-foreground-muted">/ {total}問</span>
        </p>
        <ProgressBar current={index + 1} max={total} label="診断の進み具合" />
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

/** 結果画面の下に出す、精密診断への案内 */
function PreciseDiagnosisGuide({
  pool,
}: {
  pool: readonly DiagnosisQuestion[];
}) {
  return (
    <section className="card border-2 border-primary-lighter">
      <h2>もっとくわしく知りたい？</h2>
      <p className="mt-2">
        30〜50問で、単元ごとの理解度マップと4週間の学習プランが分かるよ。あなたの答えに合わせて、問題のむずかしさを変えていくね。
      </p>
      <p className="mt-2 text-foreground-sub">
        いまは試作版だから、問題は最大{maxQuestionCount(pool)}
        問で、理解度マップと学習プランはまだ準備中なの。先にお試しでやってみてね！
      </p>
      <Link
        href="/precise-diagnosis"
        className="btn-primary mt-4 w-full flex-wrap"
      >
        {/* 幅が足りないときは「（精密診断）」の前で折り返す */}
        <span className="whitespace-nowrap">もっとくわしく診断する</span>
        <span className="whitespace-nowrap">（精密診断）</span>
      </Link>
    </section>
  );
}
