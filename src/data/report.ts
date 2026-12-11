export type ReportData = {
  schemaVersion: 1;
  name: string;
  brand: string;
  year: number;
  firstDay: string;
  families: number;
  newFamilies: number;
  policies: number;
  coverage: number;
  reviews: number;
  claims: number;
  claimPaid: number;
  learningHours: number;
  monthlyPremium: number[];
  memoryDate: string;
  memoryTime: string;
  memoryNote: string;
  isDemo: boolean;
};

export const demoReport: ReportData = {
  schemaVersion: 1,
  name: '陳曉晴',
  brand: '守護有光',
  year: 2026,
  firstDay: '2019-06-18',
  families: 128,
  newFamilies: 36,
  policies: 176,
  coverage: 128000000,
  reviews: 342,
  claims: 18,
  claimPaid: 2380000,
  learningHours: 48,
  monthlyPremium: [82000, 96000, 105000, 109000, 112000, 139000, 128000, 157000, 165000, 149000, 173000, 265000],
  memoryDate: '2026-08-19',
  memoryTime: '23:47',
  memoryNote: '你仍在替客戶整理理賠文件。',
  isDemo: true,
};

const countKeys = ['families', 'newFamilies', 'policies', 'reviews', 'claims'] as const;
const amountKeys = ['coverage', 'claimPaid', 'learningHours'] as const;
const validDate = (v: unknown): v is string => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + 'T00:00:00Z');
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

export function parseReport(value: unknown): ReportData {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('請提供有效的 JSON 資料物件。');
  const v = value as Record<string, unknown>;
  if (v.schemaVersion !== 1) throw new Error('資料版本不支援，請使用下載的範本。');
  for (const key of ['name', 'brand', 'memoryNote'] as const) {
    if (typeof v[key] !== 'string' || (v[key] as string).trim().length === 0 || (v[key] as string).length > (key === 'memoryNote' ? 80 : 24)) {
      throw new Error(`${key === 'name' ? '姓名' : key === 'brand' ? '品牌' : '回憶內容'}不可留空或過長。`);
    }
  }
  if (!Number.isInteger(v.year) || Number(v.year) < 2000 || Number(v.year) > 2100) throw new Error('年份須介乎 2000 至 2100。');
  if (!validDate(v.firstDay) || String(v.firstDay) > `${v.year}-12-31`) throw new Error('入行日期須為有效日期，且不可遲於報告年度。');
  if (!validDate(v.memoryDate) || !String(v.memoryDate).startsWith(`${v.year}-`)) throw new Error('回憶日期須在報告年度內。');
  if (typeof v.memoryTime !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(v.memoryTime)) throw new Error('回憶時間須為 HH:MM 格式。');
  for (const key of countKeys) {
    if (typeof v[key] !== 'number' || !Number.isInteger(v[key]) || Number(v[key]) < 0 || Number(v[key]) > 100000000) throw new Error('家庭、保單及服務次數須為非負整數。');
  }
  for (const key of amountKeys) {
    if (typeof v[key] !== 'number' || !Number.isFinite(v[key]) || Number(v[key]) < 0 || Number(v[key]) > 1e12) throw new Error('金額與學習時數須為有效的非負數。');
  }
  if (Number(v.newFamilies) > Number(v.families)) throw new Error('新增家庭不可多於服務家庭總數。');
  if (!Array.isArray(v.monthlyPremium) || v.monthlyPremium.length !== 12 || v.monthlyPremium.some(n => typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > 1e12)) throw new Error('每月首年保費須提供 12 個有效的非負數。');
  if (typeof v.isDemo !== 'boolean') throw new Error('請標示資料是否為示範。');
  return {
    schemaVersion: 1, name: String(v.name).trim(), brand: String(v.brand).trim(), year: Number(v.year),
    firstDay: v.firstDay as string, memoryDate: v.memoryDate as string, memoryTime: v.memoryTime as string,
    memoryNote: String(v.memoryNote).trim(), isDemo: v.isDemo,
    ...Object.fromEntries([...countKeys, ...amountKeys].map(key => [key, v[key]])),
    monthlyPremium: [...v.monthlyPremium],
  } as ReportData;
}

const storageKey = 'guardian-year.report.v1';
export function readReport(): ReportData {
  try { const raw = localStorage.getItem(storageKey); return raw ? parseReport(JSON.parse(raw)) : { ...demoReport, monthlyPremium: [...demoReport.monthlyPremium] }; }
  catch { return { ...demoReport, monthlyPremium: [...demoReport.monthlyPremium] }; }
}
export function saveReport(data: ReportData): boolean {
  try { localStorage.setItem(storageKey, JSON.stringify(data)); return true; } catch { return false; }
}
export const premiumTotal = (r: ReportData) => r.monthlyPremium.reduce((sum, n) => sum + n, 0);
export const annualWord = (r: ReportData) => r.families > 0 && r.reviews >= r.families * 2 ? '在場' : r.newFamilies > 0 ? '同行' : '用心';
export const money = (n: number) => new Intl.NumberFormat('zh-HK', { maximumFractionDigits: 0 }).format(n);
export function compactMoney(n: number) {
  if (n >= 1e8) return { number: n / 1e8, unit: '億港元' };
  if (n >= 1e4) return { number: n / 1e4, unit: '萬港元' };
  return { number: n, unit: '港元' };
}
export function tenureDays(r: ReportData) {
  return Math.max(1, Math.floor((Date.parse(`${r.year}-12-31T00:00:00Z`) - Date.parse(`${r.firstDay}T00:00:00Z`)) / 86400000) + 1);
}
export function downloadFile(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
