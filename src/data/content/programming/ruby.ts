import type { LineContent } from '../../../types/learning';

// PR10 Ruby 優雅物件線
export const content: LineContent = {
  symbols: [
    {
      id: 'ruby-block',
      lineId: 'ruby',
      symbol: 'do |x| ... end',
      altSymbols: ['{ |x| ... }'],
      unicode: 'U+007C',
      renderMode: 'code',
      nameZh: '區塊參數豎線（Block Parameters）',
      nameEn: 'Ruby Block Parameters',
      spokenZh: '直豎線包住傳入程式碼區塊的區域參數 x',
      spokenEn: 'block parameter x',
      level: 'L1',
      category: 'Ruby 區塊與符號',
      summary: '繼承 Smalltalk 區塊理念：大括號或 do...end 包住匿名區塊，兩條豎線 |x| 宣告接收的每個元素。',
      explanation:
        '後來 Rust 的閉包語法 |x| x + 1 正是直接借用了 Ruby 的豎線參數造型！',
      example: {
        expr: 'nums.select { |n| n.even? }.map { |n| n * 2 }',
        renderMode: 'code',
        readingZh: '挑出所有偶數 n，再把每個 n 乘以 2。',
      },
    },
    {
      id: 'ruby-symbol',
      lineId: 'ruby',
      symbol: ':symbol',
      unicode: 'U+003A',
      renderMode: 'code',
      nameZh: '冒號符號（Immutable Symbol）',
      nameEn: 'Ruby Symbol Literal',
      spokenZh: '不可變、記憶體共享的輕量識別符號（常作雜湊鍵名）',
      spokenEn: 'symbol literal',
      level: 'L1',
      category: 'Ruby 區塊與符號',
      summary: '像 Lisp 的引用符號一樣：冒號開頭的 :status 全域只存一份，比對速度遠快於每次新建字串 "status"。',
      explanation:
        '現代 Ruby 雜湊（Hash）寫法 { name: "Ada", role: :admin } 中，鍵名後的冒號就是把鍵簡寫成 Symbol！',
      example: {
        expr: 'user = { name: "Matz", status: :active }',
        renderMode: 'code',
        readingZh: '建立雜湊物件，鍵為符號 :name 與 :status，其中狀態值也是不可變符號 :active。',
      },
    },
    {
      id: 'ruby-spaceship',
      lineId: 'ruby',
      symbol: '<=> / =~',
      unicode: 'U+003C U+003D U+003E',
      renderMode: 'code',
      nameZh: '太空船比較（<=>）與正規比對（=~）',
      nameEn: 'Spaceship Operator & Regex Match',
      spokenZh: '三路比較（回傳 -1 / 0 / 1）；正規表達式匹配位置（=~）',
      spokenEn: 'spaceship compare / regex match',
      level: 'L2',
      category: 'Ruby 特色運算子',
      summary: '<=> 一次回傳小於(-1)、等於(0)或大於(+1)（C++20 與 PHP 後來也引進了！）；=~ 承襲自 Perl 做快速正規匹配。',
      explanation:
        '在 Ruby 類別裡只要實作一個 <=> 方法並混入 Comparable，就會自動免費獲得 <、<=、==、>=、> 與 between? 全部比較方法！',
      example: {
        expr: '5 <=> 10        # => -1\n"ruby" =~ /by/  # => 2 (匹配起始索引)',
        renderMode: 'code',
        readingZh: '5 小於 10 回傳 -1；字串 "ruby" 符合 /by/ 且從索引 2 開始匹配。',
      },
    },
    {
      id: 'ruby-pred-bang',
      lineId: 'ruby',
      symbol: 'empty? / save!',
      unicode: 'U+003F / U+0021',
      renderMode: 'code',
      nameZh: '語意尾碼慣例（? 布林提問 / ! 危險操作）',
      nameEn: 'Predicate (?) & Bang (!) Method Suffixes',
      spokenZh: '問號結尾必回傳布林真假；驚嘆號結尾提醒會就地修改或拋出例外',
      spokenEn: 'predicate method / bang method',
      level: 'L1',
      category: 'Ruby 特色運算子',
      summary: 'Ruby 允許方法名稱以 ? 或 ! 結尾，光看名字就立刻讀懂行為與副作用！',
      explanation:
        '例如 arr.sort 回傳排序後的新陣列，而 arr.sort! 會直接就地改寫原本陣列；Rails 的 user.save 失敗回 false，而 user.save! 失敗直接拋出例外。',
      example: {
        expr: 'items.empty?  # 問號：回傳 true / false\ntext.strip!   # 驚嘆號：就地修改原字串',
        renderMode: 'code',
        readingZh: 'empty? 詢問清單是否為空；strip! 直接就地移除原字串頭尾空白。',
      },
    },
  ],
  patterns: [
    {
      id: 'pat-pr18-1',
      lineId: 'ruby',
      level: 'L1',
      category: 'Ruby 區塊與符號慣用語',
      title: '讀懂 Ruby 鍊式集合處理',
      expr: 'users.reject { |u| u[:role] == :guest }.sort_by { |u| u[:score] }',
      renderMode: 'code',
      readingZh: '排除角色為 :guest 符號的使用者，再依 :score 欄位由小到大排序。',
      tokens: [
        { part: '{ |u| ... }', role: '區塊與參數', meaning: '把每個使用者物件傳給區塊參數 u' },
        { part: ':role / :guest', role: '不可變符號', meaning: '記憶體共享的輕量識別符' },
      ],
      tip: 'Ruby 讀起來刻意接近英文句子：users reject where role is guest, sort by score！',
    },
  ],
};
