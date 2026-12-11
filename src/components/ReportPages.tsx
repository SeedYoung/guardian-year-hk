import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { annualWord, compactMoney, money, premiumTotal, tenureDays, type ReportData } from '../data/report';
import { AnnualCard } from './AnnualCard';
import { Count } from './Count';
import type { SceneKind } from './Scene';

export const routes: { id: string; title: string; scene: SceneKind; background: string; transition: string }[] = [
  { id: 'cover', title: '年度序章', scene: 'coast', background: '#526595', transition: 'dissolve' },
  { id: 'beginning', title: '還記得初心', scene: 'coast', background: '#526595', transition: 'dissolve' },
  { id: 'families', title: '信任的形狀', scene: 'voyage', background: '#626ca4', transition: 'dissolve' },
  { id: 'protection', title: '守護的份量', scene: 'voyage', background: '#626ca4', transition: 'depth' },
  { id: 'promise', title: '承諾有回音', scene: 'night', background: '#233659', transition: 'dissolve' },
  { id: 'growth', title: '一年的足跡', scene: 'night', background: '#233659', transition: 'dissolve' },
  { id: 'memory', title: '記得的時刻', scene: 'night', background: '#233659', transition: 'dissolve' },
  { id: 'word', title: '你的年度關鍵詞', scene: 'voyage', background: '#626ca4', transition: 'depth' },
  { id: 'final', title: '收藏這一年的光', scene: 'night', background: '#233659', transition: 'dissolve' },
];

type Props = { data: ReportData; reduced: boolean; start: () => void; edit: () => void; download: () => void; downloading: boolean; index: number };

function Metric({ value, unit, reduced, decimals = 0 }: { value: number; unit: string; reduced: boolean; decimals?: number }) {
  return <div className="hero-metric reveal"><Count value={value} decimals={decimals} reduced={reduced} /><span className="metric-unit">{unit}</span></div>;
}

function Cover({ data, start, edit }: Props) {
  return <div className="cover-copy story-copy">
    <p className="cover-year reveal">{data.year}</p>
    <h1 className="reveal">每一份信任<br />都有你的回音</h1>
    <p className="cover-subtitle reveal">你的年度守護報告</p>
    <p className="cover-letter reveal">致 每一位用心守護的你<br />這一年，你讓多少個明天，更安心。</p>
    <div className="cover-actions reveal"><button className="primary-button" onClick={start}>開啟我的年度</button><button className="text-button" onClick={edit}>編輯我的資料</button></div>
  </div>;
}

function Beginning({ data, reduced }: Props) {
  const date = new Date(data.firstDay + 'T00:00:00Z');
  return <div className="story-copy beginning-copy">
    <p className="story-intro reveal">還記得，第一次說「交給我」嗎？</p>
    <h1 className="date-heading reveal">{date.getUTCFullYear()} 年 {date.getUTCMonth() + 1} 月 {date.getUTCDate()} 日</h1>
    <p className="story-line reveal">你帶着初心，走進了這一行。</p>
    <p className="story-body reveal">截至 {data.year} 年末，這是你守護的第</p>
    <Metric value={tenureDays(data)} unit="天" reduced={reduced} />
    <p className="story-body reveal">時間會走遠，<br />願意為人多走一步的你，始終如一。</p>
  </div>;
}

function Families({ data, reduced }: Props) {
  return <div className="story-copy family-copy">
    <p className="story-intro reveal">這一年，信任慢慢有了形狀。</p>
    <h1 className="sr-only">信任的形狀</h1>
    <Metric value={data.families} unit="個家庭" reduced={reduced} />
    <p className="story-line reveal">把明天，放心交給了你。</p>
    <p className="story-body reveal">其中，有 <em>{data.newFamilies}</em> 個家庭第一次與你相遇。<br />每一次被選擇，都是一份珍貴的託付。</p>
  </div>;
}

function Protection({ data, reduced }: Props) {
  const amount = compactMoney(data.coverage);
  return <div className="story-copy protection-copy">
    <p className="story-intro reveal">一份保單，是一個被認真對待的明天。</p>
    <h1 className="story-heading reveal">你讓安心，有了份量。</h1>
    <Metric value={data.policies} unit="份有效保單" reduced={reduced} />
    <p className="story-body reveal">承載着總共 <em>{amount.number.toLocaleString('en-HK', { maximumFractionDigits: 2 })} {amount.unit}</em> 的人壽保障。<br />數字背後，是生活繼續向前的底氣。</p>
    <p className="data-note reveal">口徑：年末有效保單數、有效人壽保單保額總和</p>
  </div>;
}

function PromisePage({ data, reduced }: Props) {
  const amount = compactMoney(data.claimPaid);
  return <div className="story-copy promise-copy">
    <p className="story-intro reveal">真正的守護，發生在被需要的時候。</p>
    <h1 className="story-heading reveal">「放心，我在。」</h1>
    <Metric value={data.reviews} unit="次保單重溫" reduced={reduced} />
    <p className="story-body reveal">你協助跟進了 <em>{data.claims}</em> 宗已賠付理賠，<br />見證 <em>{amount.number.toLocaleString('en-HK', { maximumFractionDigits: 2 })} {amount.unit}</em> 的承諾，化為支持。</p>
    <p className="story-body quiet reveal">保單上的文字，因為你的在場而有了溫度。</p>
    <p className="data-note reveal">理賠金額指年度內已賠付總額；保單重溫按完成次數計</p>
  </div>;
}

function Growth({ data, reduced }: Props) {
  const [selected, setSelected] = useState(() => data.monthlyPremium.indexOf(Math.max(...data.monthlyPremium)));
  const max = Math.max(...data.monthlyPremium);
  const total = compactMoney(premiumTotal(data));
  return <div className="growth-layout">
    <div className="story-copy growth-copy">
      <p className="story-intro reveal">每一個月，你都向前走了一點。</p>
      <h1 className="story-heading reveal">山海之間，看見你的成長。</h1>
      <div className="growth-total reveal"><Count value={total.number} decimals={total.number % 1 ? 1 : 0} reduced={reduced} /><span>{total.unit}</span></div>
      <p className="story-body reveal">年度首年保費（FYP）<span className="separator">·</span>進修 <em>{data.learningHours}</em> 小時</p>
    </div>
    <div className="mountain-chart reveal" aria-label="每月首年保費圖表">
      <p className="chart-value" aria-live="polite">{selected + 1} 月<span>HK$ {money(data.monthlyPremium[selected])}</span></p>
      <div className="mountains">{data.monthlyPremium.map((value, i) => <button key={i} className={`mountain ${selected === i ? 'selected' : ''}`} style={{ '--peak': `${max > 0 ? Math.max(8, value / max * 100) : 8}%`, '--delay': `${i * .07}s` } as React.CSSProperties} aria-label={`${i + 1} 月首年保費 ${money(value)} 港元`} aria-pressed={selected === i} onClick={() => setSelected(i)}>
        <svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id={`peak-${i}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffdcac" /><stop offset="1" stopColor="#8b8abd" stopOpacity=".15" /></linearGradient></defs><path d="M0 200C20 200 24 15 50 8C76 15 80 200 100 200Z" fill={`url(#peak-${i})`} /></svg><span>{i + 1}月</span>
      </button>)}</div>
      <p className="data-note">點選山峰，查看每個月的足跡 · FYP 為首年保費，非佣金或 PC</p>
    </div>
  </div>;
}

function Memory({ data }: Props) {
  const date = new Date(data.memoryDate + 'T00:00:00Z');
  return <div className="story-copy memory-copy">
    <p className="story-intro reveal">有一個時刻，值得被記住。</p>
    <p className="memory-date reveal">{date.getUTCMonth() + 1} 月 {date.getUTCDate()} 日</p>
    <h1 className="memory-time reveal">{data.memoryTime}</h1>
    <p className="story-line reveal">{data.memoryNote}</p>
    <p className="story-body reveal">城市有自己的節奏，<br />而你，願意為一份信任多停留片刻。</p>
    <p className="data-note reveal">此時刻由使用者提供，並非系統行為追蹤</p>
  </div>;
}

function Word({ data }: Props) {
  const word = annualWord(data);
  return <div className="story-copy word-copy">
    <p className="story-intro reveal">{data.name}，你的年度關鍵詞是</p>
    <h1 className="annual-word reveal">{word}</h1>
    <p className="story-line reveal">{word === '在場' ? '把每一句「我在」，變成日常。' : word === '同行' ? '每一段新旅程，都有人與你同行。' : '每一份用心，都有自己的光。'}</p>
    <p className="story-body reveal">不是每一道光，都需要耀眼。<br />能讓人安心的光，就已經很了不起。</p>
    <p className="data-note reveal">按家庭數、新增家庭及保單重溫次數產生年度關鍵詞</p>
  </div>;
}

function Finale({ data, download, start, downloading }: Props) {
  return <div className="final-layout">
    <div className="final-copy">
      <h1 className="reveal">把這一年的光<br />好好收藏。</h1>
      <p className="story-body reveal">{data.name}，謝謝你始終用心。</p>
      <div className="final-actions reveal"><button className="primary-button" disabled={downloading} onClick={download}>{downloading ? '正在製作卡片…' : '下載年度卡片'}</button><button className="text-button" onClick={start}>再看一次</button></div>
    </div>
    <div className="card-wrap reveal"><AnnualCard data={data} /></div>
  </div>;
}

const components = [Cover, Beginning, Families, Protection, PromisePage, Growth, Memory, Word, Finale];

export function ReportPage(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const Component = components[props.index];
  useEffect(() => {
    if (props.reduced) return;
    const ctx = gsap.context(() => { gsap.from('.reveal', { opacity: 0, y: 18, duration: 1.1, delay: .12, stagger: .12, ease: 'power3.out', clearProps: 'opacity,transform' }); }, ref);
    return () => ctx.revert();
  }, [props.index, props.reduced]);
  return <div className="page-content" ref={ref}><Component {...props} /></div>;
}
