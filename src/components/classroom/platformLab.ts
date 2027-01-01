import type { PlatformId } from '../../types/learning';

export type ClassroomLab = 'truth-table' | 'regex' | 'confusable-duel';

/** 每個月台在教室裡使用的實驗室，第一個是預設；漏掉任何一個月台會無法通過型別檢查 */
export const PLATFORM_LABS: Record<PlatformId, [ClassroomLab, ...ClassroomLab[]]> = {
  logic: ['truth-table', 'confusable-duel'],
  math: ['confusable-duel'],
  programming: ['confusable-duel', 'regex'],
  markup: ['confusable-duel', 'regex'],
  semiformal: ['confusable-duel'],
  conlang: ['confusable-duel'],
};

export const LAB_LABEL: Record<ClassroomLab, string> = {
  'truth-table': '真值表產生器',
  regex: 'Regex 測試器',
  'confusable-duel': '易混淆對決',
};
