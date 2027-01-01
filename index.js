import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';

const ECB_URL = 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml';
const API_DIR = new URL('./api/', import.meta.url);

// The ECB feed says "1 EUR = <rate> <currency>" and does not list EUR itself.
export function parseEcb(xml) {
  const date = xml.match(/time=['"](\d{4}-\d{2}-\d{2})['"]/)?.[1];
  const rates = { EUR: 1 };
  for (const [, code, rate] of xml.matchAll(/currency=['"]([A-Z]{3})['"]\s+rate=['"]([\d.]+)['"]/g)) {
    rates[code] = Number(rate);
  }
  const values = Object.values(rates);
  if (!date || values.length < 2 || !values.every((rate) => Number.isFinite(rate) && rate > 0)) {
    throw new Error('Unexpected ECB response: no date or no usable rates');
  }
  return { date, rates };
}

export function buildFiles({ date, rates }) {
  // Taken from the ECB date, not the clock, so files only change when the rates do.
  const lastUpdate = Date.parse(date);
  const codes = Object.keys(rates).sort();
  const files = {};
  for (const from of codes) {
    const baseRates = {};
    for (const to of codes) {
      // Significant digits, so tiny rates such as IDR -> GBP keep their precision.
      const rate = Number((rates[to] / rates[from]).toPrecision(8));
      baseRates[to] = rate;
      files[`${from}_${to}.json`] = { fromCurrency: from, toCurrency: to, rate, lastUpdate, date };
    }
    files[`${from}.json`] = { base: from, date, lastUpdate, rates: baseRates };
  }
  return files;
}

async function main() {
  const response = await fetch(ECB_URL, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`ECB responded with HTTP ${response.status}`);
  const data = parseEcb(await response.text());
  const files = buildFiles(data);

  await mkdir(API_DIR, { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    await writeFile(new URL(name, API_DIR), JSON.stringify(content, null, 2));
  }
  // Only after a successful write: drop files of currencies the ECB stopped publishing.
  for (const name of await readdir(API_DIR)) {
    if (!(name in files)) await rm(new URL(name, API_DIR));
  }
  console.log(`Wrote ${Object.keys(files).length} files with the ECB rates of ${data.date}`);
}

if (import.meta.main) await main();
