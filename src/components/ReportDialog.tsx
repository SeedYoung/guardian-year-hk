import { useEffect, useRef, useState } from 'react';
import { demoReport, downloadFile, keywordsToText, maxKeywords, parseReport, serviceLabels, textToKeywords, type ReportData } from '../data/report';
import type { Route } from './ReportPages';
import { Icon } from './Icons';

type Props = {
  mode: 'menu' | 'edit'; data: ReportData; current: number; routes: Route[]; reduced: boolean;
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
        <p className="dialog-description">{props.data.name} · {props.data.year} 年度服務足跡</p>
        <nav className="chapter-list" aria-label="章節選單">{props.routes.map((page, i) => <button key={page.id} aria-current={i === props.current ? 'page' : undefined} onClick={() => props.go(i)}><span className="chapter-line" />{page.title}<span>{page.chapter ?? '＋'}</span></button>)}</nav>
        <div className="menu-preferences"><label className="check-label"><input type="checkbox" checked={props.reduced} onChange={e => props.setReduced(e.target.checked)} />減少動態效果</label><button className="outline-button" onClick={props.edit}>編輯我的資料</button></div>
        <p className="dialog-note">可上下或左右滑動、使用方向鍵，或點選繼續旅程翻頁。</p>
      </>}</div>
    </div>
  </dialog>;
}

const clone = (data: ReportData): ReportData => ({ ...data, serviceBreakdown: [...data.serviceBreakdown], keywords: data.keywords.map(k => ({ ...k })) });

function Editor({ data, save }: { data: ReportData; save: (data: ReportData) => void }) {
  const [draft, setDraft] = useState<ReportData>(() => clone(data));
  const [keywordsText, setKeywordsText] = useState(() => keywordsToText(data.keywords));
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  function update<K extends keyof ReportData>(key: K, value: ReportData[K]) { setDraft(prev => ({ ...prev, [key]: value })); setError(''); }
  function load(next: ReportData, message: string) { setDraft(clone(next)); setKeywordsText(keywordsToText(next.keywords)); setError(''); setNotice(message); }
  async function importFile(file?: File) {
    if (!file) return;
    try {
      if (file.size > 256000) throw new Error('檔案過大，請使用小於 250 KB 的 JSON。');
      load(parseReport(JSON.parse(await file.text())), '已讀取資料。核對後按「套用並重看」。');
    } catch (err) { setError(err instanceof SyntaxError ? 'JSON 格式有誤，請使用下載的範本。' : (err as Error).message); }
    if (fileRef.current) fileRef.current.value = '';
  }
  const numberField = (key: keyof ReportData, label: string, integer = false) => <label>{label}<input type="number" min="0" max={integer ? 100000000 : 1e12} step={integer ? 1 : .01} value={Number(draft[key])} required onChange={e => update(key, Number(e.target.value) as never)} /></label>;
  return <form onSubmit={e => { e.preventDefault(); try { save(parseReport({ ...draft, keywords: textToKeywords(keywordsText) })); } catch (err) { setError((err as Error).message); } }}>
    <p className="dialog-description">先放進你的名字，再把這一年的服務足跡慢慢填滿。所有職級均以個人 Agent 呈現。</p>
    <div className="file-actions"><button type="button" className="outline-button" onClick={() => fileRef.current?.click()}>匯入 JSON</button><button type="button" className="text-button" onClick={() => downloadFile(new Blob([JSON.stringify(demoReport, null, 2)], { type: 'application/json' }), 'agent-report-template.json')}>下載 JSON 範本</button><button type="button" className="text-button" onClick={() => { try { const next = parseReport({ ...draft, keywords: textToKeywords(keywordsText) }); downloadFile(new Blob([JSON.stringify(next, null, 2)], { type: 'application/json' }), `agent-report-${draft.year}.json`); } catch (err) { setError((err as Error).message); } }}>匯出目前資料</button><input ref={fileRef} type="file" accept=".json,application/json" hidden aria-label="選擇年度報告 JSON" onChange={e => void importFile(e.target.files?.[0])} /></div>
    {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="form-notice" role="status">{notice}</p>}
    <fieldset><legend>關於你</legend><div className="field-grid">
      <label>Agent 姓名<input value={draft.name} maxLength={24} required onChange={e => update('name', e.target.value)} /></label>
      <label>報告品牌<input value={draft.brand} maxLength={24} required onChange={e => update('brand', e.target.value)} /></label>
      <label>報告年份<input type="number" min="2000" max="2100" value={draft.year} required onChange={e => update('year', Number(e.target.value))} /></label>
      <label>群組建立日期<input type="date" value={draft.groupCreatedDay} required onChange={e => update('groupCreatedDay', e.target.value)} /></label>
    </div></fieldset>
    <fieldset><legend>這一年的服務</legend><div className="field-grid">
      {numberField('triggerCount', '「動起來」出現次數', true)}{numberField('customers', '去重客戶數', true)}
      {numberField('birthdayReminders', '生日提醒次數', true)}{numberField('birthdayMessages', '祝福文案份數', true)}
      {numberField('servicesDone', '完成服務總數', true)}{numberField('policyReviews', '保單重溫份數', true)}
      {numberField('policyDocs', '保單資料整理份數', true)}{numberField('proposals', '計劃書及報告份數', true)}
      {numberField('qaCount', '產品知識問答次數', true)}{numberField('underwriting', '核保支援次數', true)}
      {numberField('hoursSaved', '估算節省小時')}
    </div></fieldset>
    <fieldset><legend>四類代表服務</legend><p className="field-help">合計不可多於完成服務總數；圖標配數字展示。</p><div className="field-grid">
      {serviceLabels.map((label, i) => <label key={label}>{label}<input type="number" min="0" max="100000000" step="1" required value={draft.serviceBreakdown[i]} onChange={e => { const next = [...draft.serviceBreakdown]; next[i] = Number(e.target.value); update('serviceBreakdown', next); }} /></label>)}
    </div></fieldset>
    <fieldset><legend>那個很晚的晚上</legend><div className="field-grid"><label>日期<input type="date" required value={draft.lateDate} onChange={e => update('lateDate', e.target.value)} /></label><label>時間（香港時間）<input type="time" required value={draft.lateTime} onChange={e => update('lateTime', e.target.value)} /></label><label className="full-width">那天，你在跟進甚麼？<input required maxLength={40} value={draft.lateTopic} onChange={e => update('lateTopic', e.target.value)} /></label></div></fieldset>
    <fieldset><legend>年度關鍵詞</legend><p className="field-help">每行一個，格式為「詞語 次數」，最多 {maxKeywords} 個。示範報告有 {demoReport.keywords.length} 個詞，字級反映提及次數。</p><label className="full-width">關鍵詞清單<textarea rows={8} value={keywordsText} onChange={e => { setKeywordsText(e.target.value); setError(''); }} spellCheck={false} /></label></fieldset>
    <fieldset><legend>年度成果（可選加頁）</legend><div className="field-grid">
      {numberField('newOrders', '已生效新單數', true)}{numberField('newPremium', '已生效新單保費（HK$）')}
      <label className="check-label full-width"><input type="checkbox" checked={draft.showResults} onChange={e => update('showResults', e.target.checked)} />在「向前一步的準備」之後顯示年度成果頁</label>
    </div></fieldset>
    <p className="dialog-note">資料僅存於目前裝置的瀏覽器。下載的卡片及 JSON 才會包含你填入的內容。<br />報告期間：{draft.year}.01.01 — {draft.year}.12.31；自訂資料未經系統核實。建群天數、問詢次數、完成事項數及去重客戶數各自計算。</p>
    <div className="editor-footer"><button type="button" className="text-button" onClick={() => load(demoReport, '已還原示範資料，按套用後生效。')}>還原示範</button><button className="primary-button" type="submit">套用並重看</button></div>
  </form>;
}
