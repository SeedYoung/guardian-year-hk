import { type ReportData, money, downloadFile } from '../data/report';

const stats = (data: ReportData) => [[data.customers, '位客戶'], [data.servicesDone, '件事'], [data.hoursSaved, '小時']] as const;

export function AnnualCard({ data }: { data: ReportData }) {
  return <article className="annual-card" aria-label="年度服務足跡卡片">
    <p className="card-year">SalesHub 年度服務足跡</p>
    <p className="card-name">— {data.name} —</p>
    <h2 className="card-word short">服務足跡</h2>
    <p className="card-caption">這一年，需求被接住，事情被推進。</p>
    <div className="card-stats">
      {stats(data).map(([value, label]) => <div key={label}><strong>{money(value)}</strong><span>{label}</span></div>)}
    </div>
    <p className="card-quote">新的一年，繼續一起動起來。</p>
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
  text(`${data.year} 年度服務足跡`, 140, 46);
  text(`— ${data.name} —`, 230, 40);
  text('服務足跡', 430, 132);
  text('這一年，需求被接住，事情被推進。', 520, 32);
  stats(data).forEach(([n, label], i) => { const x = 235 + i * 305; ctx.font = '400 60px Georgia, serif'; ctx.fillText(money(n), x, 665, 260); ctx.font = '30px "Story Serif", serif'; ctx.fillText(label, x, 716); });
  text('新的一年，繼續一起動起來。', 830, 34);
  text(data.brand, 1550, 24);
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('無法產生圖片。')), 'image/png'));
  downloadFile(blob, `${data.year}-${data.name}-年度服務足跡.png`);
}
