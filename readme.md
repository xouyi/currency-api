# Currency API

Free exchange rates for 30 currencies as static JSON files. No key, no sign-up.

The rates are the [European Central Bank's euro foreign exchange reference rates](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html). A GitHub Action fetches them on working days, shortly after the ECB publishes them around 16:00 CET. They are for information only, not for transactions.

Try it: **https://xouyi.github.io/currency-api/**

## Endpoints

### One pair

```
https://xouyi.github.io/currency-api/api/{FROM}_{TO}.json
```

`https://xouyi.github.io/currency-api/api/USD_TRY.json`

```json
{
  "fromCurrency": "USD",
  "toCurrency": "TRY",
  "rate": 51.8376,
  "lastUpdate": 1798675200000,
  "date": "2026-12-31"
}
```

`rate` is how much of `toCurrency` you get for 1 `fromCurrency`.

### All rates for one base currency

```
https://xouyi.github.io/currency-api/api/{BASE}.json
```

`https://xouyi.github.io/currency-api/api/USD.json`

```json
{
  "base": "USD",
  "date": "2026-12-31",
  "lastUpdate": 1798675200000,
  "rates": {
    "AUD": 1.5427492,
    "EUR": 0.94473311,
    "TRY": 51.8376
  }
}
```

### Fields

| Field | Meaning |
| --- | --- |
| `date` | The day the ECB rates are from (`YYYY-MM-DD`). |
| `lastUpdate` | The same day as a Unix timestamp in milliseconds (midnight UTC). |
| `rate`, `rates` | Rounded to 8 significant digits. |

### Other hosts

The same files are also available from GitHub directly and through the jsDelivr CDN:

```
https://raw.githubusercontent.com/xouyi/currency-api/main/api/USD_TRY.json
https://cdn.jsdelivr.net/gh/xouyi/currency-api@main/api/USD_TRY.json
```

## Example

```js
const { rate } = await fetch('https://xouyi.github.io/currency-api/api/USD_EUR.json').then((r) => r.json());
console.log(`100 USD = ${(100 * rate).toFixed(2)} EUR`);
```

## Currencies

AUD, BRL, CAD, CHF, CNY, CZK, DKK, EUR, GBP, HKD, HUF, IDR, ILS, INR, ISK, JPY, KRW, MXN, MYR, NOK, NZD, PHP, PLN, RON, SEK, SGD, THB, TRY, USD, ZAR

The list follows the ECB feed, so it changes if the ECB adds or drops a currency.

## Run it yourself

Needs Node.js 24 or newer, and no dependencies.

```
npm start   # fetch the ECB rates and rewrite the api/ folder
npm test
```
