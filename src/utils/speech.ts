export function speakText(text: string, lang: 'zh-TW' | 'en-US' = 'zh-TW') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = lang === 'en-US' ? 0.95 : 1.0;
    window.speechSynthesis.speak(utter);
  } catch {
    // Gracefully ignore speech errors in unsupported browsers
  }
}

export function speakSymbolReading(spokenZh: string, spokenEn: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const cleanZh = spokenZh.split('（')[0].split('、')[0].trim();
    const cleanEn = spokenEn.split('/')[0].split('(')[0].trim();

    const zhUtter = new SpeechSynthesisUtterance(cleanZh);
    zhUtter.lang = 'zh-TW';
    zhUtter.rate = 1.0;

    const enUtter = new SpeechSynthesisUtterance(cleanEn);
    enUtter.lang = 'en-US';
    enUtter.rate = 0.92;

    window.speechSynthesis.speak(zhUtter);
    window.speechSynthesis.speak(enUtter);
  } catch {
    // Ignore
  }
}
