import { createRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Hammer from 'hammerjs';
import { CSSTransition } from 'react-transition-group';
import { readReport, saveReport, type ReportData } from './data/report';
import { ReportPage, buildRoutes } from './components/ReportPages';
import { Scene, sceneSource } from './components/Scene';
import { Icon } from './components/Icons';
import { ReportDialog } from './components/ReportDialog';
import { exportAnnualCard } from './components/AnnualCard';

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
  const deepLinked = useRef(false);
  const routes = useMemo(() => buildRoutes(data.showResults), [data.showResults]);
  const refs = useMemo(() => routes.map(() => createRef<HTMLElement>()), [routes]);
  const total = routes.length;
  const safeIndex = Math.min(index, total - 1);
  const activeRoute = routes[safeIndex];

  const go = useCallback((target: number, force = false) => {
    if (target < 0 || target >= total || (!force && Date.now() < lockedUntil.current)) return;
    if (target === current.current) return;
    lockedUntil.current = Date.now() + 650;
    current.current = target; setIndex(target);
  }, [total]);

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
      if (event.key === 'End') { event.preventDefault(); go(total - 1); }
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
  }, [go, modal, total]);

  useEffect(() => {
    if (deepLinked.current) return;
    deepLinked.current = true;
    const page = Number(new URLSearchParams(location.search).get('page'));
    if (Number.isInteger(page) && page > 0 && page < total) { current.current = page; setIndex(page); }
  }, [total]);

  useEffect(() => {
    const next = routes[safeIndex + 1];
    if (next) { const img = new Image(); img.src = sceneSource(next.scene); }
    document.title = `SalesHub · ${data.year} 年度服務足跡`;
  }, [safeIndex, routes, data.brand, data.year]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 4500); return () => clearTimeout(timer); }, [toast]);
  useEffect(() => () => { audio.current?.pause(); }, []);

  async function toggleMusic() {
    if (!audio.current) { audio.current = new Audio(`${import.meta.env.BASE_URL}assets/tide.wav`); audio.current.loop = true; audio.current.volume = .45; audio.current.onerror = () => { setPlaying(false); setToast('音樂暫時無法播放，可繼續閱讀報告。'); }; }
    if (playing) { audio.current.pause(); setPlaying(false); }
    else { try { await audio.current.play(); setPlaying(true); } catch { setToast('音樂未能播放，請再按一次聲音按鈕。'); } }
  }
  async function download() {
    setDownloading(true);
    try { await exportAnnualCard(data); setToast('服務足跡卡片已下載，願這一年被好好收藏。'); }
    catch (err) { setToast((err as Error).message || '下載未成功，請重試。'); }
    finally { setDownloading(false); }
  }
  function applyData(next: ReportData) {
    const persisted = saveReport(next); setData(next); go(0, true); closeModal();
    setToast(persisted ? '已更新。開啟屬於你的年度服務足跡。' : '已更新本次報告；目前瀏覽器無法儲存資料，請匯出 JSON 留存。');
  }

  return <div className={`report-app ${reduced ? 'reduced-motion' : ''}`} style={{ background: activeRoute.background }}>
    <header className="app-header">
      <button className="brand" aria-label="返回年度封面" onClick={() => go(0, true)}><img className="brand-logo" src={`${import.meta.env.BASE_URL}assets/saleshub-logo.png`} alt="SalesHub" /><span className="brand-title">SalesHub</span></button>
      <div className="header-tools">
        <span className="demo-label">{data.isDemo ? '示範數據' : ''}</span>
        <button className={`icon-button music-button ${playing ? 'playing' : ''}`} aria-label={playing ? '暫停背景音樂' : '播放背景音樂'} aria-pressed={playing} onClick={() => void toggleMusic()}><Icon name={playing ? 'music' : 'muted'} /></button><button className="icon-button" aria-label="開啟章節選單" onClick={() => openModal('menu')}><Icon name="menu" /></button></div>
    </header>
    <main ref={main} className="report-stage" aria-label="年度服務足跡">
      {routes.map((route, i) => <CSSTransition key={`${route.id}-${data.name}-${data.year}`} nodeRef={refs[i]} in={safeIndex === i} timeout={reduced ? 0 : { enter: 1000, exit: 650 }} classNames={route.transition} mountOnEnter unmountOnExit appear>
        <section ref={refs[i]} className={`report-page page-${route.id}`} aria-hidden={safeIndex !== i} inert={safeIndex !== i ? '' : undefined} style={{ zIndex: safeIndex === i ? 2 : 1, pointerEvents: safeIndex === i ? 'auto' : 'none' }}>
          <Scene kind={route.scene} />
          <ReportPage index={i} id={route.id} chapter={route.chapter} isLast={i === total - 1} data={data} reduced={reduced} start={() => go(1, true)} restart={() => go(0, true)} next={() => go(i + 1, true)} edit={() => openModal('edit')} download={() => void download()} downloading={downloading} />
        </section>
      </CSSTransition>)}
    </main>
    <footer className="story-footer">
      <div className="footer-left">{safeIndex === 0 ? <span className="footer-meta"></span> : <button className="nav-button" onClick={() => go(safeIndex - 1, true)}>上一頁</button>}</div>
      <nav className="page-ticks" aria-label="報告頁碼">{routes.map((route, i) => <button key={route.id} className={safeIndex === i ? 'active' : ''} aria-label={`第 ${i + 1} 頁：${route.title}`} aria-current={safeIndex === i ? 'step' : undefined} onClick={() => go(i, true)}><span /></button>)}</nav>
      <div className="footer-right">{safeIndex > 0 && safeIndex < total - 1 && <button className="nav-button" onClick={() => go(safeIndex + 1, true)}>繼續旅程</button>}<span className="page-counter" aria-hidden="true">{String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span></div>
    </footer>
    <p className="sr-only" role="status" aria-live="polite">第 {safeIndex + 1} 頁，共 {total} 頁：{activeRoute.title}</p>
    {modal && <ReportDialog key={modal} mode={modal} data={data} current={safeIndex} routes={routes} reduced={reduced} close={closeModal} edit={() => setModal('edit')} go={target => { go(target, true); closeModal(); }} save={applyData} setReduced={setReduced} />}
    {toast && <div className="toast" role="status">{toast}</div>}
  </div>;
}
