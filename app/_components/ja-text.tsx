import { Fragment } from 'react';

/**
 * 英語と漢字・カタカナがくっついた言葉（例：「be動詞」「ing 形」）を、
 * 途中で折り返さないようにして表示する。
 *
 * 日本語の文では、英字と漢字のさかい目でも改行されてしまう（「be / 動詞」）。
 * そこで、英単語とその直後の漢字・カタカナをひとまとまりにして、改行させない。
 * 英単語そのものは、もともと途中で改行されない。
 */
const KEEP_TOGETHER = /([A-Za-z][A-Za-z'’]* ?[一-龯々ァ-ヴー]+)/;

export default function JaText({ text }: { text: string }) {
  const parts = text.split(KEEP_TOGETHER);
  return (
    <>
      {parts.map((part, i) =>
        // split に () を使っているので、奇数番目がくっつけたい言葉になる
        i % 2 === 1 ? (
          <span key={i} className="whitespace-nowrap">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
