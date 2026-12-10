/**
 * 学習の「段階（ゲート）」と、単元ごとのワンポイント。
 *
 * ゲートは教科ごとに4つ。前から順にクリアして進む。
 * units に入っている単元を、精密診断で全部「得意」にするとクリアになる。
 * units が空のゲート（まだ問題がない段階）は、生徒が自分でチェックしてクリアにする。
 */
import type {
  EnglishUnit,
  MathUnit,
  Subject,
} from '@/data/free-diagnosis-questions';

export interface LearningGate {
  /** ゲートのID（例：'math-1'） */
  id: string;
  subject: Subject;
  /** ゲートの名前 */
  title: string;
  /** このゲートに入る単元（精密診断で判定する） */
  units: readonly (MathUnit | EnglishUnit)[];
  /** どんな段階かの説明（あかり先生の言い方） */
  description: string;
}

export const LEARNING_GATES: readonly LearningGate[] = [
  // ===== 数学 =====
  {
    id: 'math-1',
    subject: 'math',
    title: '計算の基礎',
    units: ['正負の数', '文字式', '一次方程式', '連立方程式'],
    description:
      'まずは計算の土台づくり！ここが固まると、ほかの単元がぐっと楽になるよ。',
  },
  {
    id: 'math-2',
    subject: 'math',
    title: '関数',
    units: ['比例・反比例', '一次関数'],
    description:
      'グラフと式をつなげて考える段階だよ。入試でもよく出るから大事にしようね。',
  },
  {
    id: 'math-3',
    subject: 'math',
    title: '図形・証明',
    units: [],
    description:
      '合同や相似、証明の書き方を練習する段階。順番に理由を書くのがコツだよ。',
  },
  {
    id: 'math-4',
    subject: 'math',
    title: '過去問で合格ライン',
    units: [],
    description:
      '志望校の過去問で、合格ラインをこえたらゴール！ここまで来たら自信を持ってね。',
  },

  // ===== 英語 =====
  {
    id: 'english-1',
    subject: 'english',
    title: '文の基本',
    units: ['be動詞', '一般動詞', '三単現'],
    description:
      '英語の文の形をしっかり身につける段階だよ。ここが全部の土台になるの。',
  },
  {
    id: 'english-2',
    subject: 'english',
    title: '時制（過去形・進行形）',
    units: ['過去形', '進行形'],
    description:
      '「いつのことか」を正しく言い分ける段階。動詞の形の変わり方がポイントだよ。',
  },
  {
    id: 'english-3',
    subject: 'english',
    title: '長文読解',
    units: [],
    description:
      '長い文章を読んで、内容をつかむ段階。分からない単語があっても、あわてないでね。',
  },
  {
    id: 'english-4',
    subject: 'english',
    title: '過去問で合格ライン',
    units: [],
    description:
      '志望校の過去問で、合格ラインをこえたらゴール！ここまで来たら自信を持ってね。',
  },
];

/** 単元ごとの、あかり先生のワンポイント（学習プランに出す） */
export const UNIT_TIPS: Record<MathUnit | EnglishUnit, string> = {
  正負の数:
    'ひく負の数は、たす正の数に変身！符号を先に決めてから計算しようね。',
  文字式:
    'かっこの外の数は、中のみんなに配ってあげてね。マイナスも一緒にだよ。',
  一次方程式:
    '移項したら符号チェンジ！最後に答えを式に入れて確かめると安心だよ。',
  連立方程式:
    'どっちの文字を消すか決めてから計算しよう。答えは両方の式で確かめてね。',
  一次関数:
    '変化の割合は「x が 1 増えたときの y の増え方」。増加量とまぜないでね。',
  '比例・反比例': 'y = ax と y = a/x、グラフの形をセットで覚えちゃおう。',
  be動詞: '主語に合わせて am / is / are を選ぼう。2人以上なら are だよ。',
  一般動詞:
    '一般動詞の否定文・疑問文は do / does におまかせ。be動詞とはいっしょに使わないよ。',
  三単現:
    '主語が he / she / 1人の名前なら、動詞に s。ch や sh で終わるなら es だよ。',
  過去形:
    'yesterday や last ～ を見たら過去形のサイン。不規則動詞は表で覚えちゃおう。',
  進行形:
    '「今〜している」は be動詞 + ing。run → running みたいに、文字を重ねる動詞に注意！',
};
