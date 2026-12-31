/** 簡譜的底線（U+0332）與八度點（U+0307 上、U+0323 下）；程式字型沒有這些組合字，會被畫在數字旁邊 */
const JIANPU_NOTE = /([0-7][\u0332\u0307\u0323]+)/;
const count = (text: string, mark: string) => text.split(mark).length - 1;

/** IPA 的字母＋附加符號（如 n̩、t͡s）：整組換成有這些字形的字型，記號才會落在正確位置 */
const COMBINED_LETTER = /(\p{L}[\u0300-\u036f]+(?:(?<=[\u035c\u0361])\p{L}[\u0300-\u036f]*)?)/u;

function LetterText({ value }: { value: string }) {
  if (!COMBINED_LETTER.test(value)) return value;
  return value.split(COMBINED_LETTER).map((part, i) =>
    i % 2 === 0 ? part : (
      <span key={i} className="font-ipa">
        {part}
      </span>
    ),
  );
}

/** 顯示純文字；遇到簡譜音符時，用 CSS 把底線與八度點畫在數字的正上、正下方。spoken 會另附報讀文字，讓只差加點或底線的選項聽得出不同 */
export function NotationText({ value, spoken = false }: { value: string; spoken?: boolean }) {
  if (!JIANPU_NOTE.test(value)) return <LetterText value={value} />;
  return value.split(JIANPU_NOTE).map((part, i) => {
    if (i % 2 === 0) return <LetterText key={i} value={part} />;
    const above = count(part, '\u0307');
    const below = count(part, '\u0323');
    const lines = count(part, '\u0332');
    return (
      <span key={i} data-note={part} className="relative inline-block">
        {part[0]}
        {spoken && (
          <span className="sr-only">
            {above > 0 && `上${above}點`}
            {below > 0 && `下${below}點`}
            {lines > 0 && `底線${lines}條`}
          </span>
        )}
        {above > 0 && (
          <span aria-hidden="true" className="absolute inset-x-0 -top-[0.1em] flex justify-center gap-[0.1em]">
            {Array.from({ length: above }, (_, k) => (
              <span key={k} className="size-[0.16em] rounded-full bg-current" />
            ))}
          </span>
        )}
        {(lines > 0 || below > 0) && (
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-[calc(50%+0.52em)] flex flex-col items-center gap-[0.1em]"
          >
            {Array.from({ length: lines }, (_, k) => (
              <span key={k} className="h-[0.08em] w-full bg-current" />
            ))}
            {below > 0 && (
              <span className="flex gap-[0.1em]">
                {Array.from({ length: below }, (_, k) => (
                  <span key={k} className="size-[0.16em] rounded-full bg-current" />
                ))}
              </span>
            )}
          </span>
        )}
      </span>
    );
  });
}
