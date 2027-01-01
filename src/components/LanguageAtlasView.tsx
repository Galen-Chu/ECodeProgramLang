import type { AtlasTab } from '../utils/routes';
import {
  ArrowRight,
  Columns2,
  Compass,
  GitBranch,
  Globe2,
  Landmark,
  Layers,
  Sparkles,
  TrainFront,
} from 'lucide-react';
import { LINES } from '../data';
import { ACCENT_STYLES } from '../utils/accent';
import { CodeComparisonPanel } from './CodeComparisonPanel';
import { EvolutionTreePanel } from './EvolutionTreePanel';

interface LanguageAtlasViewProps {
  tab: AtlasTab;
  onTabChange: (tab: AtlasTab) => void;
  topic?: string;
  onTopicChange: (topic: string) => void;
  onBackToHub: () => void;
  onSelectLine: (lineId: string) => void;
}

const SPECTRUM_LAYERS = [
  {
    level: '層級 1',
    title: '非形式語言（自然語言）',
    en: 'Natural Languages',
    examples: '華語、台語、客語、台灣南島語、日語、英語、拉丁語',
    status: '母體與終極元語言（Metalanguage）',
    statusStyle: 'bg-slate-200 text-slate-700',
    desc: '人類社群數千年自然演化而成，允許隱喻、歧義與語境補完。所有形式語言的規格書，最終仍須靠自然語言來解釋。',
    axes: [
      '語系演化樹（發生學）：漢藏、南島、印歐、日本—琉球、朝鮮、南亞等語系',
      '語言類型學（語法範式）：孤立語 / 黏著語 / 屈折語；語序 SVO / SOV / VSO',
      '文字書寫系統（符號載體）：表意漢字、音節假名、Abjad、Abugida、全音素字母與韓文特徵文字',
    ],
  },
  {
    level: '層級 2',
    title: '半形式／領域記譜系統（已上線 5番線！）',
    en: 'Semi-Formal Specialized Notations',
    examples: '西洋五線譜、化學反應式、盲文點字、摩斯電碼、鐵路號誌、棋譜 PGN、國際音標 (IPA)、拉邦舞譜、簡譜、象棋棋譜',
    status: '★ 已上線（5番線 10 條路線）',
    statusStyle: 'bg-rose-600 text-white',
    desc: '跨語言專業社群為精確記錄聲音、旋律、分子結構、對局與身體運動而建立的記譜體系。分析哲學家古德曼（Nelson Goodman, 1968）特別以五線譜與拉邦舞譜作為「嚴格記譜系統」的哲學典範！',
    axes: [
      '已上線「5番線 半形式與領域記譜月台」：西洋五線譜 → 化學反應式 → 盲文點字 → 摩斯電碼 → 鐵路號誌 → 棋譜代數 → IPA 國際音標 → 拉邦舞譜（附向量幾何 SVG）→ 簡譜 → 象棋中文棋譜',
    ],
  },
  {
    level: '層級 3',
    title: '人工自然語言（Conlangs）',
    en: 'Constructed Human Languages',
    examples: '世界語 (Esperanto)、邏輯語 (Lojban)、道本語 (Toki Pona)',
    status: '★ 已上線（6番線 3 條路線）',
    statusStyle: 'bg-violet-600 text-white',
    desc: '人為設計但供人類口說溝通的語言。其中「邏輯語 Lojban」甚至直接以一階述詞邏輯為文法，是非形式與形式之間最迷人的橋樑！',
    axes: [
      '已上線「6番線 人工自然語言月台」：Esperanto 規則構詞 → Lojban 述詞文法 → Toki Pona 極簡思維',
    ],
  },
  {
    level: '層級 4',
    title: '形式語言家族（SymboLine 目前核心聚焦）',
    en: 'Formal Languages',
    examples: '1番線 哲學邏輯 → 2番線 數學 → 3番線 程式語言 → 4番線 標記／樣式／查詢／定址',
    status: '★ 本站核心主館（1～4 番線）',
    statusStyle: 'bg-indigo-600 text-white',
    desc: '由嚴格字母表、形式文法與精確語意構成，追求零歧義——讓推論可被客觀驗證，並讓符號能直接驅動機器執行。',
    axes: [
      '1番線 哲學邏輯：剝離日常歧義，建立推論與證明規則',
      '2番線 數學語言：抽象結構、集合、分析、機率與張量符號',
      '3番線 程式語言：七大演化系統，將邏輯與數學變成可執行計算',
      '4番線 領域形式語言：非圖靈完備的標記、樣式、樹查詢、定址與設定微語言',
    ],
  },
];

const TIMELINE_STAGES = [
  {
    era: '數十萬年前',
    title: '① 自然口語母體誕生',
    body: '人類透過非形式口語協作、敘事與傳承文化，奠定所有符號意義的最終母體。',
  },
  {
    era: '約西元前 3200 年',
    title: '② 書寫文字系統獨立',
    body: '語音固化成視覺符號，知識得以跨時空累積，也使「口語」與「符號載體」開始分離。',
  },
  {
    era: '前 4 世紀 → 19 世紀',
    title: '③ 哲學邏輯與現代數學分化',
    body: '從亞里斯多德三段論到萊布尼茲與弗雷格，刻意剔除自然語言歧義，提煉出 ∀、∃、⊢、∈、∫ 等形式系統。',
  },
  {
    era: '1936 → 2026 當代合流',
    title: '④ 機器可執行語言＆AI 形式驗證合流',
    body: '丘奇與圖靈開啟可執行計算（1957 Fortran → 現代七大系統）；2026 年 AI 理解自然語言並搭配 Rattle 等形式合約驗證，非形式與形式重新閉環！',
  },
];

export function LanguageAtlasView({
  tab,
  onTabChange: setTab,
  topic,
  onTopicChange,
  onBackToHub,
  onSelectLine,
}: LanguageAtlasViewProps) {
  const markupLines = LINES.filter((l) => l.platformId === 'markup');

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onBackToHub}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                <TrainFront className="h-3.5 w-3.5" />
                返回車站
              </button>
              <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2 py-1 text-xs font-extrabold text-white">
                <Landmark className="h-3.5 w-3.5" />
                ATLAS
              </span>
              <h1 className="text-base font-extrabold text-slate-900 sm:text-lg">
                人類與形式語言演化總覽館
              </h1>
            </div>
          </div>

          <nav className="flex items-center gap-2 overflow-x-auto pb-0.5">
            {[
              { id: 'spectrum' as const, label: '非形式 ↔ 形式演化光譜', icon: Globe2 },
              { id: 'lineage' as const, label: '程式語言七大演化譜系樹', icon: GitBranch },
              { id: 'domain-formal' as const, label: '4番線 標記／查詢／定址盤點', icon: Layers },
              { id: 'compare' as const, label: '跨語言對照表', icon: Columns2 },
            ].map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setTab(t.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        {tab === 'spectrum' && (
          <div className="space-y-6">
            {/* Intro Banner */}
            <section className="rounded-3xl bg-panel p-6 text-white shadow-md sm:p-7">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-glow/10 px-3 py-1 text-xs font-bold text-indigo-200">
                <Compass className="h-3.5 w-3.5" />
                SymboLine 知識定位與未來擴充藍圖
              </div>
              <h2 className="mt-2.5 text-2xl font-extrabold">
                為什麼要先釐清「非形式語言」與「形式語言」的演化關係？
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
                非形式自然語言是人類文明的母體與終極元語言；形式與半形式符號系統則是從中提煉出的精密工具。
                本站現已上線「<strong>1～4 番線形式語言</strong>」、「<strong>5番線 半形式領域記譜（五線譜・化學・棋譜・IPA・拉邦舞譜）</strong>」與「<strong>6番線 人工自然語言（世界語・邏輯語・道本語）</strong>」，並預留架構供未來延伸至
                <strong>自然語系館</strong>！
              </p>
            </section>

            {/* 4-Stage Timeline */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <h3 className="text-base font-extrabold text-slate-900">
                人類符號系統演化的四個歷史轉折
              </h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {TIMELINE_STAGES.map((st) => (
                  <div
                    key={st.title}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="text-[11px] font-extrabold text-indigo-600">
                      {st.era}
                    </div>
                    <div className="mt-1 text-sm font-extrabold text-slate-900">
                      {st.title}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {st.body}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 4-Layer Spectrum */}
            <section className="space-y-4">
              <h3 className="text-base font-extrabold text-slate-900">
                語言系統光譜（從自然有機到公理形式）
              </h3>
              <div className="grid gap-4 lg:grid-cols-2">
                {SPECTRUM_LAYERS.map((layer) => (
                  <article
                    key={layer.level}
                    className={`rounded-2xl border bg-white p-5 shadow-xs ${
                      layer.level === '層級 4'
                        ? 'border-2 border-indigo-400 bg-indigo-50/20'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-extrabold text-white">
                          {layer.level}
                        </span>
                        <h4 className="text-base font-extrabold text-slate-900">
                          {layer.title}
                        </h4>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${layer.statusStyle}`}
                      >
                        {layer.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      {layer.en}・代表：{layer.examples}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                      {layer.desc}
                    </p>
                    <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                      {layer.axes.map((a) => (
                        <li key={a} className="flex items-start gap-1.5">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </section>

            {/* Semiotic Boundary: Reproducible Notation vs Cultural/Ritual Symbols */}
            <section className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/60 via-white to-rose-50/40 p-5 shadow-xs sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-amber-700 px-2 py-0.5 text-[11px] font-extrabold text-white">
                    符號學邊界與延伸專館
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900">
                    文化象徵、古文字與儀式書寫（Emblematic Icons &amp; Scriptology）
                  </h3>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                  🔮 獨立於 5番線之未來文化專館構想
                </span>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                為何 <strong>5番線</strong> 收錄了煉金術原型（作為化學史前身）、元素週期表、五線譜、IPA 與拉邦舞譜，卻<strong>不直接混入宗教圖騰、符咒或秘契印記</strong>？
                關鍵在哲學家古德曼（1968）的「<strong>可再現記譜標準</strong>」：記譜系統具備明確組合文法，讓跨國學習者還原一致的動作、音高或物質守恆；而文化與儀式符號承載的是歷史記憶、認同與隱喻，應以獨立的符號學與文字學視角研究：
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
                  <div className="font-extrabold text-slate-900">
                    宗教與哲學表徵（✝ ☸ ☯ ☪ ✡ ॐ）
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    高度多義的文化圖騰與宇宙觀凝縮；特例是<strong>易經八卦（☰–☷）</strong>具備嚴格二進位組合結構，曾深刻啟發萊布尼茲！
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
                  <div className="font-extrabold text-slate-900">
                    儀式與秘傳書寫（符籙・盧恩・Sigils）
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    道教符籙融合「符頭＋雲篆變體漢字＋符膽」複合構字；北歐盧恩（Runes）原本是古日耳曼實用字母表，是研究文字變形與社群加密的珍貴材料。
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
                  <div className="font-extrabold text-slate-900">
                    給學習者的元符號素養
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    清楚區分「追求零歧義驗證的工具符號（1～5番線）」與「承載文化認同的象徵符號」，破除陌生文字恐懼並建立跨領域拆解力。
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {tab === 'lineage' && (
          <EvolutionTreePanel onSelectLine={onSelectLine} />
        )}

        {tab === 'domain-formal' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-5">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sky-800">
                <Sparkles className="h-4 w-4" />
                為什麼 HTML、CSS、XPath、URL、YAML、Cron 歸在「4番線」而非程式語言演化樹？
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                它們全都是<strong>非圖靈完備的領域特定形式語言（Domain-Specific Formal Languages）</strong>：
                不負責撰寫通用演算法迴圈，而是各自專精於「樹狀結構標記」、「樣式規則」、「文件路徑查詢」、「網路資源定址」與「設定檔／排程微語法」。獨立成 4番線既能忠實呈現計算機科學分類，又能一次學會工程界天天見面的高頻符號！
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {markupLines.map((line) => {
                const accent = ACCENT_STYLES[line.accent];
                return (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => onSelectLine(line.id)}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-sky-400 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-lg px-2 py-0.5 text-xs font-extrabold ${accent.badge}`}
                        >
                          {line.code}
                        </span>
                        <h4 className="text-base font-extrabold text-slate-900">
                          {line.name}
                        </h4>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {line.tagline}
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-sky-700">
                      進入符號教室
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'compare' && (
          <CodeComparisonPanel topic={topic} onTopicChange={onTopicChange} onSelectLine={onSelectLine} />
        )}
      </main>
    </div>
  );
}
