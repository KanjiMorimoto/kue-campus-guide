/**
 * Kyoto Univ. of Education Senior High School — Independent "Campus Walk" Mode (?mode=walk)
 * - Open-world anime atmosphere (Nishiyama magic-hour sunset, clouds, breeze motes — strictly Walk Mode only)
 * - Single dedicated VRM 0.0 avatar (./assets/student_legacy_slacks.vrm) with SpringBone disabled & shadow-free blob contact shadow for 60fps
 * - Dedicated 360° TPS chase camera with corridor wall/ceiling collision pullback
 * - Full walkable campus network: Kyokyo Road ⇄ Front Garden / Joko-an ⇄ 1F Piloti ⇄ Courtyard ⇄ Gym Walkway, plus 2F-4F corridors & skybridges
 * - Open-world RPG diamond discovery plates (◆ 化学室, ◆ 常香庵, ◆ 校章の中庭コート, ◆ 体育館, etc.)
 */
import * as THREE from 'three';

// ============================================================================
// 1. VRM 固定モデル ＆ 四季コンフィグ
// ============================================================================
export const VRM_MODEL_PATH = './assets/student_legacy_slacks.vrm';
const VRM_TARGET_HEIGHT = 1.70; // 廊下・手すり・ドアに対する自然な高校生身長（1.68〜1.72m）

// 四季システム（SunCalc 太陽軌道・季節の植生・空気感のみ連動。衣装は通年固定）
export const WALK_SEASONS = {
  spring: { key: 'spring', label: '春', month: 4,  day: 10, meta: '4/10' },
  summer: { key: 'summer', label: '夏', month: 7,  day: 20, meta: '7/20' },
  autumn: { key: 'autumn', label: '秋', month: 11, day: 12, meta: '11/12' },
  winter: { key: 'winter', label: '冬', month: 1,  day: 15, meta: '1/15' }
};

// ============================================================================
// 2. オープンワールド風 近接スポットサインデータ配列（絵文字なし・距離 8〜9m 以内でふわっと出現）
// ============================================================================
export const CORRIDOR_ROOM_SIGNS = [
  // -------------------- 京教ロード・校門・前庭・常香庵 --------------------
  { id: 'sign-g1-kyokyo-s', floor: 1, x: -30.4, y: 2.85, z: 214.0,  name: '京教ロード',             sub: '並木道アプローチ（南口）', cat: 'garden' },
  { id: 'sign-g1-kyokyo-m', floor: 1, x: -30.4, y: 2.85, z: 145.0,  name: '京教ロード',             sub: '正門へ続く並木道', cat: 'garden' },
  { id: 'sign-g1-maingate', floor: 1, x: -30.4, y: 2.85, z: 78.0,   name: '正門',                   sub: '京都教育大学附属高等学校', cat: 'common' },
  { id: 'sign-g1-rotary',   floor: 1, x: -29.0, y: 2.55, z: 40.5,   name: '正面ロータリー',         sub: '本館正面玄関前', cat: 'common' },
  { id: 'sign-g1-jokoan',   floor: 1, x: 17.2,  y: 2.85, z: 34.6,   name: '常香庵',                 sub: '日本庭園・茶庭門', cat: 'garden' },
  { id: 'sign-g1-front',    floor: 1, x: 24.5,  y: 2.65, z: 26.2,   name: '本館・前庭プロムナード', sub: '南東アプローチ', cat: 'common' },
  // -------------------- 1F 校章の中庭コート・生徒昇降口・体育館への道 --------------------
  { id: 'sign-g1-crest',    floor: 1, x: -10.8, y: 2.35, z: 0.04,   name: '校章の中庭コート',       sub: '1F 中庭エリア', cat: 'common' },
  { id: 'sign-g1-ent-w',    floor: 1, x: 11.7,  y: 2.70, z: -3.9,   name: '生徒昇降口ピロティ',     sub: '連絡棟 1F（中庭側）', cat: 'common' },
  { id: 'sign-g1-ent-e',    floor: 1, x: 20.4,  y: 2.70, z: -3.9,   name: '生徒昇降口',             sub: '連絡棟 1F（東側正面）', cat: 'common' },
  { id: 'sign-g1-piloti',   floor: 1, x: -35.4, y: 2.55, z: 0.0,    name: '西側ピロティ通路',       sub: '1F 屋外連絡路', cat: 'common' },
  { id: 'sign-g1-chem1f',   floor: 1, x: -1.5,  y: 2.60, z: -14.8,  name: '化学室',                 sub: '特別教室棟 1F', cat: 'science' },
  { id: 'sign-g1-volley',   floor: 1, x: 32.5,  y: 2.35, z: -53.5,  name: 'バレーコート',           sub: '屋外コート（3面）', cat: 'sports' },
  { id: 'sign-g1-dojo',     floor: 1, x: 38.2,  y: 2.70, z: -46.8,  name: '格技室・トレ室',         sub: '柔道・剣道／トレーニング', cat: 'sports' },
  { id: 'sign-g1-train',    floor: 1, x: 38.2,  y: 2.65, z: -62.8,  name: 'トレーニングルーム',     sub: '運動部活動施設', cat: 'sports' },
  { id: 'sign-g1-tennis',   floor: 1, x: 37.0,  y: 2.35, z: -80.5,  name: 'テニスコート',           sub: '体育館東側（2面）', cat: 'sports' },
  { id: 'sign-g1-gym',      floor: 1, x: 26.8,  y: 3.10, z: -74.0,  name: '体育館',                 sub: '入口前アプローチ', cat: 'sports' },
  // -------------------- 1F グラウンド（土トラック・人工芝フィールド全域） --------------------
  { id: 'sign-g1-grd-ent',  floor: 1, x: -72.0, y: 2.55, z: 7.2,    name: 'グラウンド（トラック）', sub: '運動場 入口・土グラウンド', cat: 'sports', range: 15.0 },
  { id: 'sign-g1-grd-trk',  floor: 1, x: -95.0, y: 2.55, z: 27.5,   name: 'グラウンド（トラック）', sub: '運動場 陸上トラック（56×107m）', cat: 'sports', range: 22.0 },
  { id: 'sign-g1-grd-turf', floor: 1, x: -130.0, y: 2.55, z: 27.5,  name: 'グラウンド（人工芝）',   sub: '人工芝フィールド（78×107m）', cat: 'sports', range: 24.0 },
  { id: 'sign-g1-grd-mid',  floor: 1, x: -162.0, y: 2.55, z: 27.5,  name: 'グラウンド（人工芝）',   sub: 'サッカー場 センターサークル', cat: 'sports', range: 26.0 },

  // -------------------- 特別教室棟 2F（南側外廊下沿い） --------------------
  { id: 'sign-s2-staff',    floor: 2, x: -24.5, y: 6.35, z: -14.88, name: '職員室',                 sub: '特別教室棟 2F', cat: 'admin' },
  { id: 'sign-s2-career',   floor: 2, x: -16.8, y: 6.35, z: -14.88, name: '進路室',                 sub: '特別教室棟 2F', cat: 'study' },
  { id: 'sign-s2-chem',     floor: 2, x: -9.0,  y: 6.35, z: -14.88, name: '化学室',                 sub: '特別教室棟 理科エリア', cat: 'science' },
  { id: 'sign-s2-bio',      floor: 2, x: 1.5,   y: 6.35, z: -14.88, name: '生物室',                 sub: '特別教室棟 2F', cat: 'science' },
  { id: 'sign-s2-callig',   floor: 2, x: 22.8,  y: 6.35, z: -14.88, name: '書道教室',               sub: '特別教室棟 2F', cat: 'arts' },
  { id: 'sign-s2-civics',   floor: 2, x: 30.8,  y: 6.35, z: -14.88, name: '公民科準備室',           sub: '特別教室棟 2F', cat: 'admin' },

  // -------------------- 特別教室棟 3F（南側外廊下沿い） --------------------
  { id: 'sign-s3-obs',      floor: 3, x: -31.5, y: 9.95, z: -14.88, name: '天文台入口',             sub: '屋上天体観測ドームへ', cat: 'science' },
  { id: 'sign-s3-earth',    floor: 3, x: -21.5, y: 9.95, z: -14.88, name: '地学室',                 sub: '特別教室棟 3F', cat: 'science' },
  { id: 'sign-s3-phys',     floor: 3, x: -1.8,  y: 9.95, z: -14.88, name: '物理室',                 sub: '物理実験室・講義室', cat: 'science' },
  { id: 'sign-s3-music',    floor: 3, x: 24.5,  y: 9.95, z: -14.88, name: '音楽教室',               sub: '特別教室棟 3F', cat: 'arts' },

  // -------------------- 本館 2F（北側外廊下・連絡棟・メディアC渡り廊下） --------------------
  { id: 'sign-m2-hr-w',     floor: 2, x: -24.0, y: 6.35, z: 14.38,  name: '普通教室（3-1・3-2）',   sub: '本館 2F', cat: 'homeroom' },
  { id: 'sign-m2-hr-e',     floor: 2, x: 2.5,   y: 6.35, z: 14.38,  name: '普通教室（3-3・3-4）',   sub: '本館 2F', cat: 'homeroom' },
  { id: 'sign-m2-conn',     floor: 2, x: 11.2,  y: 6.35, z: 13.55,  name: '生徒昇降口・連絡棟',     sub: '1F 昇降口 ／ 2F 会議室', cat: 'common' },
  { id: 'sign-m2-study',    floor: 2, x: 24.0,  y: 6.35, z: 14.38,  name: '自習室',                 sub: '本館 2F 東側', cat: 'study' },
  { id: 'sign-mc2-lib',     floor: 2, x: 35.6,  y: 6.35, z: 13.55,  name: 'メディアセンター（図書室）', sub: '2F 連絡通路口', cat: 'media' },

  // -------------------- 本館 3F（北側外廊下・屋上渡り廊下・3F露天渡り廊下） --------------------
  { id: 'sign-m3-prep',     floor: 3, x: -39.5, y: 9.95, z: 14.38,  name: '教科準備室（国・社・英）', sub: '本館 3F 西側', cat: 'admin' },
  { id: 'sign-m3-hr-w',     floor: 3, x: -22.5, y: 9.95, z: 14.38,  name: '普通教室（2-1・2-2）',   sub: '本館 3F', cat: 'homeroom' },
  { id: 'sign-m3-hr-e',     floor: 3, x: 3.5,   y: 9.95, z: 14.38,  name: '普通教室（2-3・2-4）',   sub: '本館 3F', cat: 'homeroom' },
  { id: 'sign-c3-roofwalk', floor: 3, x: 16.0,  y: 9.85, z: 0.0,    name: '屋上の渡り廊下',         sub: '生徒昇降口上 ／ 本館↔特別教室棟', cat: 'common' },
  { id: 'sign-m3-study',    floor: 3, x: 24.2,  y: 9.95, z: 14.38,  name: '学習室（3F）',           sub: '本館 3F 東端', cat: 'study' },
  { id: 'sign-b3-bridge',   floor: 3, x: 31.6,  y: 9.85, z: 13.55,  name: '3F 露天渡り廊下',        sub: '本館 ⇄ メディアセンター', cat: 'common' },
  { id: 'sign-mc3-pc',      floor: 3, x: 35.6,  y: 9.95, z: 13.55,  name: 'メディアセンター（PC教室）', sub: '3F 露天渡り廊下口', cat: 'media' },

  // -------------------- 本館 4F（北側外廊下・最上階パノラマ） --------------------
  { id: 'sign-m4-geo',      floor: 4, x: -39.5, y: 13.55, z: 14.38, name: '地理教室',               sub: '本館 4F 西側', cat: 'science' },
  { id: 'sign-m4-hr-w',     floor: 4, x: -22.5, y: 13.55, z: 14.38, name: '普通教室（1-1・1-2）',   sub: '本館 4F', cat: 'homeroom' },
  { id: 'sign-m4-hr-e',     floor: 4, x: 3.5,   y: 13.55, z: 14.38, name: '普通教室（1-3・1-4）',   sub: '本館 4F', cat: 'homeroom' },
  { id: 'sign-m4-study',    floor: 4, x: 23.8,  y: 13.55, z: 14.38, name: '学習室（4F）',           sub: '本館 4F 東端', cat: 'study' }
];

// ============================================================================
// 3. 歩行可能ゾーン（1F地上は京教ロード〜常香庵〜昇降口ピロティ〜中庭〜グラウンド人工芝〜体育館道までワープなしで完全連続！）
//    ※ 外廊下・屋上の行き止まり手すりや敷地外周フェンスの内側で安全にクランプ
// ============================================================================
const WALK_ZONES = {
  1: [
    // 京教ロード（南口横断歩道〜正門まで全長徒歩アプローチ）
    { id: 'g1-kyokyo',          xMin: -35.6,  xMax: -25.2, zMin: 76.5,   zMax: 245.5, y: 0.08, openSky: true },
    // 正門〜正面ロータリー南〜前庭東西アプローチ（常香庵前へ直結）
    { id: 'g1-gate-drive',      xMin: -35.6,  xMax: 35.15, zMin: 47.0,   zMax: 78.5,  y: 0.09, openSky: true },
    // 正面ロータリー西側・北側（本館正面玄関前）・東側
    { id: 'g1-rotary-w',        xMin: -43.0,  xMax: -34.2, zMin: 29.2,   zMax: 54.0,  y: 0.09, openSky: true },
    { id: 'g1-rotary-n',        xMin: -43.0,  xMax: -13.0, zMin: 27.6,   zMax: 35.2,  y: 0.09, openSky: true },
    { id: 'g1-rotary-e',        xMin: -17.0,  xMax: -9.0,  zMin: 29.2,   zMax: 54.0,  y: 0.09, openSky: true },
    // 正面ロータリー西側進入路 ＆ 西側駐車場（グラウンド南東側へ直接連続接続）
    { id: 'g1-rotary-west-rd',  xMin: -67.5,  xMax: -42.2, zMin: 34.4,   zMax: 41.2,  y: 0.09, openSky: true },
    { id: 'g1-west-parking',    xMin: -67.5,  xMax: -42.2, zMin: 40.5,   zMax: 79.0,  y: 0.04, openSky: true },
    // 本館 1F 西端脇の南北連絡路（西側赤舗装 ⇄ ロータリー西進入路 ⇄ グラウンド）
    { id: 'g1-main-west-pass',  xMin: -67.5,  xMax: -56.9, zMin: 13.2,   zMax: 35.4,  y: 0.09, openSky: true },
    // 本館前庭プロムナード ＆ 茶庭「常香庵」アプローチ（東西アプローチと渡り廊下下へ完全連結）
    { id: 'g1-jokoan-lawn',     xMin: 10.50,  xMax: 35.15, zMin: 26.40,  zMax: 48.20, y: 0.16, openSky: true },
    // 渡り廊下下の通り抜け（前庭・常香庵 ⇄ 連絡棟東側広場へ連続接続）
    { id: 'g1-under-sky',       xMin: 27.95,  xMax: 35.15, zMin: 13.20,  zMax: 29.20, y: 0.06, openSky: true },
    // 連絡棟東側広場（生徒昇降口正面・東側2段テラス含む）
    { id: 'g1-east-plaza',      xMin: 20.45,  xMax: 35.15, zMin: -14.8,  zMax: 13.85, y: 0.06, openSky: true },
    // 連絡棟（生徒昇降口）1F ピロティ吹き抜け通り抜け（東側テラス top=0.36 ⇄ 1F 校章の中庭コートへ徒歩直結！）
    { id: 'g1-conn-piloti',     xMin: 10.80,  xMax: 21.10, zMin: -5.85,  zMax: -1.95, y: 0.36, ceilingY: 3.04 },
    // 1F 校章の中庭コート（コート上面 top=0.12、校章部 0.16）
    { id: 'g1-court',           xMin: -33.2,  xMax: 11.45, zMin: -14.35, zMax: 13.85, y: 0.12, openSky: true },
    // 1F 西側ピロティ下通路（床スラブ top=0.24）
    { id: 'g1-piloti',          xMin: -37.2,  xMax: -33.0, zMin: -14.35, zMax: 13.85, y: 0.24, ceilingY: 3.15 },
    // 1F 西側アプローチ（特別教室棟西脇・西側ヤード top=0.05/0.09）
    { id: 'g1-west-link',       xMin: -41.0,  xMax: -36.9, zMin: -35.2,  zMax: 13.85, y: 0.05, openSky: true },
    // 1F 西側赤舗装コート（西側ピロティ ⇄ グラウンドへ一直線に抜けるメイン動線）
    { id: 'g1-west-red',        xMin: -67.5,  xMax: -36.8, zMin: 0.45,   zMax: 13.85, y: 0.09, openSky: true },
    // 1F 西側ヤード中央広場（西倉庫列と東ロッカー列の間の開放空間・北側フェンス内側まで）
    { id: 'g1-west-yard',       xMin: -59.5,  xMax: -45.6, zMin: -25.4,  zMax: 1.0,   y: 0.05, openSky: true },
    // 1F グラウンド（運動場全域：東側 土トラック X:-123..-67 ＋ 西側 人工芝フィールド X:-201..-123、上面 Y=0.04）
    { id: 'g1-ground',          xMin: -200.2, xMax: -66.8, zMin: -25.2,  zMax: 80.2,  y: 0.04, openSky: true },
    // 1F 特別教室棟北側プロムナード（キャンパス基壇 top=0.00）
    { id: 'g1-north-walk',      xMin: -41.0,  xMax: 36.65, zMin: -35.2,  zMax: -26.6, y: 0.00, openSky: true },
    // 1F 特別教室棟東脇の接続通路（東側広場 ⇄ 体育館への屋根付き通路）
    { id: 'g1-east-link',       xMin: 34.75,  xMax: 36.65, zMin: -27.2,  zMax: -14.4, y: 0.00, openSky: true },
    // 1F 体育館への屋根付き屋外通路（バレーコートと格技室・トレ室の間）
    { id: 'g1-gym-walk',        xMin: 35.10,  xMax: 36.50, zMin: -73.8,  zMax: -26.2, y: 0.00, ceilingY: 3.04 },
    // 1F 体育館入口前アプローチ（南側正面〜東側テニスコート脇）
    { id: 'g1-gym-front',       xMin: 11.5,   xMax: 36.65, zMin: -73.4,  zMax: -71.3, y: 0.00, openSky: true },
    { id: 'g1-gym-east',        xMin: 30.7,   xMax: 36.65, zMin: -87.5,  zMax: -71.3, y: 0.00, openSky: true }
  ],
  2: [
    // 本館 2F 北側外廊下（西端手すり -46.35 の0.37m内側〜中央）
    { id: 'm2-wm',  xMin: -45.98, xMax: 11.45, zMin: 12.98, zMax: 14.08, y: 4.04, wallSouth: 14.32, ceilingY: 7.12 },
    // 西側渡り廊下（2F 屋外・西手すり -37.06 の0.38m内側）
    { id: 'w2-con', xMin: -36.68, xMax: -34.0, zMin: -14.60, zMax: 14.08, y: 3.84, openSky: true },
    // 本館 2F 東端外廊下 ＋ 2F渡り廊下（メディアセンター直結・東開口維持）
    { id: 'm2-eb',  xMin: 20.45, xMax: 35.30, zMin: 12.98, zMax: 14.08, y: 4.04, wallSouth: 14.32, wallEast: 35.72, ceilingY: 7.12 },
    // 特別教室棟 2F 南側外廊下（西〜中央）
    { id: 's2-wm',  xMin: -36.68, xMax: 11.45, zMin: -14.60, zMax: -13.50, y: 4.04, wallNorth: -14.84, ceilingY: 7.12 },
    // 特別教室棟 2F 南側外廊下（東端手すり +34.35 の0.35m内側）
    { id: 's2-e',   xMin: 20.45, xMax: 34.00, zMin: -14.60, zMax: -13.50, y: 4.04, wallNorth: -14.84, ceilingY: 7.12 }
  ],
  3: [
    // 本館 3F 北側外廊下（西端手すり -46.35 の0.37m内側〜屋上渡り廊下〜東端開口）
    { id: 'm3-all', xMin: -45.98, xMax: 27.60, zMin: 12.98, zMax: 14.08, y: 7.64, wallSouth: 14.32, ceilingY: 10.72 },
    // 本館〜メディアセンター 3F 露天渡り廊下（屋根なし・直結）
    { id: 'b3-sky', xMin: 27.20, xMax: 35.30, zMin: 12.98, zMax: 14.08, y: 7.64, wallEast: 35.72, openSky: true },
    // 3F 屋上の渡り廊下（連絡棟屋上・露天）
    { id: 'c3-top', xMin: 12.55, xMax: 19.45, zMin: -14.60, zMax: 14.08, y: 7.71, openSky: true },
    // 特別教室棟 3F 南側外廊下（西端手すり -37.85 〜 東端手すり +34.35 の各0.35m内側）
    { id: 's3-all', xMin: -37.48, xMax: 34.00, zMin: -14.60, zMax: -13.50, y: 7.64, wallNorth: -14.84, ceilingY: 10.72 }
  ],
  4: [
    // 本館 4F 北側外廊下（西端手すり -46.35 〜 東端手すり +27.45 の各0.37m内側）
    { id: 'm4-all', xMin: -45.98, xMax: 27.08, zMin: 12.98, zMax: 14.08, y: 11.24, wallSouth: 14.32, ceilingY: 14.32 }
  ]
};

// ============================================================================
// 4. 双方向フロア移動ポータル（PORTAL_LINKS ペア定義：片道ワープゼロ・必ず元の階へ戻れる設計）
// ============================================================================
export const PORTAL_LINKS = [
  // 本館 中央・連絡棟側階段（1F 生徒昇降口・中庭 ⇄ 本館 2F 外廊下）
  {
    id: 'link-g1-m2c',
    a: { floor: 1, x: 9.2,   z: 12.6,  y: 0.12, exitYaw: 0.08,           labelToB: '本館 2F 外廊下へ' },
    b: { floor: 2, x: 9.0,   z: 13.55, y: 4.04, exitYaw: Math.PI * 0.5,  labelToA: '1F 生徒昇降口・中庭へ' }
  },
  // 本館 東側階段（1F 東側広場 ⇄ 本館 2F 渡り廊下側）
  {
    id: 'link-g1-m2e',
    a: { floor: 1, x: 24.4,  z: 12.6,  y: 0.06, exitYaw: 0.0,            labelToB: '本館 2F（渡り廊下側）へ' },
    b: { floor: 2, x: 24.4,  z: 13.55, y: 4.04, exitYaw: -Math.PI * 0.5, labelToA: '1F 昇降口広場へ' }
  },
  // 本館 2F 連絡棟横の東西通り抜け（中央外廊下 ⇄ 東・メディアC渡り廊下側）
  {
    id: 'link-m2-thru',
    a: { floor: 2, x: 11.0,  z: 13.55, y: 4.04, exitYaw: Math.PI * 0.5,  labelToB: '本館 2F 渡り廊下側へ' },
    b: { floor: 2, x: 21.0,  z: 13.55, y: 4.04, exitYaw: -Math.PI * 0.5, labelToA: '本館 2F 中央側へ' }
  },
  // 本館 東階段（2F ⇄ 3F ⇄ 4F）
  {
    id: 'link-m2e-m3e',
    a: { floor: 2, x: 22.6,  z: 13.55, y: 4.04, exitYaw: -Math.PI * 0.5, labelToB: '本館 3F 外廊下へ' },
    b: { floor: 3, x: 24.4,  z: 13.55, y: 7.64, exitYaw: Math.PI * 0.5,  labelToA: '本館 2F 外廊下へ' }
  },
  {
    id: 'link-m3e-m4e',
    a: { floor: 3, x: 21.6,  z: 13.55, y: 7.64, exitYaw: Math.PI * 0.5,  labelToB: '本館 4F 外廊下へ' },
    b: { floor: 4, x: 21.6,  z: 13.55, y: 11.24, exitYaw: Math.PI * 0.5, labelToA: '本館 3F 外廊下へ' }
  },
  // 本館 西階段（1F 中庭西側 ⇄ 本館 2F ⇄ 本館 3F ⇄ 本館 4F）
  {
    id: 'link-g1-m2w',
    a: { floor: 1, x: -28.0, z: 12.6,  y: 0.12, exitYaw: -0.15,          labelToB: '本館 2F 外廊下（西）へ' },
    b: { floor: 2, x: -29.0, z: 13.55, y: 4.04, exitYaw: -Math.PI * 0.5, labelToA: '1F 中庭（西側）へ' }
  },
  {
    id: 'link-m2w-m3w',
    a: { floor: 2, x: -26.2, z: 13.55, y: 4.04, exitYaw: -Math.PI * 0.5, labelToB: '本館 3F 外廊下（西）へ' },
    b: { floor: 3, x: -25.4, z: 13.55, y: 7.64, exitYaw: -Math.PI * 0.5, labelToA: '本館 2F 外廊下（西）へ' }
  },
  {
    id: 'link-m3w-m4w',
    a: { floor: 3, x: -28.2, z: 13.55, y: 7.64, exitYaw: -Math.PI * 0.5, labelToB: '本館 4F 外廊下（西）へ' },
    b: { floor: 4, x: -27.2, z: 13.55, y: 11.24, exitYaw: -Math.PI * 0.5, labelToA: '本館 3F 外廊下（西）へ' }
  },
  // 特別教室棟 西階段（1F 中庭北側 ⇄ 2F ⇄ 3F）
  {
    id: 'link-g1-s2w',
    a: { floor: 1, x: -21.2, z: -13.2, y: 0.12, exitYaw: Math.PI,        labelToB: '特別教室棟 2F 外廊下へ' },
    b: { floor: 2, x: -21.8, z: -14.05, y: 4.04, exitYaw: -Math.PI * 0.5, labelToA: '1F 中庭へ' }
  },
  {
    id: 'link-s2w-s3w',
    a: { floor: 2, x: -19.0, z: -14.05, y: 4.04, exitYaw: -Math.PI * 0.5, labelToB: '特別教室棟 3F 外廊下へ' },
    b: { floor: 3, x: -19.0, z: -14.05, y: 7.64, exitYaw: -Math.PI * 0.5, labelToA: '特別教室棟 2F 外廊下へ' }
  },
  // 特別教室棟 東階段（1F 昇降口・体育館側 ⇄ 特別教室棟 2F 東 ⇄ 3F 東）
  {
    id: 'link-g1-s2e',
    a: { floor: 1, x: 23.2,  z: -13.4, y: 0.06, exitYaw: Math.PI,        labelToB: '特別教室棟 2F（東）へ' },
    b: { floor: 2, x: 23.2,  z: -14.05, y: 4.04, exitYaw: -Math.PI * 0.5, labelToA: '1F 昇降口広場・体育館方面へ' }
  },
  {
    id: 'link-s2e-s3e',
    a: { floor: 2, x: 26.2,  z: -14.05, y: 4.04, exitYaw: -Math.PI * 0.5, labelToB: '特別教室棟 3F（音楽室側）へ' },
    b: { floor: 3, x: 26.2,  z: -14.05, y: 7.64, exitYaw: -Math.PI * 0.5, labelToA: '特別教室棟 2F（書道室側）へ' }
  },
  // 特別教室棟 2F 連絡棟横の東西通り抜け（中央 ⇄ 東）
  {
    id: 'link-s2-thru',
    a: { floor: 2, x: 10.8,  z: -14.05, y: 4.04, exitYaw: Math.PI * 0.5,  labelToB: '特別教室棟 2F 東側へ' },
    b: { floor: 2, x: 21.0,  z: -14.05, y: 4.04, exitYaw: -Math.PI * 0.5, labelToA: '特別教室棟 2F 中央へ' }
  }
];

// Expand PORTAL_LINKS into paired bidirectional WALK_PORTALS (guaranteed 100% two-way)
const WALK_PORTALS = [];
PORTAL_LINKS.forEach((link) => {
  const dirAB = link.b.floor > link.a.floor ? 'up' : (link.b.floor < link.a.floor ? 'down' : 'flat');
  const dirBA = link.a.floor > link.b.floor ? 'up' : (link.a.floor < link.b.floor ? 'down' : 'flat');
  WALK_PORTALS.push({
    id: `${link.id}-ab`,
    floor: link.a.floor,
    x: link.a.x,
    z: link.a.z,
    y: link.a.y,
    dir: dirAB,
    label: link.a.labelToB,
    to: { floor: link.b.floor, x: link.b.x, z: link.b.z, yaw: link.b.exitYaw }
  });
  WALK_PORTALS.push({
    id: `${link.id}-ba`,
    floor: link.b.floor,
    x: link.b.x,
    z: link.b.z,
    y: link.b.y,
    dir: dirBA,
    label: link.b.labelToA,
    to: { floor: link.a.floor, x: link.a.x, z: link.a.z, yaw: link.a.exitYaw }
  });
});

// ファストトラベル先プリセット（初期スタート地点 = 京教ロード南口からの登校スタート！）
const LOCATION_SPAWNS = {
  kyokyo:    { floor: 1, x: -30.4,  z: 222.0,  yaw: 0.0,            pitch: 0.03  }, // 京教ロード南口（並木道の先に正門・校舎を望む登校スタート）
  courtyard: { floor: 1, x: -10.8,  z: 4.8,    yaw: 0.08,           pitch: 0.06  }, // 1F 校章の中庭コート
  jokoan:    { floor: 1, x: 18.4,   z: 38.6,   yaw: 0.24,           pitch: 0.04  }, // 1F 前庭・常香庵（茶庭門前）
  ground:    { floor: 1, x: -134.0, z: 27.5,   yaw: Math.PI * 0.48, pitch: 0.04  }, // 1F グラウンド（人工芝フィールド・西山方面ビュー）
  gymway:    { floor: 1, x: 35.8,   z: -41.5,  yaw: 0.04,           pitch: -0.02 }, // 1F 体育館への道
  f2:        { floor: 2, x: 24.5,   z: 13.55,  yaw: Math.PI * 0.45, pitch: -0.05 }, // 本館 2F 外廊下
  f3:        { floor: 3, x: 28.4,   z: 13.55,  yaw: Math.PI * 0.44, pitch: -0.06 }, // 本館 3F・露天渡り廊下入口
  f4:        { floor: 4, x: 20.5,   z: 13.55,  yaw: Math.PI * 0.44, pitch: -0.08 }, // 本館 4F 最上階パノラマ
  skybridge: { floor: 3, x: 31.2,   z: 13.55,  yaw: Math.PI * 0.48, pitch: -0.04 }, // 3F 露天渡り廊下中央
  special:   { floor: 3, x: -4.5,   z: -14.05, yaw: Math.PI * 0.54, pitch: -0.05 }  // 特別教室棟 3F（物理・地学・天文台）
};

const PORTAL_ARROW_SVGS = {
  up: '<svg viewBox="0 0 24 24"><polyline points="17 11 12 6 7 11"></polyline><line x1="12" y1="6" x2="12" y2="18"></line></svg>',
  down: '<svg viewBox="0 0 24 24"><polyline points="7 13 12 18 17 13"></polyline><line x1="12" y1="18" x2="12" y2="6"></line></svg>',
  flat: '<svg viewBox="0 0 24 24"><polyline points="13 7 18 12 13 17"></polyline><line x1="6" y1="12" x2="18" y2="12"></line></svg>'
};

const CAT_ACCENTS = {
  science: '#38bdf8',
  homeroom: '#60a5fa',
  media: '#a78bfa',
  arts: '#f472b6',
  study: '#34d399',
  common: '#fbbf24',
  sports: '#4ade80',
  garden: '#86efac',
  admin: '#cbd5e1'
};

// ============================================================================
// 5. 単一 VRM 生徒アバター（./assets/student_legacy_slacks.vrm 固定・60fps 最適化）
//    - SpringBone（髪・服の物理揺れ）無効化
//    - VRM全メッシュ castShadow/receiveShadow=false ＋ 足元の軽量丸影メッシュ1枚のみ
//    - ロード時1回だけ VRMUtils 最適化・ボーン参照キャッシュを実施
//    - 毎フレーム safeDelta クランプ → 正規化ボーン回転設定 → humanoid.update() を1回のみ実行
// ============================================================================
function createContactShadowTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0.0, "rgba(12, 18, 34, 0.56)");
  grad.addColorStop(0.55, "rgba(16, 24, 44, 0.28)");
  grad.addColorStop(1.0, "rgba(16, 24, 44, 0.0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

class SingleVrmStudentAvatar {
  constructor() {
    this.root = new THREE.Group();
    this.root.name = "SingleVrmStudentAvatar";

    // Lightweight single circular contact shadow disc anchored directly under feet (zero dynamic shadow-map cost)
    const shadowGeo = new THREE.CircleGeometry(0.38, 20);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    this.contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.contactShadow.position.set(0, 0.018, 0);
    this.contactShadow.castShadow = false;
    this.contactShadow.receiveShadow = false;
    this.contactShadow.renderOrder = 1;
    this.root.add(this.contactShadow);

    this.vrm = null;
    this.wrapper = null;
    this.vrmDir = 1; // +1 for VRM 0.0 (-Z forward, -X left), -1 for VRM 1.0 (+Z forward, +X left)
    this.bones = null;
    this.loadPromise = null;
    this.walkPhase = 0;
    this.idlePhase = 0;
    this.stride = 0;
  }

  _cacheHumanoidBones(humanoid) {
    const get = (name) => (typeof humanoid.getNormalizedBoneNode === "function" ? humanoid.getNormalizedBoneNode(name) : null);
    return {
      hips: get("hips"),
      spine: get("spine"),
      chest: get("chest"),
      upperChest: get("upperChest"),
      neck: get("neck"),
      head: get("head"),
      lShoulder: get("leftShoulder"),
      rShoulder: get("rightShoulder"),
      lUpArm: get("leftUpperArm"),
      rUpArm: get("rightUpperArm"),
      lLoArm: get("leftLowerArm"),
      rLoArm: get("rightLowerArm"),
      lHand: get("leftHand"),
      rHand: get("rightHand"),
      lUpLeg: get("leftUpperLeg"),
      rUpLeg: get("rightUpperLeg"),
      lLoLeg: get("leftLowerLeg"),
      rLoLeg: get("rightLowerLeg"),
      lFoot: get("leftFoot"),
      rFoot: get("rightFoot"),
      // Relaxed natural finger joints (applied once on load so palms/fingers never splay stiffly)
      lFingers: [
        get("leftIndexProximal"), get("leftIndexIntermediate"),
        get("leftMiddleProximal"), get("leftMiddleIntermediate"),
        get("leftRingProximal"), get("leftRingIntermediate"),
        get("leftLittleProximal"), get("leftLittleIntermediate")
      ].filter(Boolean),
      rFingers: [
        get("rightIndexProximal"), get("rightIndexIntermediate"),
        get("rightMiddleProximal"), get("rightMiddleIntermediate"),
        get("rightRingProximal"), get("rightRingIntermediate"),
        get("rightLittleProximal"), get("rightLittleIntermediate")
      ].filter(Boolean),
      lThumb: [get("leftThumbProximal"), get("leftThumbIntermediate")].filter(Boolean),
      rThumb: [get("rightThumbProximal"), get("rightThumbIntermediate")].filter(Boolean)
    };
  }

  _applyRelaxedFingers() {
    if (!this.bones) return;
    const d = this.vrmDir;
    // Gentle natural resting finger curve inward toward palm (zero stiff mannequin splay)
    for (let i = 0; i < this.bones.lFingers.length; i++) {
      this.bones.lFingers[i].rotation.set(0, 0, d * 0.28);
    }
    for (let i = 0; i < this.bones.rFingers.length; i++) {
      this.bones.rFingers[i].rotation.set(0, 0, -d * 0.28);
    }
    if (this.bones.lThumb[0]) this.bones.lThumb[0].rotation.set(0, -0.20, d * 0.16);
    if (this.bones.lThumb[1]) this.bones.lThumb[1].rotation.set(0, -0.14, d * 0.12);
    if (this.bones.rThumb[0]) this.bones.rThumb[0].rotation.set(0, 0.20, -d * 0.16);
    if (this.bones.rThumb[1]) this.bones.rThumb[1].rotation.set(0, 0.14, -d * 0.12);
  }

  async load() {
    if (this.vrm) return this.vrm;
    if (this.loadPromise) return this.loadPromise;

    this.loadPromise = (async () => {
      try {
        const [gltfMod, vrmMod] = await Promise.all([
          import("three/addons/loaders/GLTFLoader.js"),
          import("@pixiv/three-vrm")
        ]);
        const { GLTFLoader } = gltfMod;
        const { VRMLoaderPlugin, VRMUtils } = vrmMod;

        const loader = new GLTFLoader();
        loader.register((parser) => new VRMLoaderPlugin(parser));
        const gltf = await loader.loadAsync(VRM_MODEL_PATH);
        const vrm = gltf.userData.vrm;
        if (!vrm) return null;

        // One-time load optimizations + VRM 0.0 forward orientation
        if (VRMUtils) {
          if (typeof VRMUtils.removeUnnecessaryVertices === "function") {
            VRMUtils.removeUnnecessaryVertices(gltf.scene);
          }
          if (typeof VRMUtils.combineSkeletons === "function") {
            VRMUtils.combineSkeletons(gltf.scene);
          }
          if (typeof VRMUtils.rotateVRM0 === "function") {
            VRMUtils.rotateVRM0(vrm);
          }
        }

        // Completely disable SpringBone (hair/cloth physics) to eliminate per-frame simulation stutter
        if (vrm.springBoneManager) {
          if (vrm.springBoneManager.joints && typeof vrm.springBoneManager.joints.clear === "function") {
            vrm.springBoneManager.joints.clear();
          }
          if (vrm.springBoneManager.colliderGroups && typeof vrm.springBoneManager.colliderGroups.clear === "function") {
            vrm.springBoneManager.colliderGroups.clear();
          }
          vrm.springBoneManager = null;
        }

        // One-time traversal:
        // 1) Strip MToon 2-pass outline meshes/materials (cuts ~30k duplicate skinned vertex draws!)
        // 2) Convert heavy custom MToonMaterial -> lightweight THREE.MeshLambertMaterial (preserving map/alphaTest/transparent/side)
        // 3) Disable dynamic shadow casting/receiving on all VRM meshes (uses 1 lightweight contact shadow disc)
        const isOutlineMat = (m) => !!(m && (m.isOutline || m.isMToonOutline || /outline/i.test(m.name || "")));
        const convertedMats = new Map();
        const oldMatsToDispose = new Set();
        const outlineMeshesToRemove = [];

        const convertToLiteMat = (orig) => {
          if (!orig) return orig;
          if (convertedMats.has(orig)) return convertedMats.get(orig);
          const isTransparent = !!orig.transparent;
          const alphaTestVal = isTransparent ? 0.0 : (orig.alphaTest > 0 ? orig.alphaTest : 0.0);
          const baseColor = orig.color ? orig.color.clone() : new THREE.Color(0xffffff);
          const mapTex = orig.map || null;
          if (mapTex) {
            mapTex.anisotropy = 1;
            mapTex.needsUpdate = true;
          }
          const lite = new THREE.MeshLambertMaterial({
            name: orig.name || "VrmLiteLambert",
            color: baseColor,
            map: mapTex,
            emissive: mapTex ? new THREE.Color(0xffffff) : baseColor,
            emissiveMap: mapTex,
            emissiveIntensity: 0.22, // Keeps anime skin/hair/gakuran luminous without heavy MToon shader
            transparent: isTransparent,
            opacity: typeof orig.opacity === "number" ? orig.opacity : 1.0,
            alphaTest: alphaTestVal,
            depthWrite: isTransparent ? false : true,
            side: orig.side !== undefined ? orig.side : THREE.FrontSide,
            fog: true
          });
          convertedMats.set(orig, lite);
          oldMatsToDispose.add(orig);
          return lite;
        };

        vrm.scene.traverse((obj) => {
          if (!(obj.isMesh || obj.isSkinnedMesh)) return;
          if (/outline/i.test(obj.name || "")) {
            outlineMeshesToRemove.push(obj);
            return;
          }
          if (Array.isArray(obj.material)) {
            if (obj.material.length > 0 && obj.material.every(isOutlineMat)) {
              outlineMeshesToRemove.push(obj);
              return;
            }
            obj.material = obj.material.map((m) => {
              if (isOutlineMat(m)) {
                oldMatsToDispose.add(m);
                // Hide any outline material slot inside a multi-material mesh cleanly
                const hidden = new THREE.MeshBasicMaterial({ visible: false });
                return hidden;
              }
              return convertToLiteMat(m);
            });
          } else if (obj.material) {
            if (isOutlineMat(obj.material)) {
              outlineMeshesToRemove.push(obj);
              return;
            }
            obj.material = convertToLiteMat(obj.material);
          }
          obj.castShadow = false;
          obj.receiveShadow = false;
          obj.frustumCulled = false;
        });

        for (let i = 0; i < outlineMeshesToRemove.length; i++) {
          const om = outlineMeshesToRemove[i];
          if (om.material) {
            const mats = Array.isArray(om.material) ? om.material : [om.material];
            mats.forEach((m) => oldMatsToDispose.add(m));
          }
          if (om.parent) om.parent.remove(om);
        }
        oldMatsToDispose.forEach((m) => {
          if (m && typeof m.dispose === "function") m.dispose();
        });

        const isVrm1 = !!(vrm.meta && vrm.meta.metaVersion === "1");
        this.vrmDir = isVrm1 ? -1 : 1;

        const wrapper = new THREE.Group();
        wrapper.visible = false;
        wrapper.add(vrm.scene);

        // Normalize height to 1.70m and seat original VRM soles flush on ground (Y = 0)
        vrm.scene.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(vrm.scene);
        const rawH = Math.max(0.5, box.max.y - box.min.y);
        const normScale = VRM_TARGET_HEIGHT / rawH;
        vrm.scene.scale.setScalar(normScale);
        vrm.scene.position.y = -box.min.y * normScale;

        this.vrm = vrm;
        this.wrapper = wrapper;
        this.bones = vrm.humanoid ? this._cacheHumanoidBones(vrm.humanoid) : null;
        this._idlePoseApplied = false;
        this._applyRelaxedFingers();

        // Apply relaxed static Idle pose + single humanoid.update() BEFORE making visible (zero T-pose flash!)
        this.updatePose(0, 0);
        wrapper.visible = true;
        this.root.add(wrapper);
        return vrm;
      } catch (err) {
        console.error("Failed to load VRM avatar:", VRM_MODEL_PATH, err);
        return null;
      }
    })();

    return this.loadPromise;
  }

  updatePose(dt, speedRatio) {
    if (!this.vrm || !this.vrm.humanoid || !this.bones) return;
    const targetStride = Math.min(1, Math.max(0, speedRatio));

    // Skip ALL bone math & vrm.humanoid.update() when standing still (zero idle breathing overhead)
    if (this.stride === 0 && targetStride === 0 && this._idlePoseApplied) {
      return;
    }

    const safeDelta = Math.min(Math.max(dt, 0), 0.1);
    const d = this.vrmDir;
    const b = this.bones;

    // Frame-rate-independent crisp exponential smoothing for walk/idle transition
    const strideAlpha = safeDelta > 0 ? (1 - Math.exp(-18.0 * safeDelta)) : 1;
    this.stride += (targetStride - this.stride) * strideAlpha;
    if (this.stride > 0.008) {
      this.walkPhase += safeDelta * (5.4 + 3.5 * this.stride);
      this._idlePoseApplied = false;
    } else {
      this.stride = 0;
      this._idlePoseApplied = true;
    }

    const stride = this.stride;
    const wp = this.walkPhase;

    // Step 1: Set all normalized bone rotations strictly on cached normalized bone nodes
    // 1) Legs: Smooth sine-wave stride + natural backward knee flexion + subtle ankle roll
    const legSwing = Math.sin(wp) * 0.42 * stride;
    const lKneeBend = (Math.max(0, -Math.cos(wp)) * 0.56 + Math.max(0, -Math.sin(wp)) * 0.18) * stride;
    const rKneeBend = (Math.max(0, Math.cos(wp)) * 0.56 + Math.max(0, Math.sin(wp)) * 0.18) * stride;
    const lAnkle = Math.cos(wp) * 0.14 * stride;
    const rAnkle = -Math.cos(wp) * 0.14 * stride;

    if (b.lUpLeg) b.lUpLeg.rotation.set(d * legSwing, 0, d * 0.018);
    if (b.rUpLeg) b.rUpLeg.rotation.set(-d * legSwing, 0, -d * 0.018);
    if (b.lLoLeg) b.lLoLeg.rotation.set(-d * lKneeBend, 0, 0);
    if (b.rLoLeg) b.rLoLeg.rotation.set(-d * rKneeBend, 0, 0);
    if (b.lFoot) b.lFoot.rotation.set(d * lAnkle, 0, 0);
    if (b.rFoot) b.rFoot.rotation.set(d * rAnkle, 0, 0);

    // 2) Arms & Hands: Relaxed close-to-body drop (no T-pose, no idle breathing jitter) + opposite walk swing
    const armSwing = Math.sin(wp) * 0.34 * stride;
    const idleArmDrop = 1.40;
    if (b.lShoulder) b.lShoulder.rotation.set(0, 0, d * 0.055);
    if (b.rShoulder) b.rShoulder.rotation.set(0, 0, -d * 0.055);
    if (b.lUpArm) b.lUpArm.rotation.set(d * (0.04 - armSwing), 0, d * idleArmDrop);
    if (b.rUpArm) b.rUpArm.rotation.set(d * (0.04 + armSwing), 0, -d * idleArmDrop);

    const lElbowBend = 0.22 + Math.max(0, -armSwing) * 0.42 + 0.04 * stride;
    const rElbowBend = 0.22 + Math.max(0, armSwing) * 0.42 + 0.04 * stride;
    if (b.lLoArm) b.lLoArm.rotation.set(0, -lElbowBend, 0);
    if (b.rLoArm) b.rLoArm.rotation.set(0, rElbowBend, 0);
    // Tuck wrists gently inward toward thighs so palms never flare outward
    if (b.lHand) b.lHand.rotation.set(0, 0, d * 0.06);
    if (b.rHand) b.rHand.rotation.set(0, 0, -d * 0.06);

    // 3) Torso: Clean neutral stance when still, subtle forward lean & natural counter-twist while walking
    if (b.hips) b.hips.rotation.set(0, -Math.sin(wp) * 0.042 * stride, Math.sin(wp) * 0.014 * stride);
    if (b.spine) b.spine.rotation.set(-d * 0.040 * stride, Math.sin(wp) * 0.042 * stride, 0);
    if (b.chest) b.chest.rotation.set(0, Math.sin(wp) * 0.032 * stride, 0);
    if (b.upperChest) b.upperChest.rotation.set(0, 0, 0);
    if (b.neck) b.neck.rotation.set(d * 0.014 * stride, 0, 0);
    if (b.head) b.head.rotation.set(0, -Math.sin(wp) * 0.022 * stride, 0);

    // Subtle vertical stride bounce (ground contact shadow stays anchored flat on floor)
    if (this.wrapper) {
      this.wrapper.position.y = Math.abs(Math.sin(wp)) * 0.022 * stride;
    }

    // Step 2: Update humanoid skeleton ONCE per active frame (skips SpringBone & Expression overhead)
    this.vrm.humanoid.update();
  }
}

// ============================================================================
// 9. 歩行ゾーン判定＆滑らかな壁スライド補正
// ============================================================================
function pointInZone(x, z, zone, eps = 0.001) {
  return x >= zone.xMin - eps && x <= zone.xMax + eps && z >= zone.zMin - eps && z <= zone.zMax + eps;
}

function findZone(floor, x, z) {
  const zones = WALK_ZONES[floor] || [];
  for (let i = 0; i < zones.length; i++) {
    if (pointInZone(x, z, zones[i], 0.02)) return zones[i];
  }
  return null;
}

function clampToFloorZones(floor, curX, curZ, nextX, nextZ) {
  const zones = WALK_ZONES[floor] || [];
  let zHit = findZone(floor, nextX, nextZ);
  if (zHit) return { x: nextX, z: nextZ, zone: zHit };

  const slideX = findZone(floor, nextX, curZ);
  const slideZ = findZone(floor, curX, nextZ);
  if (slideX && !slideZ) return { x: nextX, z: curZ, zone: slideX };
  if (slideZ && !slideX) return { x: curX, z: nextZ, zone: slideZ };

  let bestDistSq = Infinity;
  let bestX = curX;
  let bestZ = curZ;
  let bestZone = zones[0] || null;
  for (let i = 0; i < zones.length; i++) {
    const zn = zones[i];
    const cx = Math.max(zn.xMin, Math.min(zn.xMax, nextX));
    const cz = Math.max(zn.zMin, Math.min(zn.zMax, nextZ));
    const dx = cx - nextX;
    const dz = cz - nextZ;
    const d2 = dx * dx + dz * dz;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestX = cx;
      bestZ = cz;
      bestZone = zn;
    }
  }
  return { x: bestX, z: bestZ, zone: bestZone };
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * O(1) analytical floor & step height lookup (zero Raycaster overhead).
 * Matches exact 3D slab / terrace / step / sidewalk top-surface Y coordinates in campus-scene.js,
 * with smooth ramp transitions across step risers so shoes and contact shadow never sink or pop.
 */
function getGroundHeight(floor, x, z, activeZone) {
  if (floor !== 1) {
    return activeZone ? activeZone.y : 0.08;
  }

  // 0) グラウンド（運動場全域：土トラック＋人工芝フィールド、X: -201..-67, Z: -26..81, 上面 Y=0.04）
  if (x <= -67.15 && z >= -26.0 && z <= 81.0) {
    return 0.04;
  }

  // 1) 京教ロード（Z >= 78.5、グラウンド東側以外）：車道 top=0.07(+白線0.09 -> 0.08)、歩道 top=0.13
  if (z >= 78.5 && x >= -42.0) {
    const distFromCenter = Math.abs(x - (-30.4));
    if (distFromCenter <= 3.50) return 0.08;
    if (distFromCenter >= 3.80) return 0.13;
    return 0.08 + 0.05 * smoothstep(3.50, 3.80, distFromCenter);
  }

  // 2) 中庭・連絡棟（生徒昇降口）・東側広場・西側ピロティ帯（Z: -15.0 .. 14.5）
  if (z >= -15.0 && z <= 14.5) {
    // 連絡棟 1F 生徒昇降口ピロティ内部（X: 12.0..20.0, Z: -6.5..-1.3, 床スラブ上面 Y=0.36）
    if (x >= 12.0 && x <= 20.0 && z >= -6.6 && z <= -1.2) {
      return 0.36;
    }

    // 連絡棟 1F 東側2段テラコッタテラス（X: 20.0..21.75、上段 Y=0.36、下段 Y=0.20、東側広場 Y=0.06）
    if (x > 20.0 && x <= 22.05) {
      if (x <= 21.12) return 0.36;
      if (x < 21.32) return 0.36 - 0.16 * smoothstep(21.12, 21.32, x);
      if (x <= 21.68) return 0.20;
      return 0.20 - 0.14 * smoothstep(21.68, 22.05, x);
    }

    // 連絡棟 1F 東側広場（アスファルト上面 Y=0.06、X > 33.4 はキャンパス基壇 Y=0.00）
    if (x > 22.05) {
      if (x <= 33.30) return 0.06;
      if (x < 33.65) return 0.06 * (1 - smoothstep(33.30, 33.65, x));
      return 0.00;
    }

    // 連絡棟 1F 西側（中庭側）3段ステップ（X: 10.55..12.0, Z: -7.1..-0.75, 中庭 0.12 -> 0.20 -> 0.28 -> 0.36）
    if (x >= 10.55 && x < 12.0 && z >= -7.1 && z <= -0.75) {
      if (x >= 11.52) return 0.36;
      if (x >= 11.18) return 0.28 + 0.08 * smoothstep(11.18, 11.52, x);
      if (x >= 10.82) return 0.20 + 0.08 * smoothstep(10.82, 11.18, x);
      return 0.12 + 0.08 * smoothstep(10.55, 10.82, x);
    }

    // 1F 中庭コート（青コート上面 Y=0.12、中央の校章プレート部 Y=0.16、西ピロティ境界で 0.24 へ滑らか接続）
    if (x >= -33.6 && x < 12.0) {
      if (x < -33.25) {
        return 0.24 - 0.12 * smoothstep(-33.6, -33.25, x);
      }
      if (x >= -14.3 && x <= -7.3 && z >= -3.5 && z <= 3.5) {
        return 0.16;
      }
      return 0.12;
    }

    // 1F 西側ピロティ下通路（スラブ上面 Y=0.24）
    if (x >= -37.2 && x < -33.6) {
      return 0.24;
    }

    // 西側ヤード（Z > 0.15 赤舗装 Y=0.09、Z <= 0.15 濃グレー舗装 Y=0.05、西端 X=-67 付近でグラウンド Y=0.04 へ滑らか接続）
    const westBase = z > 0.15 ? 0.09 : 0.05;
    if (x < -66.65) {
      return 0.04 + (westBase - 0.04) * smoothstep(-67.15, -66.65, x);
    }
    if (x >= -37.55 && x < -37.2) {
      return westBase + (0.24 - westBase) * smoothstep(-37.55, -37.2, x);
    }
    return westBase;
  }

  // 3) 南側前庭・常香庵・ロータリー・西側駐車場・渡り廊下下（Z: 14.5 .. 81.0）
  if (z > 14.5) {
    // グラウンド東縁の緑地土手（X: -67.0..-63.6, Z: 14.5..81.0, 上面 Y=0.12）
    if (x < -63.35) {
      const eastNeighborY = (z >= 46.0) ? 0.04 : (z >= 34.8 && z <= 40.2 ? 0.09 : 0.00);
      if (x < -66.75) {
        return 0.04 + 0.08 * smoothstep(-67.15, -66.75, x);
      }
      if (x > -63.85) {
        return 0.12 + (eastNeighborY - 0.12) * smoothstep(-63.85, -63.35, x);
      }
      return 0.12;
    }

    // 西側駐車場（X: -63.35..-43.8, Z: 46.0..80.0, top=0.04）
    if (x < -43.8 && z >= 45.8) {
      return 0.04;
    }

    // 本館 1F 西端脇（X: -63.35..-56.2, Z: 14.5..34.8）：キャンパス基壇 Y=0.00（南側進入路 Z>=34.8 で Y=0.09 へ接続）
    if (x < -56.2 && z < 34.8) {
      if (z > 34.2) return 0.09 * smoothstep(34.2, 34.8, z);
      return 0.00;
    }

    // 本館 1F 正面玄関ステップ（X: -46.0..-38.0, Z: 26.0..29.0, top=0.14）
    if (x >= -46.0 && x <= -38.0 && z >= 26.0 && z <= 29.0) {
      return 0.14;
    }

    // 前庭東芝生 ＆ 常香庵エリア（X: -12.0..28.1, Z: 27.5..46.6, 芝生 top=0.16、飛び石アプローチ top=0.18）
    if (x >= -12.0 && x <= 28.15 && z >= 26.4 && z <= 46.6) {
      const lawnY = (x >= 13.5 && x <= 24.8 && z >= 26.8 && z <= 44.5) ? 0.18 : 0.16;
      let blend = 1.0;
      if (x > 27.65) blend = Math.min(blend, 1 - smoothstep(27.65, 28.15, x));
      if (z > 46.0) blend = Math.min(blend, 1 - smoothstep(46.0, 46.6, z));
      return 0.09 + (lawnY - 0.09) * blend;
    }

    // 南側アスファルト道路網・ロータリー・縦道路（Z >= 21.6, top=0.09）
    if (z >= 21.6) {
      return 0.09;
    }

    // 渡り廊下下（Z: 14.5..21.6）：東側広場(0.06)/基壇(0.00) ⇄ 縦道路(0.09) への滑らかな接続
    const northEdgeY = x <= 33.4 ? 0.06 : 0.00;
    if (z >= 21.1) {
      return northEdgeY + (0.09 - northEdgeY) * smoothstep(21.1, 21.6, z);
    }
    return northEdgeY;
  }

  // 4) 北側プロムナード・バレーコート・体育館への道（Z < -15.0）
  if (x >= -3.0 && x <= 34.0 && z >= -71.0 && z <= -36.0) {
    return 0.08; // バレーコート上面
  }
  if (x >= 31.5 && x <= 60.0 && z >= -108.0 && z <= -75.0) {
    return 0.08; // テニスコート上面
  }
  if (x < -37.2 && z >= -26.5) {
    return 0.05; // 西側アスファルトヤード
  }
  return 0.00; // キャンパス基壇上面（特別教室棟北プロムナード・体育館屋根付き通路・体育館前）
}

// ============================================================================
// 10. 独立モード「キャンパスウォーク」コントローラ（?mode=walk・TPS専用）
// ============================================================================
export class CampusWalkController {
  constructor({ campus, onExit, onTimePhaseClick, onTimeSliderInput, onSeasonChange }) {
    this.campus = campus;
    this.onExit = onExit;
    this.onTimePhaseClick = onTimePhaseClick;
    this.onTimeSliderInput = onTimeSliderInput;
    this.onSeasonChange = onSeasonChange;

    const ctx = campus.getThreeContext();
    this.scene = ctx.scene;
    this.camera = ctx.camera;
    this.controls = ctx.controls;
    this.domElement = ctx.domElement;
    this.markShadowDirty = ctx.markShadowDirty;
    this.wakeWalkRender = typeof ctx.wakeWalkRender === 'function' ? ctx.wakeWalkRender : () => {};

    this.active = false;
    this.floor = 1;
    this.activeLocationKey = 'kyokyo';
    this.calendarSeason = 'spring'; // 'spring' | 'summer' | 'autumn' | 'winter'
    this.pos = new THREE.Vector3(-30.4, 0.08, 222.0);
    this.avatarYaw = 0.0;
    this.camYaw = 0.0;
    this.camPitch = 0.03;
    this.currentCamDist = 2.75;
    this.savedBirdCam = new THREE.Vector3();
    this.savedBirdTarget = new THREE.Vector3();
    this.savedFloor = 'all';

    // Avatar & 3D portal beacon group
    this.walkGroup = new THREE.Group();
    this.walkGroup.visible = false;
    this.scene.add(this.walkGroup);

    this.avatar = new SingleVrmStudentAvatar();
    this.walkGroup.add(this.avatar.root);

    this.portalMeshes = [];
    this._buildPortalDiscs();

    // Pre-allocated scratch vectors (zero per-frame GC)
    this._tmpVec = new THREE.Vector3();
    this._targetPos = new THREE.Vector3();
    this._desiredCamPos = new THREE.Vector3();
    this._rayDir = new THREE.Vector3();
    this._fwdVec = new THREE.Vector3();
    this._rightVec = new THREE.Vector3();
    this._hudDimmed = false;
    this._hudDimTimer = null;
    this._portalBtnVisible = false;
    this._viewW = window.innerWidth || 1280;
    this._viewH = window.innerHeight || 720;
    this._hintTimer = null;
    this._popoverOpen = false;
    this._nearestPortal = null;
    this._portalCooldownUntil = 0;
    this._lastPortalId = null;
    this._camSettling = false;
    this._signAnimating = false;
    this._ySettling = false;

    // Input states (Keyboard + 360° Mouse Orbit + Disappearing Touch Joystick)
    this.keys = new Set();
    this.mouseDragging = false;
    this.mouseLastX = 0;
    this.mouseLastY = 0;
    this.touchMoveId = null;
    this.touchMoveOrigin = { x: 0, y: 0 };
    this.touchMoveVec = { x: 0, y: 0 };
    this.touchLookId = null;
    this.touchLookLast = { x: 0, y: 0 };

    this._bindDomElements();
    this._buildSignElements();
    this._bindEvents();
  }

  _buildPortalDiscs() {
    const outerRingGeo = new THREE.RingGeometry(0.36, 0.48, 32);
    outerRingGeo.rotateX(-Math.PI / 2);
    const innerRingGeo = new THREE.RingGeometry(0.18, 0.25, 24);
    innerRingGeo.rotateX(-Math.PI / 2);
    const fillGeo = new THREE.CircleGeometry(0.35, 24);
    fillGeo.rotateX(-Math.PI / 2);

    WALK_PORTALS.forEach((p) => {
      const grp = new THREE.Group();
      grp.position.set(p.x, p.y + 0.032, p.z);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const fillMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const outer = new THREE.Mesh(outerRingGeo, ringMat);
      const inner = new THREE.Mesh(innerRingGeo, ringMat);
      const fill = new THREE.Mesh(fillGeo, fillMat);
      grp.add(fill, outer, inner);
      this.walkGroup.add(grp);
      this.portalMeshes.push({ portal: p, grp, ringMat, fillMat });
    });
  }

  _bindDomElements() {
    this.elHud = document.getElementById('walk-hud');
    this.elBtnConfig = document.getElementById('walk-btn-config');
    this.elBtnExit = document.getElementById('walk-btn-exit');
    this.elPopover = document.getElementById('walk-popover');
    this.elSignsLayer = document.getElementById('walk-signs-layer');
    this.elPortalBtn = document.getElementById('walk-portal-pill');
    this.elPortalIcon = document.getElementById('walk-portal-icon');
    this.elPortalLabel = document.getElementById('walk-portal-label');
    this.elTouchRing = document.getElementById('walk-touch-ring');
    this.elTouchKnob = document.getElementById('walk-touch-knob');
    this.elHint = document.getElementById('walk-hint');
    this.elTimeSlider = document.getElementById('walk-time-slider');
    this.elTimeClock = document.getElementById('walk-time-clock');
    this.elSeasonMeta = document.getElementById('walk-season-meta');
  }

  _buildSignElements() {
    this.signNodes = [];
    if (!this.elSignsLayer) return;
    this.elSignsLayer.innerHTML = '';

    CORRIDOR_ROOM_SIGNS.forEach((sign) => {
      const el = document.createElement('div');
      el.className = 'walk-room-sign';
      el.style.display = 'none';
      const accent = CAT_ACCENTS[sign.cat] || '#94a3b8';
      el.innerHTML = `
        <div class="walk-sign-plate" style="--sign-accent:${accent}">
          <span class="walk-sign-diamond" aria-hidden="true"></span>
          <span class="walk-sign-name">${sign.name}</span>
          ${sign.sub ? `<span class="walk-sign-sub">${sign.sub}</span>` : ''}
        </div>
        <div class="walk-sign-stem"></div>
      `;
      this.elSignsLayer.appendChild(el);
      this.signNodes.push({
        sign,
        el,
        anchor: new THREE.Vector3(sign.x, sign.y, sign.z),
        visible: false,
        popProgress: 0,
        lastOpacityStr: '',
        lastTransformStr: ''
      });
    });
  }

  _touchHudActivity() {
    if (this._hudDimmed) {
      this._hudDimmed = false;
      if (this.elHud) this.elHud.classList.remove('is-dimmed');
    }
    clearTimeout(this._hudDimTimer);
    if (this.active && !this._popoverOpen) {
      this._hudDimTimer = setTimeout(() => {
        if (this.active && !this._popoverOpen && this.elHud) {
          this._hudDimmed = true;
          this.elHud.classList.add('is-dimmed');
        }
      }, 3500);
    }
  }

  isIdleReady() {
    if (!this.active) return true;
    if (this.keys.size > 0 || this.mouseDragging || this.touchMoveId !== null || this.touchLookId !== null) {
      return false;
    }
    if (this.avatar && this.avatar.stride > 0.001) return false;
    if (this._camSettling || this._signAnimating || this._ySettling) return false;
    return true;
  }

  _setPopoverOpen(open) {
    this._popoverOpen = !!open;
    if (this.elPopover) {
      this.elPopover.classList.toggle('is-open', this._popoverOpen);
      this.elPopover.setAttribute('aria-hidden', String(!this._popoverOpen));
    }
    if (this.elBtnConfig) {
      this.elBtnConfig.setAttribute('aria-expanded', String(this._popoverOpen));
      this.elBtnConfig.classList.toggle('is-active', this._popoverOpen);
    }
    this._touchHudActivity();
    if (this.active) this.wakeWalkRender();
  }

  _inferLocationKey() {
    if (this.floor === 2) return 'f2';
    if (this.floor === 4) return 'f4';
    if (this.floor === 3) {
      if (this.pos.x > 28.8 && this.pos.z > 11.0) return 'skybridge';
      if (this.pos.z < -10.0) return 'special';
      return 'f3';
    }
    if (this.pos.x < -66.5) return 'ground';
    if (this.pos.z > 74.0) return 'kyokyo';
    if (this.pos.z > 24.0) return 'jokoan';
    return this.pos.z < -24.0 ? 'gymway' : 'courtyard';
  }

  setCalendarSeason(seasonKey, { silentCallback = false } = {}) {
    const cfg = WALK_SEASONS[seasonKey] || WALK_SEASONS.spring;
    this.calendarSeason = cfg.key;
    if (typeof this.campus.setWalkSeason === 'function') {
      this.campus.setWalkSeason(cfg.key);
    }
    if (this.elSeasonMeta) {
      this.elSeasonMeta.textContent = cfg.meta;
    }
    this._syncPopoverState();
    if (!silentCallback && typeof this.onSeasonChange === 'function') {
      this.onSeasonChange(cfg);
    }
    this.wakeWalkRender();
  }

  _syncPopoverState() {
    if (!this.elPopover) return;
    const locKey = this._inferLocationKey();
    this.activeLocationKey = locKey;
    this.elPopover.querySelectorAll('[data-walk-calendar]').forEach((b) => {
      b.classList.toggle('active', b.dataset.walkCalendar === this.calendarSeason);
    });
    this.elPopover.querySelectorAll('[data-walk-loc]').forEach((b) => {
      b.classList.toggle('active', b.dataset.walkLoc === locKey);
    });
  }

  syncTimeDisplay(minutes, phase) {
    if (!this.elTimeSlider || !this.elTimeClock) return;
    const m = Math.round(minutes);
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    this.elTimeClock.textContent = `${hh}:${mm}`;
    this.elTimeSlider.value = String(m);
    if (this.elPopover && phase) {
      // Distinguish early morning commute (dawn: < 09:30) vs bright midday (morning)
      const visualPhase = (phase === 'morning' && m < 570) ? 'dawn' : phase;
      this.elPopover.querySelectorAll('[data-walk-phase]').forEach((b) => {
        b.classList.toggle('active', b.dataset.walkPhase === visualPhase);
      });
    }
  }

  _bindEvents() {
    if (this.elBtnConfig) {
      this.elBtnConfig.addEventListener('click', (e) => {
        e.stopPropagation();
        this._setPopoverOpen(!this._popoverOpen);
      });
    }

    if (this.elBtnExit) {
      this.elBtnExit.addEventListener('click', (e) => {
        e.stopPropagation();
        this.exit();
      });
    }

    if (this.elHud) {
      this.elHud.addEventListener('pointerenter', () => this._touchHudActivity());
    }

    if (this.elPopover) {
      this.elPopover.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        this._touchHudActivity();
        this.wakeWalkRender();
      });

      this.elPopover.querySelectorAll('[data-walk-calendar]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.setCalendarSeason(btn.dataset.walkCalendar);
          this._touchHudActivity();
          this.wakeWalkRender();
        });
      });

      this.elPopover.querySelectorAll('[data-walk-loc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.jumpToLocation(btn.dataset.walkLoc);
          this._setPopoverOpen(false);
          this.wakeWalkRender();
        });
      });

      this.elPopover.querySelectorAll('[data-walk-phase]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (typeof this.onTimePhaseClick === 'function') {
            this.onTimePhaseClick(btn.dataset.walkPhase);
          }
          this._touchHudActivity();
          this.wakeWalkRender();
        });
      });
    }

    if (this.elTimeSlider) {
      this.elTimeSlider.addEventListener('input', () => {
        const mins = Number(this.elTimeSlider.value);
        if (typeof this.onTimeSliderInput === 'function') {
          this.onTimeSliderInput(mins);
        }
        this._touchHudActivity();
        this.wakeWalkRender();
      });
    }

    if (this.elPortalBtn) {
      this.elPortalBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this._nearestPortal) {
          this.usePortal(this._nearestPortal);
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!this.active) return;
      const code = e.code;
      if (code === 'Escape') {
        e.preventDefault();
        this.exit();
        return;
      }
      if ((code === 'KeyE' || code === 'Enter') && this._nearestPortal && !this._popoverOpen) {
        e.preventDefault();
        this.usePortal(this._nearestPortal);
        return;
      }
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
        this.keys.add(code);
        if (this._popoverOpen) this._setPopoverOpen(false);
        this.wakeWalkRender();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (this.active) this.wakeWalkRender();
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.mouseDragging = false;
    });

    window.addEventListener('resize', () => {
      this._viewW = window.innerWidth || 1280;
      this._viewH = window.innerHeight || 720;
      if (this.active) this.wakeWalkRender();
    }, { passive: true });

    const canvas = this.domElement;
    canvas.addEventListener('mousedown', (e) => {
      if (!this.active || e.button !== 0) return;
      if (this._popoverOpen) this._setPopoverOpen(false);
      this.mouseDragging = true;
      this.mouseLastX = e.clientX;
      this.mouseLastY = e.clientY;
      this.wakeWalkRender();
    });

    canvas.addEventListener('wheel', () => {
      if (this.active) this.wakeWalkRender();
    }, { passive: true });

    window.addEventListener('mousemove', (e) => {
      if (!this.active || !this.mouseDragging) return;
      const dx = e.clientX - this.mouseLastX;
      const dy = e.clientY - this.mouseLastY;
      this.mouseLastX = e.clientX;
      this.mouseLastY = e.clientY;
      this._applyLookDelta(dx, dy, 0.0062);
      this.wakeWalkRender();
    });

    window.addEventListener('mouseup', () => {
      if (this.mouseDragging) {
        this.mouseDragging = false;
        if (this.active) this.wakeWalkRender();
      }
    });

    // Split-Screen Disappearing Touch Controls
    canvas.addEventListener('touchstart', (e) => {
      if (!this.active) return;
      if (this._popoverOpen) this._setPopoverOpen(false);
      const halfW = this._viewW * 0.5;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.clientX < halfW && this.touchMoveId === null) {
          this.touchMoveId = t.identifier;
          this.touchMoveOrigin.x = t.clientX;
          this.touchMoveOrigin.y = t.clientY;
          this.touchMoveVec.x = 0;
          this.touchMoveVec.y = 0;
          this._showTouchRing(t.clientX, t.clientY, 0, 0);
        } else if (t.clientX >= halfW && this.touchLookId === null) {
          this.touchLookId = t.identifier;
          this.touchLookLast.x = t.clientX;
          this.touchLookLast.y = t.clientY;
        }
      }
      this.wakeWalkRender();
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
      if (!this.active) return;
      const maxR = 46;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === this.touchMoveId) {
          const dx = t.clientX - this.touchMoveOrigin.x;
          const dy = t.clientY - this.touchMoveOrigin.y;
          const dist = Math.hypot(dx, dy);
          const clamped = Math.min(maxR, dist);
          const ang = Math.atan2(dy, dx);
          const kx = Math.cos(ang) * clamped;
          const ky = Math.sin(ang) * clamped;
          this.touchMoveVec.x = kx / maxR;
          this.touchMoveVec.y = ky / maxR;
          this._showTouchRing(this.touchMoveOrigin.x, this.touchMoveOrigin.y, kx, ky);
        } else if (t.identifier === this.touchLookId) {
          const dx = t.clientX - this.touchLookLast.x;
          const dy = t.clientY - this.touchLookLast.y;
          this.touchLookLast.x = t.clientX;
          this.touchLookLast.y = t.clientY;
          this._applyLookDelta(dx, dy, 0.0076);
        }
      }
      this.wakeWalkRender();
    }, { passive: true });

    const endTouch = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === this.touchMoveId) {
          this.touchMoveId = null;
          this.touchMoveVec.x = 0;
          this.touchMoveVec.y = 0;
          this._hideTouchRing();
        } else if (t.identifier === this.touchLookId) {
          this.touchLookId = null;
        }
      }
      if (this.active) this.wakeWalkRender();
    };
    canvas.addEventListener('touchend', endTouch, { passive: true });
    canvas.addEventListener('touchcancel', endTouch, { passive: true });

    document.addEventListener('pointerdown', (e) => {
      if (!this.active || !this._popoverOpen) return;
      if (this.elPopover && this.elPopover.contains(e.target)) return;
      if (this.elBtnConfig && this.elBtnConfig.contains(e.target)) return;
      this._setPopoverOpen(false);
    });
  }

  _showTouchRing(cx, cy, kx, ky) {
    if (!this.elTouchRing || !this.elTouchKnob) return;
    this.elTouchRing.style.left = `${cx}px`;
    this.elTouchRing.style.top = `${cy}px`;
    this.elTouchRing.classList.add('is-visible');
    this.elTouchKnob.style.transform = `translate3d(${kx.toFixed(1)}px, ${ky.toFixed(1)}px, 0)`;
  }

  _hideTouchRing() {
    if (!this.elTouchRing) return;
    this.elTouchRing.classList.remove('is-visible');
  }

  _applyLookDelta(dx, dy, sensitivity) {
    this.camYaw -= dx * sensitivity;
    this.camPitch = Math.max(-0.56, Math.min(0.68, this.camPitch - dy * sensitivity));
  }

  enter({ initialLocation = 'kyokyo', initialSeason = 'spring' } = {}) {
    if (this.active) return;
    this.active = true;

    this.savedBirdCam.copy(this.camera.position);
    this.savedBirdTarget.copy(this.controls.target);
    this.savedFloor = this.campus.getCurrentFloor();

    if (this.savedFloor !== 'all') {
      this.campus.setFloor('all');
    }

    this.walkGroup.visible = true;
    this.avatar.root.visible = true;

    document.body.classList.add('walk-active', 'mode-walk');
    this._hudDimmed = false;
    this._portalBtnVisible = false;
    this._camSettling = false;
    this._signAnimating = false;
    this._viewW = window.innerWidth || 1280;
    this._viewH = window.innerHeight || 720;
    if (this.elHud) {
      this.elHud.setAttribute('aria-hidden', 'false');
      this.elHud.classList.remove('is-dimmed');
    }
    this._setPopoverOpen(false);
    this._touchHudActivity();

    // Activate Open-World Anime Visual Atmosphere + External TPS Camera
    this.campus.setOpenWorldVisualMode(true);
    this.setCalendarSeason(initialSeason, { silentCallback: false });
    this.jumpToLocation(initialLocation);

    this.campus.setExternalCameraControl(true);
    this.campus.setWalkFrameCallback((dt, now) => this._tick(dt, now));
    if (typeof this.campus.setWalkIdleCheck === 'function') {
      this.campus.setWalkIdleCheck(() => this.isIdleReady());
    }
    this.wakeWalkRender();

    // Load single dedicated VRM 0.0 student model asynchronously and trigger immediate wake render on arrival
    this.avatar.load().then(() => {
      if (this.active) this.wakeWalkRender();
    });

    if (this.elHint) {
      clearTimeout(this._hintTimer);
      this.elHint.classList.add('is-visible');
      this._hintTimer = setTimeout(() => {
        if (this.elHint) this.elHint.classList.remove('is-visible');
      }, 2600);
    }
  }

  exit({ skipCameraRestore = false } = {}) {
    if (!this.active) return;
    this.active = false;
    this.keys.clear();
    this.mouseDragging = false;
    this.touchMoveId = null;
    this.touchLookId = null;
    this.touchMoveVec.x = 0;
    this.touchMoveVec.y = 0;
    this._hideTouchRing();
    this._setPopoverOpen(false);
    clearTimeout(this._hintTimer);
    clearTimeout(this._hudDimTimer);
    if (this.elHint) this.elHint.classList.remove('is-visible');
    if (this._portalBtnVisible && this.elPortalBtn) {
      this.elPortalBtn.classList.remove('is-visible');
    }
    this._portalBtnVisible = false;
    this._hudDimmed = false;
    this._lastPortalId = null;
    this._camSettling = false;
    this._signAnimating = false;

    this.signNodes.forEach((n) => {
      n.visible = false;
      n.popProgress = 0;
      n.lastOpacityStr = '';
      n.lastTransformStr = '';
      n.el.style.display = 'none';
    });

    this.walkGroup.visible = false;
    document.body.classList.remove('walk-active', 'mode-walk');
    if (this.elHud) this.elHud.setAttribute('aria-hidden', 'true');

    // Completely revert Open-World Anime shaders, breeze, lighting, seasons & material vibrancy
    this.campus.setWalkFrameCallback(null);
    if (typeof this.campus.setWalkIdleCheck === 'function') {
      this.campus.setWalkIdleCheck(null);
    }
    this.campus.setExternalCameraControl(false);
    this.campus.setOpenWorldVisualMode(false);
    this.markShadowDirty();

    if (!skipCameraRestore) {
      const hasSaved = this.savedBirdCam.lengthSq() > 10;
      const targetArr = hasSaved
        ? [this.savedBirdTarget.x, this.savedBirdTarget.y, this.savedBirdTarget.z]
        : this.campus.DEFAULT_BIRD_TARGET;
      const camArr = hasSaved
        ? [this.savedBirdCam.x, this.savedBirdCam.y, this.savedBirdCam.z]
        : this.campus.DEFAULT_BIRD_CAM;
      this.campus.animateCameraTo(targetArr, camArr, 720);
    }

    if (typeof this.onExit === 'function') this.onExit();
  }

  isActive() {
    return this.active;
  }

  jumpToLocation(locKey) {
    const sp = LOCATION_SPAWNS[locKey] || LOCATION_SPAWNS.kyokyo;
    this.floor = sp.floor;
    const clamped = clampToFloorZones(this.floor, sp.x, sp.z, sp.x, sp.z);
    const groundY = getGroundHeight(this.floor, clamped.x, clamped.z, clamped.zone);
    this.pos.set(clamped.x, groundY, clamped.z);
    this._ySettling = false;
    this.avatarYaw = sp.yaw;
    this.camYaw = sp.yaw;
    this.camPitch = sp.pitch;
    this.currentCamDist = this.floor === 1 ? 2.72 : 2.45;
    this._portalCooldownUntil = performance.now() + 500;
    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
    this._syncPopoverState();
    this.wakeWalkRender();
  }

  usePortal(portal) {
    if (!portal || !portal.to) return;
    const now = performance.now();
    if (now < this._portalCooldownUntil) return;
    this._portalCooldownUntil = now + 900;

    const t = portal.to;
    this.floor = t.floor;
    const exitYaw = typeof t.yaw === 'number' ? t.yaw : this.avatarYaw;
    // Step ~1.35m ahead along exit direction so landing is clean and avoids immediate re-trigger loops
    const lx = t.x - Math.sin(exitYaw) * 1.35;
    const lz = t.z - Math.cos(exitYaw) * 1.35;
    const clamped = clampToFloorZones(this.floor, t.x, t.z, lx, lz);
    const groundY = getGroundHeight(this.floor, clamped.x, clamped.z, clamped.zone);
    this.pos.set(clamped.x, groundY, clamped.z);
    this._ySettling = false;
    this.avatarYaw = exitYaw;
    this.camYaw = exitYaw;
    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
    this._syncPopoverState();
    if (this._portalBtnVisible && this.elPortalBtn) {
      this.elPortalBtn.classList.remove('is-visible');
    }
    this._portalBtnVisible = false;
    this._nearestPortal = null;
    this._lastPortalId = null;
    this.wakeWalkRender();
  }

  _resolveTpsCamera(targetPos, desiredPos, activeZone, safeDelta) {
    const maxDist = (activeZone && activeZone.openSky && this.floor === 1) ? 2.78 : 2.50;
    const minDist = 0.62;
    this._rayDir.subVectors(desiredPos, targetPos);
    const fullDist = this._rayDir.length();
    if (fullDist < 0.001) return targetPos;
    this._rayDir.divideScalar(fullDist);

    let safeDist = Math.min(maxDist, fullDist);
    const dx = this._rayDir.x;
    const dy = this._rayDir.y;
    const dz = this._rayDir.z;

    const clipPlane = (val, limit, dirComp, margin = 0.24) => {
      if (Math.abs(dirComp) < 0.0001) return;
      const t = (limit - val) / dirComp;
      if (t > 0.05 && t < safeDist) {
        safeDist = Math.max(minDist, t - margin);
      }
    };

    if (activeZone) {
      if (typeof activeZone.wallSouth === 'number' && dz > 0.01) clipPlane(targetPos.z, activeZone.wallSouth, dz, 0.24);
      if (typeof activeZone.wallNorth === 'number' && dz < -0.01) clipPlane(targetPos.z, activeZone.wallNorth, dz, 0.24);
      if (typeof activeZone.wallEast === 'number' && dx > 0.01) clipPlane(targetPos.x, activeZone.wallEast, dx, 0.24);
      if (typeof activeZone.ceilingY === 'number' && dy > 0.01) clipPlane(targetPos.y, activeZone.ceilingY, dy, 0.22);
      if (dy < -0.01) {
        const floorMinY = Math.max(activeZone.y, this.pos.y) + 0.30;
        clipPlane(targetPos.y, floorMinY, dy, 0.08);
      }
    }

    if (this.floor === 1) {
      const inPilotiBand = targetPos.z > -6.3 && targetPos.z < -1.5;
      if (targetPos.z > -14.8 && targetPos.z < 14.3) {
        // Exempt open 1F Student Entrance Piloti breezeway (Z: -6.3..-1.5) from solid connector wall clip
        if (!inPilotiBand) {
          if (targetPos.x < 11.8 && dx > 0.01) clipPlane(targetPos.x, 11.85, dx, 0.22);
          if (targetPos.x > 20.2 && targetPos.x < 35.6 && dx < -0.01) clipPlane(targetPos.x, 20.15, dx, 0.22);
        }
        if (targetPos.x > -33.6 && targetPos.x < 12.0) {
          if (dz > 0.01) clipPlane(targetPos.z, 14.35, dz, 0.22);
          if (dz < -0.01) clipPlane(targetPos.z, -14.85, dz, 0.22);
        }
      }
      if (targetPos.z > 25.5 && targetPos.z < 52.0 && targetPos.x > -34.0 && targetPos.x < 27.6 && dz < -0.01) {
        clipPlane(targetPos.z, 25.65, dz, 0.24);
      }
    }

    if (this.floor === 2) {
      if (targetPos.x < 11.8 && dx > 0.01) clipPlane(targetPos.x, 11.75, dx, 0.22);
      if (targetPos.x > 20.2 && dx < -0.01) clipPlane(targetPos.x, 20.25, dx, 0.22);
    }

    // Crisp, responsive collision pullback & recovery (zero sluggish drag)
    const camRate = safeDist < this.currentCamDist ? 48.0 : 24.0;
    const camAlpha = 1 - Math.exp(-camRate * safeDelta);
    this.currentCamDist += (safeDist - this.currentCamDist) * camAlpha;
    if (Math.abs(safeDist - this.currentCamDist) < 0.003) {
      this.currentCamDist = safeDist;
      this._camSettling = false;
    } else {
      this._camSettling = true;
    }
    return this._desiredCamPos.copy(targetPos).addScaledVector(this._rayDir, this.currentCamDist);
  }

  _tick(dt, now) {
    if (!this.active) return;
    // Allow full 30–36fps delta (up to 0.1s) so walk speed is 100% consistent at 33fps cap
    const safeDelta = Math.min(Math.max(dt, 0), 0.1);

    let inFwd = 0;
    let inRight = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) inFwd += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) inFwd -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) inRight += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) inRight -= 1;

    if (this.touchMoveId !== null) {
      inFwd -= this.touchMoveVec.y;
      inRight += this.touchMoveVec.x;
    }

    const inputMag = Math.min(1, Math.hypot(inFwd, inRight));
    let speedRatio = 0;
    let activeZone = findZone(this.floor, this.pos.x, this.pos.z);

    if (inputMag > 0.06) {
      if (this._popoverOpen) this._setPopoverOpen(false);
      this._fwdVec.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
      this._rightVec.set(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));

      const moveDirX = (this._fwdVec.x * inFwd + this._rightVec.x * inRight) / Math.max(inputMag, 0.001);
      const moveDirZ = (this._fwdVec.z * inFwd + this._rightVec.z * inRight) / Math.max(inputMag, 0.001);

      // Brisker commute pace on Kyokyo Road avenue, comfortable pace on campus & corridors
      const baseSpeed = this.floor === 1 ? (this.pos.z > 65 ? 5.6 : 4.3) : 3.5;
      const walkSpeed = baseSpeed * inputMag;
      const nextX = this.pos.x + moveDirX * walkSpeed * safeDelta;
      const nextZ = this.pos.z + moveDirZ * walkSpeed * safeDelta;

      const clamped = clampToFloorZones(this.floor, this.pos.x, this.pos.z, nextX, nextZ);
      const actualMoved = Math.hypot(clamped.x - this.pos.x, clamped.z - this.pos.z);
      this.pos.x = clamped.x;
      this.pos.z = clamped.z;
      activeZone = clamped.zone;

      if (actualMoved > 0.0005) {
        speedRatio = Math.min(1, actualMoved / Math.max(0.001, baseSpeed * safeDelta));
        const targetYaw = Math.atan2(-moveDirX, -moveDirZ);
        let diff = targetYaw - this.avatarYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.avatarYaw += diff * (1 - Math.exp(-20.0 * safeDelta));
      }
    }

    // Exact analytical floor/step height (prevents shoe sinking on Student Entrance steps & piloti)
    const targetY = getGroundHeight(this.floor, this.pos.x, this.pos.z, activeZone);
    const dyFloor = targetY - this.pos.y;
    if (Math.abs(dyFloor) < 0.0015) {
      this.pos.y = targetY;
      this._ySettling = false;
    } else {
      // Slightly faster step-up than step-down so soles never clip into rising stairs
      const yRate = dyFloor > 0 ? 34.0 : 24.0;
      this.pos.y += dyFloor * (1 - Math.exp(-yRate * safeDelta));
      this._ySettling = true;
    }

    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
    this.avatar.updatePose(safeDelta, speedRatio);

    // Dedicated 360° TPS Chase Camera (immediate 1:1 yaw/pitch, zero rotational damping lag)
    this._targetPos.set(this.pos.x, this.pos.y + 1.44, this.pos.z);
    const tpsPitch = Math.max(-0.56, Math.min(0.68, this.camPitch));
    const cP = Math.cos(tpsPitch);
    const sP = Math.sin(tpsPitch);
    const nominalDist = (activeZone && activeZone.openSky && this.floor === 1) ? 2.78 : 2.48;

    this._desiredCamPos.set(
      this._targetPos.x + Math.sin(this.camYaw) * cP * nominalDist,
      this._targetPos.y + (-sP + 0.14) * nominalDist,
      this._targetPos.z + Math.cos(this.camYaw) * cP * nominalDist
    );
    const safePos = this._resolveTpsCamera(this._targetPos, this._desiredCamPos, activeZone, safeDelta);
    this.camera.position.copy(safePos);
    this.camera.lookAt(this._targetPos);

    this._updatePortals(now);
    this._updateProximitySigns(safeDelta);
  }

  _updatePortals(now) {
    let nearest = null;
    let nearestDist = Infinity;
    const pulse = 0.78 + 0.22 * Math.sin(now * 0.0042);
    const inCooldown = now < this._portalCooldownUntil;

    for (let i = 0; i < this.portalMeshes.length; i++) {
      const pm = this.portalMeshes[i];
      const p = pm.portal;
      if (p.floor !== this.floor) {
        pm.grp.visible = false;
        continue;
      }
      const d = Math.hypot(this.pos.x - p.x, this.pos.z - p.z);
      if (d > 8.5) {
        pm.grp.visible = false;
        continue;
      }
      pm.grp.visible = true;
      const fade = smoothstep(8.5, 2.0, d);
      pm.ringMat.opacity = fade * 0.72 * pulse;
      pm.fillMat.opacity = fade * 0.28 * pulse;
      const sc = 0.92 + 0.10 * pulse;
      pm.grp.scale.set(sc, 1, sc);

      if (!inCooldown && d < 2.15 && d < nearestDist) {
        nearestDist = d;
        nearest = p;
      }
    }

    this._nearestPortal = nearest;
    if (this.elPortalBtn) {
      if (nearest) {
        if (this._lastPortalId !== nearest.id) {
          this._lastPortalId = nearest.id;
          if (this.elPortalIcon) {
            this.elPortalIcon.innerHTML = PORTAL_ARROW_SVGS[nearest.dir] || PORTAL_ARROW_SVGS.flat;
          }
          if (this.elPortalLabel) {
            this.elPortalLabel.textContent = nearest.label;
          }
        }
        if (!this._portalBtnVisible) {
          this._portalBtnVisible = true;
          this.elPortalBtn.classList.add('is-visible');
        }
      } else {
        this._lastPortalId = null;
        if (this._portalBtnVisible) {
          this._portalBtnVisible = false;
          this.elPortalBtn.classList.remove('is-visible');
        }
      }
    }
  }

  _updateProximitySigns(dt) {
    if (!this.signNodes.length) return;
    const w = this._viewW;
    const h = this._viewH;
    const refY = this.pos.y + 1.44;
    const defaultMaxDist = 9.0;
    const defaultFullDist = 4.8;
    let anyAnimating = false;

    for (let i = 0; i < this.signNodes.length; i++) {
      const node = this.signNodes[i];
      const s = node.sign;
      const signMaxDist = s.range || defaultMaxDist;
      const signFullDist = s.range ? Math.min(s.range * 0.52, 12.0) : defaultFullDist;

      if (s.floor !== this.floor || Math.abs(s.y - refY) > 2.2) {
        if (node.visible) {
          node.visible = false;
          node.popProgress = 0;
          node.lastOpacityStr = '';
          node.lastTransformStr = '';
          node.el.style.display = 'none';
        }
        continue;
      }

      const d = Math.hypot(this.pos.x - s.x, (refY - s.y) * 0.55, this.pos.z - s.z);
      if (d > signMaxDist) {
        if (node.visible) {
          node.visible = false;
          node.popProgress = 0;
          node.lastOpacityStr = '';
          node.lastTransformStr = '';
          node.el.style.display = 'none';
        }
        continue;
      }

      this._tmpVec.copy(node.anchor).project(this.camera);
      if (this._tmpVec.z >= 1.0 || this._tmpVec.z <= -1.0) {
        if (node.visible) {
          node.visible = false;
          node.popProgress = 0;
          node.lastOpacityStr = '';
          node.lastTransformStr = '';
          node.el.style.display = 'none';
        }
        continue;
      }

      const sx = (this._tmpVec.x * 0.5 + 0.5) * w;
      const sy = (-this._tmpVec.y * 0.5 + 0.5) * h;
      if (sx < -130 || sx > w + 130 || sy < -90 || sy > h + 90) {
        if (node.visible) {
          node.visible = false;
          node.popProgress = 0;
          node.lastOpacityStr = '';
          node.lastTransformStr = '';
          node.el.style.display = 'none';
        }
        continue;
      }

      if (!node.visible) {
        node.visible = true;
        node.popProgress = 0.01;
        node.el.style.display = 'flex';
      }
      // Subtle RPG discovery spring-bounce pop-in
      if (node.popProgress < 1) {
        node.popProgress = Math.min(1, node.popProgress + dt * 4.2);
        if (node.popProgress < 1) anyAnimating = true;
      }
      const p = node.popProgress;
      const bounce = p < 1 ? (1 - Math.pow(1 - p, 3) + Math.sin(p * Math.PI) * 0.09) : 1.0;

      const distFade = d <= signFullDist ? 1.0 : smoothstep(signMaxDist, signFullDist, d);
      const alpha = distFade * Math.min(1, p * 1.4) * 0.96;
      const scale = (0.88 + 0.12 * distFade) * bounce;
      const liftY = (1 - Math.min(1, p)) * 10;

      // Quantized dirty-check avoids redundant DOM layout/style writes when camera & player are still
      const opacityStr = alpha.toFixed(2);
      if (opacityStr !== node.lastOpacityStr) {
        node.lastOpacityStr = opacityStr;
        node.el.style.opacity = opacityStr;
      }
      const qx = Math.round(sx * 2) * 0.5;
      const qy = Math.round((sy + liftY) * 2) * 0.5;
      const transformStr = `translate3d(${qx}px, ${qy}px, 0) translate(-50%, -100%) scale(${scale.toFixed(2)})`;
      if (transformStr !== node.lastTransformStr) {
        node.lastTransformStr = transformStr;
        node.el.style.transform = transformStr;
      }
    }
    this._signAnimating = anyAnimating;
  }
}
