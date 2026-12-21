/**
 * Kyoto Univ. of Education Senior High School — True Solar Position & Times Engine
 * Powered by SunCalc at Main Building reference coordinates (34.9390°N, 135.7640°E, JST).
 */
import SunCalc from './suncalc.js';

export const CAMPUS_LAT = 34.9390;
export const CAMPUS_LNG = 135.7640;
export const JST_OFFSET_MIN = 9 * 60; // UTC+09:00

// Slider time window covering all seasons from summer dawn to summer twilight
export const SOLAR_MIN_START = 300;  // 05:00 JST
export const SOLAR_MIN_END = 1230;   // 20:30 JST

export const SEASON_PRESETS = {
  spring: { label: '春分', month: 3, day: 20 },
  summer: { label: '夏至', month: 6, day: 21 },
  autumn: { label: '秋分', month: 9, day: 23 },
  winter: { label: '冬至', month: 12, day: 21 }
};

/**
 * Returns today's calendar date in Japan Standard Time (Asia/Tokyo, UTC+9).
 */
export function getTodayJstParts(now = new Date()) {
  const jstMs = now.getTime() + JST_OFFSET_MIN * 60 * 1000;
  const d = new Date(jstMs);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate()
  };
}

/**
 * Constructs an exact Date instant for the given JST calendar date & minute-of-day.
 */
export function makeJstDate(dateParts, minutesOfDay = 720) {
  const utcMs = Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day, 0, 0, 0)
    + (minutesOfDay - JST_OFFSET_MIN) * 60 * 1000;
  return new Date(utcMs);
}

/**
 * Converts a Date instant to JST minutes from midnight (0..1439).
 */
export function dateToJstMinutes(date) {
  if (!date || Number.isNaN(date.getTime())) return 720;
  const jstMs = date.getTime() + JST_OFFSET_MIN * 60 * 1000;
  const d = new Date(jstMs);
  return d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60;
}

export function formatMinutesHHMM(minutes) {
  const clamped = Math.max(0, Math.min(1439, Math.round(minutes)));
  const hh = Math.floor(clamped / 60);
  const mm = clamped % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function formatDateISO(dateParts) {
  const y = String(dateParts.year).padStart(4, '0');
  const m = String(dateParts.month).padStart(2, '0');
  const d = String(dateParts.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateISO(isoStr) {
  if (!isoStr || typeof isoStr !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoStr.trim());
  if (!m) return null;
  const year = Number(m[1]), month = Number(m[2]), day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

export function isSameDateParts(a, b) {
  return Boolean(a && b && a.year === b.year && a.month === b.month && a.day === b.day);
}

/**
 * Returns a concise UI label for the date trigger pill ("今日", "春分", "夏至", "秋分", "冬至", or "M/D").
 */
export function getDateBadgeLabel(dateParts, todayParts = getTodayJstParts()) {
  if (isSameDateParts(dateParts, todayParts)) return '今日';
  for (const key of Object.keys(SEASON_PRESETS)) {
    const p = SEASON_PRESETS[key];
    if (dateParts.month === p.month && dateParts.day === p.day) return p.label;
  }
  return `${dateParts.month}/${dateParts.day}`;
}

/**
 * Returns sunrise, solarNoon, sunset (and optimal golden-hour jump time) for the given JST date at KUE High School.
 */
export function getCampusSunTimes(dateParts) {
  // Pass JST noon so SunCalc computes times for that exact local Kyoto calendar day
  const noonDate = makeJstDate(dateParts, 720);
  const raw = SunCalc.getTimes(noonDate, CAMPUS_LAT, CAMPUS_LNG);

  const sunriseMin = dateToJstMinutes(raw.sunrise);
  const solarNoonMin = dateToJstMinutes(raw.solarNoon);
  const sunsetMin = dateToJstMinutes(raw.sunset);

  // Best golden-hour sunset jump target (~18 min before sunset, clamped within slider range)
  const goldenJumpMin = Math.max(SOLAR_MIN_START, Math.min(SOLAR_MIN_END, Math.round(sunsetMin - 18)));
  // Bright afternoon club-activity target (16:00 normally, or ~55 min before sunset in deep winter)
  const afterschoolJumpMin = Math.max(885, Math.min(960, Math.round(sunsetMin - 55)));

  return {
    dateParts: { ...dateParts },
    sunrise: raw.sunrise,
    solarNoon: raw.solarNoon,
    sunset: raw.sunset,
    sunriseMin,
    solarNoonMin,
    sunsetMin,
    sunriseText: formatMinutesHHMM(sunriseMin),
    solarNoonText: formatMinutesHHMM(solarNoonMin),
    sunsetText: formatMinutesHHMM(sunsetMin),
    goldenJumpMin,
    afterschoolJumpMin
  };
}

/**
 * Returns SunCalc solar altitude/azimuth and True-Cardinal unit vector (east, up, south)
 * for the given JST date & minute-of-day at KUE High School.
 *
 * SunCalc azimuth convention: 0 = True South, +PI/2 = True West, -PI/2 = True East, +/-PI = True North.
 */
export function getCampusSunPosition(dateParts, minutesOfDay) {
  const date = makeJstDate(dateParts, minutesOfDay);
  const pos = SunCalc.getPosition(date, CAMPUS_LAT, CAMPUS_LNG);
  const cosAlt = Math.cos(pos.altitude);

  return {
    date,
    altitude: pos.altitude,
    azimuth: pos.azimuth,
    altitudeDeg: (pos.altitude * 180) / Math.PI,
    azimuthDeg: (pos.azimuth * 180) / Math.PI,
    // Unit vector in True Cardinal frame (+X = True East, +Y = Up, +Z = True South)
    east: -cosAlt * Math.sin(pos.azimuth),
    up: Math.sin(pos.altitude),
    south: cosAlt * Math.cos(pos.azimuth)
  };
}
