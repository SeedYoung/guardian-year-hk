export type Keyword = { word: string; count: number };

export type ReportData = {
  schemaVersion: 2;
  name: string;
  brand: string;
  year: number;
  /** 群組建立日期，即第一次呼叫 Cyber 的那天 */
  groupCreatedDay: string;
  /** 「需求指令已收到，馬上動起來」出現次數 */
  triggerCount: number;
  /** 去重後的客戶數 */
  customers: number;
  birthdayReminders: number;
  birthdayMessages: number;
  /** 年度完成服務總數 */
  servicesDone: number;
  /** 四類代表服務：保單行政、續保跟進、理賠支援、Pending 跟進 */
  serviceBreakdown: number[];
  policyReviews: number;
  policyDocs: number;
  proposals: number;
  qaCount: number;
  underwriting: number;
  hoursSaved: number;
  lateDate: string;
  lateTime: string;
  lateTopic: string;
  keywords: Keyword[];
  newOrders: number;
  newPremium: number;
  showResults: boolean;
  isDemo: boolean;
};

export const maxKeywords = 150;
export const serviceLabels = ['保單行政', '續保跟進', '理賠支援', 'Pending 跟進'] as const;
export const savedForOptions = ['客戶', '家人', '自己', '下一個目標'] as const;
export const wishOptions = [
  '客戶服務更細緻',
  '保單跟進更省心',
  '計劃書製作更高效',
  '產品知識回覆更及時',
  '新人培訓更有系統',
  '團隊管理更清晰',
] as const;
export const wishCustomLabel = '我還有一個想法';

export const demoReport: ReportData = {
  schemaVersion: 2,
  name: '陳曉晴',
  brand: 'SalesHub',
  year: 2026,
  groupCreatedDay: '2023-03-15',
  triggerCount: 1286,
  customers: 214,
  birthdayReminders: 168,
  birthdayMessages: 96,
  servicesDone: 642,
  serviceBreakdown: [268, 154, 87, 133],
  policyReviews: 74,
  policyDocs: 96,
  proposals: 58,
  qaCount: 213,
  underwriting: 47,
  hoursSaved: 312,
  lateDate: '2026-08-19',
  lateTime: '23:47',
  lateTopic: '一份醫療理賠的補件',
  keywords: [
    { word: '保單', count: 342 },
    { word: '續保', count: 298 },
    { word: '理賠', count: 265 },
    { word: '醫療', count: 231 },
    { word: '危疾', count: 208 },
    { word: '補件', count: 187 },
    { word: '核保', count: 164 },
    { word: '儲蓄', count: 149 },
    { word: '保額', count: 132 },
    { word: '受益人', count: 118 },
    { word: '計劃書', count: 104 },
    { word: '現金價值', count: 96 },
    { word: '年金', count: 88 },
    { word: '體檢', count: 79 },
    { word: '保費', count: 71 },
    { word: '醫療報告', count: 63 },
    { word: '保障範圍', count: 55 },
    { word: '退休', count: 48 },
    { word: '預約', count: 41 },
    { word: '客戶', count: 35 },
    { word: '跟進', count: 156 },
    { word: '保障', count: 141 },
    { word: '分紅', count: 109 },
    { word: '投保', count: 102 },
    { word: '儲備', count: 85 },
    { word: '住院', count: 83 },
    { word: '審批', count: 76 },
    { word: '供款', count: 68 },
    { word: '家庭', count: 66 },
    { word: '意外', count: 64 },
    { word: '豁免', count: 60 },
    { word: '自付額', count: 58 },
    { word: '索償', count: 53 },
    { word: '生日提醒', count: 51 },
    { word: '門診', count: 49 },
    { word: '保單重溫', count: 46 },
    { word: '繳費', count: 45 },
    { word: '轉介', count: 44 },
    { word: '風險', count: 43 },
    { word: '診斷', count: 40 },
    { word: '查詢', count: 39 },
    { word: '電話回訪', count: 38 },
    { word: '健康', count: 37 },
    { word: '照護', count: 36 },
    { word: '安排', count: 34 },
    { word: '年度檢視', count: 33 },
    { word: '通知', count: 32 },
    { word: '陪伴', count: 31 },
    { word: '配對', count: 30 },
    { word: '文件', count: 29 },
    { word: '核對', count: 28 },
    { word: '分析', count: 27 },
    { word: '服務', count: 26 },
    { word: '建議', count: 25 },
    { word: '需求', count: 24 },
    { word: '預算', count: 23 },
    { word: '承保', count: 22 },
    { word: '整理', count: 21 },
    { word: '提醒', count: 20 },
    { word: '聆聽', count: 19 },
    { word: '覆核', count: 18 },
    { word: '康復', count: 17 },
    { word: '支援', count: 16 },
    { word: '紀錄', count: 15 },
    { word: '長期護理', count: 14 },
    { word: '家庭規劃', count: 13 },
    { word: '受保人', count: 12 },
    { word: '保障缺口', count: 11 },
    { word: '住院津貼', count: 10 },
    { word: '自願醫保', count: 10 },
    { word: '儲蓄目標', count: 10 },
    { word: '保障年期', count: 10 },
    { word: '供款期', count: 10 },
    { word: '付款', count: 10 },
    { word: '申請', count: 9 },
    { word: '會面', count: 9 },
    { word: '聯絡', count: 9 },
    { word: '批核', count: 9 },
    { word: '到期', count: 9 },
    { word: '生效', count: 9 },
    { word: '簽署', count: 8 },
    { word: '報價', count: 8 },
    { word: '填表', count: 8 },
    { word: '提交', count: 8 },
    { word: '證明', count: 8 },
    { word: '進度', count: 8 },
    { word: '批註', count: 7 },
    { word: '配偶', count: 7 },
    { word: '子女', count: 7 },
    { word: '生活', count: 7 },
    { word: '開支', count: 7 },
    { word: '藥費', count: 7 },
    { word: '病房', count: 6 },
    { word: '手術', count: 6 },
    { word: '康健', count: 6 },
    { word: '家屬', count: 6 },
    { word: '遺產', count: 6 },
    { word: '傳承', count: 6 },
    { word: '投保人', count: 5 },
    { word: '付款人', count: 5 },
    { word: '免責額', count: 5 },
    { word: '退保價值', count: 5 },
    { word: '紅利', count: 5 },
    { word: '選項', count: 5 },
    { word: '註冊', count: 4 },
    { word: '教育基金', count: 4 },
    { word: '入院', count: 4 },
    { word: '出院', count: 4 },
    { word: '診症', count: 4 },
    { word: '專科', count: 4 },
    { word: '檢測', count: 3 },
    { word: '轉帳', count: 3 },
    { word: '收據', count: 3 },
    { word: '扣款', count: 3 },
    { word: '備忘', count: 3 },
    { word: '跟進日期', count: 3 },
  ],
  newOrders: 96,
  newPremium: 8640000,
  showResults: true,
  isDemo: true,
};

const countKeys = ['triggerCount', 'customers', 'birthdayReminders', 'birthdayMessages', 'servicesDone', 'policyReviews', 'policyDocs', 'proposals', 'qaCount', 'underwriting', 'newOrders'] as const;
const amountKeys = ['hoursSaved', 'newPremium'] as const;
const countLabels: Record<(typeof countKeys)[number], string> = {
  triggerCount: '「動起來」出現次數',
  customers: '去重客戶數',
  birthdayReminders: '生日提醒次數',
  birthdayMessages: '祝福文案份數',
  servicesDone: '完成服務數',
  policyReviews: '保單重溫份數',
  policyDocs: '保單資料整理份數',
  proposals: '計劃書及報告份數',
  qaCount: '產品知識問答次數',
  underwriting: '核保支援次數',
  newOrders: '已生效新單數',
};

const validDate = (v: unknown): v is string => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + 'T00:00:00Z');
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

export function keywordsToText(list: Keyword[]): string {
  return list.map(k => `${k.word} ${k.count}`).join('\n');
}

export function textToKeywords(text: string): Keyword[] {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const m = line.match(/^(.+?)[\s,，、:：]+([0-9]+)$/);
      if (!m) throw new Error(`關鍵詞「${line}」格式有誤，請用「詞語 次數」。`);
      return { word: m[1].trim(), count: Number(m[2]) };
    });
}

export function parseReport(value: unknown): ReportData {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('請提供有效的 JSON 資料物件。');
  const v = value as Record<string, unknown>;
  if (v.schemaVersion !== 2) throw new Error('資料版本不支援，請使用下載的範本。');
  for (const key of ['name', 'brand'] as const) {
    if (typeof v[key] !== 'string' || (v[key] as string).trim().length === 0 || (v[key] as string).length > 24) {
      throw new Error(`${key === 'name' ? '姓名' : '品牌'}不可留空或過長。`);
    }
  }
  if (typeof v.lateTopic !== 'string' || (v.lateTopic as string).trim().length === 0 || (v.lateTopic as string).length > 40) throw new Error('工作主題不可留空或過長（最多 40 字）。');
  if (!Number.isInteger(v.year) || Number(v.year) < 2000 || Number(v.year) > 2100) throw new Error('年份須介乎 2000 至 2100。');
  if (!validDate(v.groupCreatedDay) || String(v.groupCreatedDay) > `${v.year}-12-31`) throw new Error('群組建立日期須為有效日期，且不可遲於報告年度。');
  if (!validDate(v.lateDate) || !String(v.lateDate).startsWith(`${v.year}-`)) throw new Error('那個晚上須在報告年度內。');
  if (typeof v.lateTime !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(v.lateTime)) throw new Error('時間須為 HH:MM 格式。');
  for (const key of countKeys) {
    if (typeof v[key] !== 'number' || !Number.isInteger(v[key]) || Number(v[key]) < 0 || Number(v[key]) > 100000000) throw new Error(`${countLabels[key]}須為非負整數。`);
  }
  for (const key of amountKeys) {
    if (typeof v[key] !== 'number' || !Number.isFinite(v[key]) || Number(v[key]) < 0 || Number(v[key]) > 1e12) throw new Error('節省時數及保費須為有效的非負數。');
  }
  if (!Array.isArray(v.serviceBreakdown) || v.serviceBreakdown.length !== 4 || v.serviceBreakdown.some(n => typeof n !== 'number' || !Number.isInteger(n) || n < 0)) throw new Error('四類代表服務須提供 4 個非負整數。');
  const breakdownSum = (v.serviceBreakdown as number[]).reduce((a, b) => a + b, 0);
  if (breakdownSum > Number(v.servicesDone)) throw new Error('四類代表服務合計不可多於完成服務總數。');
  if (Number(v.birthdayMessages) > Number(v.birthdayReminders)) throw new Error('祝福文案份數不可多於生日提醒次數。');
  if (!Array.isArray(v.keywords) || v.keywords.length < 1 || v.keywords.length > maxKeywords) throw new Error(`年度關鍵詞須為 1 至 ${maxKeywords} 個。`);
  const keywords = (v.keywords as unknown[]).map(item => {
    const k = item as Record<string, unknown>;
    if (!k || typeof k.word !== 'string' || k.word.trim().length === 0 || k.word.length > 12) throw new Error('每個關鍵詞不可留空，最多 12 字。');
    if (typeof k.count !== 'number' || !Number.isInteger(k.count) || k.count < 0) throw new Error('關鍵詞次數須為非負整數。');
    return { word: k.word.trim(), count: k.count };
  });
  if (typeof v.isDemo !== 'boolean') throw new Error('請標示資料是否為示範。');
  if (typeof v.showResults !== 'boolean') throw new Error('請標示是否顯示年度成果。');
  return {
    schemaVersion: 2,
    name: String(v.name).trim(),
    brand: String(v.brand).trim(),
    year: Number(v.year),
    groupCreatedDay: v.groupCreatedDay as string,
    lateDate: v.lateDate as string,
    lateTime: v.lateTime as string,
    lateTopic: String(v.lateTopic).trim(),
    ...Object.fromEntries([...countKeys, ...amountKeys].map(key => [key, v[key]])),
    serviceBreakdown: [...(v.serviceBreakdown as number[])],
    keywords,
    showResults: v.showResults,
    isDemo: v.isDemo,
  } as ReportData;
}

const storageKey = 'service-footprints.report.v2';
export function readReport(): ReportData {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? parseReport(JSON.parse(raw)) : cloneDemo();
  } catch {
    return cloneDemo();
  }
}
function cloneDemo(): ReportData {
  return { ...demoReport, serviceBreakdown: [...demoReport.serviceBreakdown], keywords: demoReport.keywords.map(k => ({ ...k })) };
}
export function saveReport(data: ReportData): boolean {
  try { localStorage.setItem(storageKey, JSON.stringify(data)); return true; } catch { return false; }
}
export const money = (n: number) => new Intl.NumberFormat('zh-HK', { maximumFractionDigits: 0 }).format(n);
export function compactMoney(n: number) {
  if (n >= 1e8) return { number: n / 1e8, unit: '億港元' };
  if (n >= 1e4) return { number: n / 1e4, unit: '萬港元' };
  return { number: n, unit: '港元' };
}
/** 由群組建立日至報告年度最後一日的同行天數 */
export function tenureDays(r: ReportData) {
  return Math.max(1, Math.floor((Date.parse(`${r.year}-12-31T00:00:00Z`) - Date.parse(`${r.groupCreatedDay}T00:00:00Z`)) / 86400000) + 1);
}
export function downloadFile(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
