import type { Metrics, PredictionRow } from '../api/contract';

export const EXPECTED_PER_DAY = 144;

export const pad = (n: number) => String(n).padStart(2, '0');
export const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
export const avg = (xs: number[]) => (xs.length ? sum(xs) / xs.length : 0);

export const dateOf = (ts: string) => ts.slice(0, 10);
export const timeOf = (ts: string) => ts.slice(11, 16);
export const hourOf = (ts: string) => Number(ts.slice(11, 13));

export function groupByDay(rows: PredictionRow[]) {
  const map = new Map<string, PredictionRow[]>();
  for (const r of rows) {
    const d = dateOf(r.timestamp);
    const list = map.get(d);
    if (list) list.push(r);
    else map.set(d, [r]);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, dayRows]) => ({
      date,
      rows: dayRows,
      complete: dayRows.length === EXPECTED_PER_DAY,
    }));
}

export function metrics(
  rows: { actual: number; predicted: number }[],
): Metrics {
  const n = rows.length;
  const mean = avg(rows.map((r) => r.actual));
  let ae = 0,
    se = 0,
    st = 0;
  for (const r of rows) {
    const e = r.actual - r.predicted;
    ae += Math.abs(e);
    se += e * e;
    st += (r.actual - mean) ** 2;
  }
  return { mae: ae / n, mse: se / n, rmse: Math.sqrt(se / n), r2: 1 - se / st };
}

export function percentile(values: number[], p: number) {
  const s = [...values].sort((a, b) => a - b);
  const i = ((s.length - 1) * p) / 100;
  const lo = Math.floor(i),
    hi = Math.ceil(i);
  return s[lo] + (s[hi] - s[lo]) * (i - lo);
}

export function histogram(values: number[], bins = 30) {
  const min = Math.min(...values),
    max = Math.max(...values);
  const width = (max - min) / bins || 1;
  const out = Array.from({ length: bins }, (_, i) => ({
    x0: min + i * width,
    x1: min + (i + 1) * width,
    count: 0,
  }));
  for (const v of values)
    out[Math.min(bins - 1, Math.floor((v - min) / width))].count++;
  return out;
}

export function errorByHour(rows: PredictionRow[]) {
  return Array.from({ length: 24 }, (_, h) => {
    const r = rows.filter((x) => hourOf(x.timestamp) === h);
    return {
      hour: `${pad(h)}:00`,
      mae: +avg(r.map((x) => x.absolute_error)).toFixed(2),
      n: r.length,
    };
  });
}

export function downsample<T>(items: T[], max: number) {
  const step = Math.ceil(items.length / max);
  return step <= 1 ? items : items.filter((_, i) => i % step === 0);
}
