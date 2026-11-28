import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarizeClimate, findCity, loadDaily } from '../src/data/climate.js';

const days = (n) => Array.from({ length: n }, (_, i) => `d${i}`);

test('temperatura mínima é o dia mais frio; vento é a mediana dos dias mais chuvosos', () => {
  const n = 400, time = days(n);
  const precipitation_sum = time.map((_, i) => (i < 200 ? 0 : 1 + (i - 200)));        // 200 dias secos, 200 de chuva de 1 a 200 mm
  const wind_speed_10m_max = time.map((_, i) => (i >= 380 ? 40 : 10));                // os 20 mais chuvosos têm vento de 40 km/h
  const temperature_2m_min = time.map((_, i) => 15 + (i % 7) - (i === 3 ? 12.4 : 0));
  const r = summarizeClimate({ time, precipitation_sum, wind_speed_10m_max, temperature_2m_min });
  assert.equal(r.tmin, Math.floor(15 - 12.4 + 3));
  assert.equal(r.wetDays, 200); assert.equal(r.heavyDays, 20); assert.equal(r.vRain, 40);
});

test('com poucos dias de chuva o vento não é estimado', () => {
  const time = days(365), precipitation_sum = time.map((_, i) => (i < 10 ? 5 : 0));
  const r = summarizeClimate({ time, precipitation_sum, wind_speed_10m_max: time.map(() => 20), temperature_2m_min: time.map(() => 10) });
  assert.equal(r.vRain, null); assert.equal(r.tmin, 10);
});

test('busca de cidade e de histórico montam as consultas certas', async () => {
  const urls = [];
  const fake = async (u) => { urls.push(u); return { ok: true, json: async () => (u.includes('geocoding') ? { results: [{ name: 'Aracaju', admin1: 'Sergipe', country: 'Brasil', latitude: -10.9, longitude: -37.07 }] } : { properties: { parameter: { T2M_MIN: { 20160101: 22, 20160102: -999 }, PRECTOTCORR: { 20160101: 12, 20160102: 0 }, WS10M_MAX: { 20160101: 10, 20160102: 5 } } } }) }; };
  const c = await findCity('  Aracaju ', fake);
  assert.deepEqual(c, [{ name: 'Aracaju', region: 'Sergipe', country: 'Brasil', lat: -10.9, lon: -37.07 }]);
  const { from, to, daily } = await loadDaily(c[0].lat, c[0].lon, new Date('2026-11-28'), fake);
  assert.equal(from, 2016); assert.equal(to, 2025);
  assert.ok(urls[0].includes('name=Aracaju') && urls[1].includes('start=20160101') && urls[1].includes('end=20251231') && urls[1].includes('WS10M_MAX'));
  assert.equal(daily.wind_speed_10m_max[0], 36);              // 10 m/s = 36 km/h
  assert.equal(daily.temperature_2m_min[1], null);            // -999 é dia sem dado
});

test('se a primeira busca de cidade falhar, usa o OpenStreetMap', async () => {
  const fake = async (u) => (u.includes('geocoding') ? { ok: false, status: 429 } : { ok: true, json: async () => [{ lat: '-10.9', lon: '-37.07', name: 'Aracaju', address: { city: 'Aracaju', state: 'Sergipe', country: 'Brasil' } }] });
  assert.deepEqual(await findCity('Aracaju', fake), [{ name: 'Aracaju', region: 'Sergipe', country: 'Brasil', lat: -10.9, lon: -37.07 }]);
});
