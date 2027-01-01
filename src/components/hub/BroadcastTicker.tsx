const BROADCAST_MESSAGES = [
  '📢 車站廣播：分清邏輯 ⊢（語法可證明）與 ⊨（模型語意蘊涵），就看懂完備性定理！',
  '📢 演化樹小知識：1957 年 Fortran 發明了 ** 次方；1969 年 B 語言發明了 ++ 與 += 前身；2026 年 Rattle 把系統程式與形式證明重新合流！',
  '📢 4番線導覽：HTML/XML、CSS、XPath、URL、YAML 與 Cron 是非圖靈完備的領域形式語言，專攻結構、樣式、查詢與定址！',
  '📢 硬體警示：在 Verilog (PR02) 裡 <= 不是小於等於，而是時脈邊緣同步更新的非阻塞賦值！',
  '📢 點擊上方「語言演化館」可一次看懂非形式自然語言與形式語言的演化光譜與歷史譜系！',
];

/** 頁尾跑馬燈；內容重複一次讓動畫首尾相接 */
export function BroadcastTicker() {
  return (
    <div
      role="region"
      aria-label="車站廣播"
      tabIndex={0}
      className="fixed right-0 bottom-0 left-0 z-20 overflow-hidden border-t border-slate-200 motion-reduce:overflow-x-auto bg-panel py-2 text-xs font-medium text-slate-200"
    >
      <div className="animate-marquee">
        {[...BROADCAST_MESSAGES, ...BROADCAST_MESSAGES].map((msg, i) => (
          <span
            key={i}
            aria-hidden={i >= BROADCAST_MESSAGES.length}
            className={`mx-8 inline-block ${i >= BROADCAST_MESSAGES.length ? 'motion-reduce:hidden' : ''}`}
          >
            {msg}
          </span>
        ))}
      </div>
    </div>
  );
}
