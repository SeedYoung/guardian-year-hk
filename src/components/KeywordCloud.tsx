import { useMemo, useState, type CSSProperties } from 'react';
import type { Keyword } from '../data/report';

const width = 368;
const height = 302;
const cell = 1;
const columns = width / (2 * cell);
const rows = height / cell;
const pastelHues = [194, 22, 156, 267, 44, 334, 212, 92];

// Left and right edges of the left wing at each height, in logo coordinates.
// The notch between the upper and lower lobes is part of the packing boundary.
const wing = [
  [16, 10, 14], [25, 9, 48], [44, 9, 80], [70, 11, 116],
  [102, 15, 145], [133, 25, 164], [153, 42, 169], [173, 91, 169],
  [185, 78, 168], [211, 58, 162], [243, 51, 149], [267, 54, 134],
  [283, 68, 117], [291, 87, 99],
];
const wingMask = new Uint8Array(rows * columns);
for (let i = 1; i < wing.length; i++) {
  const [y0, left0, right0] = wing[i - 1];
  const [y1, left1, right1] = wing[i];
  for (let y = Math.ceil(y0 / cell); y < y1 / cell; y++) {
    const t = (y * cell - y0) / (y1 - y0);
    const left = Math.ceil((left0 + t * (left1 - left0)) / cell);
    const right = Math.floor((right0 + t * (right1 - right0)) / cell);
    wingMask.fill(1, y * columns + left, y * columns + right);
  }
}
const wingArea = wingMask.reduce((sum, v) => sum + v, 0) * cell * cell;

type CloudWord = Keyword & { index: number; length: number; advance: number; tracking: number; weight: number };
type Placement = { word: CloudWord; x: number; y: number; size: number; angle?: number; vertical?: boolean };

// Reclaim pockets left by the initial placement. A histogram of free cell heights
// enumerates the maximal empty rectangles, including the space under the word itself.
function fillWingGaps(placed: Placement[], free: Uint8Array, mirror: boolean, base: number) {
  const heights = new Uint16Array(columns + 1);
  const stack = new Uint16Array(columns + 1);
  for (let pass = 0; pass < 2; pass++) {
    for (const item of placed) {
      const advanceX = item.vertical ? 1 : item.word.advance;
      const advanceY = item.vertical ? item.word.advance : 1;
      const centerX = mirror ? width - item.x : item.x;
      const oldW = Math.ceil(advanceX * item.size + .7);
      const oldH = Math.ceil(advanceY * item.size + .7);
      let bx = Math.round(centerX - oldW / 2), by = Math.round(item.y - oldH / 2);
      for (let y = by; y < by + oldH; y++) free.fill(1, y * columns + bx, y * columns + bx + oldW);

      let bestSize = item.size, distance = Infinity;
      const limit = Math.min(44, base * item.word.weight * 1.6);
      heights.fill(0);
      for (let y = 0; y < rows; y++) {
        let depth = 0;
        for (let x = 0; x <= columns; x++) {
          heights[x] = x < columns && free[y * columns + x] ? heights[x] + 1 : 0;
          while (depth && heights[stack[depth - 1]] > heights[x]) {
            const h = heights[stack[--depth]];
            const left = depth ? stack[depth - 1] + 1 : 0;
            const size = Math.min(limit, (x - left - .71) / advanceX, (h - .71) / advanceY);
            if (size <= item.size + .15 || size < bestSize) continue;
            const wNew = Math.ceil(size * advanceX + .7), hNew = Math.ceil(size * advanceY + .7);
            const nx = Math.max(left, Math.min(x - wNew, Math.round(centerX - wNew / 2)));
            const ny = Math.max(y + 1 - h, Math.min(y + 1 - hNew, Math.round(item.y - hNew / 2)));
            const d = (nx + wNew / 2 - centerX) ** 2 + (ny + hNew / 2 - item.y) ** 2;
            if (size > bestSize || d < distance) { bestSize = size; bx = nx; by = ny; distance = d; }
          }
          stack[depth++] = x;
        }
      }
      const w = Math.ceil(advanceX * bestSize + .7), h = Math.ceil(advanceY * bestSize + .7);
      for (let y = by; y < by + h; y++) free.fill(0, y * columns + bx, y * columns + bx + w);
      item.x = mirror ? width - bx - w / 2 : bx + w / 2;
      item.y = by + h / 2;
      item.size = bestSize;
    }
  }
}

function packWing(words: CloudWord[], mirror: boolean): Placement[] {
  if (!words.length) return [];
  const area = words.reduce((sum, w) => sum + w.advance * w.weight ** 2, 0);
  const base = Math.sqrt(1.02 * wingArea / area);
  const letters = words.reduce((sum, w) => sum + w.length, 0);
  const smallest = Math.min(7.4, .5 * Math.sqrt(wingArea / letters));
  const stride = columns + 1;
  const prefix = new Uint16Array((rows + 1) * stride);

  // Fit each word into the remaining space. Narrow gaps can hold upright text.
  // A complete retry is only needed if an unusually dense import runs out of room.
  for (let scale = 1; ; scale *= .9) {
    const free = wingMask.slice();
    const placed: Placement[] = [];
    for (const [i, word] of words.entries()) {
      for (let y = 0; y < rows; y++) {
        let sum = 0;
        for (let x = 0; x < columns; x++) {
          sum += free[y * columns + x];
          prefix[(y + 1) * stride + x + 1] = prefix[y * stride + x + 1] + sum;
        }
      }
      const sequence = i + (mirror ? 5 : 0);
      const targetX = i === 0 ? 86 : 12 + 153 * ((sequence * .618034) % 1);
      const targetY = i === 0 ? (mirror ? 108 : 118) : i === 1 ? 221 : 18 + 264 * ((sequence * .414214) % 1);
      const ideal = Math.max(smallest, Math.min(44, base * word.weight)) * scale;
      const minimum = Math.max(smallest * scale, ideal * .47);
      let found = false;
      for (let size = ideal; !found; size = Math.max(minimum, size * .9)) {
        for (const vertical of [false, true]) {
          if (vertical && (i < 6 || size >= ideal * .91)) continue;
          const w = Math.ceil(((vertical ? 1 : word.advance) * size + .7) / cell);
          const h = Math.ceil(((vertical ? word.advance : 1) * size + .7) / cell);
          let distance = Infinity, bx = 0, by = 0;
          for (let y = 0; y + h <= rows; y++) {
            const dy = ((y + h / 2) * cell - targetY) ** 2;
            if (dy >= distance) continue;
            for (let x = 0; x + w <= columns; x++) {
              const p = y * stride + x;
              if (prefix[p + h * stride + w] - prefix[p + h * stride] - prefix[p + w] + prefix[p] !== w * h) continue;
              const d = ((x + w / 2) * cell - targetX) ** 2 + dy;
              if (d < distance) { distance = d; bx = x; by = y; }
            }
          }
          if (distance === Infinity) continue;
          for (let y = by; y < by + h; y++) free.fill(0, y * columns + bx, y * columns + bx + w);
          const x = (bx + w / 2) * cell;
          placed.push({ word, size, x: mirror ? width - x : x, y: (by + h / 2) * cell, vertical });
          found = true;
          break;
        }
        if (size === minimum) break;
      }
      if (!found) break;
    }
    if (placed.length === words.length) {
      fillWingGaps(placed, free, mirror, base);
      return placed;
    }
  }
}

function layoutKeywords(keywords: Keyword[]): Placement[] {
  const sorted = [...keywords].sort((a, b) => b.count - a.count);
  const high = sorted[0].count, low = sorted[sorted.length - 1].count;
  const words = sorted.map((k, index) => {
    const length = Array.from(k.word).length;
    const tracking = index < 12 ? -.085 : index < 36 ? -.06 : -.035;
    return {
      ...k, index, length, tracking, advance: length + (length - 1) * tracking,
      weight: .52 + 2.45 * (high === low ? .5 : ((k.count - low) / (high - low)) ** .85),
    };
  });
  if (words.length === 1) return [{ word: words[0], x: 184, y: 151, size: Math.min(45, 310 / words[0].advance) }];
  const spine: Placement[] = [];
  if (words.length >= 8) {
    function take(x: number, y: number, span: number, maxSize: number, angle = 0) {
      const preferred = Math.floor(words.length * .55);
      const offset = words.slice(preferred).findIndex(w => w.length <= 3);
      const [word] = words.splice(preferred + Math.max(0, offset), 1);
      spine.push({ word, x, y, size: Math.min(maxSize, span / word.advance), angle });
    }
    // Short rows widen at the thorax and taper towards the abdomen.
    if (words.length >= 32) {
      for (const [y, span] of [[114, 20], [127, 28], [143, 30], [158, 28], [173, 26], [187, 25], [200, 23], [212, 21], [223, 17]]) {
        take(184, y, span, span / 2);
      }
      for (const side of [-1, 1]) {
        take(184 + side * 35, 61, 21, 8, -side * 28);
        take(184 + side * 17, 80, 22, 9, -side * 56);
        take(184 + side * 7, 99, 16, 7, -side * 70);
      }
    } else {
      take(184, 140, 27, 14);
      take(184, 155, 22, 12);
      take(170, 116, 28, 10, 55);
      take(198, 116, 28, 10, -55);
    }
  }
  const left = packWing(words.filter((_, i) => i % 2 === 0), false);
  const right = packWing(words.filter((_, i) => i % 2 === 1), true);
  return [...left, ...right, ...spine].sort((a, b) => a.word.index - b.word.index);
}

export function KeywordCloud({ keywords }: { keywords: Keyword[] }) {
  const placements = useMemo(() => layoutKeywords(keywords), [keywords]);
  const [active, setActive] = useState<number | null>(null);
  const selected = active === null ? undefined : placements[active]?.word;
  return <div className="keyword-figure reveal">
    <div className="keyword-cloud" role="group" aria-label="SalesHub 蝴蝶形年度關鍵詞">
      {placements.map(({ word, x, y, size, angle, vertical }) => <button
        key={word.index} className={`keyword ${word.index < 12 ? 'keyword-major' : word.index < 36 ? 'keyword-medium' : ''}`} style={{
          left: `${x / width * 100}%`, top: `${y / height * 100}%`,
          fontSize: `${size / width * 100}cqw`,
          letterSpacing: `${word.tracking}em`,
          paddingInlineEnd: `${-word.tracking}em`,
          color: `hsl(${pastelHues[word.index % pastelHues.length] + Math.floor(word.index / pastelHues.length) * .85} 80% ${78 + word.index % 5}%)`,
          writingMode: vertical ? 'vertical-rl' : undefined,
          '--angle': `${angle || 0}deg`,
        } as CSSProperties}
        aria-pressed={active === word.index} onClick={() => setActive(word.index)}>{word.word}</button>)}
    </div>
    <p className="keyword-reply" role="status">{selected
      ? `「${selected.word}」今年提及 ${selected.count} 次`
      : '點選任何一個詞，看看它出現了多少次。'}</p>
  </div>;
}
