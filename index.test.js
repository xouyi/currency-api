import assert from 'node:assert/strict';
import test from 'node:test';
import { buildFiles, parseEcb } from './index.js';

const xml = `<Cube><Cube time='2026-12-31'>
  <Cube currency='USD' rate='1.0585'/>
  <Cube currency='GBP' rate='0.83300'/>
  <Cube currency='IDR' rate='19594.51'/>
</Cube></Cube>`;

test('parseEcb reads the date and adds EUR as the base', () => {
  assert.deepEqual(parseEcb(xml), {
    date: '2026-12-31',
    rates: { EUR: 1, USD: 1.0585, GBP: 0.833, IDR: 19594.51 },
  });
});

test('parseEcb rejects a response without rates', () => {
  assert.throws(() => parseEcb('<html>Service unavailable</html>'));
  assert.throws(() => parseEcb("<Cube time='2026-12-31'></Cube>"));
});

test('buildFiles converts in the right direction', () => {
  const files = buildFiles(parseEcb(xml));
  assert.equal(files['EUR_USD.json'].rate, 1.0585);
  assert.equal(files['USD_EUR.json'].rate, 0.94473311);
  assert.equal(files['USD_USD.json'].rate, 1);
  assert.equal(files['USD_GBP.json'].rate, 0.78696268);
});

test('buildFiles keeps precision for tiny rates', () => {
  assert.equal(buildFiles(parseEcb(xml))['IDR_GBP.json'].rate, 0.000042511908);
});

test('buildFiles writes one file per pair and one per base', () => {
  const files = buildFiles(parseEcb(xml));
  assert.equal(Object.keys(files).length, 4 * 4 + 4);
  assert.deepEqual(files['EUR_USD.json'], {
    fromCurrency: 'EUR',
    toCurrency: 'USD',
    rate: 1.0585,
    lastUpdate: Date.UTC(2026, 11, 31),
    date: '2026-12-31',
  });
  assert.deepEqual(files['GBP.json'], {
    base: 'GBP',
    date: '2026-12-31',
    lastUpdate: Date.UTC(2026, 11, 31),
    rates: { EUR: 1.2004802, GBP: 1, IDR: 23522.821, USD: 1.2707083 },
  });
});
