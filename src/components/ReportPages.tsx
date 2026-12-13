import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { compactMoney, savedForOptions, serviceLabels, tenureDays, wishCustomLabel, wishOptions, type ReportData } from '../data/report';
import { Count } from './Count';
import { Icon } from './Icons';
import type { SceneKind } from './Scene';

export type ChapterId =
  | 'cover' | 'first-call' | 'trigger' | 'customers' | 'birthdays' | 'errands'
  | 'reviews' | 'preparation' | 'results' | 'time' | 'late-night' | 'keywords' | 'wish';

export type Route = {
  id: ChapterId;
  title: string;
  chapter: string | null;
  scene: SceneKind;
  background: string;
  transition: string;
};

const COAST = { scene: 'coast' as SceneKind, background: '#526595' };
const VOYAGE = { scene: 'voyage' as SceneKind, background: '#626ca4' };
const NIGHT = { scene: 'night' as SceneKind, background: '#233659' };

const base: Route[] = [
  { id: 'cover', title: '年度序章', chapter: null, transition: 'dissolve', ...COAST },
  { id: 'first-call', title: '第一次呼叫', chapter: '01', transition: 'dissolve', ...COAST },
  { id: 'trigger', title: '馬上動起來', chapter: '02', transition: 'dissolve', ...COAST },
  { id: 'customers', title: '服務過的人', chapter: '03', transition: 'depth', ...VOYAGE },
  { id: 'birthdays', title: '記得的小事', chapter: '04', transition: 'dissolve', ...VOYAGE },
  { id: 'errands', title: '那些瑣碎，都有回應', chapter: '05', transition: 'depth', ...VOYAGE },
  { id: 'reviews', title: '重新看清保障', chapter: '06', transition: 'dissolve', ...NIGHT },
  { id: 'preparation', title: '向前一步的準備', chapter: '07', transition: 'dissolve', ...NIGHT },
  { id: 'results', title: '年度成果', chapter: null, transition: 'dissolve', ...NIGHT },
  { id: 'time', title: '替你騰出的時間', chapter: '08', transition: 'depth', ...NIGHT },
  { id: 'late-night', title: '那個很晚的晚上', chapter: '09', transition: 'dissolve', ...NIGHT },
  { id: 'keywords', title: '年度關鍵詞', chapter: '10', transition: 'depth', ...VOYAGE },
  { id: 'wish', title: '下一次，一起動起來', chapter: '11', transition: 'dissolve', ...NIGHT },
];

/** 年度成果為可選加頁：有可靠業績資料時，排在「向前一步的準備」之後。 */
export function buildRoutes(showResults: boolean): Route[] {
  return showResults ? base : base.filter(route => route.id !== 'results');
}

type Props = {
  data: ReportData;
  reduced: boolean;
  index: number;
  id: ChapterId;
  chapter: string | null;
  isLast: boolean;
  start: () => void;
  restart: () => void;
  next: () => void;
  edit: () => void;
  download: () => void;
  downloading: boolean;
};

function Eyebrow({ chapter }: { chapter: string | null }) {
  return chapter ? <p className="chapter-eyebrow reveal" aria-hidden="true">{chapter}</p> : null;
}

function Metric({ value, unit, reduced, decimals = 0 }: { value: number; unit: string; reduced: boolean; decimals?: number }) {
  return <div className="hero-metric reveal"><Count value={value} decimals={decimals} reduced={reduced} /><span className="metric-unit">{unit}</span></div>;
}

const monthDay = (iso: string) => {
  const d = new Date(iso + 'T00:00:00Z');
  return `${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日`;
};

function Cover({ data, start, edit }: Props) {
  return <div className="cover-copy story-copy">
    <p className="cover-year reveal">{data.year}</p>
    <h1 className="reveal">從第一次呼叫，<br />到一年的服務足跡</h1>
    <p className="cover-subtitle reveal">你的年度服務足跡</p>
    <p className="cover-letter reveal">致 每一位把工作交到這裏的 Agent<br />這一年，需求被接住，事情被推進。</p>
    <div className="cover-actions reveal"><button className="primary-button" onClick={start}>開啟我的年度</button><button className="text-button" onClick={edit}>編輯我的資料</button></div>
  </div>;
}

function FirstCall({ data, reduced, chapter, next }: Props) {
  const d = new Date(data.groupCreatedDay + 'T00:00:00Z');
  return <div className="story-copy first-call-copy">
    <Eyebrow chapter={chapter} />
    <p className="story-intro reveal">還記得，第一次呼叫 Cyber 嗎？</p>
    <h1 className="date-heading reveal">{d.getUTCFullYear()} 年 {d.getUTCMonth() + 1} 月 {d.getUTCDate()} 日</h1>
    <p className="story-line reveal">我們在這裏，開始一起工作。</p>
    <p className="story-body reveal">到今天，已經同行</p>
    <Metric value={tenureDays(data)} unit="天" reduced={reduced} />
    <p className="story-body reveal">一起看看，這段日子留下了甚麼。</p>
    <button className="butterfly-button reveal" onClick={next} aria-label="點擊蝴蝶，開啟下一頁"><Icon name="butterfly" /></button>
    <p className="data-note reveal">日期為群組建立日；天數計算至 {data.year} 年 12 月 31 日。</p>
  </div>;
}

function Trigger({ data, reduced, chapter }: Props) {
  const quote = '需求指令已收到，馬上動起來';
  return <div className="story-copy trigger-copy">
    <Eyebrow chapter={chapter} />
    <p className="chat-bubble reveal" aria-label={`群組回覆：${quote}`}>
      <span aria-hidden="true">{Array.from(quote).map((char, i) => <span key={i} className="char" style={{ '--i': i } as React.CSSProperties}>{char}</span>)}</span>
      <span className="chat-robot" aria-hidden="true">🤖</span>
      <span className="chat-check" aria-hidden="true">✓</span>
    </p>
    <p className="story-line reveal">這句熟悉的回覆，<br />今年在我們的對話裏出現了</p>
    <Metric value={data.triggerCount} unit="次" reduced={reduced} />
    <p className="story-body reveal">每一句「動起來」，<br />都是 Cyber 開始替你把事情往前推的一刻。</p>
    <p className="data-note reveal">次數按群組內的訊息紀錄計算。</p>
  </div>;
}

function Customers({ data, reduced, chapter }: Props) {
  return <div className="story-copy customers-copy">
    <Eyebrow chapter={chapter} />
    <p className="story-intro reveal">一個群組，連接著許多份信任。</p>
    <p className="story-line reveal">今年，我們協助你跟進了</p>
    <Metric value={data.customers} unit="位客戶" reduced={reduced} />
    <p className="story-body reveal">從一次查詢，到一項申請，<br />每個名字背後，都有需要認真處理的事。</p>
    <p className="data-note reveal">客戶數使用去重後的人數。</p>
  </div>;
}

function Birthdays({ data, reduced, chapter }: Props) {
  return <div className="story-copy birthdays-copy">
    <Eyebrow chapter={chapter} />
    <p className="story-intro reveal">有些重要的日子，值得被記得。</p>
    <p className="story-line reveal">今年，Cyber 為你整理了</p>
    <Metric value={data.birthdayReminders} unit="次客戶生日提醒" reduced={reduced} />
    <p className="story-body reveal">把日子記好，<br />讓你的一句祝福，來得剛剛好。</p>
    {data.birthdayMessages > 0 && <p className="story-body quiet reveal">並準備了 <em>{data.birthdayMessages}</em> 份祝福文案。</p>}
    <p className="data-note reveal">依實際發送的生日提醒紀錄統計。</p>
  </div>;
}

function Errands({ data, reduced, chapter }: Props) {
  return <div className="story-copy errands-copy">
    <Eyebrow chapter={chapter} />
    <p className="story-intro reveal">你的工作，有很多種「幫我看看」。</p>
    <p className="story-line reveal">查資料、改保單、追補件、跟續保……</p>
    <p className="story-body reveal">今年，我們一起處理了</p>
    <Metric value={data.servicesDone} unit="件事" reduced={reduced} />
    <div className="service-grid reveal">{serviceLabels.map((label, i) => <div className="service-tile" key={label}><strong>{data.serviceBreakdown[i]}</strong><span>{label}</span></div>)}</div>
    <p className="story-body reveal">你交代的每一件小事，<br />都是客戶服務的一部分。</p>
    <p className="data-note reveal">四類為代表服務，數字依已完成紀錄統計。</p>
  </div>;
}

function Reviews({ data, reduced, chapter }: Props) {
  return <div className="story-copy reviews-copy">
    <Eyebrow chapter={chapter} />
    <p className="story-intro reveal">有些服務，從重新看一遍開始。</p>
    <p className="story-line reveal">今年，我們協助完成了</p>
    <div className="prep-list reveal">
      <div className="prep-row"><Count value={data.policyReviews} reduced={reduced} /><span>份保單重溫</span></div>
      <div className="prep-row"><Count value={data.policyDocs} reduced={reduced} /><span>份保單資料整理</span></div>
    </div>
    <p className="story-body reveal">把分散的資訊整理好，<br />讓你與客戶的下一次對話，更有準備。</p>
    <p className="data-note reveal">依實際交付的保單重溫和資料整理紀錄統計。</p>
  </div>;
}

function Preparation({ data, reduced, chapter }: Props) {
  return <div className="story-copy prep-copy">
    <Eyebrow chapter={chapter} />
    <p className="story-intro reveal">每一次專業對話背後，<br />都有提前做好的準備。</p>
    <div className="prep-list reveal">
      <div className="prep-row"><Count value={data.proposals} reduced={reduced} /><span>份計劃書及報告</span></div>
      <div className="prep-row"><Count value={data.qaCount} reduced={reduced} /><span>次產品知識問答</span></div>
      <div className="prep-row"><Count value={data.underwriting} reduced={reduced} /><span>次核保資料整理及個案支援</span></div>
    </div>
    <p className="story-body reveal">Cyber 把資料和文件備好，<br />陪你走到下一次與客戶見面的時刻。</p>
    <p className="data-note reveal">數字依實際交付及對話紀錄統計。</p>
  </div>;
}

function Results({ data, reduced }: Props) {
  const premium = compactMoney(data.newPremium);
  return <div className="story-copy results-copy">
    <p className="story-intro reveal">這一年，你的努力留下了成果。</p>
    <div className="prep-list reveal">
      <div className="prep-row"><Count value={data.newOrders} reduced={reduced} /><span>份新保單</span></div>
      <div className="prep-row"><Count value={premium.number} decimals={premium.number % 1 ? 1 : 0} reduced={reduced} /><span>{premium.unit} · 已生效新單保費</span></div>
    </div>
    <p className="story-body reveal">從最初的構思，到最後的落實，<br />恭喜你，走過了這些重要時刻。</p>
    <p className="data-note reveal">保費為已生效新單保費，口徑以公司確認為準，不代表佣金或 PC。</p>
  </div>;
}

function TimeSaved({ data, reduced, chapter }: Props) {
  const [picked, setPicked] = useState('');
  return <div className="story-copy time-copy">
    <Eyebrow chapter={chapter} />
    <p className="story-intro reveal">你的時間，值得留給重要的人和事。</p>
    <p className="story-line reveal">整理文件、查找資料、追蹤進度……</p>
    <p className="story-body reveal">今年，Cyber 估算為你節省了</p>
    <Metric value={data.hoursSaved} unit="小時" reduced={reduced} />
    <p className="story-line reveal">這些時間，你最想留給誰？</p>
    <div className="choice-row reveal" role="group" aria-label="這些時間想留給誰">{savedForOptions.map(option => <button key={option} className="chip" aria-pressed={picked === option} onClick={() => setPicked(option)}>{option}</button>)}</div>
    {picked && <p className="choice-reply" role="status">這些時間，留給{picked}。</p>}
    <p className="data-note reveal">按各類服務的標準處理時間估算，並非實際工時紀錄。</p>
  </div>;
}

function LateNight({ data, chapter }: Props) {
  return <div className="story-copy memory-copy late-copy">
    <Eyebrow chapter={chapter} />
    <p className="story-intro reveal">今年，有一次，我們聊到了</p>
    <p className="memory-time reveal">{data.lateTime}</p>
    <p className="memory-date reveal">{monthDay(data.lateDate)}</p>
    <p className="story-line reveal">那天，你正在跟進<br />{data.lateTopic}。</p>
    <p className="story-body reveal">回頭看，這一年留下的，<br />除了數字，還有你認真工作的模樣。</p>
    <p className="data-note reveal">日期、時間及主題取自當次真實對話，並非系統行為追蹤。</p>
  </div>;
}

function Keywords({ data, chapter }: Props) {
  const [active, setActive] = useState('');
  const { list, weight } = useMemo(() => {
    const counts = data.keywords.map(k => k.count);
    const max = Math.max(...counts, 1);
    const min = Math.min(...counts);
    return {
      list: data.keywords,
      weight: (count: number) => (max === min ? .5 : (count - min) / (max - min)),
    };
  }, [data.keywords]);
  const current = list.find(k => k.word === active);
  const topThree = [...list].sort((a, b) => b.count - a.count).slice(0, 3).map(k => k.word);
  return <div className="story-copy keywords-copy">
    <Eyebrow chapter={chapter} />
    <p className="story-intro reveal">如果把這一年的對話，<br />濃縮成 {list.length} 個關鍵詞……</p>
    <p className="story-line reveal">你的服務足跡，會是這個模樣。</p>
    <div className="keyword-cloud reveal" role="group" aria-label="年度關鍵詞">{list.map((k, i) => <button key={k.word} className={`keyword ${topThree.includes(k.word) ? 'top' : ''}`} style={{ '--w': weight(k.count), '--i': topThree.indexOf(k.word) } as React.CSSProperties} aria-pressed={active === k.word} onClick={() => setActive(k.word)}>{k.word}</button>)}</div>
    <p className="keyword-reply" role="status">{current ? `今年提及 ${current.count} 次` : '點選任何一個詞，看看它出現了多少次。'}</p>
    <p className="data-note reveal">展示本人問詢最多的 {list.length} 個關鍵詞，最大的三個會依次亮起。</p>
  </div>;
}

function Wish({ data, chapter, download, downloading, restart }: Props) {
  const [choice, setChoice] = useState('');
  const [custom, setCustom] = useState(false);
  const [own, setOwn] = useState('');
  const received = Boolean(choice) || (custom && own.trim().length > 0);
  return <div className="story-copy wish-copy">
    <Eyebrow chapter={chapter} />
    <h1 className="wish-heading reveal">今年，謝謝你每一次<br />呼叫 Cyber。</h1>
    <p className="story-line reveal">明年，你希望我們再替你做好哪一件事？</p>
    <div className="wish-row reveal" role="group" aria-label="明年的期待">
      {wishOptions.map(option => <button key={option} className="chip" aria-pressed={choice === option} onClick={() => { setChoice(option); setCustom(false); }}>{option}</button>)}
      <button className="chip" aria-pressed={custom} onClick={() => { setCustom(value => !value); setChoice(''); }}>{wishCustomLabel}</button>
    </div>
    {custom && <input className="wish-input" maxLength={40} placeholder="寫下你的想法…" value={own} onChange={e => setOwn(e.target.value)} aria-label="我的想法" />}
    {received && <p className="wish-reply" role="status">你的期待，Cyber 收到了。<br />新的一年，繼續一起動起來。</p>}
    <div className="final-actions reveal">
      <button className="primary-button" disabled={downloading} onClick={download}>{downloading ? '正在製作卡片…' : '分享我的服務足跡'}</button>
      <button className="text-button" onClick={restart}>再看一次</button>
    </div>
    <p className="data-note reveal">{data.name}，各項數字分別計算，未經系統核實。</p>
  </div>;
}

const components: Record<ChapterId, (props: Props) => JSX.Element> = {
  cover: Cover,
  'first-call': FirstCall,
  trigger: Trigger,
  customers: Customers,
  birthdays: Birthdays,
  errands: Errands,
  reviews: Reviews,
  preparation: Preparation,
  results: Results,
  time: TimeSaved,
  'late-night': LateNight,
  keywords: Keywords,
  wish: Wish,
};

export function ReportPage(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const Component = components[props.id];
  useEffect(() => {
    if (props.reduced) return;
    const ctx = gsap.context(() => { gsap.from('.reveal', { opacity: 0, y: 18, duration: 1.1, delay: .12, stagger: .12, ease: 'power3.out', clearProps: 'opacity,transform' }); }, ref);
    return () => ctx.revert();
  }, [props.index, props.reduced]);
  return <div className="page-content" ref={ref}><Component {...props} /></div>;
}
