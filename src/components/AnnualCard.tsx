import { annualWord, type ReportData, money, downloadFile } from '../data/report';

export function AnnualCard({ data }: { data: ReportData }) {
  return <article className="annual-card" aria-label="年度守護卡片">
    <p className="card-year">{data.year} 年度守護報告</p>
    <p className="card-name">— {data.name} —</p>
    <h2 className="card-word">{annualWord(data)}</h2>
    <p className="card-caption">我的年度關鍵詞</p>
    <div className="card-stats">
      <div><strong>{money(data.families)}</strong><span>個家庭</span></div>
      <div><strong>{money(data.policies)}</strong><span>份保單</span></div>
      <div><strong>{money(data.reviews)}</strong><span>次保單重溫</span></div>
    </div>
    <p className="card-quote">每一份信任，都有你的回音。</p>
    <p className="card-disclosure">{data.isDemo ? '示範數據 · 非真實業績' : '自訂資料 · 由使用者提供'}</p>
  </article>;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => reject(new Error('圖片未能載入，請重試。')); img.src = src; });
}

export async function exportAnnualCard(data: ReportData) {
  await document.fonts.ready;
  const img = await loadImage(`${import.meta.env.BASE_URL}assets/voyage.webp`);
  const canvas = document.createElement('canvas'); canvas.width = 1080; canvas.height = 1620;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('此瀏覽器不支援圖片輸出。');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  // Local artwork and native text avoid cross-origin canvas tainting.
  const shade = ctx.createLinearGradient(0, 0, 0, 1000); shade.addColorStop(0, 'rgba(19,35,74,.40)'); shade.addColorStop(1, 'rgba(19,35,74,0)');
  ctx.fillStyle = shade; ctx.fillRect(0, 0, 1080, 1620);
  ctx.strokeStyle = '#fff1d8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(32, 32, 1016, 1556, 22); ctx.stroke();
  ctx.fillStyle = '#fff1d8'; ctx.textAlign = 'center';
  const text = (s: string, y: number, size: number, family = '"Story Serif", "PMingLiU", serif') => { ctx.font = `400 ${size}px ${family}`; ctx.fillText(s, 540, y, 930); };
  text(`${data.year} 年度守護報告`, 140, 48);
  text(`— ${data.name} —`, 235, 42);
  text(annualWord(data), 455, 188);
  text('我的年度關鍵詞', 535, 36);
  const stats = [[data.families, '個家庭'], [data.policies, '份保單'], [data.reviews, '次保單重溫']] as const;
  stats.forEach(([n, label], i) => { const x = 235 + i * 305; ctx.font = '400 64px Georgia, serif'; ctx.fillText(money(n), x, 665, 265); ctx.font = '32px "Story Serif", serif'; ctx.fillText(label, x, 720); });
  text('每一份信任，都有你的回音。', 830, 36);
  text(data.isDemo ? '示範數據 · 非真實業績' : '自訂資料 · 由使用者提供', 1500, 26);
  text(data.brand, 1550, 24);
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('無法產生圖片。')), 'image/png'));
  downloadFile(blob, `${data.year}-${data.name}-年度守護卡片.png`);
}
