/**
 * Staff Mode Only — Open-Meteo Archive API 5-Year × 7-Day (±3 days = 35 days) Weather Statistics
 * Reference coordinates: Kyoto Univ. of Education Senior High School (34.9390°N, 135.7640°E, Asia/Tokyo).
 */
import { CAMPUS_LAT, CAMPUS_LNG, getTodayJstParts } from './solar-engine.js';

const ARCHIVE_ENDPOINT = 'https://archive-api.open-meteo.com/v1/archive';
const DAILY_FIELDS = 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_mean';
const SNOW_CODES = new Set([71, 73, 75, 77, 85, 86]);

// In-memory cache keyed by "MM-DD@latestYear" to avoid duplicate requests for the same calendar date
const weatherCache = new Map();

function formatUtcIso(utcMs) {
  const d = new Date(utcMs);
  const y = String(d.getUTCFullYear()).padStart(4, '0');
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatShortMD(isoDate) {
  if (!isoDate || isoDate.length < 10) return '--/--';
  return `${Number(isoDate.slice(5, 7))}/${Number(isoDate.slice(8, 10))}`;
}

/**
 * Classifies WMO weather code into Sunny / Cloudy / Rain-Snow categories per specification.
 */
export function classifyWmoCode(code) {
  if (code == null || Number.isNaN(Number(code))) {
    return { group: 'unknown', icon: '–', label: 'データなし' };
  }
  const c = Number(code);
  if (c === 0 || c === 1) return { group: 'sunny', icon: '☀️', label: '晴れ' };
  if (c === 2) return { group: 'sunny', icon: '☀️', label: '晴時々曇' };
  if (c === 3 || c === 45 || c === 48) return { group: 'cloudy', icon: '☁️', label: '曇り' };
  if (SNOW_CODES.has(c)) return { group: 'rain', icon: '❄️', label: '雪' };
  if (c >= 51 && c <= 99) return { group: 'rain', icon: '🌧️', label: '雨' };
  return { group: 'cloudy', icon: '☁️', label: '曇り' };
}

/**
 * Safely computes [start_date, target_date, end_date] for ±3 days around (year, month, day),
 * handling leap-year 2/29 -> 2/28 fallback, month rollovers, and year rollovers via Date.UTC.
 */
export function computeWindowForYear(year, month, day) {
  const maxDayInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const safeDay = Math.min(day, maxDayInMonth);
  const baseMs = Date.UTC(year, month - 1, safeDay);
  const dayMs = 86400000;
  return {
    year,
    startDate: formatUtcIso(baseMs - 3 * dayMs),
    targetDate: formatUtcIso(baseMs),
    endDate: formatUtcIso(baseMs + 3 * dayMs)
  };
}

/**
 * Returns the 5 most recent completed historical years whose ±3-day window lies cleanly in the past.
 */
export function getTargetHistoryYears(month = 6, day = 15, nowDate = new Date()) {
  const todayJst = getTodayJstParts(nowDate);
  const cutoffIso = formatUtcIso(Date.UTC(todayJst.year, todayJst.month - 1, todayJst.day - 2));
  let latestYear = todayJst.year - 1;
  if (computeWindowForYear(latestYear, month, day).endDate > cutoffIso) {
    latestYear -= 1;
  }
  return [latestYear, latestYear - 1, latestYear - 2, latestYear - 3, latestYear - 4];
}

function buildArchiveUrl(startDate, endDate) {
  return `${ARCHIVE_ENDPOINT}?latitude=${CAMPUS_LAT}&longitude=${CAMPUS_LNG}&start_date=${startDate}&end_date=${endDate}&daily=${DAILY_FIELDS}&timezone=Asia%2FTokyo`;
}

/**
 * Aggregates 5 years × 7 days (= 35 days) of Open-Meteo Archive responses into summary stats + per-year rows.
 */
/**
 * Daytime estimated WBGT (Wet-Bulb Globe Temperature) approximation from daily max temperature T (°C)
 * and mean relative humidity RH (%) using standard meteorological chart regression:
 *   WBGT ≈ 0.735 * T + 0.0374 * RH + 0.00292 * T * RH - 4.064
 */
export function estimateDaytimeWBGT(tempMaxC, relHumidityPct) {
  if (tempMaxC == null || relHumidityPct == null || Number.isNaN(tempMaxC) || Number.isNaN(relHumidityPct)) {
    return null;
  }
  const value = 0.735 * tempMaxC + 0.0374 * relHumidityPct + 0.00292 * tempMaxC * relHumidityPct - 4.064;
  if (value >= 31) {
    return { value, icon: '🔴', label: '運動原則中止レベル', levelClass: 'wbgt-danger' };
  }
  if (value >= 28) {
    return { value, icon: '🟠', label: '厳重警戒', levelClass: 'wbgt-severe' };
  }
  if (value >= 25) {
    return { value, icon: '🟡', label: '警戒', levelClass: 'wbgt-warning' };
  }
  return { value, icon: '🟢', label: '注意', levelClass: 'wbgt-caution' };
}

function aggregateWeatherResponses(month, day, windows, rawResults) {
  let validWeatherDays = 0;
  let sunnyCount = 0;
  let cloudyCount = 0;
  let rainCount = 0;
  let precip1mmDays = 0;
  let validPrecipDays = 0;

  let sumMax = 0, cntMax = 0;
  let sumMin = 0, cntMin = 0;
  let sumHum = 0, cntHum = 0;

  const yearRows = windows.map((win, idx) => {
    const json = rawResults[idx];
    const daily = json?.daily || {};
    const times = daily.time || [];
    const codes = daily.weather_code || [];
    const tMaxs = daily.temperature_2m_max || [];
    const tMins = daily.temperature_2m_min || [];
    const precips = daily.precipitation_sum || [];
    const hums = daily.relative_humidity_2m_mean || [];

    const byDate = new Map();
    for (let i = 0; i < times.length; i++) {
      byDate.set(times[i], {
        code: codes[i] ?? null,
        tMax: tMaxs[i] ?? null,
        tMin: tMins[i] ?? null,
        precip: precips[i] ?? null,
        humidity: hums[i] ?? null
      });
    }

    const baseMs = Date.UTC(
      Number(win.targetDate.slice(0, 4)),
      Number(win.targetDate.slice(5, 7)) - 1,
      Number(win.targetDate.slice(8, 10))
    );

    const days = [];
    for (let offset = -3; offset <= 3; offset++) {
      const iso = formatUtcIso(baseMs + offset * 86400000);
      const rec = byDate.get(iso) || { code: null, tMax: null, tMin: null, precip: null, humidity: null };
      const cls = classifyWmoCode(rec.code);

      if (cls.group !== 'unknown') {
        validWeatherDays++;
        if (cls.group === 'sunny') sunnyCount++;
        else if (cls.group === 'cloudy') cloudyCount++;
        else if (cls.group === 'rain') rainCount++;
      }
      if (rec.precip != null && !Number.isNaN(Number(rec.precip))) {
        validPrecipDays++;
        if (Number(rec.precip) >= 1.0) precip1mmDays++;
      }
      if (rec.tMax != null && !Number.isNaN(Number(rec.tMax))) {
        sumMax += Number(rec.tMax);
        cntMax++;
      }
      if (rec.tMin != null && !Number.isNaN(Number(rec.tMin))) {
        sumMin += Number(rec.tMin);
        cntMin++;
      }
      if (rec.humidity != null && !Number.isNaN(Number(rec.humidity))) {
        sumHum += Number(rec.humidity);
        cntHum++;
      }

      days.push({
        offset,
        iso,
        mmdd: formatShortMD(iso),
        code: rec.code,
        group: cls.group,
        icon: cls.icon,
        label: cls.label,
        tMax: rec.tMax != null ? Number(rec.tMax) : null,
        tMin: rec.tMin != null ? Number(rec.tMin) : null,
        precip: rec.precip != null ? Number(rec.precip) : null,
        humidity: rec.humidity != null ? Number(rec.humidity) : null
      });
    }

    return {
      year: win.year,
      days,
      centerDay: days[3] // offset === 0
    };
  });

  const pct = (n, total) => (total > 0 ? Math.round((n / total) * 100) : 0);
  const sunnyPct = pct(sunnyCount, validWeatherDays);
  const cloudyPct = pct(cloudyCount, validWeatherDays);
  // Ensure total equals 100% when validWeatherDays > 0 without rounding drift
  const rainPct = validWeatherDays > 0 ? Math.max(0, 100 - sunnyPct - cloudyPct) : 0;

  const avgTempMax = cntMax > 0 ? sumMax / cntMax : null;
  const avgTempMin = cntMin > 0 ? sumMin / cntMin : null;
  const avgHumidity = cntHum > 0 ? Math.round(sumHum / cntHum) : null;

  return {
    month,
    day,
    mdLabel: `${month}/${day}`,
    years: windows.map((w) => w.year),
    validWeatherDays,
    sunnyCount,
    cloudyCount,
    rainCount,
    sunnyPct,
    cloudyPct,
    rainPct,
    precip1mmDays,
    validPrecipDays,
    precip1mmPct: pct(precip1mmDays, validPrecipDays),
    avgTempMax,
    avgTempMin,
    avgHumidity,
    wbgt: estimateDaytimeWBGT(avgTempMax, avgHumidity),
    yearRows
  };
}

/**
 * Fetches & caches 5-year × 7-day (±3 days) historical weather statistics for the given month/day.
 * Uses Promise.all for parallel requests and supports AbortSignal for debounced date scrubbing.
 */
export async function fetchCampusHistoricalWeather(month, day, { signal } = {}) {
  const years = getTargetHistoryYears(month, day);
  const cacheKey = `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}@${years[0]}`;
  if (weatherCache.has(cacheKey)) {
    return weatherCache.get(cacheKey);
  }

  const windows = years.map((yr) => computeWindowForYear(yr, month, day));
  const rawResults = await Promise.all(
    windows.map(async (win) => {
      const res = await fetch(buildArchiveUrl(win.startDate, win.endDate), { signal });
      if (!res.ok) {
        throw new Error(`Open-Meteo HTTP ${res.status}`);
      }
      return res.json();
    })
  );

  const summary = aggregateWeatherResponses(month, day, windows, rawResults);
  weatherCache.set(cacheKey, summary);
  return summary;
}
