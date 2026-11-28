// Clima da cidade, buscado sozinho: o nome vira coordenadas e as coordenadas viram dez anos de dados diários
// do NASA POWER (reanálise MERRA-2, grade de 0,5° por 0,625°). Os dois números saem de contas simples e abertas.
const GEO = 'https://geocoding-api.open-meteo.com/v1/search';
const GEO_ALT = 'https://nominatim.openstreetmap.org/search';
const POWER = 'https://power.larc.nasa.gov/api/temporal/daily/point';
export const YEARS = 10;

/** Resultados possíveis para o nome digitado. Se o primeiro serviço falhar, tenta o OpenStreetMap. */
export async function findCity(name, fetcher = fetch) {
  const q = name.trim();
  try {
    const r = await fetcher(`${GEO}?name=${encodeURIComponent(q)}&count=5&language=pt&format=json`);
    if (!r.ok) throw new Error(`geocodificação ${r.status}`);
    const j = await r.json();
    return (j.results || []).map((x) => ({ name: x.name, region: x.admin1 || '', country: x.country || '', lat: x.latitude, lon: x.longitude }));
  } catch (e) {
    const r = await fetcher(`${GEO_ALT}?q=${encodeURIComponent(q)}&format=jsonv2&limit=5&addressdetails=1&accept-language=pt-BR`);
    if (!r.ok) throw new Error(`geocodificação ${r.status}`);
    const j = await r.json();
    return j.map((x) => {
      const a = x.address || {};
      return { name: a.city || a.town || a.village || a.municipality || x.name, region: a.state || '', country: a.country || '', lat: Number(x.lat), lon: Number(x.lon) };
    });
  }
}

/** Dez anos fechados de dados diários, até o fim do ano passado. Vento em km/h. */
export async function loadDaily(lat, lon, now = new Date(), fetcher = fetch) {
  const y = now.getFullYear();
  const url = `${POWER}?parameters=T2M_MIN,PRECTOTCORR,WS10M_MAX&community=AG&longitude=${lon.toFixed(3)}&latitude=${lat.toFixed(3)}&start=${y - YEARS}0101&end=${y - 1}1231&format=JSON`;
  const r = await fetcher(url); if (!r.ok) throw new Error(`histórico ${r.status}`);
  const p = (await r.json())?.properties?.parameter;
  const days = Object.keys(p?.T2M_MIN || {});
  if (!days.length) throw new Error('sem dados');
  const ok = (v) => (Number.isFinite(v) && v > -900 ? v : null);          // o POWER marca dia sem dado com -999
  const daily = {
    time: days,
    temperature_2m_min: days.map((k) => ok(p.T2M_MIN[k])),
    precipitation_sum: days.map((k) => ok(p.PRECTOTCORR[k])),
    wind_speed_10m_max: days.map((k) => { const v = ok(p.WS10M_MAX[k]); return v === null ? null : v * 3.6; }),   // m/s para km/h
  };
  return { daily, from: y - YEARS, to: y - 1 };
}

const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/**
 * Dois números a partir dos dados diários:
 *  - temperatura mínima: o dia mais frio do período (a conta é conservadora de propósito);
 *  - vento em chuva forte: a mediana do vento máximo diário a 10 m nos 10% de dias mais chuvosos, contando só dias com 1 mm ou mais.
 * Sem pelo menos 30 dias de chuva, o vento fica de fora.
 */
export function summarizeClimate(d) {
  const rows = d.time.map((_, i) => ({ t: d.temperature_2m_min[i], p: d.precipitation_sum[i], w: d.wind_speed_10m_max[i] }));
  const temps = rows.map((r) => r.t).filter((v) => Number.isFinite(v));
  const wet = rows.filter((r) => Number.isFinite(r.p) && r.p >= 1 && Number.isFinite(r.w)).sort((a, b) => b.p - a.p);
  const heavy = wet.slice(0, Math.max(10, Math.round(wet.length * 0.1)));
  return {
    tmin: temps.length ? Math.floor(Math.min(...temps)) : null,
    vRain: wet.length >= 30 ? Math.round(median(heavy.map((r) => r.w))) : null,
    wetDays: wet.length, heavyDays: heavy.length, days: rows.length,
  };
}
