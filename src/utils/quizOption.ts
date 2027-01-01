/** 寬螢幕在選項左上角顯示數字鍵提示；用偽元素，選項的文字內容不變 */
export const KEY_HINT =
  'relative sm:before:absolute sm:before:top-1.5 sm:before:left-2.5 sm:before:text-[11px] sm:before:font-bold sm:before:text-slate-500 sm:before:content-[attr(data-key)]';

/** 選項外框：作答前可點；作答後標出正確答案與選錯的那一個 */
export function optionStyle(answered: boolean, isRight: boolean, isPicked: boolean): string {
  if (!answered) return 'border-slate-200 bg-white hover:border-slate-400 hover:bg-slate-50';
  if (isRight) return 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500';
  if (isPicked) return 'border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-500';
  return 'border-slate-200 bg-slate-100';
}
