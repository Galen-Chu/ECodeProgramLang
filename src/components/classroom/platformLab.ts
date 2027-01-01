import type { PlatformId } from '../../types/learning';

/** 每個月台在教室裡使用的實驗室；漏掉任何一個月台會無法通過型別檢查 */
export const PLATFORM_LAB: Record<PlatformId, 'truth-table' | 'regex' | 'confusable-duel'> = {
  logic: 'truth-table',
  math: 'confusable-duel',
  programming: 'regex',
  markup: 'regex',
  semiformal: 'confusable-duel',
  conlang: 'confusable-duel',
};

export const LAB_LABEL = {
  'truth-table': '真值表實驗室',
  regex: 'Regex 測試器',
  'confusable-duel': '易混淆對決',
};
