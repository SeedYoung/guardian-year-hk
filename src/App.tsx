import { createRef, useCallback, useEffect, useRef, useState } from 'react';
import Hammer from 'hammerjs';
import { CSSTransition } from 'react-transition-group';
import { readReport, saveReport, type ReportData } from './data/report';
import { ReportPage, routes } from './components/ReportPages';
import { Scene, sceneSource } from './components/Scene';
import { Icon } from './components/Icons';
import { ReportDialog } from './components/ReportDialog';
import { exportAnnualCard } from './components/AnnualCard';

const refs = routes.map(() => createRef<HTMLElement>());

export default function App() {
  const [data, setData] = useState(readReport);
  const [index, setIndex] = useState(0);
  const [modal, setModal] = useState<'menu' | 'edit' | null>(null);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [playing, setPlaying] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [toast, setToast] = useState('');
  const current = useRef(0);
  const lockedUntil = useRef(0);
  const main = useRef<HTMLElement>(null);
  const audio = useRef<HTMLAudioElement>();
  const trigger = useRef<HTMLElement | null>(null);
  const activeRoute = routes[index];

  const go = useCallback((target: number, force = false) => {
    if (target < 0 || target >= routes.length || (!force && Date.now() < lockedUntil.current)) return;
    if (target === current.current) return;
    lockedUntil.current = Date.now() + 650;
    current.current = target; setIndex(target);
  }, []);

  const openModal = (value: 'menu' | 'edit') => { trigger.current = document.activeElement as HTMLElement; setModal(value); };
  const closeModal = useCallback(() => { setModal(null); requestAnimationFrame(() => trigger.current?.focus()); }, []);

  useEffect(() => {
    if (modal || !main.current) return;
    const el = main.current;
    // Exactly one parent recognizer, following the reference architecture.
    const hammer = new Hammer(el, { touchAction: 'none', inputClass: Hammer.TouchInput });
    hammer.get('swipe').set({ direction: Hammer.DIRECTION_ALL, threshold: 35, velocity: .25 });
    hammer.on('swipeleft swipeup', () => go(current.current + 1));
    hammer.on('swiperight swipedown', () => go(current.current - 1));
    const key = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test((event.target as HTMLElement)?.tagName || '')) return;
      if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(event.key)) { event.preventDefault(); go(current.current + 1); }
      if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); go(current.current - 1); }
      if (event.key === 'Home') { event.preventDefault(); go(0); }
      if (event.key === 'End') { event.preventDefault(); go(routes.length - 1); }
    };
    let accumulated = 0;
    let lastWheel = 0;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
      event.preventDefault();
      const now = Date.now();
      if (now < lockedUntil.current) { accumulated = 0; return; }
      if (now - lastWheel > 180) accumulated = 0;
      lastWheel = now; accumulated += event.deltaY;
      if (Math.abs(accumulated) >= 70) { go(current.current + (accumulated > 0 ? 1 : -1)); accumulated = 0; }
    };
    document.addEventListener('keydown', key);
    el.addEventListener('wheel', wheel, { passive: false });
    return () => { hammer.destroy(); document.removeEventListener('keydown', key); el.removeEventListener('wheel', wheel); };
  }, [go, modal]);

  useEffect(() => {
    const next = routes[index + 1];
    if (next) { const img = new Image(); img.src = sceneSource(next.scene); }
    document.title = `SalesHub · ${data.year} 年度守護報告`;
  }, [index, data.brand, data.year]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 4500); return () => clearTimeout(timer); }, [toast]);
  useEffect(() => () => { audio.current?.pause(); }, []);

  async function toggleMusic() {
    if (!audio.current) { audio.current = new Audio(`${import.meta.env.BASE_URL}assets/tide.wav`); audio.current.loop = true; audio.current.volume = .45; audio.current.onerror = () => { setPlaying(false); setToast('音樂暫時無法播放，可繼續閱讀報告。'); }; }
    if (playing) { audio.current.pause(); setPlaying(false); }
    else { try { await audio.current.play(); setPlaying(true); } catch { setToast('音樂未能播放，請再按一次聲音按鈕。'); } }
  }
  async function download() {
    setDownloading(true);
    try { await exportAnnualCard(data); setToast('年度卡片已下載，願這道光陪你走向新一年。'); }
    catch (err) { setToast((err as Error).message || '下載未成功，請重試。'); }
    finally { setDownloading(false); }
  }
  function applyData(next: ReportData) {
    const persisted = saveReport(next); setData(next); go(0, true); closeModal();
    setToast(persisted ? '已更新。開啟屬於你的年度旅程。' : '已更新本次報告；目前瀏覽器無法儲存資料，請匯出 JSON 留存。');
  }

  return <div className={`report-app ${reduced ? 'reduced-motion' : ''}`} style={{ background: activeRoute.background }}>
    <header className="app-header">
      <button className="brand" aria-label="返回年度封面" onClick={() => go(0, true)}><img className="brand-logo" src={`${import.meta.env.BASE_URL}assets/saleshub-logo.png`} alt="SalesHub" /><span className="brand-title">SalesHub</span></button>
      <div className="header-tools">
        
      <button className={`icon-button music-button ${playing ? 'playing' : ''}`} aria-label={playing ? '暫停背景音樂' : '播放背景音樂'} aria-pressed={playing} onClick={() => void toggleMusic()}><Icon name={playing ? 'music' : 'muted'} /></button><button className="icon-button" aria-label="開啟章節選單" onClick={() => openModal('menu')}><Icon name="menu" /></button></div>
    </header>
    <main ref={main} className="report-stage" aria-label="年度守護報告">
      {routes.map((route, i) => <CSSTransition key={`${route.id}-${data.name}-${data.year}`} nodeRef={refs[i]} in={index === i} timeout={reduced ? 0 : { enter: 1000, exit: 650 }} classNames={route.transition} mountOnEnter unmountOnExit appear>
        <section ref={refs[i]} className={`report-page page-${route.id}`} aria-hidden={index !== i} inert={index !== i ? '' : undefined} style={{ zIndex: index === i ? 2 : 1, pointerEvents: index === i ? 'auto' : 'none' }}>
          <Scene kind={route.scene} />
          <ReportPage index={i} data={data} reduced={reduced} start={() => go(i === 8 ? 0 : 1, true)} edit={() => openModal('edit')} download={() => void download()} downloading={downloading} />
        </section>
      </CSSTransition>)}
    </main>
    <footer className="story-footer">
      <div className="footer-left">{index === 0 ? <span className="footer-meta"></span> : <button className="nav-button" onClick={() => go(index - 1, true)}>上一頁</button>}</div>
      <nav className="page-ticks" aria-label="報告頁碼">{routes.map((route, i) => <button key={route.id} className={index === i ? 'active' : ''} aria-label={`第 ${i + 1} 頁：${route.title}`} aria-current={index === i ? 'step' : undefined} onClick={() => go(i, true)}><span /></button>)}</nav>
      <div className="footer-right">{index > 0 && index < 8 && <button className="nav-button" onClick={() => go(index + 1, true)}>繼續旅程</button>}<span className="page-counter" aria-hidden="true">{String(index + 1).padStart(2, '0')} / 09</span></div>
    </footer>
    <p className="sr-only" role="status" aria-live="polite">第 {index + 1} 頁，共 9 頁：{activeRoute.title}</p>
    {modal && <ReportDialog key={modal} mode={modal} data={data} current={index} reduced={reduced} close={closeModal} edit={() => setModal('edit')} go={target => { go(target, true); closeModal(); }} save={applyData} setReduced={setReduced} />}
    {toast && <div className="toast" role="status">{toast}</div>}
  </div>;
}
