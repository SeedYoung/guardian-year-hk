# 守護有光 · 視覺與互動規格

固定內容：所有職級均為個人 Agent；資料為明確標示的 mock。

## 視覺來源

- cover-concept.png：1536×1024，桌面封面。
- story-concept.png：1024×1536，家庭章節與手機敘事排版。
- final-concept.png：1536×1024，年度卡片完成狀態。
- 網易雲 2023 官方文章及動效篇：海浪、淡入淡出、文字逐行、單父容器手勢、3D 揭曉、SVG 山峰。

## Tokens

- cream #fff1d8，accent #ffdbaf，navy #132a51，sky #5d65a0，pink #e5a0bd。
- 背景：粉紫黃昏天空、深藍海洋，圖像不加全圖染色。
- serif: Noto Serif TC / PMingLiU / Georgia；body: Microsoft JhengHei / system-ui。
- Desktop H1 76–90px，chapter 38–48px，number 128–160px，body 20–24px。
- Mobile H1 38–44px，chapter 26–30px，number 94–112px，body 16–18px。
- Header 48px desktop / 24px mobile；content max-width 1200px，left 10%；footer safe area。
- Buttons：cream 霧面透明膠囊、navy 文字；secondary 透明線條或下劃線；icons 1.5px outline。
- 容器：全屏畫布、開放敘事排版；只有年度卡片與資料編輯器使用面板。

## 章節

封面 → 初心 → 相遇的家庭 → 保障的份量 → 承諾兌現 → 一年的足跡 → 記得的時刻 → 年度關鍵詞 → 年度卡片。

## 鎖定封面文案

守護有光 / 示範數據 / 2026 / 每一份信任 / 都有你的回音 / 你的年度守護報告 /
致 每一位用心守護的你 / 這一年，你讓多少個明天，更安心。 / 開啟我的年度 / 編輯我的資料 /
2026 AGENT YEAR IN REVIEW / 01 / 09

## 互動及技術

React 18 + TypeScript + Vite；Hammer.js 2.0.8；react-transition-group 4.4.5；GSAP 3.12.7；CSS/SVG；原生 H5 Audio。
可配置 route table；單父容器手勢和頻控；逐頁預載背景；掛載清理動畫；prefers-reduced-motion；鍵盤、按鈕、滾輪兼容。
資料僅存目前瀏覽器 localStorage，JSON 匯入須嚴格校驗；無個別客戶或保單識別資料。

有意差異：AI 原創海岸美術，沒有原版素材或其 App RPC、內部監控及後台；Vite 僅為本項目的建置工具，原文未證實原版用 Vite。
