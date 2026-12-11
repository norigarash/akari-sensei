// あかり先生のせりふに出てくる「くっつけておきたい言葉」を
// 途中で折り返さないようにする小さな部品。
// 例: 「be動詞」が「be / 動詞」と分かれないようにする。
const NO_WRAP_TERMS = [
  'be動詞',
  'ing 形',
  'AI家庭教師',
  'あかり先生',
  '一緒にがんばろう！',
];

export default function JaText({ text }: { text: string }) {
  const pattern = new RegExp(
    `(${NO_WRAP_TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join(
      '|',
    )})`,
    'g',
  );
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, i) =>
        NO_WRAP_TERMS.includes(part) ? (
          <span key={i} style={{ whiteSpace: 'nowrap' }}>
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}
