import { pageview } from '@vercel/analytics';

/**
 * 無料診断の進み具合を、Vercel Analytics に記録する。
 *
 * Hobby プランではカスタムイベント（track）が使えないため、
 * 「仮のページを見た」という形（ページビュー）で記録する。
 * Vercel のダッシュボードのページ一覧に、次のように出る。
 *
 *   /diagnosis                     … 診断を開いた（自動で記録される）
 *   /diagnosis/progress/01 〜 10   … その問題に答えた
 *   /diagnosis/completed           … 最後まで終えた
 *
 * 個人を特定する情報（名前・答えの中身・正解かどうかなど）は送らない。
 * 送るのは「何問目に答えたか」だけ。
 */

function sendVirtualPageview(path: string) {
  // route も path と同じにして、ダッシュボードで1問ずつ分かれて見えるようにする
  pageview({ route: path, path });
}

/** questionNumber 問目に答えたことを記録する（1〜10） */
export function trackQuestionAnswered(questionNumber: number) {
  const padded = String(questionNumber).padStart(2, '0');
  sendVirtualPageview(`/diagnosis/progress/${padded}`);
}

/** 診断を最後まで終えたことを記録する */
export function trackDiagnosisCompleted() {
  sendVirtualPageview('/diagnosis/completed');
}
