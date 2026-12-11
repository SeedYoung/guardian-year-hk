import { useEffect, useRef, useState } from 'react';
import { demoReport, downloadFile, parseReport, premiumTotal, money, type ReportData } from '../data/report';
import { routes } from './ReportPages';
import { Icon } from './Icons';

type Props = {
  mode: 'menu' | 'edit'; data: ReportData; current: number; reduced: boolean;
  close: () => void; edit: () => void; go: (index: number) => void;
  save: (data: ReportData) => void; setReduced: (value: boolean) => void;
};

export function ReportDialog(props: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const el = ref.current!; el.showModal(); return () => el.close(); }, []);
  const isEdit = props.mode === 'edit';
  return <dialog ref={ref} className={`report-dialog ${isEdit ? 'editor-dialog' : 'menu-dialog'}`} aria-labelledby="dialog-title" onCancel={props.close} onClick={e => { if (e.target === e.currentTarget) props.close(); }}>
    <div className="dialog-surface">
      <header className="dialog-header"><h2 id="dialog-title">{isEdit ? '編輯我的年度' : '你的年度旅程'}</h2><button className="icon-button" aria-label="關閉視窗" onClick={props.close}><Icon name="close" /></button></header>
      <div className="dialog-body">{isEdit ? <Editor data={props.data} save={props.save} /> : <>
        <p className="dialog-description">{props.data.name} · {props.data.year} 年度守護報告</p>
        <nav className="chapter-list" aria-label="章節選單">{routes.map((page, i) => <button key={page.id} aria-current={i === props.current ? 'page' : undefined} onClick={() => props.go(i)}><span className="chapter-line" />{page.title}<span>{String(i + 1).padStart(2, '0')}</span></button>)}</nav>
        <div className="menu-preferences"><label className="check-label"><input type="checkbox" checked={props.reduced} onChange={e => props.setReduced(e.target.checked)} />減少動態效果</label><button className="outline-button" onClick={props.edit}>編輯我的資料</button></div>
        <p className="dialog-note">可上下或左右滑動、使用方向鍵，或點選繼續旅程翻頁。<br />{props.data.isDemo ? '目前為虛構示範資料，模擬完整年度情境。' : '目前為自訂資料，由使用者自行提供。'}<br />資料只儲存在目前瀏覽器。</p>
      </>}</div>
    </div>
  </dialog>;
}

function Editor({ data, save }: { data: ReportData; save: (data: ReportData) => void }) {
  const [draft, setDraft] = useState<ReportData>(() => ({ ...data, monthlyPremium: [...data.monthlyPremium] }));
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  function update<K extends keyof ReportData>(key: K, value: ReportData[K]) { setDraft(prev => ({ ...prev, [key]: value })); setError(''); }
  async function importFile(file?: File) {
    if (!file) return;
    try {
      if (file.size > 256000) throw new Error('檔案過大，請使用小於 250 KB 的 JSON。');
      const next = parseReport(JSON.parse(await file.text())); setDraft(next); setError(''); setNotice('已讀取資料。核對後按「套用並重看」。');
    } catch (err) { setError(err instanceof SyntaxError ? 'JSON 格式有誤，請使用下載的範本。' : (err as Error).message); }
    if (fileRef.current) fileRef.current.value = '';
  }
  const numberField = (key: keyof ReportData, label: string, integer = false) => <label>{label}<input type="number" min="0" max={integer ? 100000000 : 1e12} step={integer ? 1 : .01} value={Number(draft[key])} required onChange={e => update(key, Number(e.target.value) as never)} /></label>;
  return <form onSubmit={e => { e.preventDefault(); try { save(parseReport(draft)); } catch (err) { setError((err as Error).message); } }}>
    <p className="dialog-description">先放進你的名字，再把這一年慢慢填滿。所有職級均以個人 Agent 呈現。</p>
    <div className="file-actions"><button type="button" className="outline-button" onClick={() => fileRef.current?.click()}>匯入 JSON</button><button type="button" className="text-button" onClick={() => downloadFile(new Blob([JSON.stringify(demoReport, null, 2)], { type: 'application/json' }), 'agent-report-template.json')}>下載 JSON 範本</button><button type="button" className="text-button" onClick={() => downloadFile(new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' }), `agent-report-${draft.year}.json`)}>匯出目前資料</button><input ref={fileRef} type="file" accept=".json,application/json" hidden aria-label="選擇年度報告 JSON" onChange={e => void importFile(e.target.files?.[0])} /></div>
    {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="form-notice" role="status">{notice}</p>}
    <fieldset><legend>關於你</legend><div className="field-grid">
      <label>Agent 姓名<input value={draft.name} maxLength={24} required onChange={e => update('name', e.target.value)} /></label>
      <label>報告品牌<input value={draft.brand} maxLength={24} required onChange={e => update('brand', e.target.value)} /></label>
      <label>報告年份<input type="number" min="2000" max="2100" value={draft.year} required onChange={e => update('year', Number(e.target.value))} /></label>
      <label>入行日期<input type="date" value={draft.firstDay} required onChange={e => update('firstDay', e.target.value)} /></label>
    </div></fieldset>
    <fieldset><legend>這一年的守護</legend><div className="field-grid">
      {numberField('families', '服務家庭總數', true)}{numberField('newFamilies', '年度新增家庭', true)}
      {numberField('policies', '年末有效保單數', true)}{numberField('coverage', '人壽保障總額（HK$）')}
      {numberField('reviews', '已完成保單重溫次數', true)}{numberField('claims', '已賠付理賠宗數', true)}
      {numberField('claimPaid', '年度已賠付總額（HK$）')}{numberField('learningHours', '年度進修時數')}
    </div></fieldset>
    <fieldset><legend>每月首年保費 FYP（HK$）</legend><p className="field-help">年度總額由下列月份自動加總；不代表佣金或 PC。</p><div className="monthly-fields">{draft.monthlyPremium.map((n, i) => <label key={i}>{i + 1} 月<input type="number" required min="0" max="1000000000000" step=".01" value={n} onChange={e => { const next = [...draft.monthlyPremium]; next[i] = Number(e.target.value); update('monthlyPremium', next); }} /></label>)}</div><p className="premium-sum">年度合計：HK$ {money(premiumTotal(draft))}</p></fieldset>
    <fieldset><legend>一個值得記住的時刻</legend><div className="field-grid"><label>日期<input type="date" required value={draft.memoryDate} onChange={e => update('memoryDate', e.target.value)} /></label><label>時間（香港時間）<input type="time" required value={draft.memoryTime} onChange={e => update('memoryTime', e.target.value)} /></label><label className="full-width">當時，你在做甚麼？<input required maxLength={80} value={draft.memoryNote} onChange={e => update('memoryNote', e.target.value)} /></label></div></fieldset>
    <label className="check-label"><input type="checkbox" checked={draft.isDemo} onChange={e => update('isDemo', e.target.checked)} />這是示範數據，請在報告與年度卡片標示</label>
    <p className="dialog-note">資料僅存於目前裝置的瀏覽器。下載的卡片及 JSON 才會包含你填入的內容。<br />報告期間：{draft.year}.01.01 — {draft.year}.12.31；自訂資料未經系統核實。</p>
    <div className="editor-footer"><button type="button" className="text-button" onClick={() => { setDraft({ ...demoReport, monthlyPremium: [...demoReport.monthlyPremium] }); setError(''); setNotice('已還原示範資料，按套用後生效。'); }}>還原示範</button><button className="primary-button" type="submit">套用並重看</button></div>
  </form>;
}
