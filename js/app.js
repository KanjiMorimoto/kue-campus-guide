/**
 * Kyoto Univ. of Education Senior High School — 3D Campus Guide App Controller
 * - URL ?mode=bousai mode branching (Pamphlet PR Mode vs Disaster Preparedness Mode)
 * - Relative-path JSON data loading (./data/spots.json & ./data/bousai.json)
 * - 3-phase time-of-day slider & smooth sky/lighting/pin transitions
 * - Spot & Bousai detail frosted-glass slide-in / mobile bottom sheet + PDF.js viewer
 * - Right-side Tools Drawer (Floor cutaway, Room search, 3D Route Navigation, Views, Measurement)
 */
import { createCampusMap } from './campus-scene.js';
import { PamphletPdfViewer } from './pdf-viewer.js';
import {
  getTodayJstParts,
  SEASON_PRESETS,
  SOLAR_MIN_START,
  SOLAR_MIN_END,
  formatMinutesHHMM,
  formatDateISO,
  parseDateISO,
  isSameDateParts,
  getDateBadgeLabel
} from './solar-engine.js';
import { fetchCampusHistoricalWeather } from './weather-archive.js';
import { AED_LOCATIONS } from './aed-data.js';
import {
  MAX_SHADES,
  CampusEventPlanner,
  encodePlanToBase64Url,
  decodePlanFromBase64Url
} from './event-planner.js';
import { CampusWalkController } from './walk-mode.js';

const urlParams = new URLSearchParams(window.location.search);
const modeParam = urlParams.get('mode');
const planParam = urlParams.get('plan');
const isBousaiMode = modeParam === 'bousai';
const isWalkMode = modeParam === 'walk';
const isStaffMode = modeParam === 'staff' || (!isBousaiMode && !isWalkMode && !!planParam);

// Crisp minimal inline SVG icons for 3D-projected map pins
const PIN_ICONS = {
  school: '<svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
  lab: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6.5L4.5 19a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9.5V3"></path><path d="M8.5 14h7"></path></svg>',
  campus: '<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
  sports: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M12 3a14.5 14.5 0 0 0 0 18M3 12h18"></path></svg>',
  camera: '<svg viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>',
  observatory: '<svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.8h6.1l-4.9 3.6 1.9 5.8L12 14.6l-5 3.6 1.9-5.8L4 8.8h6.1z"></path></svg>',
  aed: '<svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"></path><path d="M13 8l-3 5h4l-2 4"></path></svg>',
  extinguisher: '<svg viewBox="0 0 24 24"><path d="M12 2c2.5 3 4 5.5 4 8a4 4 0 0 1-8 0c0-2.5 1.5-5 4-8z"></path><path d="M9 19h6M10 15h4"></path></svg>',
  storage: '<svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>',
  shelter: '<svg viewBox="0 0 24 24"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>'
};

const PHASE_ACCENTS = {
  morning: '#1d4ed8',
  afterschool: '#d97706',
  evening: '#ea580c'
};

// Deferred UI sync hook invoked whenever 3D scene solar date/time changes
let onTimeUIUpdate = null;

// Initialize 3D Campus Scene
const campus = createCampusMap({
  container: document.getElementById('canvas-container'),
  labelsLayer: document.getElementById('labels-layer'),
  pinsLayer: document.getElementById('pins-layer'),
  compassDial: document.getElementById('compass-dial'),
  onTimeChange: (solarState) => {
    if (!isBousaiMode && onTimeUIUpdate) {
      onTimeUIUpdate(solarState);
    }
  }
});

// Initialize Embedded PDF.js Pamphlet Viewer
const pdfViewer = new PamphletPdfViewer({
  canvas: document.getElementById('pdf-canvas'),
  stage: document.getElementById('pdf-stage'),
  statusEl: document.getElementById('pdf-status'),
  pageLabelEl: document.getElementById('pdf-page-label'),
  zoomLabelEl: document.getElementById('pdf-zoom-label'),
  btnPrev: document.getElementById('pdf-prev'),
  btnNext: document.getElementById('pdf-next'),
  btnZoomOut: document.getElementById('pdf-zoom-out'),
  btnZoomIn: document.getElementById('pdf-zoom-in'),
  btnFit: document.getElementById('pdf-fit')
});

// ============================================================================
// UI State & Element References
// ============================================================================
let spotsData = null;
let bousaiData = null;
let activePhase = 'morning';
let activeBousaiFilter = 'all';
let activeBousaiItem = null;
let walkController = null;

const spotSheet = document.getElementById('spot-sheet');
const spotCatTag = document.getElementById('spot-cat-tag');
const spotPhaseTag = document.getElementById('spot-phase-tag');
const spotTitle = document.getElementById('spot-title');
const spotSummary = document.getElementById('spot-summary');
const spotPhotoWrap = document.getElementById('spot-photo-wrap');
const spotPhotoSlot = document.getElementById('spot-photo-slot');
const spotPhotoCaption = document.getElementById('spot-photo-caption');
const pdfSection = document.getElementById('pdf-section');
const bousaiDetailBox = document.getElementById('bousai-detail-box');
const bousaiMetaLoc = document.getElementById('bousai-meta-loc');
const bousaiMetaFloor = document.getElementById('bousai-meta-floor');
const btnBousaiFloor = document.getElementById('btn-bousai-floor');
const btnBousaiShelter = document.getElementById('btn-bousai-shelter');

const toolsDrawer = document.getElementById('tools-drawer');
const btnOpenTools = document.getElementById('btn-open-tools');
const btnCloseTools = document.getElementById('btn-close-tools');

function setToolsDrawerOpen(open) {
  toolsDrawer.classList.toggle('is-open', open);
  toolsDrawer.setAttribute('aria-hidden', String(!open));
  btnOpenTools.setAttribute('aria-expanded', String(open));
  if (open && window.innerWidth <= 768) {
    closeSpotSheet();
  }
}

btnOpenTools.addEventListener('click', () => {
  setToolsDrawerOpen(!toolsDrawer.classList.contains('is-open'));
});
btnCloseTools.addEventListener('click', () => setToolsDrawerOpen(false));

// Drawer Tabs
function switchDrawerTab(tabName) {
  document.querySelectorAll('.drawer-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.dtab === tabName);
  });
  document.querySelectorAll('.drawer-pane').forEach((pane) => {
    pane.classList.toggle('active', pane.id === `dpane-${tabName}`);
  });
}
document.querySelectorAll('.drawer-tab').forEach((btn) => {
  btn.addEventListener('click', () => switchDrawerTab(btn.dataset.dtab));
});

// Close Spot / Bousai Overlay Sheet
function closeSpotSheet() {
  spotSheet.classList.remove('is-open');
  spotSheet.setAttribute('aria-hidden', 'true');
  campus.setActivePinId(null);
  activeBousaiItem = null;
}
document.getElementById('btn-close-spot').addEventListener('click', closeSpotSheet);

// Render Optional Spot Photo with Graceful Atmospheric Fallback (never shows broken img)
function renderSpotPhoto(spot) {
  if (!spot.photo) {
    spotPhotoWrap.classList.add('hidden');
    spotPhotoSlot.innerHTML = '';
    return;
  }
  spotPhotoWrap.classList.remove('hidden');
  spotPhotoCaption.textContent = spot.photoCaption || spot.title;

  const showFallback = () => {
    const theme = spot.photoFallbackTheme || 'sunset-ground';
    spotPhotoSlot.innerHTML = `
      <div class="spot-photo-fallback theme-${theme}">
        <span class="photo-fallback-badge">${spot.icon === 'observatory' ? 'OBSERVATORY VIEW' : 'SUNSET PHOTO SPOT'}</span>
        <div class="photo-fallback-cap">${spot.photoCaption || spot.title}</div>
        <div class="photo-fallback-hint">写真配置先: ${spot.photo}</div>
      </div>
    `;
  };

  const img = new Image();
  img.className = 'spot-photo-img';
  img.alt = spot.photoCaption || spot.title;
  img.onload = () => {
    spotPhotoSlot.innerHTML = '';
    spotPhotoSlot.appendChild(img);
  };
  img.onerror = showFallback;
  // Show graceful fallback immediately until real image loads (prevents layout jump or broken frame)
  showFallback();
  img.src = spot.photo;
}

// Open Spot Detail Panel + Zoom Camera + Render PDF.js Pamphlet Page
function openSpotDetail(spot) {
  if (!spot) return;
  if (window.innerWidth <= 768) setToolsDrawerOpen(false);
  campus.setFloor('all');
  campus.setActivePinId(spot.id);
  if (spot.camTarget && spot.camPos) {
    campus.animateCameraTo(spot.camTarget, spot.camPos, 780);
  }

  const phaseMeta = spotsData?.phases?.[spot.phase];
  spotCatTag.textContent = spot.category || 'キャンパススポット';
  spotPhaseTag.textContent = phaseMeta ? `${phaseMeta.label}（${phaseMeta.sublabel}）` : '';
  spotTitle.textContent = spot.title;
  spotSummary.textContent = spot.summary || '';

  renderSpotPhoto(spot);
  bousaiDetailBox.classList.remove('visible');
  pdfSection.classList.remove('hidden');

  spotSheet.classList.add('is-open');
  spotSheet.setAttribute('aria-hidden', 'false');

  pdfViewer.openPage(spot.pdfPage || 1, spot);
}

// Open Bousai Item Detail Panel + Zoom Camera
function openBousaiDetail(item) {
  if (!item) return;
  if (window.innerWidth <= 768) setToolsDrawerOpen(false);
  activeBousaiItem = item;
  campus.setActivePinId(item.id);
  if (item.camTarget && item.camPos) {
    campus.animateCameraTo(item.camTarget, item.camPos, 760);
  }

  const catInfo = bousaiData?.categories?.[item.type] || { label: '防災設備', color: '#ef4444' };
  spotCatTag.textContent = catInfo.label;
  spotPhaseTag.textContent = '防災・避難モード';
  spotTitle.textContent = item.name;
  spotSummary.textContent = item.description || '';

  spotPhotoWrap.classList.add('hidden');
  pdfSection.classList.add('hidden');
  bousaiDetailBox.classList.add('visible');

  bousaiMetaLoc.textContent = item.location || '校内';
  bousaiMetaFloor.textContent = item.floor === 'all' ? '屋外・全体' : `${item.floor}F`;
  btnBousaiFloor.textContent = item.floor === 'all' ? '全体表示で確認' : `${item.floor}F を切り出し表示`;

  spotSheet.classList.add('is-open');
  spotSheet.setAttribute('aria-hidden', 'false');
}

btnBousaiFloor.addEventListener('click', () => {
  if (!activeBousaiItem) return;
  campus.setFloor(activeBousaiItem.floor === 'all' ? 'all' : activeBousaiItem.floor);
});

btnBousaiShelter.addEventListener('click', () => {
  const shelter = bousaiData?.items?.find((i) => i.type === 'shelter');
  if (shelter) openBousaiDetail(shelter);
});

// ============================================================================
// SunCalc True Solar Date & Time Controller (Normal & Staff Modes)
// ============================================================================
const timeSlider = document.getElementById('time-slider');
const timeClockEl = document.getElementById('time-clock');
const timePhaseNameEl = document.getElementById('time-phase-name');
const timeTabButtons = Array.from(document.querySelectorAll('.time-tab'));

const solarPopover = document.getElementById('solar-popover');
const btnDatePicker = document.getElementById('btn-date-picker');
const dateTriggerLabel = document.getElementById('date-trigger-label');
const staffBtnSolar = document.getElementById('staff-btn-solar');
const staffSolarLabel = document.getElementById('staff-solar-label');
const btnCloseSolarPop = document.getElementById('btn-close-solar-pop');
const solarDateInput = document.getElementById('solar-date-input');
const solarPresetButtons = Array.from(document.querySelectorAll('.solar-preset-btn'));
const solarSunriseEl = document.getElementById('solar-sunrise');
const solarNoonEl = document.getElementById('solar-noon');
const solarSunsetEl = document.getElementById('solar-sunset');
const staffSolarClockEl = document.getElementById('staff-solar-clock');
const staffTimeSlider = document.getElementById('staff-time-slider');
const staffQuickTimeButtons = Array.from(document.querySelectorAll('.solar-qtime-btn'));

const PHASE_FALLBACK_SUBLABELS = {
  morning: '授業・学び',
  afterschool: 'クラブ活動',
  evening: '夕焼け＆天文台'
};

let isScrubbingTime = false;
let lastRenderedClockMin = -1;
let lastRenderedDateKey = '';

function setSolarPopoverOpen(open) {
  if (isBousaiMode) open = false;
  solarPopover.classList.toggle('is-open', open);
  solarPopover.setAttribute('aria-hidden', String(!open));
  if (btnDatePicker) btnDatePicker.setAttribute('aria-expanded', String(open));
  if (staffBtnSolar) staffBtnSolar.setAttribute('aria-expanded', String(open));
}

btnDatePicker?.addEventListener('click', (e) => {
  e.stopPropagation();
  setSolarPopoverOpen(!solarPopover.classList.contains('is-open'));
});
staffBtnSolar?.addEventListener('click', (e) => {
  e.stopPropagation();
  setSolarPopoverOpen(!solarPopover.classList.contains('is-open'));
});
btnCloseSolarPop?.addEventListener('click', () => setSolarPopoverOpen(false));

// Close popover when tapping/clicking outside or pressing Escape
document.addEventListener('pointerdown', (e) => {
  if (!solarPopover.classList.contains('is-open')) return;
  if (solarPopover.contains(e.target)) return;
  if (btnDatePicker && btnDatePicker.contains(e.target)) return;
  if (staffBtnSolar && staffBtnSolar.contains(e.target)) return;
  setSolarPopoverOpen(false);
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && solarPopover.classList.contains('is-open')) {
    setSolarPopoverOpen(false);
  }
});

// Dynamically align slider gradient stops with the selected date's true sunrise & sunset
function updateSliderGradient(sunTimes) {
  const span = SOLAR_MIN_END - SOLAR_MIN_START;
  const pct = (m) => Math.max(0, Math.min(100, ((m - SOLAR_MIN_START) / span) * 100)).toFixed(1);
  const riseP = pct(sunTimes.sunriseMin);
  const mornP = pct(sunTimes.sunriseMin + 55);
  const aftP = pct(sunTimes.sunsetMin - 65);
  const goldP = pct(sunTimes.sunsetMin - 15);
  const duskP = pct(sunTimes.sunsetMin + 28);
  const grad = `linear-gradient(90deg, #1e1b4b 0%, #ea580c ${riseP}%, #60a5fa ${mornP}%, #7dd3fc ${aftP}%, #fbbf24 ${goldP}%, #ea580c ${pct(sunTimes.sunsetMin)}%, #1e1b4b ${duskP}%)`;
  if (timeSlider) timeSlider.style.background = grad;
  if (staffTimeSlider) staffTimeSlider.style.background = grad;
}

function phaseFromSolarState(minutes, sunTimes) {
  const eveningStart = Math.max(930, Math.round(sunTimes.sunsetMin - 45));
  if (minutes < 900) return 'morning';
  if (minutes < eveningStart) return 'afterschool';
  return 'evening';
}

function renderPhasePins(phaseKey) {
  if (!spotsData || isBousaiMode || isStaffMode) return;
  const phaseSpots = (spotsData.spots || []).filter((s) => s.phase === phaseKey);
  const accent = PHASE_ACCENTS[phaseKey] || '#1d4ed8';
  const pins = phaseSpots.map((s) => ({
    id: s.id,
    title: s.title,
    shortTitle: s.title.replace(/（.*?）/g, ''),
    pos: s.pos,
    accentColor: s.icon === 'observatory' ? '#f59e0b' : accent,
    variant: phaseKey,
    iconHtml: PIN_ICONS[s.icon] || PIN_ICONS.campus,
    raw: s
  }));
  campus.setOverlayPins(pins, (pin) => openSpotDetail(pin.raw));
}

function syncSolarDateUI(dateParts, sunTimes) {
  const todayParts = getTodayJstParts();
  const iso = formatDateISO(dateParts);
  const badge = getDateBadgeLabel(dateParts, todayParts);

  if (dateTriggerLabel) dateTriggerLabel.textContent = badge;
  if (solarDateInput && solarDateInput.value !== iso) solarDateInput.value = iso;
  if (solarSunriseEl) solarSunriseEl.textContent = sunTimes.sunriseText;
  if (solarNoonEl) solarNoonEl.textContent = sunTimes.solarNoonText;
  if (solarSunsetEl) solarSunsetEl.textContent = sunTimes.sunsetText;

  // Highlight matching quick-preset button (今日 / 春分 / 夏至 / 秋分 / 冬至)
  const isToday = isSameDateParts(dateParts, todayParts);
  solarPresetButtons.forEach((btn) => {
    const key = btn.dataset.season;
    let matched = false;
    if (key === 'today') {
      matched = isToday;
    } else if (!isToday && SEASON_PRESETS[key]) {
      const p = SEASON_PRESETS[key];
      matched = dateParts.month === p.month && dateParts.day === p.day;
    }
    btn.classList.toggle('active', matched);
  });

  updateSliderGradient(sunTimes);
  if (isStaffMode) {
    scheduleStaffWeatherUpdate(dateParts);
  }
}

function syncTimeUI(solarState) {
  if (!solarState || isBousaiMode) return;
  const { minutes, dateParts, sunTimes, sunPos } = solarState;
  const roundedMin = Math.max(SOLAR_MIN_START, Math.min(SOLAR_MIN_END, Math.round(minutes)));
  const clockStr = formatMinutesHHMM(roundedMin);
  const dateKey = formatDateISO(dateParts);

  if (dateKey !== lastRenderedDateKey) {
    lastRenderedDateKey = dateKey;
    syncSolarDateUI(dateParts, sunTimes);
  }

  if (roundedMin !== lastRenderedClockMin || isStaffMode) {
    lastRenderedClockMin = roundedMin;
    if (timeClockEl) timeClockEl.textContent = clockStr;
    if (staffSolarClockEl) staffSolarClockEl.textContent = clockStr;
    if (staffSolarLabel) {
      const badge = getDateBadgeLabel(dateParts, getTodayJstParts());
      staffSolarLabel.textContent = `${badge} ${clockStr}`;
    }
    if (!isScrubbingTime) {
      if (timeSlider) timeSlider.value = String(roundedMin);
      if (staffTimeSlider) staffTimeSlider.value = String(roundedMin);
    }
  }

  // Apply twilight dark UI theme smoothly whenever solar altitude drops into sunset/night
  const isTwilight = sunPos ? (sunPos.altitudeDeg < 3.0) : false;
  document.body.classList.toggle('theme-evening', isTwilight);

  if (!isStaffMode) {
    const nextPhase = phaseFromSolarState(roundedMin, sunTimes);
    const meta = spotsData?.phases?.[nextPhase];
    if (timePhaseNameEl) {
      timePhaseNameEl.textContent = meta ? meta.sublabel : PHASE_FALLBACK_SUBLABELS[nextPhase];
    }

    timeTabButtons.forEach((btn) => {
      const isAct = btn.dataset.phase === nextPhase;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });

    if (nextPhase !== activePhase) {
      activePhase = nextPhase;
      renderPhasePins(activePhase);
    }

    if (walkController) {
      walkController.syncTimeDisplay(roundedMin, nextPhase);
    }
  }
}

onTimeUIUpdate = syncTimeUI;

function jumpToTimePhase(phase) {
  const sunTimes = campus.getSunTimes();
  let targetMin = 660; // 11:00 morning
  if (phase === 'afterschool') targetMin = sunTimes.afterschoolJumpMin;
  else if (phase === 'evening') targetMin = sunTimes.goldenJumpMin;
  campus.setTimeMinutes(targetMin, false);
}

// Normal Mode: 3-phase tab buttons (Evening automatically targets golden hour ~18 min before real sunset)
timeTabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    jumpToTimePhase(btn.dataset.phase);
  });
});

// Seasonal preset buttons (今日 / 春分 / 夏至 / 秋分 / 冬至)
solarPresetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const today = getTodayJstParts();
    const key = btn.dataset.season;
    let nextDate;
    if (key === 'today') {
      nextDate = today;
    } else {
      const p = SEASON_PRESETS[key];
      nextDate = { year: today.year, month: p.month, day: p.day };
    }
    const wasEveningTab = !isStaffMode && activePhase === 'evening';
    campus.setDateParts(nextDate, true);
    if (wasEveningTab) {
      // Keep the user at the newly selected season's golden sunset hour (~18 min before sunset)
      campus.setTimeMinutes(campus.getSunTimes().goldenJumpMin, false);
    }
  });
});

// Arbitrary date input
solarDateInput?.addEventListener('change', () => {
  const parsed = parseDateISO(solarDateInput.value);
  if (!parsed) return;
  const wasEveningTab = !isStaffMode && activePhase === 'evening';
  campus.setDateParts(parsed, true);
  if (wasEveningTab) {
    campus.setTimeMinutes(campus.getSunTimes().goldenJumpMin, false);
  }
});

// Staff Mode quick time jumps inside solar popover (南中 / 15:00 / 日没前)
staffQuickTimeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const sunTimes = campus.getSunTimes();
    const q = btn.dataset.staffTime;
    if (q === 'noon') campus.setTimeMinutes(Math.round(sunTimes.solarNoonMin), true);
    else if (q === '15') campus.setTimeMinutes(900, true);
    else if (q === 'golden') campus.setTimeMinutes(sunTimes.goldenJumpMin, true);
  });
});

const bindSliderScrub = (el) => {
  if (!el) return;
  el.addEventListener('pointerdown', () => { isScrubbingTime = true; });
  el.addEventListener('input', () => {
    campus.setTimeMinutes(Number(el.value), true);
  });
};
bindSliderScrub(timeSlider);
bindSliderScrub(staffTimeSlider);
window.addEventListener('pointerup', () => { isScrubbingTime = false; });
window.addEventListener('pointercancel', () => { isScrubbingTime = false; });

// ============================================================================
// Lightweight Floating Toast Helper
// ============================================================================
const appToastEl = document.getElementById('app-toast');
let toastTimer = null;
function showToast(message, durationMs = 2600) {
  if (!appToastEl || !message) return;
  appToastEl.textContent = message;
  appToastEl.classList.add('is-visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    appToastEl.classList.remove('is-visible');
  }, durationMs);
}

// ============================================================================
// Staff Mode Only (?mode=staff): Unified Panel (Setup / Weather+WBGT / Measure)
// ============================================================================
const staffPanel = document.getElementById('staff-panel');
const staffPanelToggleBtn = document.getElementById('staff-panel-toggle');
const staffPanelBodyEl = document.getElementById('staff-panel-body');
const staffPanelPillEl = document.getElementById('staff-panel-summary-pill');
const staffTabButtons = Array.from(document.querySelectorAll('.staff-tab'));
const staffPanes = Array.from(document.querySelectorAll('.staff-pane'));

const weatherTitleEl = document.getElementById('weather-title-text');
const weatherStatusEl = document.getElementById('weather-status');
const weatherContentEl = document.getElementById('weather-content');
const weatherMatrixBody = document.getElementById('weather-matrix-body');
const weatherDayTipEl = document.getElementById('weather-day-tip');
const wbgtBoxEl = document.getElementById('wbgt-box');
const wbgtValueEl = document.getElementById('wbgt-value');
const wbgtBadgeEl = document.getElementById('wbgt-badge');

let activeStaffTab = 'setup';
let weatherDebounceTimer = null;
let weatherAbortCtrl = null;
let pendingWeatherDate = null;
let lastLoadedWeatherMD = '';

function setStaffPanelOpen(open) {
  if (!isStaffMode || !staffPanel) return;
  staffPanel.classList.toggle('is-open', open);
  staffPanelToggleBtn?.setAttribute('aria-expanded', String(open));
  staffPanelBodyEl?.setAttribute('aria-hidden', String(!open));
  if (open && window.innerWidth <= 768) {
    setToolsDrawerOpen(false);
    setSolarPopoverOpen(false);
  }
  if (open && activeStaffTab === 'weather' && pendingWeatherDate) {
    const md = `${pendingWeatherDate.month}-${pendingWeatherDate.day}`;
    if (md !== lastLoadedWeatherMD) {
      triggerStaffWeatherFetch(pendingWeatherDate);
    }
  }
}

// Backwards-compatible alias used by mobile measure toggle
function setWeatherCardOpen(open) {
  setStaffPanelOpen(open);
}

function switchStaffTab(tabName) {
  activeStaffTab = tabName;
  staffTabButtons.forEach((btn) => {
    const isAct = btn.dataset.stab === tabName;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-selected', String(isAct));
  });
  staffPanes.forEach((pane) => {
    pane.classList.toggle('active', pane.id === `spane-${tabName}`);
  });
  if (tabName === 'weather' && pendingWeatherDate) {
    const md = `${pendingWeatherDate.month}-${pendingWeatherDate.day}`;
    if (md !== lastLoadedWeatherMD) {
      triggerStaffWeatherFetch(pendingWeatherDate);
    }
  }
}

staffPanelToggleBtn?.addEventListener('click', () => {
  setStaffPanelOpen(!staffPanel.classList.contains('is-open'));
});
staffTabButtons.forEach((btn) => {
  btn.addEventListener('click', () => switchStaffTab(btn.dataset.stab));
});

// --- Event Setup Simulator (Coleman Party Shade 300+ & Dodgeball Courts) ---
let eventPlanner = null;

const shadeStockBadgeEl = document.getElementById('shade-stock-badge');
const btnAddShade = document.getElementById('btn-add-shade');
const btnAddCourt = document.getElementById('btn-add-court');
const btnSetupGround = document.getElementById('btn-setup-ground');
const courtLenInput = document.getElementById('court-len-input');
const courtWidInput = document.getElementById('court-wid-input');
const setupSelHintEl = document.getElementById('setup-sel-hint');
const setupSelBoxEl = document.getElementById('setup-sel-box');
const setupSelNameEl = document.getElementById('setup-sel-name');
const setupSelCoordsEl = document.getElementById('setup-sel-coords');
const btnSelDup = document.getElementById('btn-sel-dup');
const btnSelRot15 = document.getElementById('btn-sel-rot15');
const btnSelRot90 = document.getElementById('btn-sel-rot90');
const btnSelDel = document.getElementById('btn-sel-del');
const setupRotSlider = document.getElementById('setup-rot-slider');
const setupRotDegEl = document.getElementById('setup-rot-deg');
const setupCountSummaryEl = document.getElementById('setup-count-summary');
const btnSetupClear = document.getElementById('btn-setup-clear');
const btnSharePlan = document.getElementById('btn-share-plan');

function renderEventPlannerUI(state) {
  if (!state) return;
  const { shadeCount, remainingShades, courtCount, selected } = state;

  if (shadeStockBadgeEl) {
    shadeStockBadgeEl.textContent = `残り ${remainingShades} / ${MAX_SHADES} 張`;
    shadeStockBadgeEl.classList.toggle('is-empty', remainingShades <= 0);
  }
  if (staffPanelPillEl) {
    staffPanelPillEl.textContent = courtCount > 0 ? `残${remainingShades}張・${courtCount}面` : `残${remainingShades}張`;
  }
  if (btnAddShade) {
    btnAddShade.disabled = remainingShades <= 0;
  }
  if (setupCountSummaryEl) {
    setupCountSummaryEl.textContent = `シェード ${shadeCount}張 ／ コート ${courtCount}面`;
  }

  if (selected) {
    setupSelHintEl?.classList.add('hidden');
    setupSelBoxEl?.classList.remove('hidden');
    if (selected.type === 'shade') {
      if (setupSelNameEl) setupSelNameEl.textContent = '⛺ コールマン シェード/300+';
      if (btnSelDup) {
        btnSelDup.textContent = '横に複製 (+3m)';
        btnSelDup.disabled = remainingShades <= 0;
      }
    } else {
      if (setupSelNameEl) {
        setupSelNameEl.textContent = `🏐 ドッジボール コート${selected.courtNum} (${selected.length.toFixed(1)}×${selected.width.toFixed(1)}m)`;
      }
      if (btnSelDup) {
        btnSelDup.textContent = '隣に複製';
        btnSelDup.disabled = false;
      }
      if (courtLenInput && document.activeElement !== courtLenInput) courtLenInput.value = String(selected.length);
      if (courtWidInput && document.activeElement !== courtWidInput) courtWidInput.value = String(selected.width);
    }
    if (setupSelCoordsEl) {
      setupSelCoordsEl.textContent = `X:${selected.x.toFixed(1)}m, Z:${selected.z.toFixed(1)}m`;
    }
    if (setupRotSlider) setupRotSlider.value = String(selected.rotDeg);
    if (setupRotDegEl) setupRotDegEl.textContent = `${selected.rotDeg}°`;
  } else {
    setupSelHintEl?.classList.remove('hidden');
    setupSelBoxEl?.classList.add('hidden');
  }
}

function initStaffEventPlanner() {
  if (!isStaffMode || eventPlanner) return;
  const ctx = campus.getThreeContext();
  eventPlanner = new CampusEventPlanner({
    ...ctx,
    isBlockedCb: () => campus.isMeasureActive(),
    onChange: renderEventPlannerUI
  });
  renderEventPlannerUI({
    shadeCount: eventPlanner.getShadeCount(),
    remainingShades: eventPlanner.getRemainingShades(),
    courtCount: eventPlanner.getCourtCount(),
    selected: eventPlanner.getSelectedItem()
  });
}

btnAddShade?.addEventListener('click', () => {
  if (!eventPlanner) return;
  if (campus.isMeasureActive()) syncMeasureUI(false);
  const added = eventPlanner.addShade();
  if (!added) {
    showToast(`シェードは上限（${MAX_SHADES}張）に達しています`);
  }
});

btnAddCourt?.addEventListener('click', () => {
  if (!eventPlanner) return;
  if (campus.isMeasureActive()) syncMeasureUI(false);
  const len = Number(courtLenInput?.value || 20);
  const wid = Number(courtWidInput?.value || 10);
  eventPlanner.addCourt({ length: len, width: wid });
});

btnSetupGround?.addEventListener('click', () => {
  campus.setFloor('all');
  // Slightly angled athletic field overview so both Coleman 300+ sun shadows and dodgeball lines read crisply
  campus.animateCameraTo([-118, 0, 22], [-118, 92, 96], 680);
});

const handleCourtDimInput = () => {
  if (!eventPlanner) return;
  const len = Math.max(16, Math.min(24, Number(courtLenInput?.value || 20)));
  const wid = Math.max(8, Math.min(12, Number(courtWidInput?.value || 10)));
  if (!Number.isNaN(len) && !Number.isNaN(wid)) {
    eventPlanner.setCourtDimensions(len, wid);
  }
};
courtLenInput?.addEventListener('change', handleCourtDimInput);
courtWidInput?.addEventListener('change', handleCourtDimInput);
courtLenInput?.addEventListener('input', handleCourtDimInput);
courtWidInput?.addEventListener('input', handleCourtDimInput);

btnSelDup?.addEventListener('click', () => {
  if (!eventPlanner) return;
  const res = eventPlanner.duplicateSelected();
  if (!res && eventPlanner.getRemainingShades() <= 0) {
    showToast(`シェードは上限（${MAX_SHADES}張）に達しています`);
  }
});
btnSelRot15?.addEventListener('click', () => eventPlanner?.rotateSelectedBy(15));
btnSelRot90?.addEventListener('click', () => eventPlanner?.rotateSelectedBy(90));
btnSelDel?.addEventListener('click', () => eventPlanner?.deleteSelected());
setupRotSlider?.addEventListener('input', () => {
  eventPlanner?.setSelectedRotation(Number(setupRotSlider.value));
});
btnSetupClear?.addEventListener('click', () => {
  if (!eventPlanner) return;
  eventPlanner.clearAll();
  showToast('配置をすべてクリアしました');
});

async function copyTextSafe(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    ta.remove();
    return true;
  } catch {
    return false;
  }
}

btnSharePlan?.addEventListener('click', async () => {
  if (!eventPlanner) return;
  const payload = {
    d: formatDateISO(campus.getDateParts()),
    m: Math.round(campus.getTimeMinutes()),
    ...eventPlanner.exportCompactData()
  };
  const encoded = encodePlanToBase64Url(payload);
  const shareUrl = `${window.location.origin}${window.location.pathname}?mode=staff&plan=${encoded}`;
  try {
    window.history.replaceState(null, '', `?mode=staff&plan=${encoded}`);
  } catch {
    // ignore history restriction in sandboxed iframe
  }
  await copyTextSafe(shareUrl);
  showToast('共有URLをコピーしました！');
});

// --- Historical Weather & Estimated Daytime WBGT ---
function formatDayDetailTip(year, dayRec) {
  const rel = dayRec.offset === 0 ? '当日' : (dayRec.offset > 0 ? `+${dayRec.offset}日` : `${dayRec.offset}日`);
  const tmax = dayRec.tMax != null ? `${dayRec.tMax.toFixed(1)}℃` : '--';
  const tmin = dayRec.tMin != null ? `${dayRec.tMin.toFixed(1)}℃` : '--';
  const hum = dayRec.humidity != null ? `${Math.round(dayRec.humidity)}%` : '--';
  const prc = dayRec.precip != null ? `${dayRec.precip.toFixed(1)}mm` : '--';
  return `${dayRec.iso}（${rel}）: ${dayRec.icon} ${dayRec.label} ／ ${tmax} / ${tmin}・湿度 ${hum}・降水 ${prc}`;
}

function renderStaffWeatherSummary(data) {
  if (!data) return;
  weatherStatusEl.classList.add('hidden');
  weatherContentEl.classList.remove('hidden');

  if (data.wbgt && wbgtBoxEl && wbgtValueEl && wbgtBadgeEl) {
    wbgtBoxEl.classList.remove('hidden');
    wbgtValueEl.textContent = `${data.wbgt.value.toFixed(1)}℃`;
    wbgtBadgeEl.className = `wbgt-badge ${data.wbgt.levelClass}`;
    wbgtBadgeEl.textContent = `${data.wbgt.icon} ${data.wbgt.label}`;
  } else if (wbgtBoxEl) {
    wbgtBoxEl.classList.add('hidden');
  }

  document.getElementById('wbar-sunny').style.width = `${data.sunnyPct}%`;
  document.getElementById('wbar-cloudy').style.width = `${data.cloudyPct}%`;
  document.getElementById('wbar-rain').style.width = `${data.rainPct}%`;

  document.getElementById('wpct-sunny').textContent = `${data.sunnyPct}%`;
  document.getElementById('wpct-cloudy').textContent = `${data.cloudyPct}%`;
  document.getElementById('wpct-rain').textContent = `${data.rainPct}%`;

  document.getElementById('wstat-tmax').textContent = data.avgTempMax != null ? `${data.avgTempMax.toFixed(1)}℃` : '--.-℃';
  document.getElementById('wstat-tmin').textContent = data.avgTempMin != null ? `${data.avgTempMin.toFixed(1)}℃` : '--.-℃';
  document.getElementById('wstat-hum').textContent = data.avgHumidity != null ? `${data.avgHumidity}%` : '--%';
  document.getElementById('wstat-precip').textContent = `${data.precip1mmPct}%`;
  document.getElementById('wstat-valid').textContent = String(data.validWeatherDays);

  weatherMatrixBody.innerHTML = '';
  let defaultTip = '各アイコンをタップ／ホバーすると詳細を表示します';

  data.yearRows.forEach((row, rIdx) => {
    const tr = document.createElement('tr');
    const yrTd = document.createElement('td');
    yrTd.className = 'wm-yr-cell';
    yrTd.textContent = String(row.year);
    tr.appendChild(yrTd);

    row.days.forEach((d) => {
      const td = document.createElement('td');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wm-day-btn' + (d.offset === 0 ? ' is-center' : '');
      btn.textContent = d.icon;
      const tipText = formatDayDetailTip(row.year, d);
      btn.title = tipText;
      btn.setAttribute('aria-label', tipText);

      const showTip = () => {
        weatherMatrixBody.querySelectorAll('.wm-day-btn.is-selected').forEach((el) => el.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        if (weatherDayTipEl) weatherDayTipEl.textContent = tipText;
      };
      btn.addEventListener('mouseenter', showTip);
      btn.addEventListener('click', showTip);

      if (rIdx === 0 && d.offset === 0) {
        defaultTip = tipText;
      }

      td.appendChild(btn);
      tr.appendChild(td);
    });

    const cd = row.centerDay;
    const metaTd = document.createElement('td');
    metaTd.className = 'wm-meta-cell';
    const hi = cd.tMax != null ? cd.tMax.toFixed(0) : '-';
    const lo = cd.tMin != null ? cd.tMin.toFixed(0) : '-';
    const hm = cd.humidity != null ? `${Math.round(cd.humidity)}%` : '--';
    const pr = cd.precip != null && cd.precip >= 0.5 ? ` ${cd.precip.toFixed(0)}mm` : '';
    metaTd.textContent = `${hi}/${lo}° ${hm}${pr}`;
    metaTd.title = formatDayDetailTip(row.year, cd);
    tr.appendChild(metaTd);

    weatherMatrixBody.appendChild(tr);
  });

  if (weatherDayTipEl) weatherDayTipEl.textContent = defaultTip;
}

async function triggerStaffWeatherFetch(dateParts) {
  if (!isStaffMode || !dateParts) return;
  const { month, day } = dateParts;
  const mdKey = `${month}-${day}`;

  if (weatherAbortCtrl) {
    weatherAbortCtrl.abort();
  }
  const ctrl = new AbortController();
  weatherAbortCtrl = ctrl;

  weatherStatusEl.classList.remove('hidden');
  weatherStatusEl.textContent = `${month}/${day} 前後3日・過去5年分の気象実績を取得中…`;

  try {
    const data = await fetchCampusHistoricalWeather(month, day, { signal: ctrl.signal });
    if (ctrl.signal.aborted) return;
    lastLoadedWeatherMD = mdKey;
    renderStaffWeatherSummary(data);
  } catch (err) {
    if (ctrl.signal.aborted || err?.name === 'AbortError') return;
    weatherContentEl.classList.add('hidden');
    weatherStatusEl.classList.remove('hidden');
    weatherStatusEl.innerHTML = `<span>気象実績データを取得できませんでした（オフラインまたは通信制限）。</span>`;
    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'weather-retry-btn';
    retryBtn.textContent = '再試行';
    retryBtn.addEventListener('click', () => triggerStaffWeatherFetch(dateParts));
    weatherStatusEl.appendChild(retryBtn);
  }
}

function scheduleStaffWeatherUpdate(dateParts) {
  if (!isStaffMode || !dateParts) return;
  pendingWeatherDate = { ...dateParts };
  if (weatherTitleEl) {
    weatherTitleEl.textContent = `例年の気象傾向（${dateParts.month}/${dateParts.day} 前後3日・過去5年）`;
  }
  const mdKey = `${dateParts.month}-${dateParts.day}`;
  if (mdKey === lastLoadedWeatherMD) return;

  if (weatherDebounceTimer) clearTimeout(weatherDebounceTimer);
  weatherDebounceTimer = setTimeout(() => {
    triggerStaffWeatherFetch(pendingWeatherDate);
  }, 300);
}

// ============================================================================
// Bousai Mode (?mode=bousai): AED Vertical Placement & Building Ghost Controller
// ============================================================================
const aedCardEl = document.getElementById('aed-card');
const aedCardFloorEl = document.getElementById('aed-card-floor');
const aedCardBldgEl = document.getElementById('aed-card-bldg');
const aedCardNameEl = document.getElementById('aed-card-name');
const aedCardDescEl = document.getElementById('aed-card-desc');
const aedCardCoordsEl = document.getElementById('aed-card-coords');
const btnAedClose = document.getElementById('aed-card-close');
const btnAedFocus = document.getElementById('aed-card-focus');
const btnBousaiGhost = document.getElementById('btn-bousai-ghost');

let activeBousaiFloor = 'all';
let activeAedItem = null;

function closeAedCard() {
  aedCardEl?.classList.remove('is-open');
  aedCardEl?.setAttribute('aria-hidden', 'true');
  activeAedItem = null;
  campus.setActivePinId(null);
}

function openAedCard(aed) {
  if (!aed) return;
  if (window.innerWidth <= 768) setToolsDrawerOpen(false);
  activeAedItem = aed;
  campus.setActivePinId(aed.id);
  campus.focusAedItem(aed);

  if (aedCardFloorEl) aedCardFloorEl.textContent = `${aed.floor}F`;
  if (aedCardBldgEl) aedCardBldgEl.textContent = aed.building;
  if (aedCardNameEl) aedCardNameEl.textContent = aed.name;
  if (aedCardDescEl) aedCardDescEl.textContent = aed.description || '';
  if (aedCardCoordsEl) {
    const p = aed.position;
    aedCardCoordsEl.textContent = `設置高さ ${p.y.toFixed(1)}m（X:${p.x}, Z:${p.z}）`;
  }

  aedCardEl?.classList.add('is-open');
  aedCardEl?.setAttribute('aria-hidden', 'false');
}

btnAedClose?.addEventListener('click', closeAedCard);
btnAedFocus?.addEventListener('click', () => {
  if (activeAedItem) campus.focusAedItem(activeAedItem);
});

function renderBousaiAedPins(floorKey = 'all') {
  const isAll = floorKey === 'all';
  const targetFloor = isAll ? null : Number(floorKey);
  const pins = AED_LOCATIONS.map((aed) => {
    const match = isAll || Number(aed.floor) === targetFloor;
    return {
      id: aed.id,
      title: `${aed.floor}F ${aed.building} ${aed.name}`,
      shortTitle: `${aed.floor}F ${aed.building}`,
      pos: [aed.position.x, aed.position.y + 1.85, aed.position.z],
      accentColor: '#ef4444',
      variant: 'bousai',
      dimmed: !match,
      emphasis: !isAll && match,
      iconHtml: PIN_ICONS.aed,
      raw: aed
    };
  });
  campus.setOverlayPins(pins, (pin) => openAedCard(pin.raw));
}

function syncBousaiGhostBtn(on) {
  if (!btnBousaiGhost) return;
  btnBousaiGhost.classList.toggle('active', on);
  btnBousaiGhost.setAttribute('aria-pressed', String(on));
  btnBousaiGhost.textContent = on ? '建物透過: ON' : '建物透過: OFF';
}

document.querySelectorAll('#bousai-filters [data-bousai-floor]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeBousaiFloor = btn.dataset.bousaiFloor;
    document.querySelectorAll('#bousai-filters [data-bousai-floor]').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
    campus.setBousaiFloor(activeBousaiFloor);
    renderBousaiAedPins(activeBousaiFloor);
  });
});

btnBousaiGhost?.addEventListener('click', () => {
  const next = !campus.getBousaiGhostMode();
  campus.setBousaiGhostMode(next);
  syncBousaiGhostBtn(next);
});

// ============================================================================
// Wire Preserved Tools Inside the Right-Side Tools Drawer
// ============================================================================
function updateFloorButtonsUI(floorVal) {
  document.querySelectorAll('.floor-btn').forEach((btn) => {
    btn.classList.toggle('active', String(floorVal) === btn.dataset.floor);
  });
}

document.querySelectorAll('.floor-btn').forEach((btn) => {
  btn.addEventListener('click', () => campus.setFloor(btn.dataset.floor));
});

document.querySelectorAll('[data-upper]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-upper]').forEach((b) => b.classList.toggle('active', b === btn));
    campus.setUpperMode(btn.dataset.upper);
  });
});

// View Presets & Compass (synced across Tools Drawer & Staff Toolbar)
function setActiveViewBtn(preset) {
  document.querySelectorAll('.view-preset-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === preset);
  });
}
document.querySelectorAll('.view-preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = btn.dataset.view;
    setActiveViewBtn(preset);
    campus.setViewPreset(preset);
  });
});
document.getElementById('compass-btn').addEventListener('click', () => {
  setActiveViewBtn('bird');
  campus.setViewPreset('bird');
});

// Labels & Kyokyo Road Toggles (synced across Tools Drawer & Staff Toolbar)
const labelToggleBtn = document.getElementById('btn-toggle-labels');
const staffLabelToggleBtn = document.getElementById('staff-btn-labels');
function syncLabelsUI(on) {
  campus.setShowLabels(on);
  labelToggleBtn.textContent = on ? '建物ラベル: ON' : '建物ラベル: OFF';
  labelToggleBtn.classList.toggle('active', on);
  if (staffLabelToggleBtn) {
    staffLabelToggleBtn.textContent = on ? 'ラベル: ON' : 'ラベル: OFF';
    staffLabelToggleBtn.classList.toggle('active', on);
  }
}
labelToggleBtn.addEventListener('click', () => syncLabelsUI(!campus.getShowLabels()));
staffLabelToggleBtn?.addEventListener('click', () => syncLabelsUI(!campus.getShowLabels()));

const kyokyoToggleBtn = document.getElementById('btn-toggle-kyokyo');
const staffKyokyoToggleBtn = document.getElementById('staff-btn-kyokyo');
function syncKyokyoUI(on) {
  campus.setShowKyokyoRoad(on);
  kyokyoToggleBtn.textContent = on ? '京教ロード: ON' : '京教ロード: OFF';
  kyokyoToggleBtn.classList.toggle('active', on);
  if (staffKyokyoToggleBtn) {
    staffKyokyoToggleBtn.textContent = on ? '京教ロード: ON' : '京教ロード: OFF';
    staffKyokyoToggleBtn.classList.toggle('active', on);
  }
}
kyokyoToggleBtn.addEventListener('click', () => syncKyokyoUI(!campus.getShowKyokyoRoad()));
staffKyokyoToggleBtn?.addEventListener('click', () => syncKyokyoUI(!campus.getShowKyokyoRoad()));

// Distance Measurement Controls (synced across Tools Drawer, Staff Toolbar & Staff Panel)
const measureToggleBtn = document.getElementById('btn-toggle-measure');
const staffMeasureToggleBtn = document.getElementById('staff-btn-measure');
const staffMeasureResetBtn = document.getElementById('staff-btn-measure-reset');
const spMeasureToggleBtn = document.getElementById('sp-btn-measure-toggle');
const measurePanelEl = document.getElementById('measure-panel');
const measureGridBtn = document.getElementById('btn-measure-grid');

function syncMeasureUI(on) {
  campus.setMeasureMode(on);
  measurePanelEl.classList.toggle('visible', on);
  measureToggleBtn.classList.toggle('measure-on', on);
  measureToggleBtn.textContent = on ? '距離測定モード: ON（終了する）' : '距離測定モード（実寸 1:1）';
  if (staffMeasureToggleBtn) {
    staffMeasureToggleBtn.classList.toggle('measure-on', on);
    staffMeasureToggleBtn.textContent = on ? '距離測定: ON' : '距離測定: OFF';
  }
  if (spMeasureToggleBtn) {
    spMeasureToggleBtn.classList.toggle('measure-on', on);
    spMeasureToggleBtn.textContent = on ? '距離測定: ON（終了）' : '距離測定: OFF';
  }
  if (on) {
    setToolsDrawerOpen(false);
    if (window.innerWidth <= 768) setWeatherCardOpen(false);
  }
}

measureToggleBtn.addEventListener('click', () => syncMeasureUI(!campus.isMeasureActive()));
staffMeasureToggleBtn?.addEventListener('click', () => syncMeasureUI(!campus.isMeasureActive()));
spMeasureToggleBtn?.addEventListener('click', () => syncMeasureUI(!campus.isMeasureActive()));
staffMeasureResetBtn?.addEventListener('click', () => campus.clearMeasure());
document.getElementById('btn-measure-close').addEventListener('click', () => syncMeasureUI(false));
document.getElementById('btn-measure-ground').addEventListener('click', () => campus.setViewPreset('ground'));
document.getElementById('sp-btn-measure-ground')?.addEventListener('click', () => campus.setViewPreset('ground'));
document.getElementById('sp-btn-measure-undo')?.addEventListener('click', () => campus.undoMeasure());
document.getElementById('sp-btn-measure-clear')?.addEventListener('click', () => campus.clearMeasure());
measureGridBtn.addEventListener('click', () => {
  const next = !campus.isMeasureGridOn();
  campus.setMeasureGrid(next);
  measureGridBtn.textContent = next ? '10mグリッド: ON' : '10mグリッド: OFF';
  measureGridBtn.classList.toggle('active', next);
});
document.getElementById('btn-measure-undo').addEventListener('click', () => campus.undoMeasure());
document.getElementById('btn-measure-clear').addEventListener('click', () => campus.clearMeasure());

// Room Search inside Tools Drawer
let searchQuery = '';
let activeBldgFilter = 'all';
const roomListEl = document.getElementById('room-list');
const searchInput = document.getElementById('room-search');
const clearSearchBtn = document.getElementById('clear-search');

function renderRoomList() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = campus.ROOM_DATA.filter((r) => {
    if (activeBldgFilter !== 'all' && r.bldg !== activeBldgFilter) return false;
    if (!q) return true;
    const bName = campus.BLDG_NAMES[r.bldg] || '';
    const fLabel = r.floor === 'all' ? '' : `${r.floor}f ${r.floor}階`;
    return `${r.name} ${r.shortName || ''} ${bName} ${fLabel} ${r.desc || ''}`.toLowerCase().includes(q);
  });

  roomListEl.innerHTML = '';
  if (filtered.length === 0) {
    roomListEl.innerHTML = '<div class="room-empty">該当する教室・施設が見つかりません</div>';
    return;
  }

  const frag = document.createDocumentFragment();
  const selId = campus.getSelectedRoomId();
  filtered.forEach((r) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'room-item' + (r.id === selId ? ' selected' : '');
    const hexColor = '#' + (campus.CATEGORY_COLORS[r.cat] || 0xdbeafe).toString(16).padStart(6, '0');
    const metaText = r.floor === 'all' ? campus.BLDG_NAMES[r.bldg] : `${campus.BLDG_NAMES[r.bldg]} ${r.floor}F`;
    btn.innerHTML = `
      <span class="room-item-left">
        <span class="room-swatch" style="background:${hexColor};"></span>
        <span class="room-name">${r.name}</span>
      </span>
      <span class="room-meta">${metaText}</span>
    `;
    btn.addEventListener('click', () => {
      closeSpotSheet();
      campus.selectRoom(r.id, true);
      if (window.innerWidth <= 768) setToolsDrawerOpen(false);
    });
    frag.appendChild(btn);
  });
  roomListEl.appendChild(frag);
}

searchInput.addEventListener('input', () => {
  searchQuery = searchInput.value;
  clearSearchBtn.classList.toggle('visible', searchQuery.length > 0);
  renderRoomList();
});

clearSearchBtn.addEventListener('click', () => {
  searchQuery = '';
  searchInput.value = '';
  clearSearchBtn.classList.remove('visible');
  renderRoomList();
  searchInput.focus();
});

document.querySelectorAll('#bldg-filter-chips .filter-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    activeBldgFilter = chip.dataset.bldg;
    document.querySelectorAll('#bldg-filter-chips .filter-chip').forEach((c) => c.classList.toggle('active', c === chip));
    renderRoomList();
  });
});

// Room Info Toast actions
document.getElementById('info-close').addEventListener('click', () => campus.selectRoom(null, false));
document.getElementById('btn-focus-again').addEventListener('click', () => {
  const id = campus.getSelectedRoomId();
  if (id) campus.selectRoom(id, true);
});
document.getElementById('btn-back-all').addEventListener('click', () => {
  campus.selectRoom(null, false);
  campus.setFloor('all');
});

// Route Planner inside Tools Drawer
const routeStartSel = document.getElementById('route-start');
const routeEndSel = document.getElementById('route-end');
const routeDestFilter = document.getElementById('route-dest-filter');
const routeUseEvChk = document.getElementById('route-use-ev');
const routeSummaryEl = document.getElementById('route-summary');
const routeStepsEl = document.getElementById('route-steps');
const btnRouteXray = document.getElementById('btn-route-xray');
const btnRoutePlay = document.getElementById('btn-route-play');

function populateRoomSelect(sel, filterText = '', preferredVal = null) {
  const prev = preferredVal !== null ? preferredVal : sel.value;
  const q = filterText.trim().toLowerCase();
  sel.innerHTML = '';
  let firstVal = null;
  ['main', 'special', 'media', 'connector', 'campus'].forEach((bk) => {
    const items = campus.ROOM_DATA.filter((r) =>
      r.bldg === bk &&
      (!q || `${r.name} ${r.shortName || ''} ${campus.BLDG_NAMES[r.bldg]} ${r.floor === 'all' ? '' : `${r.floor}f ${r.floor}階`}`.toLowerCase().includes(q))
    );
    if (items.length === 0) return;
    const og = document.createElement('optgroup');
    og.label = campus.BLDG_NAMES[bk];
    items.forEach((r) => {
      const opt = document.createElement('option');
      opt.value = r.id;
      opt.textContent = `${r.name}${r.floor === 'all' ? '' : ` (${r.floor}F)`}`;
      og.appendChild(opt);
      if (!firstVal) firstVal = r.id;
    });
    sel.appendChild(og);
  });
  if (prev && Array.from(sel.options).some((o) => o.value === prev)) sel.value = prev;
  else if (firstVal) sel.value = firstVal;
}

populateRoomSelect(routeStartSel, '', 'mc1-hall');
populateRoomSelect(routeEndSel, '', 's3-physlab');

function syncOriginPresets() {
  document.querySelectorAll('#origin-presets .filter-chip').forEach((c) => {
    c.classList.toggle('active', c.dataset.origin === routeStartSel.value);
  });
}

function runRouteSearch() {
  closeSpotSheet();
  const route = campus.startRoute(routeStartSel.value, routeEndSel.value, routeUseEvChk.checked);
  if (!route) return;
  btnRouteXray.classList.add('active');
  btnRoutePlay.textContent = '▶ 案内再生';
  btnRoutePlay.classList.remove('active');
  document.getElementById('route-stat-main').textContent = `約 ${route.totalMeters}m・徒歩 約${route.estMin}分`;
  document.getElementById('route-stat-floors').textContent =
    `${route.startRoom.floor === 'all' ? '1F' : `${route.startRoom.floor}F`} → ${route.endRoom.floor === 'all' ? '屋外' : `${route.endRoom.floor}F`}`;
  routeStepsEl.innerHTML = '';
  route.steps.forEach((st, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'route-step' + (idx === 0 ? ' active' : '');
    btn.innerHTML = `<span>${st.icon}</span><span>${st.text}</span>`;
    btn.addEventListener('click', () => {
      btnRouteXray.classList.remove('active');
      btnRoutePlay.textContent = '▶ 案内再生';
      btnRoutePlay.classList.remove('active');
      document.querySelectorAll('.route-step').forEach((el) => el.classList.toggle('active', el === btn));
      campus.focusRouteStep(st);
    });
    routeStepsEl.appendChild(btn);
  });
  routeSummaryEl.classList.add('visible');
}

document.querySelectorAll('#origin-presets .filter-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    routeStartSel.value = chip.dataset.origin;
    syncOriginPresets();
  });
});
routeStartSel.addEventListener('change', syncOriginPresets);
routeDestFilter.addEventListener('input', () => populateRoomSelect(routeEndSel, routeDestFilter.value));
document.getElementById('btn-swap-route').addEventListener('click', () => {
  const s = routeStartSel.value, e = routeEndSel.value;
  routeDestFilter.value = '';
  populateRoomSelect(routeEndSel, '', s);
  routeStartSel.value = e;
  syncOriginPresets();
});
document.getElementById('btn-route-go').addEventListener('click', runRouteSearch);
document.getElementById('btn-route-clear').addEventListener('click', () => {
  campus.clearRoute();
  routeSummaryEl.classList.remove('visible');
  btnRouteXray.classList.remove('active');
  btnRoutePlay.textContent = '▶ 案内再生';
  btnRoutePlay.classList.remove('active');
});
btnRouteXray.addEventListener('click', () => {
  const on = campus.toggleRouteXray();
  btnRouteXray.classList.toggle('active', on);
});
btnRoutePlay.addEventListener('click', () => {
  const playing = campus.toggleRoutePlayback(() => {
    btnRoutePlay.textContent = '▶ 案内再生';
    btnRoutePlay.classList.remove('active');
  });
  btnRoutePlay.textContent = playing ? '⏹ 停止' : '▶ 案内再生';
  btnRoutePlay.classList.toggle('active', playing);
  if (playing) btnRouteXray.classList.add('active');
});
document.getElementById('btn-route-to-here').addEventListener('click', () => {
  const selId = campus.getSelectedRoomId();
  if (!selId) return;
  routeDestFilter.value = '';
  populateRoomSelect(routeEndSel, '', selId);
  if (routeStartSel.value === selId) {
    routeStartSel.value = selId === 'mc1-hall' ? 'm1-entrance' : 'mc1-hall';
    syncOriginPresets();
  }
  setToolsDrawerOpen(true);
  switchDrawerTab('route');
  runRouteSearch();
});

campus.registerUIHooks({
  onRenderRoomList: renderRoomList,
  onFloorChange: updateFloorButtonsUI
});
renderRoomList();

// ============================================================================
// Bootstrap: Load Separated JSON Data & Activate Selected URL Mode
//   4 Modes: PR (./) | Campus Walk (?mode=walk) | Staff (?mode=staff) | Bousai (?mode=bousai)
// ============================================================================
async function bootstrap() {
  const brandSubEl = document.getElementById('brand-sub');
  const drawerModeLabel = document.getElementById('drawer-mode-label');
  const currentModeKey = isBousaiMode ? 'bousai' : (isStaffMode ? 'staff' : (isWalkMode ? 'walk' : 'normal'));

  const syncModeBadges = (key) => {
    document.querySelectorAll('.mode-switch-link').forEach((link) => {
      link.classList.toggle('is-current', link.dataset.modeLink === key);
    });
    if (key === 'walk') {
      document.title = '京都教育大学附属高等学校 キャンパスウォーク';
      drawerModeLabel.textContent = 'キャンパスウォーク';
    } else if (key === 'normal') {
      document.title = '京都教育大学附属高等学校 3Dキャンパスガイド';
      drawerModeLabel.textContent = '広報モード';
    }
  };
  syncModeBadges(currentModeKey);

  if (isStaffMode) {
    document.body.classList.add('mode-staff');
    document.title = '京都教育大学附属高等学校 3D校内マップ（実務・測定モード）';
    brandSubEl.textContent = 'Staff Mode';
    drawerModeLabel.textContent = '実務・測定モード';
    campus.setOverlayPins([], null);
    campus.setBousaiVisible(false);
    campus.setBousaiGhostMode(false);
    campus.setOpenWorldVisualMode(false);
    campus.setHighResShadows(true);
    initStaffEventPlanner();

    const restored = planParam ? decodePlanFromBase64Url(planParam) : null;
    if (restored && typeof restored === 'object') {
      const parsedDate = parseDateISO(restored.d) || getTodayJstParts();
      const restoredMin = Number.isFinite(Number(restored.m))
        ? Math.max(SOLAR_MIN_START, Math.min(SOLAR_MIN_END, Number(restored.m)))
        : 720;
      campus.setDateParts(parsedDate, false);
      campus.setTimeMinutes(restoredMin, true);
      eventPlanner.importCompactData(restored);
      setStaffPanelOpen(true);
      switchStaffTab('setup');
      if (eventPlanner.items.length > 0) {
        let sx = 0, sz = 0;
        eventPlanner.items.forEach((it) => { sx += it.x; sz += it.z; });
        const cx = sx / eventPlanner.items.length;
        const cz = sz / eventPlanner.items.length;
        campus.animateCameraTo([cx, 0, cz], [cx, 62, cz + 68], 720);
      }
      showToast('共有された設営プランを復元しました');
    } else {
      campus.setDateParts(getTodayJstParts(), false);
      campus.setTimeMinutes(720, true);
    }
  } else if (isBousaiMode) {
    document.body.classList.add('mode-bousai');
    document.title = '京都教育大学附属高等学校 防災・AED立体マップ';
    brandSubEl.textContent = '防災・AED立体配置モード';
    drawerModeLabel.textContent = '防災モード';
    syncLabelsUI(false);
    setSolarPopoverOpen(false);
    campus.setOpenWorldVisualMode(false);
    campus.setBousaiFixedLighting();
    campus.setBousaiGhostMode(true);
    syncBousaiGhostBtn(true);
    campus.buildBousaiAed3D(AED_LOCATIONS, openAedCard);
    campus.setBousaiVisible(true);
    campus.setBousaiFloor('all');
    renderBousaiAedPins('all');
  } else {
    // PR Mode (./) & Independent Campus Walk Mode (?mode=walk)
    campus.setBousaiGhostMode(false);
    campus.setDateParts(getTodayJstParts(), false);
    campus.setTimeMinutes(660, true);

    let savedWalkExitDate = null;
    let savedWalkExitMin = 660;

    const enterCampusWalk = (updateUrl = true) => {
      if (!walkController) return;
      savedWalkExitDate = campus.getDateParts();
      savedWalkExitMin = campus.getTimeMinutes();
      closeSpotSheet();
      setToolsDrawerOpen(false);
      setSolarPopoverOpen(false);
      campus.selectRoom(null, false);
      if (updateUrl && window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(null, '', '?mode=walk');
      }
      syncModeBadges('walk');
      // Start morning commute from Kyokyo Road in Spring (April 10, 08:20 JST)
      walkController.enter({ initialLocation: 'kyokyo', initialSeason: 'spring' });
      campus.setTimeMinutes(500, true);
      walkController.syncTimeDisplay(500, 'morning');
    };

    walkController = new CampusWalkController({
      campus,
      onExit: () => {
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', window.location.pathname);
        }
        campus.setDateParts(savedWalkExitDate || getTodayJstParts(), false);
        campus.setTimeMinutes(typeof savedWalkExitMin === 'number' ? savedWalkExitMin : 660, true);
        syncModeBadges('normal');
      },
      onSeasonChange: (seasonCfg) => {
        if (!seasonCfg) return;
        const today = getTodayJstParts();
        const wasEvening = activePhase === 'evening';
        campus.setDateParts({ year: today.year, month: seasonCfg.month, day: seasonCfg.day }, true);
        if (wasEvening) {
          // Keep golden sunset aligned to the newly selected season's real SunCalc sunset
          campus.setTimeMinutes(campus.getSunTimes().goldenJumpMin, true);
        }
        if (walkController) {
          walkController.syncTimeDisplay(campus.getTimeMinutes(), activePhase);
        }
      },
      onTimePhaseClick: (phase) => {
        if (phase === 'dawn') {
          campus.setTimeMinutes(500, false); // 08:20 morning commute
          return;
        }
        if (phase === 'morning') {
          campus.setTimeMinutes(720, false); // 12:00 bright midday
          return;
        }
        jumpToTimePhase(phase);
      },
      onTimeSliderInput: (mins) => campus.setTimeMinutes(mins, true)
    });
    walkController.syncTimeDisplay(campus.getTimeMinutes(), activePhase);

    // If opened directly via ?mode=walk, enter Campus Walk immediately before loading spots.json
    if (isWalkMode) {
      enterCampusWalk(false);
    }

    const btnStartWalk = document.getElementById('btn-start-walk');
    btnStartWalk?.addEventListener('click', () => {
      if (isStaffMode || isBousaiMode) return;
      enterCampusWalk(true);
    });

    // Smooth in-page transition for Walk <-> PR menu links, clean exit on Staff/Bousai navigation
    document.querySelectorAll('.mode-switch-link').forEach((link) => {
      link.addEventListener('click', (e) => {
        const target = link.dataset.modeLink;
        if (target === 'walk') {
          e.preventDefault();
          enterCampusWalk(true);
        } else if (target === 'normal' && walkController && walkController.isActive()) {
          e.preventDefault();
          walkController.exit();
        } else if (walkController && walkController.isActive()) {
          walkController.exit({ skipCameraRestore: true });
        }
      });
    });

    try {
      const res = await fetch('./data/spots.json');
      if (res.ok) {
        spotsData = await res.json();
        pdfViewer.configure({
          pdfPath: spotsData.pdfPath || './assets/pamphlet.pdf',
          totalPages: spotsData.totalPages || 16,
          allSpots: spotsData.spots || []
        });
        if (!(walkController && walkController.isActive())) {
          activePhase = 'morning';
          renderPhasePins('morning');
          campus.setTimeMinutes(660, true);
        } else {
          renderPhasePins(activePhase);
        }
      }
    } catch (err) {
      console.error('Failed to load ./data/spots.json', err);
    }
  }
}

bootstrap();
