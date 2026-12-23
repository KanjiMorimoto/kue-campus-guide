/**
 * Kyoto Univ. of Education Senior High School — Independent "Campus Walk" Mode (?mode=walk)
 * - Open-world anime atmosphere (Nishiyama magic-hour sunset, breeze motes — strictly Walk Mode only)
 * - Ultra-lightweight procedural low-poly Ginger & White Cat avatar (zero external VRM download/skinning, shadow-free contact shadow)
 * - Wide-view cat TPS chase camera framing the cat in the lower ~20-25% while opening up full school & sky vistas
 * - Full walkable campus network: Kyokyo Road ⇄ Front Garden / Joko-an ⇄ 1F Piloti ⇄ Courtyard ⇄ Sports Ground (Artificial Turf) ⇄ Gym Walkway, plus 2F-4F corridors & skybridges
 * - Open-world RPG diamond discovery plates (◆ 化学室, ◆ 常香庵, ◆ 校章の中庭コート, ◆ グラウンド（人工芝）, etc.)
 */
import * as THREE from 'three';

// ============================================================================
// 1. 四季コンフィグ（SunCalc 太陽軌道・季節の植生・空気感連動）
// ============================================================================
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
  { id: 'sign-m4-study',    floor: 4, x: 23.8,  y: 13.55, z: 14.38, name: '学習室（4F）',           sub: '本館 4F 東端', cat: 'study' },

  // -------------------- 屋上・天文台パルクール到達スポット --------------------
  { id: 'sign-rf-main',     floor: 'roof', x: -10.0, y: 16.9, z: 20.0,  name: '本館 屋上',            sub: '4F 屋上パノラマデッキ', cat: 'common', range: 26.0 },
  { id: 'sign-rf-pent',     floor: 'roof', x: -32.3, y: 19.6, z: 19.8,  name: '本館 屋上塔屋',        sub: 'キャンパス最高展望ポイント', cat: 'common', range: 15.0 },
  { id: 'sign-rf-obs',      floor: 'roof', x: -22.2, y: 14.4, z: -20.5, name: '天文台',               sub: '特別教室棟 屋上・天体観測ドーム', cat: 'science', range: 18.0 },
  { id: 'sign-rf-dome',     floor: 'roof', x: -22.2, y: 17.6, z: -20.5, name: '天文台ドーム',         sub: 'ドーム頂上パノラマ', cat: 'science', range: 11.0 },
  { id: 'sign-rf-tank',     floor: 'roof', x: 14.2,  y: 14.2, z: -20.5, name: '高架水槽テラス',       sub: '特別教室棟 屋上東側', cat: 'common', range: 14.0 },
  { id: 'sign-rf-mc',       floor: 'roof', x: 48.8,  y: 13.4, z: 15.6,  name: 'メディアセンター 屋上', sub: '3F 屋上テラス', cat: 'media', range: 18.0 }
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
    { id: 'g1-gym-east',        xMin: 30.7,   xMax: 36.65, zMin: -87.5,  zMax: -71.3, y: 0.00, openSky: true },
    // 1F 体育館入口：かまぼこ屋根付きスロープ（東端 Y=0 → 西端 Y=0.5）＋一段高い入口ポーチ（Y=0.5、AEDボックス前）
    { id: 'g1-gym-ramp',        xMin: 28.90,  xMax: 34.75, zMin: -74.85, zMax: -73.15, y: 0.00, openSky: true },
    { id: 'g1-gym-porch',       xMin: 26.95,  xMax: 29.05, zMin: -77.70, zMax: -73.15, y: 0.50, openSky: true }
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
// 5. 超軽量プロシージャル3D「茶トラ白」猫アバター（VRM不使用・起動ゼロ遅延・省電力アイドル対応）
//    - 体高 約0.36m（耳先約0.38m）・体長 約0.50m のローポリ・スタイライズド設計
//    - 全メッシュ MeshLambertMaterial / castShadow=false / receiveShadow=false ＋ 足元の楕円丸影1枚のみ
//    - 移動時：対角4足歩行（トコトコ歩き）＋胴体バウンス＋しっぽのしなやかな左右揺れ
//    - 静止時：4本足が地面にピタッと揃った立ち姿で完全停止（1秒無操作でGPU描画停止）
// ============================================================================
function createContactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0.0, 'rgba(12, 18, 34, 0.52)');
  grad.addColorStop(0.55, 'rgba(16, 24, 44, 0.25)');
  grad.addColorStop(1.0, 'rgba(16, 24, 44, 0.0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let _catTorsoTexCache = null;
let _catHeadTexCache = null;

function getCatTorsoTexture() {
  if (_catTorsoTexCache) return _catTorsoTexCache;
  const w = 128;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Warm ginger tabby base coat (#d98236) matching legs/ears/tail identically
  ctx.fillStyle = '#d98236';
  ctx.fillRect(0, 0, w, h);

  // Soft longitudinal dorsal spine shading along u=0.5 (x=64, top of back when capsule is rotated +90deg on X)
  const spineGrad = ctx.createLinearGradient(44, 0, 84, 0);
  spineGrad.addColorStop(0.0, 'rgba(158, 79, 22, 0)');
  spineGrad.addColorStop(0.5, 'rgba(158, 79, 22, 0.34)');
  spineGrad.addColorStop(1.0, 'rgba(158, 79, 22, 0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(44, 18, 40, 92);

  // 4 flush, softly tapered mackerel-tabby dorsal stripes evenly distributed along the smooth back
  // (after linear UV.y remap: y=0 is chest/+Z, y=128 is rump/-Z; x=64 is spine/+Y; x=0 & 128 wrap to underbelly/-Y)
  const drawBackStripe = (cy, halfSpan, thickness, archDrop) => {
    ctx.save();
    // Soft outer fur blend halo so stripes read plush & painterly
    ctx.strokeStyle = 'rgba(176, 88, 27, 0.42)';
    ctx.lineWidth = thickness + 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(64 - halfSpan * 0.96, cy + archDrop * 0.96);
    ctx.quadraticCurveTo(64, cy - 2.2, 64 + halfSpan * 0.96, cy + archDrop * 0.96);
    ctx.stroke();

    // Rich dark-ginger core stripe (#944712)
    ctx.strokeStyle = 'rgba(148, 71, 18, 0.92)';
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(64 - halfSpan, cy + archDrop);
    ctx.quadraticCurveTo(64, cy - 2.2, 64 + halfSpan, cy + archDrop);
    ctx.stroke();
    ctx.restore();
  };

  drawBackStripe(38, 34, 7.2, 4.5);
  drawBackStripe(56, 38, 8.0, 5.2);
  drawBackStripe(74, 37, 7.8, 5.0);
  drawBackStripe(92, 30, 6.8, 4.0);

  // Creamy white underbelly (#f5f2eb) wrapping cleanly around u=0 & u=1 (x=0 and x=128)
  const drawBellyEdge = (edgeX, dir) => {
    const grad = ctx.createLinearGradient(edgeX, 0, edgeX + dir * 24, 0);
    grad.addColorStop(0.0, '#f5f2eb');
    grad.addColorStop(0.72, '#f5f2eb');
    grad.addColorStop(1.0, 'rgba(245, 242, 235, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(edgeX, 64, 24, 46, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBellyEdge(0, 1);
  drawBellyEdge(w, -1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  _catTorsoTexCache = tex;
  return tex;
}

function getCatHeadTexture() {
  if (_catHeadTexCache) return _catHeadTexCache;
  const w = 128;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Warm ginger base coat (#d98236)
  ctx.fillStyle = '#d98236';
  ctx.fillRect(0, 0, w, h);

  // Forehead tabby marks (SphereGeometry u=0.25 -> x=32 is exact front +Z; y=16..42 is forehead above eyes)
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(148, 71, 18, 0.92)';

  // Center forehead stripe
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(32, 16);
  ctx.lineTo(32, 42);
  ctx.stroke();

  // Left & right curved tabby brow stripes (classic gentle "M" tabby look)
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(25.5, 19);
  ctx.quadraticCurveTo(24.0, 30, 22.0, 40);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(38.5, 19);
  ctx.quadraticCurveTo(40.0, 30, 42.0, 40);
  ctx.stroke();

  // Subtle nape/occiput tabby accents on back of head (u=0.75 -> x=96, visible from chase view)
  ctx.strokeStyle = 'rgba(148, 71, 18, 0.78)';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(82, 26);
  ctx.quadraticCurveTo(96, 22, 110, 26);
  ctx.stroke();

  ctx.lineWidth = 4.0;
  ctx.beginPath();
  ctx.moveTo(85, 39);
  ctx.quadraticCurveTo(96, 36, 107, 39);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  _catHeadTexCache = tex;
  return tex;
}

let _catParachuteTexCache = null;

function getParachuteCanopyTexture() {
  if (_catParachuteTexCache) return _catParachuteTexCache;
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // 8 alternating pastel gore panels (warm cream-white & soft pastel peach)
  const panelCount = 8;
  const panelW = w / panelCount;
  for (let i = 0; i < panelCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#fff6ee' : '#ffd8c4';
    ctx.fillRect(i * panelW, 0, panelW + 0.5, h);
  }

  // Soft pastel coral-pink apex rosette medallion (reads super cute from top-down view)
  const apexGrad = ctx.createLinearGradient(0, 0, 0, 56);
  apexGrad.addColorStop(0.0, '#f48c8c');
  apexGrad.addColorStop(0.68, '#f7a59a');
  apexGrad.addColorStop(1.0, 'rgba(247, 165, 154, 0)');
  ctx.fillStyle = apexGrad;
  ctx.fillRect(0, 0, w, 56);

  // Subtle decorative coral ring around upper dome
  ctx.strokeStyle = 'rgba(235, 126, 118, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 54);
  ctx.lineTo(w, 54);
  ctx.stroke();

  // Delicate gore panel seam lines
  ctx.strokeStyle = 'rgba(218, 124, 108, 0.42)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= panelCount; i++) {
    const px = i * panelW;
    ctx.beginPath();
    ctx.moveTo(px, 46);
    ctx.lineTo(px, 232);
    ctx.stroke();
  }

  // Cute coral-pink scalloped trim along bottom rim (y = 224..256)
  ctx.fillStyle = '#f28b8c';
  ctx.fillRect(0, 232, w, 24);
  ctx.fillStyle = '#fff6ee';
  const scallopStep = 16;
  for (let sx = 8; sx < w; sx += scallopStep) {
    ctx.beginPath();
    ctx.arc(sx, 232, 6.2, 0, Math.PI, false);
    ctx.fill();
  }
  ctx.strokeStyle = '#df6f73';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 250);
  ctx.lineTo(w, 250);
  ctx.stroke();

  // 4 adorable Paw Prints (肉球マーク) at cardinal gores (x=0/256, 64, 128, 192 -> x=192 faces TPS chase camera!)
  // Horizontally compressed (~0.46x) to compensate for SphereGeometry equirectangular UV stretch so pads look perfectly plump!
  const drawPawPrint = (cx, cy) => {
    const drawPad = (dx, dy, rx, ry, rot = 0) => {
      const wrapDraw = (ox) => {
        ctx.save();
        ctx.translate(cx + dx + ox, cy + dy);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      wrapDraw(0);
      if (cx < 30) wrapDraw(w);
      if (cx > w - 30) wrapDraw(-w);
    };

    // Soft cream halo behind paw so it pops brightly on both cream & peach panels
    ctx.fillStyle = 'rgba(255, 250, 246, 0.72)';
    drawPad(0, 12, 13.5, 23.0, 0);
    drawPad(-10.5, -16, 5.2, 11.5, -0.24);
    drawPad(-3.8, -26, 5.2, 12.2, -0.08);
    drawPad(3.8, -26, 5.2, 12.2, 0.08);
    drawPad(10.5, -16, 5.2, 11.5, 0.24);

    // Warm rose-cocoa paw pads (large heart-like main metacarpal pad + 4 plump toe beans)
    ctx.fillStyle = '#cf6374';
    // Main metacarpal pad (slightly plump heart/bean silhouette)
    drawPad(0, 13, 10.6, 17.5, 0);
    drawPad(-4.2, 18, 6.2, 11.5, -0.18);
    drawPad(4.2, 18, 6.2, 11.5, 0.18);

    // 4 plump toe beans arched above main pad
    ctx.fillStyle = '#da7080';
    drawPad(-10.5, -15, 3.8, 8.8, -0.26);
    drawPad(-3.7, -25, 3.8, 9.4, -0.09);
    drawPad(3.7, -25, 3.8, 9.4, 0.09);
    drawPad(10.5, -15, 3.8, 8.8, 0.26);

    // Tiny specular highlight dot on main pad for extra cuteness
    ctx.fillStyle = 'rgba(255, 235, 238, 0.55)';
    drawPad(-3.0, 7, 2.2, 4.2, -0.2);
  };

  [0, 64, 128, 192].forEach((cx) => drawPawPrint(cx, 150));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  _catParachuteTexCache = tex;
  return tex;
}

class ProceduralCatAvatar {
  constructor() {
    this.root = new THREE.Group();
    this.root.name = 'ProceduralCatAvatar';

    // 1) Elliptical ground contact shadow anchored directly under all 4 paws (zero dynamic shadow-map cost)
    const shadowGeo = new THREE.CircleGeometry(0.24, 20);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -6
    });
    this.contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.contactShadow.scale.set(0.84, 1.0, 1.38); // Soft oval hugging paws (~0.40m W x 0.66m L)
    this.contactShadow.position.set(0, 0.014, 0.0);
    this.contactShadow.castShadow = false;
    this.contactShadow.receiveShadow = false;
    this.contactShadow.renderOrder = 3;
    this.root.add(this.contactShadow);

    // 2) Lightweight Lambert materials with subtle warmth so ginger/white fur stays crisp at dusk & on green turf
    const mkFurMat = (hex, emissiveScale = 0.16) => new THREE.MeshLambertMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: emissiveScale,
      fog: true
    });
    const mkTexturedFurMat = (tex, emissiveScale = 0.17) => new THREE.MeshLambertMaterial({
      color: 0xffffff,
      map: tex,
      emissive: 0xffffff,
      emissiveMap: tex,
      emissiveIntensity: emissiveScale,
      fog: true
    });
    const gingerMat   = mkFurMat(0xd98236, 0.17); // 温かみのある茶トラベース
    const stripeMat   = mkFurMat(0xb0581b, 0.14); // しっぽの茶トラ縞アクセント（段差なし円柱）
    const torsoFurMat = mkTexturedFurMat(getCatTorsoTexture(), 0.17); // 段差ゼロの滑らかな背中トラ縞＋白いお腹
    const headFurMat  = mkTexturedFurMat(getCatHeadTexture(), 0.17);  // 段差ゼロのおでこ・後頭部トラ縞
    const whiteMat    = mkFurMat(0xf5f2eb, 0.18); // 足先（白靴下）・胸元・口元・しっぽ先の白
    const earInnerMat = mkFurMat(0xf0a6ae, 0.16); // 耳の内側の淡いピンク
    const noseMat     = mkFurMat(0xe07a82, 0.16); // 小さなピンクの鼻
    const eyeMat      = new THREE.MeshLambertMaterial({ color: 0x1b1e26, fog: true });
    const eyeShineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: true });

    const addPart = (parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.scale.set(sx, sy, sz);
      m.castShadow = false;
      m.receiveShadow = false;
      parent.add(m);
      return m;
    };

    // 3) Body root (+Z forward, -Z backward toward chase camera; baseBodyY=0.181 keeps lowest paw vertex >= +0.006m)
    this.baseBodyY = 0.181;
    this.bodyGroup = new THREE.Group();
    this.bodyGroup.position.set(0, this.baseBodyY, 0);
    this.root.add(this.bodyGroup);

    // Smooth plump stylized torso (~0.39m length, flush CanvasTexture tabby stripes — zero protruding rings!)
    // Remap CapsuleGeometry UV.y linearly by true vertex Y so dorsal stripes span the entire back evenly
    const torsoGeo = new THREE.CapsuleGeometry(0.088, 0.21, 6, 16);
    const tPos = torsoGeo.attributes.position;
    const tUv = torsoGeo.attributes.uv;
    const halfTorsoLen = 0.21 * 0.5 + 0.088;
    for (let i = 0; i < tPos.count; i++) {
      tUv.setY(i, (tPos.getY(i) + halfTorsoLen) / (halfTorsoLen * 2));
    }
    tUv.needsUpdate = true;
    addPart(this.bodyGroup, torsoGeo, torsoFurMat, 0, 0.0, 0.0, Math.PI / 2, 0, 0, 1.02, 1.06, 0.94);

    // Soft white chest bib (plush front volume for upright Maneki-Neko pose)
    addPart(this.bodyGroup, new THREE.SphereGeometry(0.072, 10, 8), whiteMat, 0, -0.012, 0.155, 0, 0, 0, 0.94, 1.02, 0.84);

    // 4) Cute oversized stylized head (~0.35m crown, ~0.38m ear tips)
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.086, 0.186);
    this.bodyGroup.add(this.headGroup);

    // Rounded cat cranium with flush CanvasTexture tabby forehead & nape marks (zero protruding bars!)
    addPart(this.headGroup, new THREE.SphereGeometry(0.098, 16, 12), headFurMat, 0, 0, 0, 0, 0, 0, 1.07, 0.94, 0.96);

    // White cheek puffs (ω muzzle), chin, pink nose, and expressive eyes
    const cheekGeo = new THREE.SphereGeometry(0.036, 8, 6);
    addPart(this.headGroup, cheekGeo, whiteMat,  0.029, -0.024, 0.078, 0, 0, 0, 1.08, 0.88, 0.92);
    addPart(this.headGroup, cheekGeo, whiteMat, -0.029, -0.024, 0.078, 0, 0, 0, 1.08, 0.88, 0.92);
    addPart(this.headGroup, new THREE.SphereGeometry(0.030, 8, 6), whiteMat, 0, -0.046, 0.068, 0, 0, 0, 1.1, 0.75, 0.85);
    addPart(this.headGroup, new THREE.SphereGeometry(0.013, 8, 6), noseMat, 0, -0.009, 0.098, 0, 0, 0, 1.15, 0.82, 0.78);

    // Normal round eyes (default) + Happy crescent smiling eyes (^ ^ + pink blush for 7/7 COMPLETE)
    this.normalEyesGroup = new THREE.Group();
    this.headGroup.add(this.normalEyesGroup);
    const eyeGeo = new THREE.SphereGeometry(0.017, 8, 6);
    const shineGeo = new THREE.SphereGeometry(0.0055, 6, 4);
    [-1, 1].forEach((side) => {
      addPart(this.normalEyesGroup, eyeGeo, eyeMat, side * 0.042, 0.012, 0.080, 0, 0, 0, 0.92, 1.12, 0.65);
      addPart(this.normalEyesGroup, shineGeo, eyeShineMat, side * 0.037, 0.019, 0.091);
    });

    this.happyEyesGroup = new THREE.Group();
    this.happyEyesGroup.visible = false;
    this.headGroup.add(this.happyEyesGroup);
    const smileArchGeo = new THREE.TorusGeometry(0.018, 0.0046, 5, 10, Math.PI);
    const blushMat = mkFurMat(0xf498a6, 0.22);
    const blushGeo = new THREE.SphereGeometry(0.013, 6, 4);
    [-1, 1].forEach((side) => {
      // Gentle upward-curving crescent arch (^ ^)
      addPart(this.happyEyesGroup, smileArchGeo, eyeMat, side * 0.042, 0.007, 0.084, 0, side * 0.22, -side * 0.08, 1.05, 0.92, 0.8);
      // Soft pink happy cheek blush
      addPart(this.happyEyesGroup, blushGeo, blushMat, side * 0.056, -0.010, 0.072, 0, 0, 0, 1.25, 0.68, 0.55);
    });

    // Sleepy closed eyes (gentle downward curves for 17s yawn & doze)
    this.closedEyesGroup = new THREE.Group();
    this.closedEyesGroup.visible = false;
    this.headGroup.add(this.closedEyesGroup);
    [-1, 1].forEach((side) => {
      addPart(this.closedEyesGroup, smileArchGeo, eyeMat, side * 0.042, 0.015, 0.084, 0, side * 0.22, Math.PI + side * 0.06, 1.02, 0.85, 0.8);
    });

    // Calm horizontal flat closed/half-closed eyes (ー ー) for aloof cat emotes — NEVER smiling!
    this.flatClosedEyesGroup = new THREE.Group();
    this.flatClosedEyesGroup.visible = false;
    this.headGroup.add(this.flatClosedEyesGroup);
    const flatEyeGeo = new THREE.BoxGeometry(0.030, 0.0052, 0.006);
    [-1, 1].forEach((side) => {
      addPart(this.flatClosedEyesGroup, flatEyeGeo, eyeMat, side * 0.042, 0.012, 0.086, 0, side * 0.20, 0);
    });

    // Cute open pink mouth mesh under white muzzle (scaled smoothly during 17s yawn)
    this.yawnMouthGroup = new THREE.Group();
    this.yawnMouthGroup.position.set(0, -0.026, 0.086);
    this.yawnMouthGroup.visible = false;
    this.yawnMouthGroup.scale.set(0.01, 0.01, 0.01);
    this.headGroup.add(this.yawnMouthGroup);
    addPart(this.yawnMouthGroup, new THREE.SphereGeometry(0.026, 10, 8), mkFurMat(0xe56b7f, 0.22), 0, 0, 0, 0, 0, 0, 0.88, 1.15, 0.46);
    addPart(this.yawnMouthGroup, new THREE.SphereGeometry(0.018, 8, 6), mkFurMat(0x8e2c3e, 0.14), 0, -0.002, 0.005, 0, 0, 0, 0.82, 1.02, 0.40);

    // Alert pointed triangular ears (ginger outer + soft pink inner)
    const earOuterGeo = new THREE.ConeGeometry(0.040, 0.086, 4);
    const earInnerGeo = new THREE.ConeGeometry(0.025, 0.056, 4);
    this.earPivots = [];
    [-1, 1].forEach((side) => {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * 0.056, 0.076, 0.006);
      earPivot.rotation.set(0.10, 0, -side * 0.28);
      earPivot.userData.side = side;
      this.headGroup.add(earPivot);
      this.earPivots.push(earPivot);
      addPart(earPivot, earOuterGeo, gingerMat, 0, 0.030, 0, 0, Math.PI / 4, 0, 0.95, 1.0, 0.56);
      addPart(earPivot, earInnerGeo, earInnerMat, 0, 0.024, 0.011, 0, Math.PI / 4, 0, 0.92, 0.96, 0.45);
    });
    this.yawnActive = false;
    this.yawnTimer = 0;
    this.yawnDuration = 2.75;
    this.dozing = false;
    this.groundSitActive = false;
    // Aloof cat emotes ('groom' | 'loaf' | 'stretch' | 'scratch' | null)
    this.emoteType = null;
    this.emoteTimer = 0;
    this.emoteHolding = false;
    // Pattern C high-perch Ammonite curled-up deep sleep ('none' | 'curling' | 'curled' | 'waking')
    this.curlState = 'none';
    this.curlTimer = 0;

    // 5) 4 Articulated Legs with Crisp White Socks (bottom of paws at exact local -0.142 -> world Y = 0.000)
    const upperLegGeo = new THREE.CylinderGeometry(0.024, 0.020, 0.092, 8);
    const sockGeo = new THREE.CylinderGeometry(0.020, 0.019, 0.040, 8);
    const pawGeo = new THREE.SphereGeometry(0.023, 8, 6);
    const haunchGeo = new THREE.SphereGeometry(0.046, 10, 8);

    const buildLeg = (x, z, isRear) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, -0.033, z); // World Y = 0.175 - 0.033 = 0.142
      this.bodyGroup.add(pivot);
      if (isRear) {
        addPart(pivot, haunchGeo, gingerMat, 0, -0.016, -0.010, 0, 0, 0, 0.78, 1.05, 1.12);
      }
      addPart(pivot, upperLegGeo, gingerMat, 0, -0.046, 0);
      addPart(pivot, sockGeo, whiteMat, 0, -0.110, 0);
      addPart(pivot, pawGeo, whiteMat, 0, -0.127, 0.010, 0, 0, 0, 1.02, 0.65, 1.32);
      return pivot;
    };

    this.legs = {
      fl: buildLeg( 0.056,  0.124, false),
      fr: buildLeg(-0.056,  0.124, false),
      bl: buildLeg( 0.060, -0.124, true),
      br: buildLeg(-0.060, -0.124, true)
    };

    // 6) Gracefully Curved Upright Tail with Crisp White Tip (signature silhouette from rear chase view!)
    this.tailBase = new THREE.Group();
    this.tailBase.position.set(0, 0.034, -0.184);
    this.bodyGroup.add(this.tailBase);

    // Lower tail curve (angles smoothly back & up)
    addPart(this.tailBase, new THREE.CylinderGeometry(0.020, 0.024, 0.088, 8), gingerMat, 0, 0.024, -0.034, -0.96, 0, 0);
    addPart(this.tailBase, new THREE.CylinderGeometry(0.018, 0.020, 0.084, 8), stripeMat, 0, 0.078, -0.072, -0.44, 0, 0);

    // Upper tail segment (nested pivot for soft fluid secondary swish)
    this.tailMid = new THREE.Group();
    this.tailMid.position.set(0, 0.114, -0.088);
    this.tailBase.add(this.tailMid);
    addPart(this.tailMid, new THREE.CylinderGeometry(0.016, 0.018, 0.084, 8), gingerMat, 0, 0.040, -0.008, -0.16, 0, 0);
    addPart(this.tailMid, new THREE.CylinderGeometry(0.014, 0.016, 0.064, 8), whiteMat, 0, 0.104,  0.008,  0.42, 0, 0);
    addPart(this.tailMid, new THREE.SphereGeometry(0.0155, 8, 6), whiteMat, 0, 0.132, 0.022);

    // 7) Pastel Paw-Print Parachute (肉球パラシュート) — hidden until deployed during high-altitude glides
    this.parachuteGroup = new THREE.Group();
    this.parachuteGroup.name = 'CatPawParachute';
    this.parachuteGroup.position.set(0, 0.082, -0.01);
    this.parachuteGroup.visible = false;
    this.parachuteGroup.scale.set(0.1, 0.1, 0.1);
    this.bodyGroup.add(this.parachuteGroup);

    const canopyTex = getParachuteCanopyTexture();
    const canopyMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      map: canopyTex,
      emissive: 0xffffff,
      emissiveMap: canopyTex,
      emissiveIntensity: 0.24,
      side: THREE.DoubleSide,
      fog: true
    });
    const canopyGeo = new THREE.SphereGeometry(0.46, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.52);
    addPart(this.parachuteGroup, canopyGeo, canopyMat, 0, 0.62, 0, 0, 0, 0, 1.0, 0.86, 1.0);
    // Cute pastel coral-pink apex button finial
    addPart(this.parachuteGroup, new THREE.SphereGeometry(0.032, 8, 6), mkFurMat(0xf48c8c, 0.20), 0, 1.02, 0);

    // 4 lightweight suspension lines (single LineSegments draw call) from canopy rim to cat back harness
    const rimR = 0.459 * 0.7071;
    const rimY = 0.595;
    const lineVerts = new Float32Array([
       0.036, 0.0,  0.038,   rimR, rimY,  rimR,
      -0.036, 0.0,  0.038,  -rimR, rimY,  rimR,
       0.036, 0.0, -0.038,   rimR, rimY, -rimR,
      -0.036, 0.0, -0.038,  -rimR, rimY, -rimR
    ]);
    const linesGeo = new THREE.BufferGeometry();
    linesGeo.setAttribute('position', new THREE.BufferAttribute(lineVerts, 3));
    const linesMat = new THREE.LineBasicMaterial({ color: 0xeae4dc, fog: true });
    const linesMesh = new THREE.LineSegments(linesGeo, linesMat);
    linesMesh.castShadow = false;
    linesMesh.receiveShadow = false;
    this.parachuteGroup.add(linesMesh);

    this.parachuteTargetOpen = false;
    this.parachuteAnim = 0;
    this.parachuteSwayTime = 0;

    this.walkPhase = 0;
    this.stride = 0;
    this.dashBlend = 0;
    this._lastStepHalfCycle = 0;
    this._legBaseY = -0.033;
    this._idlePoseApplied = true;
    this.perchIdleTimer = 0;
    this.sitProgress = 0;
    this._sittingOnPerch = false;

    // 7/7 Star Hunt celebration (Maneki-Neko beckoning sit + smiling ^ ^ eyes)
    this.celebrating = false;
    this.celebrateTimer = 0;
    this.celebrateWaveDuration = 2.85;
    this._celebrateHoldApplied = false;
  }

  setParachuteOpen(open) {
    const next = !!open;
    if (this.parachuteTargetOpen === next) return;
    this.parachuteTargetOpen = next;
    if (next) {
      this.parachuteGroup.visible = true;
      if (this.parachuteAnim < 0.05) this.parachuteAnim = 0.05;
      this.parachuteSwayTime = 0;
    }
  }

  resetParachuteImmediate() {
    this.parachuteTargetOpen = false;
    this.parachuteAnim = 0;
    this.parachuteSwayTime = 0;
    if (this.parachuteGroup) {
      this.parachuteGroup.visible = false;
      this.parachuteGroup.scale.set(0.1, 0.1, 0.1);
    }
  }

  isParachuteAnimating() {
    return (this.parachuteTargetOpen && this.parachuteAnim < 1) || (!this.parachuteTargetOpen && this.parachuteAnim > 0);
  }

  _updateParachuteVisual(safeDelta) {
    if (!this.parachuteGroup) return;
    if (this.parachuteTargetOpen) {
      if (this.parachuteAnim < 1) {
        this.parachuteAnim = Math.min(1, this.parachuteAnim + safeDelta / 0.16);
      }
      const t = this.parachuteAnim;
      let sc;
      if (t < 0.72) {
        const u = t / 0.72;
        const easeOut = 1 - Math.pow(1 - u, 3);
        sc = 0.10 + (1.08 - 0.10) * easeOut;
      } else {
        const u = (t - 0.72) / 0.28;
        sc = 1.08 + (1.00 - 1.08) * u;
      }
      this.parachuteGroup.visible = true;
      this.parachuteGroup.scale.set(sc, sc, sc);
    } else if (this.parachuteAnim > 0) {
      this.parachuteAnim = Math.max(0, this.parachuteAnim - safeDelta / 0.11);
      const sc = 0.10 + 0.90 * (this.parachuteAnim * this.parachuteAnim);
      this.parachuteGroup.scale.set(sc, sc, sc);
      if (this.parachuteAnim <= 0.001) {
        this.parachuteAnim = 0;
        this.parachuteGroup.visible = false;
      }
    }
  }

  setHappyEyes(happy) {
    const h = !!happy;
    if (this.normalEyesGroup) this.normalEyesGroup.visible = !h;
    if (this.happyEyesGroup) this.happyEyesGroup.visible = h;
    if (this.closedEyesGroup) this.closedEyesGroup.visible = false;
    if (this.flatClosedEyesGroup) this.flatClosedEyesGroup.visible = false;
  }

  setClosedEyes(closed) {
    const c = !!closed;
    if (this.normalEyesGroup) this.normalEyesGroup.visible = !c;
    if (this.happyEyesGroup) this.happyEyesGroup.visible = false;
    if (this.closedEyesGroup) this.closedEyesGroup.visible = c;
    if (this.flatClosedEyesGroup) this.flatClosedEyesGroup.visible = false;
  }

  setFlatEyes(flat) {
    const f = !!flat;
    if (this.normalEyesGroup) this.normalEyesGroup.visible = !f;
    if (this.happyEyesGroup) this.happyEyesGroup.visible = false;
    if (this.closedEyesGroup) this.closedEyesGroup.visible = false;
    if (this.flatClosedEyesGroup) this.flatClosedEyesGroup.visible = f;
  }

  startEmote(type) {
    this.stopYawnAndDoze();
    this.emoteType = type;
    this.emoteTimer = 0;
    this.emoteHolding = false;
    this._idlePoseApplied = false;
    this.stride = 0;
    this.dashBlend = 0;
  }

  stopEmote() {
    if (!this.emoteType) return;
    this.emoteType = null;
    this.emoteTimer = 0;
    this.emoteHolding = false;
    this._resetEarsAndMouth();
    if (!this.celebrating) this.setFlatEyes(false);
    this.legs.fl.rotation.set(0, 0, 0);
    this.legs.fr.rotation.set(0, 0, 0);
    this.legs.bl.rotation.set(0, 0, 0);
    this.legs.br.rotation.set(0, 0, 0);
    this.bodyGroup.scale.set(1, 1, 1);
    this.bodyGroup.position.y = this.baseBodyY;
    this.bodyGroup.rotation.set(0, 0, 0);
    this.headGroup.position.set(0, 0.086, 0.186);
    this.headGroup.rotation.set(0, 0, 0);
    this._idlePoseApplied = false;
  }

  isEmoteAnimating() {
    return !!this.emoteType && !this.emoteHolding;
  }

  _resetEarsAndMouth() {
    if (this.yawnMouthGroup) {
      this.yawnMouthGroup.visible = false;
      this.yawnMouthGroup.scale.set(0.01, 0.01, 0.01);
    }
    if (this.earPivots) {
      for (let i = 0; i < this.earPivots.length; i++) {
        const ep = this.earPivots[i];
        ep.rotation.set(0.10, 0, -ep.userData.side * 0.28);
      }
    }
  }

  startGroundSit() {
    this.groundSitActive = true;
    this._sittingOnPerch = true;
    this.perchIdleTimer = 0.80; // begin smooth 0.36s sit transition right away
    this._idlePoseApplied = false;
  }

  startYawn() {
    this.groundSitActive = true;
    this.sitProgress = 1.0;
    this.yawnActive = true;
    this.yawnTimer = 0;
    this.dozing = false;
    this._idlePoseApplied = false;
    this.setClosedEyes(true);
  }

  startCurlSleep() {
    this.stopEmote();
    this.yawnActive = false;
    this.dozing = false;
    this.groundSitActive = false;
    this.curlState = 'curling';
    this.curlTimer = 0;
    this._idlePoseApplied = false;
    this.setFlatEyes(true);
  }

  startCurlWake() {
    if (this.curlState === 'none') return;
    this.curlState = 'waking';
    this.curlTimer = 0;
    this._idlePoseApplied = false;
  }

  stopCurlImmediate() {
    if (this.curlState === 'none') return;
    this.curlState = 'none';
    this.curlTimer = 0;
    this._resetEarsAndMouth();
    if (!this.celebrating) this.setFlatEyes(false);
    this.bodyGroup.scale.set(1, 1, 1);
    this.bodyGroup.position.y = this.baseBodyY;
    this.bodyGroup.rotation.set(0, 0, 0);
    this.headGroup.position.set(0, 0.086, 0.186);
    this.headGroup.rotation.set(0, 0, 0);
    this.legs.fl.rotation.set(0, 0, 0);
    this.legs.fr.rotation.set(0, 0, 0);
    this.legs.bl.rotation.set(0, 0, 0);
    this.legs.br.rotation.set(0, 0, 0);
    this._idlePoseApplied = false;
  }

  stopYawnAndDoze() {
    const wasActive = this.yawnActive || this.dozing || this.groundSitActive || this.curlState !== 'none';
    this.yawnActive = false;
    this.yawnTimer = 0;
    this.dozing = false;
    this.groundSitActive = false;
    this.stopCurlImmediate();
    this._resetEarsAndMouth();
    if (!this.celebrating) this.setClosedEyes(false);
    if (wasActive) this._idlePoseApplied = false;
  }

  startCelebration() {
    this.celebrating = true;
    this.celebrateTimer = 0;
    this._celebrateHoldApplied = false;
    this._idlePoseApplied = false;
    this.perchIdleTimer = 0;
    this.sitProgress = 0;
    this._sittingOnPerch = false;
    this.stride = 0;
    this.setHappyEyes(true);
  }

  stopCelebration() {
    if (!this.celebrating) return;
    this.celebrating = false;
    this.celebrateTimer = 0;
    this._celebrateHoldApplied = false;
    this.setHappyEyes(false);
    this.legs.fr.rotation.set(0, 0, 0);
    this.legs.fl.rotation.set(0, 0, 0);
    this.legs.bl.rotation.set(0, 0, 0);
    this.legs.br.rotation.set(0, 0, 0);
    this.bodyGroup.scale.set(1, 1, 1);
    this.bodyGroup.position.y = this.baseBodyY;
    this.bodyGroup.rotation.set(0, 0, 0);
    this.headGroup.position.set(0, 0.086, 0.186);
    this.headGroup.rotation.set(0, 0, 0);
    this._idlePoseApplied = false;
  }

  isBusySitting() {
    if (this.celebrating) {
      return this.celebrateTimer < this.celebrateWaveDuration + 0.35 || !this._celebrateHoldApplied;
    }
    if (this.yawnActive || this.isEmoteAnimating() || this.curlState === 'curling' || this.curlState === 'waking') return true;
    return this._sittingOnPerch && (this.perchIdleTimer < 0.80 || this.sitProgress < 0.999);
  }

  setShadowOffset(groundDeltaY) {
    const clampedDelta = Math.min(0, groundDeltaY);
    this.contactShadow.position.y = clampedDelta + 0.014;
    const h = Math.max(0, -clampedDelta);
    // Gradual shrink & soften across full 0m..16m rooftop glide range so landing spot stays easy to aim
    const sc = Math.max(0.46, 1.0 - Math.min(h, 16.0) * 0.034);
    this.contactShadow.scale.set(0.84 * sc, 1.0, 1.38 * sc);
    this.contactShadow.material.opacity = Math.max(0.24, 0.86 - Math.min(h, 16.0) * 0.039);
  }

  updatePose(dt, speedRatio, {
    grounded = true,
    vy = 0,
    landSquash = 0,
    onHighPerch = false,
    parachuting = false,
    skydiving = false,
    ridingBalloon = false,
    dashing = false,
    onFootstep = null
  } = {}) {
    const targetStride = grounded ? Math.min(1, Math.max(0, speedRatio)) : 0;
    const targetDash = (grounded && dashing && targetStride > 0.15) ? 1 : 0;
    const safeDelta = Math.min(Math.max(dt, 0), 0.1);

    // Always advance snappy parachute pop-open / fold-close spring animation (halts completely at 0 or 1!)
    this._updateParachuteVisual(safeDelta);

    // Reset any per-leg vertical swing lifts unless actively trotting/dashing below
    this.legs.fl.position.y = this._legBaseY;
    this.legs.fr.position.y = this._legBaseY;
    this.legs.bl.position.y = this._legBaseY;
    this.legs.br.position.y = this._legBaseY;

    // 0) 7/7 Star Hunt Complete Reward: Upright Sit + Smiling Eyes (^ ^) + Maneki-Neko Beckoning Paw!
    if (this.celebrating && grounded) {
      this.dashBlend = 0;
      const waveEnd = this.celebrateWaveDuration;
      const settleEnd = waveEnd + 0.35;
      if (this.celebrateTimer >= settleEnd && this._celebrateHoldApplied) {
        return; // Hold cute smiling sit pose in zero-GPU Smart Idle for screenshots!
      }
      this.celebrateTimer += safeDelta;
      const t = this.celebrateTimer;
      const sitEase = Math.min(1, t / 0.28);
      const se = 1 - Math.pow(1 - sitEase, 3);

      // Smooth fade-out of waving motion after 2.85s into poised smiling upright sit
      const waveAmp = t <= waveEnd
        ? Math.min(1, t / 0.22)
        : Math.max(0, 1 - (t - waveEnd) / 0.35);

      this.bodyGroup.scale.set(1 + 0.04 * se, 1 - 0.03 * se, 1 - 0.04 * se);
      // baseBodyY -> 0.158 keeps planted front-left paw & tucked rear haunches flush >= 0.000
      this.bodyGroup.position.y = this.baseBodyY + (0.158 - this.baseBodyY) * se;
      this.bodyGroup.rotation.set(-0.56 * se, 0, 0.04 * Math.sin(t * 4.8) * waveAmp);

      // Head stays level & cheerful with cute rhythmic tilt
      this.headGroup.position.set(0, 0.086 + 0.012 * se, 0.186 - 0.012 * se);
      this.headGroup.rotation.set(0.46 * se, 0.08 * se, 0.12 * Math.sin(t * 4.8) * waveAmp + 0.05 * se);

      // Rear legs tucked neatly forward, left front paw planted steadily
      this.legs.bl.rotation.set(-0.96 * se, 0, 0);
      this.legs.br.rotation.set(-0.96 * se, 0, 0);
      this.legs.fl.rotation.set(0.50 * se, 0, 0.06 * se);

      // Right front white-socked paw raised near cheek, beckoning "ちょい、ちょい♪"!
      const beckonOsc = Math.sin(t * 10.5) * 0.44 * waveAmp;
      const restLift = -1.62 * se; // Even in held sit pose, keeps a cute subtle lucky-cat raised paw!
      const waveLift = -2.02 * se;
      const pawX = restLift + (waveLift - restLift) * waveAmp + beckonOsc;
      this.legs.fr.rotation.set(pawX, 0, -0.24 * se);

      // Happy tail pattering side-to-side during wave, then resting curled
      const tailWag = Math.sin(t * 11.5) * 0.46 * waveAmp;
      this.tailBase.rotation.set(-0.34 * se, tailWag + 0.32 * (1 - waveAmp) * se, 0.08 * se);
      this.tailMid.rotation.set(-0.14 * se, Math.sin(t * 11.5 - 0.6) * 0.36 * waveAmp + 0.28 * (1 - waveAmp) * se, 0);

      if (this.celebrateTimer >= settleEnd) {
        this._celebrateHoldApplied = true;
      }
      return;
    }

    // 0C) Pattern C High-Perch Ammonite Curled-Up Deep Sleep ('curling' -> static 'curled' -> sleepy 'waking')
    if (this.curlState !== 'none') {
      const applyCurlPose = (k, breath = 0) => {
        this.bodyGroup.position.y = this.baseBodyY - 0.082 * k + breath * 0.006;
        this.bodyGroup.scale.set(1 + 0.05 * k + breath * 0.02, 1 - 0.06 * k + breath * 0.03, 1 - 0.08 * k);
        this.bodyGroup.rotation.set(0.06 * k, 0.34 * k, 0.56 * k);
        this.headGroup.position.set(-0.045 * k, 0.086 - 0.042 * k, 0.186 - 0.058 * k);
        this.headGroup.rotation.set(0.32 * k, 0.68 * k, -0.34 * k);
        this.legs.fl.rotation.set(-1.35 * k, 0, -0.22 * k);
        this.legs.fr.rotation.set(-1.25 * k, 0,  0.26 * k);
        this.legs.bl.rotation.set( 1.28 * k, 0, -0.22 * k);
        this.legs.br.rotation.set( 1.18 * k, 0,  0.22 * k);
        this.tailBase.rotation.set(-0.32 * k, 1.12 * k, 0.28 * k);
        this.tailMid.rotation.set(-0.18 * k, 0.98 * k, 0.16 * k);
      };

      if (this.curlState === 'curling') {
        this.curlTimer += safeDelta;
        const k = smoothstep(0, 1.35, this.curlTimer);
        // One gentle deep sleeping breath (1.35s..2.05s) before freezing into 0% GPU Smart Idle
        const breath = this.curlTimer > 1.35
          ? Math.sin(((this.curlTimer - 1.35) / 0.70) * Math.PI)
          : 0;
        this.setFlatEyes(true);
        applyCurlPose(k, breath);
        if (this.curlTimer >= 2.05) {
          this.curlState = 'curled';
          this._idlePoseApplied = true;
          applyCurlPose(1, 0);
        }
        return;
      }

      if (this.curlState === 'curled') {
        if (!this._idlePoseApplied) {
          this.setFlatEyes(true);
          applyCurlPose(1, 0);
          this._idlePoseApplied = true;
        }
        return;
      }

      if (this.curlState === 'waking') {
        this.curlTimer += safeDelta;
        const wakeDur = 0.70;
        const k = 1 - smoothstep(0, wakeDur, this.curlTimer);
        this.setFlatEyes(this.curlTimer < 0.28);
        applyCurlPose(k, 0);
        if (this.curlTimer >= wakeDur) {
          this.stopCurlImmediate();
        }
        return;
      }
    }

    // 0E) Capricious Aloof Cat Emotes (groom / loaf / stretch / scratch — zero smiling eyes!)
    if (this.emoteType) {
      this.bodyGroup.scale.set(1, 1, 1);
      const et = this.emoteType;

      if (et === 'loaf') {
        if (!this.emoteHolding) {
          this.emoteTimer += safeDelta;
          const k = smoothstep(0, 0.80, this.emoteTimer);
          this.setFlatEyes(k > 0.35);
          // Tuck all 4 paws tightly beneath chest/belly into a cozy rectangular bread loaf
          this.bodyGroup.position.y = this.baseBodyY - 0.068 * k;
          this.bodyGroup.rotation.set(-0.04 * k, 0, 0);
          this.headGroup.position.set(0, 0.086 - 0.016 * k, 0.186 - 0.012 * k);
          this.headGroup.rotation.set(0.08 * k, 0, 0);
          this.legs.fl.rotation.set(-1.38 * k, 0, -0.18 * k);
          this.legs.fr.rotation.set(-1.38 * k, 0,  0.18 * k);
          this.legs.bl.rotation.set( 1.24 * k, 0, -0.14 * k);
          this.legs.br.rotation.set( 1.24 * k, 0,  0.14 * k);
          this.tailBase.rotation.set(-0.36 * k, 0.72 * k, 0.12 * k);
          this.tailMid.rotation.set(-0.14 * k, 0.54 * k, 0);
          if (this.emoteTimer >= 0.80) {
            this.emoteHolding = true; // halts rAF -> 0% GPU Smart Idle for screenshot!
            this._idlePoseApplied = true;
          }
        }
        return;
      }

      this.emoteTimer += safeDelta;
      const t = this.emoteTimer;

      if (et === 'groom') {
        // 3.2s unhurried face/ear grooming (oblique sit, flat closed eyes ー ー, 3 lick->brush cycles)
        const dur = 3.20;
        const sitIn = smoothstep(0, 0.35, t);
        const endOut = 1 - smoothstep(dur - 0.38, dur, t);
        const act = sitIn * endOut;
        this.setFlatEyes(act > 0.30);
        // 3 cycles over 0.35..2.82s
        const cycT = Math.max(0, t - 0.35);
        const phase = (cycT / 0.82) * Math.PI * 2;
        const stroke = Math.sin(phase); // -1 = lick paw, +1 = brush cheek/ear
        const lift = 0.5 + 0.5 * stroke;

        this.bodyGroup.position.y = this.baseBodyY - 0.046 * sitIn;
        this.bodyGroup.rotation.set(-0.28 * sitIn, 0.12 * act, 0);
        this.headGroup.position.set(-0.012 * act, 0.084, 0.180);
        this.headGroup.rotation.set(
          (0.24 - lift * 0.20) * act,
          (0.18 + stroke * 0.14) * act,
          (-0.24 - stroke * 0.10) * act
        );
        // Raise right front paw (fr) to lick & rub cheek/ear; left paw stays grounded
        this.legs.fr.rotation.set((-1.55 - lift * 0.62) * act, 0.20 * act, (0.36 + stroke * 0.14) * act);
        this.legs.fl.rotation.set(0.32 * sitIn, 0, 0);
        this.legs.bl.rotation.set(-0.88 * sitIn, 0, 0);
        this.legs.br.rotation.set(-0.88 * sitIn, 0, 0);
        this.tailBase.rotation.set(-0.30 * sitIn, 0.42 * sitIn + Math.sin(t * 2.2) * 0.08 * act, 0.08 * sitIn);
        this.tailMid.rotation.set(-0.14 * sitIn, 0.34 * sitIn, 0);

        if (t >= dur) {
          this.emoteType = null;
          this.emoteTimer = 0;
          this.setFlatEyes(false);
          this.groundSitActive = true;
          this.sitProgress = 1.0;
          this._idlePoseApplied = false;
        }
        return;
      }

      if (et === 'stretch') {
        // 3.0s yoga cat forward stretch: front paws reach far ahead, chest low, hips & straight tail high!
        const dur = 3.00;
        const st = t < 0.75
          ? smoothstep(0, 0.75, t)
          : (t < 1.95 ? 1.0 : 1.0 - smoothstep(1.95, dur, t));
        this.setFlatEyes(st > 0.35);

        this.bodyGroup.position.y = this.baseBodyY - 0.036 * st;
        this.bodyGroup.rotation.set(0.46 * st, 0, 0);
        this.headGroup.position.set(0, 0.086 - 0.024 * st, 0.186 + 0.024 * st);
        this.headGroup.rotation.set(-0.34 * st, 0, 0);
        // Front legs extended forward along ground; hind legs braced upright
        this.legs.fl.rotation.set(-1.18 * st, 0,  0.08 * st);
        this.legs.fr.rotation.set(-1.18 * st, 0, -0.08 * st);
        this.legs.bl.rotation.set(-0.38 * st, 0, 0);
        this.legs.br.rotation.set(-0.38 * st, 0, 0);
        // Tail stretched high & straight with subtle shiver at peak
        const shiver = (t > 0.75 && t < 1.95) ? Math.sin(t * 22.0) * 0.04 : 0;
        this.tailBase.rotation.set(-0.56 * st, shiver, 0);
        this.tailMid.rotation.set(-0.22 * st, shiver * 1.2, 0);

        if (t >= dur) {
          this.stopEmote();
        }
        return;
      }

      if (et === 'scratch') {
        // 2.8s hind-leg ear scratch ("タタタタタッ!") -> quick head shake ("ブルブルッ") -> deadpan normal eyes
        const dur = 2.80;
        const sitIn = smoothstep(0, 0.30, t);
        const scratchWin = (t >= 0.30 && t <= 1.75) ? (smoothstep(0.30, 0.48, t) * (1 - smoothstep(1.55, 1.75, t))) : 0;
        const shakeWin = (t >= 1.92 && t <= 2.42) ? (smoothstep(1.92, 2.00, t) * (1 - smoothstep(2.30, 2.42, t))) : 0;
        this.setFlatEyes(scratchWin > 0.35 || shakeWin > 0.25);

        this.bodyGroup.position.y = this.baseBodyY - 0.046 * sitIn;
        this.bodyGroup.rotation.set(-0.24 * sitIn, 0, 0.14 * scratchWin);
        this.headGroup.position.set(0.016 * scratchWin, 0.084, 0.182);
        const rapidShake = Math.sin((t - 1.92) * 44.0) * 0.38 * shakeWin;
        this.headGroup.rotation.set(
          0.16 * scratchWin,
          rapidShake * 0.65 - 0.18 * scratchWin,
          0.42 * scratchWin + rapidShake
        );
        // Left hind leg (bl) lifts up to ear & rapidly scratches at ~14Hz
        const kick = Math.sin(t * 44.0) * 0.28 * scratchWin;
        this.legs.bl.rotation.set((-2.05 + kick) * scratchWin + (-0.82) * sitIn * (1 - scratchWin), 0, 0.26 * scratchWin);
        this.legs.br.rotation.set(-0.86 * sitIn, 0, 0);
        this.legs.fl.rotation.set(0.28 * sitIn, 0, 0);
        this.legs.fr.rotation.set(0.28 * sitIn, 0, 0);
        this.tailBase.rotation.set(-0.30 * sitIn, 0.32 * sitIn, 0);
        this.tailMid.rotation.set(-0.14 * sitIn, 0.26 * sitIn, 0);

        if (t >= dur) {
          this.emoteType = null;
          this.emoteTimer = 0;
          this.setFlatEyes(false);
          this.groundSitActive = true;
          this.sitProgress = 1.0;
          this._idlePoseApplied = false;
        }
        return;
      }
    }

    // 0A) 17s Idle Easter Egg: Big Stretch & Yawn -> Cozy Dozing Sit (halts cleanly for Smart Idle!)
    if (this.yawnActive || this.dozing) {
      this.bodyGroup.scale.set(1, 1, 1);
      if (this.yawnActive) {
        this.yawnTimer += safeDelta;
        const t = this.yawnTimer;
        const dur = this.yawnDuration;
        const stretch = t < 0.65
          ? smoothstep(0, 0.65, t)
          : (t < 1.95 ? 1.0 : 1.0 - smoothstep(1.95, dur, t));
        const mouthOpen = t < 0.45
          ? 0
          : (t < 0.95 ? smoothstep(0.45, 0.95, t) : (t < 1.75 ? 1.0 : 1.0 - smoothstep(1.75, 2.45, t)));

        this.setClosedEyes(true);
        this.bodyGroup.position.y = this.baseBodyY - 0.042 + stretch * 0.030;
        this.bodyGroup.rotation.set(-0.26 - stretch * 0.14, 0, 0);
        this.headGroup.position.set(0, 0.088 + stretch * 0.020, 0.184 - stretch * 0.014);
        this.headGroup.rotation.set(0.18 - stretch * 0.46, 0, Math.sin(t * 2.2) * 0.04 * stretch);

        if (this.earPivots) {
          for (let i = 0; i < this.earPivots.length; i++) {
            const ep = this.earPivots[i];
            ep.rotation.set(0.10 - stretch * 0.12, 0, -ep.userData.side * (0.28 + stretch * 0.44));
          }
        }
        if (this.yawnMouthGroup) {
          if (mouthOpen > 0.02) {
            this.yawnMouthGroup.visible = true;
            const ms = 0.20 + mouthOpen * 0.95;
            this.yawnMouthGroup.scale.set(ms * 0.92, ms * 1.08, ms);
          } else {
            this.yawnMouthGroup.visible = false;
          }
        }
        this.legs.fl.rotation.set(0.32 - stretch * 0.10, 0, 0);
        this.legs.fr.rotation.set(0.32 - stretch * 0.10, 0, 0);
        this.legs.bl.rotation.set(-0.88, 0, 0);
        this.legs.br.rotation.set(-0.88, 0, 0);
        const wag = Math.sin(t * 4.2) * 0.34 * stretch;
        this.tailBase.rotation.set(-0.28, wag + 0.16, 0);
        this.tailMid.rotation.set(-0.14, Math.sin(t * 4.2 - 0.7) * 0.32 * stretch + 0.22, 0);

        if (this.yawnTimer >= dur) {
          this.yawnActive = false;
          this.dozing = true;
          this._resetEarsAndMouth();
          this.setClosedEyes(true);
        }
        return;
      }

      if (!this._idlePoseApplied) {
        this._resetEarsAndMouth();
        this.setClosedEyes(true);
        this.bodyGroup.position.y = this.baseBodyY - 0.056;
        this.bodyGroup.rotation.set(-0.08, 0, 0);
        this.headGroup.position.set(0, 0.074, 0.184);
        this.headGroup.rotation.set(0.16, 0, 0.06);
        this.legs.fl.rotation.set(-1.12, 0, 0);
        this.legs.fr.rotation.set(-1.12, 0, 0);
        this.legs.bl.rotation.set(1.06, 0, 0);
        this.legs.br.rotation.set(1.06, 0, 0);
        this.tailBase.rotation.set(-0.34, 0.56, 0.10);
        this.tailMid.rotation.set(-0.16, 0.44, 0);
        this._idlePoseApplied = true;
      }
      return;
    }

    // 0B) Riding Paw Hot-Air Balloon gondola: excited standing peek with gentle tail wag
    if (ridingBalloon) {
      this._idlePoseApplied = false;
      this.perchIdleTimer = 0;
      this.sitProgress = 0;
      this._sittingOnPerch = false;
      this.stride = 0;
      this.dashBlend = 0;
      this.bodyGroup.scale.set(1, 1, 1);
      this.parachuteSwayTime += safeDelta;
      const t = this.parachuteSwayTime;
      this.bodyGroup.position.y = this.baseBodyY + Math.sin(t * 3.0) * 0.008;
      this.bodyGroup.rotation.set(-0.08, 0, Math.sin(t * 1.9) * 0.03);
      this.headGroup.position.set(0, 0.088, 0.188);
      this.headGroup.rotation.set(0.14, Math.sin(t * 1.3) * 0.14, 0);
      this.legs.fl.rotation.set(-0.12, 0, 0);
      this.legs.fr.rotation.set(-0.12, 0, 0);
      this.legs.bl.rotation.set(0.06, 0, 0);
      this.legs.br.rotation.set(0.06, 0, 0);
      this.tailBase.rotation.set(-0.18, Math.sin(t * 4.4) * 0.34, 0);
      this.tailMid.rotation.set(-0.10, Math.sin(t * 4.4 - 0.6) * 0.28, 0);
      return;
    }

    // 1) Airborne pose: Paw-Print Parachute Glide, Spread-Eagle Skydive, OR Feline Leap / Freefall
    if (!grounded) {
      this._idlePoseApplied = false;
      this.perchIdleTimer = 0;
      this.sitProgress = 0;
      this._sittingOnPerch = false;
      this.stride = 0;
      this.dashBlend = 0;
      this._lastStepHalfCycle = Math.floor(this.walkPhase / Math.PI);
      this.bodyGroup.scale.set(1, 1, 1);
      this.headGroup.position.set(0, 0.086, 0.186);

      if (parachuting) {
        // Gentle wind-borne pendulum sway + cute dangling paws & relaxed swaying tail!
        this.parachuteSwayTime += safeDelta;
        const t = this.parachuteSwayTime;
        const swayRoll = Math.sin(t * 2.55) * 0.115;
        const swayPitch = 0.055 + Math.sin(t * 1.85) * 0.032;
        const pawWave = Math.sin(t * 3.1) * 0.085;

        this.bodyGroup.position.y = this.baseBodyY + Math.sin(t * 2.55) * 0.008;
        this.bodyGroup.rotation.set(swayPitch, 0, swayRoll);
        this.headGroup.rotation.set(0.06, swayRoll * 0.42, -swayRoll * 0.32);

        this.legs.fl.rotation.set(0.16 + pawWave, 0,  0.09);
        this.legs.fr.rotation.set(0.16 - pawWave, 0, -0.09);
        this.legs.bl.rotation.set(0.22 - pawWave, 0,  0.07);
        this.legs.br.rotation.set(0.22 + pawWave, 0, -0.07);

        this.tailBase.rotation.set(0.26, Math.sin(t * 2.55 - 0.55) * 0.28, 0);
        this.tailMid.rotation.set(0.14, Math.sin(t * 2.55 - 1.15) * 0.24, 0);
        return;
      }

      if (skydiving) {
        // Cute spread-eagle skydive pose (all 4 paws splayed gently outward, nose tilted slightly down)
        this.parachuteSwayTime += safeDelta;
        const t = this.parachuteSwayTime;
        const flutter = Math.sin(t * 14.0) * 0.06;
        this.bodyGroup.position.y = this.baseBodyY;
        this.bodyGroup.rotation.set(0.28 + Math.sin(t * 5.0) * 0.03, 0, Math.sin(t * 3.6) * 0.06);
        this.headGroup.rotation.set(-0.22, 0, 0);
        this.legs.fl.rotation.set(-0.52 + flutter, 0,  0.42);
        this.legs.fr.rotation.set(-0.52 - flutter, 0, -0.42);
        this.legs.bl.rotation.set( 0.56 - flutter, 0,  0.38);
        this.legs.br.rotation.set( 0.56 + flutter, 0, -0.38);
        this.tailBase.rotation.set(0.42, Math.sin(t * 12.0) * 0.22, 0);
        this.tailMid.rotation.set(0.28, Math.sin(t * 12.0 - 0.6) * 0.20, 0);
        return;
      }

      this.legs.fr.rotation.z = 0;
      this.legs.fl.rotation.z = 0;
      this.legs.br.rotation.z = 0;
      this.legs.bl.rotation.z = 0;

      if (vy >= 0) {
        const up = Math.min(1, vy / 8.5);
        this.bodyGroup.position.y = this.baseBodyY + 0.014 * up;
        this.bodyGroup.rotation.set(-0.30 * up, 0, 0);
        this.headGroup.rotation.set(0.14 * up, 0, 0);
        this.legs.fl.rotation.x = -0.68 * up;
        this.legs.fr.rotation.x = -0.64 * up;
        this.legs.bl.rotation.x =  0.58 * up;
        this.legs.br.rotation.x =  0.54 * up;
        this.tailBase.rotation.set(-0.36 * up, 0, 0);
        this.tailMid.rotation.set(-0.22 * up, 0, 0);
      } else {
        const dn = Math.min(1, -vy / 10.5);
        this.bodyGroup.position.y = this.baseBodyY;
        this.bodyGroup.rotation.set(0.22 * dn, 0, 0);
        this.headGroup.rotation.set(-0.14 * dn, 0, 0);
        this.legs.fl.rotation.x = -0.34 * dn;
        this.legs.fr.rotation.x = -0.34 * dn;
        this.legs.bl.rotation.x = -0.18 * dn;
        this.legs.br.rotation.x = -0.18 * dn;
        this.tailBase.rotation.set(0.24 * dn, 0, 0);
        this.tailMid.rotation.set(0.18 * dn, 0, 0);
      }
      return;
    }

    // Ensure leg roll angles from gliding are cleared immediately upon landing
    this.legs.fl.rotation.z = 0;
    this.legs.fr.rotation.z = 0;
    this.legs.bl.rotation.z = 0;
    this.legs.br.rotation.z = 0;

    // 2) Zero per-frame idle work when fully settled (standing OR completed high-perch loaf sit)
    const shouldSit = (onHighPerch || this.groundSitActive) && targetStride === 0 && landSquash < 0.005;
    if (
      this.stride === 0 &&
      targetStride === 0 &&
      this.dashBlend < 0.005 &&
      landSquash < 0.005 &&
      this._idlePoseApplied &&
      (!shouldSit || this.sitProgress >= 0.999)
    ) {
      this._sittingOnPerch = shouldSit;
      return;
    }

    const strideAlpha = safeDelta > 0 ? (1 - Math.exp(-18.0 * safeDelta)) : 1;
    this.stride += (targetStride - this.stride) * strideAlpha;
    const dashAlpha = safeDelta > 0 ? (1 - Math.exp(-11.0 * safeDelta)) : 1;
    this.dashBlend += (targetDash - this.dashBlend) * dashAlpha;
    if (this.dashBlend < 0.005 && targetDash === 0) this.dashBlend = 0;

    if (this.stride > 0.008) {
      // Leisurely slow stroll (stride<0.5) -> peppy walk -> brisk gallop (dash)
      const phaseRate = this.stride < 0.50
        ? (4.2 + 8.5 * this.stride)
        : (9.2 + 4.8 * this.stride + 6.4 * this.dashBlend * this.stride);
      this.walkPhase += safeDelta * phaseRate;
      this._idlePoseApplied = false;
      this.perchIdleTimer = 0;
      this.sitProgress = 0;
      this._sittingOnPerch = false;

      // Sync cute "てちてち" paw footsteps precisely to alternating paw ground strikes
      const halfCycle = Math.floor(this.walkPhase / Math.PI);
      if (this.stride > 0.14 && halfCycle !== this._lastStepHalfCycle) {
        this._lastStepHalfCycle = halfCycle;
        if (typeof onFootstep === 'function') {
          onFootstep(this.dashBlend > 0.45);
        }
      }
    } else {
      this.stride = 0;
      this._idlePoseApplied = true;
      this._lastStepHalfCycle = Math.floor(this.walkPhase / Math.PI);
    }

    const s = this.stride;
    const d = this.dashBlend;
    const wp = this.walkPhase;

    if (s === 0) {
      // Touchdown squash cushion: splay legs slightly + vertical squash so paws stay 100% >= Y=0.000
      if (landSquash > 0.005) {
        this.perchIdleTimer = 0;
        this.sitProgress = 0;
        this._sittingOnPerch = false;
        this._idlePoseApplied = false;
        this.bodyGroup.position.y = this.baseBodyY - 0.014 * landSquash;
        this.bodyGroup.scale.set(1 + 0.06 * landSquash, 1 - 0.10 * landSquash, 1 + 0.04 * landSquash);
        this.bodyGroup.rotation.set(0.04 * landSquash, 0, 0);
        this.headGroup.position.y = 0.086;
        this.headGroup.rotation.set(-0.04 * landSquash, 0, 0);
        this.legs.fl.rotation.x = -0.34 * landSquash;
        this.legs.fr.rotation.x = -0.34 * landSquash;
        this.legs.bl.rotation.x =  0.34 * landSquash;
        this.legs.br.rotation.x =  0.34 * landSquash;
        this.tailBase.rotation.set(0.10 * landSquash, 0, 0);
        this.tailMid.rotation.set(0, 0, 0);
        return;
      }

      // High-perch cozy "Loaf Sit" (香箱座り) — y=0.132 keeps tucked paws & belly 100% above surface
      if (shouldSit) {
        this._sittingOnPerch = true;
        this.perchIdleTimer += safeDelta;
        if (this.perchIdleTimer >= 0.80) {
          this.sitProgress = Math.min(1, this.sitProgress + safeDelta / 0.36);
        }
        const t = this.sitProgress;
        const e = 1 - Math.pow(1 - t, 3);
        this.bodyGroup.position.y = this.baseBodyY + (0.132 - this.baseBodyY) * e;
        this.bodyGroup.scale.set(1 + 0.06 * e, 1 - 0.06 * e, 1 - 0.06 * e);
        this.bodyGroup.rotation.set(0.02 * e, 0, 0);
        this.headGroup.position.y = 0.086 - 0.012 * e;
        this.headGroup.rotation.set(0.07 * e, 0.10 * e, 0.04 * e);
        // Tuck front paws cleanly under chest & fold hind legs neatly alongside haunches
        this.legs.fl.rotation.x =  1.28 * e;
        this.legs.fr.rotation.x =  1.28 * e;
        this.legs.bl.rotation.x = -1.22 * e;
        this.legs.br.rotation.x = -1.22 * e;
        // Curl tail gently around side
        this.tailBase.rotation.set(-0.54 * e, 0.72 * e, 0.16 * e);
        this.tailMid.rotation.set(-0.18 * e, 0.58 * e, 0);
        return;
      }

      // Clean resting stance on regular ground/corridors: all 4 white paws planted flush >= Y=0.000
      this.perchIdleTimer = 0;
      this.sitProgress = 0;
      this._sittingOnPerch = false;
      this.bodyGroup.scale.set(1, 1, 1);
      this.bodyGroup.position.y = this.baseBodyY;
      this.bodyGroup.rotation.set(0, 0, 0);
      this.headGroup.position.y = 0.086;
      this.headGroup.rotation.set(0, 0, 0);
      this.legs.fl.rotation.x = 0;
      this.legs.fr.rotation.x = 0;
      this.legs.bl.rotation.x = 0;
      this.legs.br.rotation.x = 0;
      this.tailBase.rotation.set(0, 0, 0);
      this.tailMid.rotation.set(0, 0, 0);
      return;
    }

    // Diagonal quadruped trot (walk) -> energetic wider stride + forward lean + streaming tail (dash, zero particles!)
    this.bodyGroup.scale.set(1, 1, 1);
    this.headGroup.position.y = 0.086;
    const swingAmp = (0.54 + 0.24 * d) * s;
    const sinW = Math.sin(wp);
    const swing = sinW * swingAmp;
    this.legs.fr.rotation.x =  swing;
    this.legs.bl.rotation.x =  swing * 0.94;
    this.legs.fl.rotation.x = -swing;
    this.legs.br.rotation.x = -swing * 0.94;

    // Slight paw lift on swing phase so swinging toes clear every floor surface cleanly
    const liftA = Math.max(0, -sinW) * (0.012 + 0.008 * d) * s;
    const liftB = Math.max(0,  sinW) * (0.012 + 0.008 * d) * s;
    this.legs.fr.position.y = this._legBaseY + liftA;
    this.legs.bl.position.y = this._legBaseY + liftA;
    this.legs.fl.position.y = this._legBaseY + liftB;
    this.legs.br.position.y = this._legBaseY + liftB;

    // Dynamic stride clearance + cheerful bounce guarantees lowest paw vertex NEVER dips below floor Y!
    const dashLean = 0.105 * d * s;
    const clearanceLift = 0.008 * s + 0.016 * d * s;
    const bounce = Math.abs(sinW) * (0.016 + 0.010 * d) * s;
    this.bodyGroup.position.y = this.baseBodyY + clearanceLift + bounce;
    this.bodyGroup.rotation.set(
      dashLean + Math.cos(wp * 2) * (0.025 + 0.020 * d) * s,
      sinW * (0.032 + 0.014 * d) * s,
      sinW * (0.028 + 0.014 * d) * s
    );
    this.headGroup.rotation.set(
      -dashLean * 0.85 - Math.cos(wp * 2) * 0.022 * s,
      -sinW * 0.028 * s,
      -sinW * 0.020 * s
    );

    // Upright bouncy tail while walking -> streams gracefully diagonally backward when dashing!
    this.tailBase.rotation.set(
      -0.56 * d * s + Math.cos(wp) * (0.07 + 0.05 * d) * s,
      Math.sin(wp * 0.5) * (0.28 - 0.10 * d) * s,
      Math.sin(wp * 0.5) * 0.06 * s
    );
    this.tailMid.rotation.set(
      -0.28 * d * s,
      Math.sin(wp * 0.5 - 0.65) * (0.24 - 0.08 * d) * s,
      0
    );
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

  // 1) 京教ロード（Z >= 78.5、グラウンド東側以外）：車道アスファルト top=0.07（白線 top=0.09 は1Fスキャンで自動追従）、歩道 top=0.13
  if (z >= 78.5 && x >= -42.0) {
    const distFromCenter = Math.abs(x - (-30.4));
    if (distFromCenter <= 3.50) return 0.07;
    if (distFromCenter >= 3.80) return 0.13;
    return 0.07 + 0.06 * smoothstep(3.50, 3.80, distFromCenter);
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
  // 体育館入口ポーチ（X: 26.8..29.0, Z: -77.85..-73.0, 上面 Y=0.5）＋屋根付きスロープ（X: 29.0..34.6 で Y=0.5→0 の一定勾配）
  if (x >= 26.8 && x <= 29.0 && z >= -77.85 && z <= -73.0) {
    return 0.50;
  }
  if (x > 29.0 && x < 34.6 && z >= -75.05 && z <= -72.95) {
    return 0.50 * (34.6 - x) / 5.6;
  }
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
// 9B. 軽量3Dパルクール足場コライダー（AABB・円柱・天文台ドーム解析曲面／Raycaster完全不使用）
//     - 手すり・梁・ひさし・室外機・各階廊下・連絡棟屋上・特別教室棟屋上・天文台ドーム・本館4F屋上
// ============================================================================
const PARKOUR_PLATFORMS = [
  // --- 1F パルクール足場（ベンチ・室外機・設備囲い・庇・西側倉庫群） ---
  { id: 'pf-1f-east-bench',   xMin: 20.28, xMax: 20.96, zMin: -12.15, zMax: -8.05,  topY: 0.79, isHighPerch: true, loc: '生徒昇降口テラス', sub: '1F' },
  { id: 'pf-1f-east-box',     xMin: 20.20, xMax: 20.78, zMin: -13.05, zMax: -12.35, topY: 1.21, isHighPerch: true, loc: '生徒昇降口テラス', sub: '1F' },
  { id: 'pf-1f-east-ac',      xMin: 20.06, xMax: 21.08, zMin: 3.78,   zMax: 5.42,   topY: 1.58, isHighPerch: true, loc: '生徒昇降口 室外機', sub: '1F' },
  { id: 'pf-1f-east-canopy',  xMin: 19.95, xMax: 21.68, zMin: -15.20, zMax: 14.70,  topY: 3.53, isHighPerch: true, openSky: true, loc: '生徒昇降口 ひさし', sub: '1F上' },
  { id: 'pf-1f-west-encl-n',  xMin: 10.65, xMax: 12.02, zMin: -14.55, zMax: -9.85,  topY: 1.58, isHighPerch: true, loc: '中庭 設備囲い', sub: '1F' },
  { id: 'pf-1f-west-encl-s',  xMin: 10.65, xMax: 12.02, zMin: 9.65,   zMax: 14.15,  topY: 1.58, isHighPerch: true, loc: '中庭 設備囲い', sub: '1F' },
  { id: 'pf-1f-main-util',    xMin: -21.45, xMax: -16.95, zMin: 26.25, zMax: 27.65, topY: 1.60, isHighPerch: true, loc: '本館正面 設備囲い', sub: '1F' },
  { id: 'pf-1f-main-porch',   xMin: -44.2, xMax: -36.0, zMin: 25.40,  zMax: 28.80,  topY: 3.22, isHighPerch: true, openSky: true, loc: '本館正面玄関 ひさし', sub: '1F上' },
  { id: 'pf-1f-mc-canopy',    xMin: 43.2,  xMax: 49.8,  zMin: 19.50,  zMax: 22.40,  topY: 3.16, isHighPerch: true, openSky: true, loc: 'メディアC 南庇', sub: '1F上' },
  { id: 'pf-1f-mc-nw-roof',   xMin: 33.1,  xMax: 36.2,  zMin: 1.00,   zMax: 4.30,   topY: 3.86, isHighPerch: true, openSky: true, loc: 'メディアC 北西屋根', sub: '2F相当' },
  { id: 'pf-1f-west-sheds',   xMin: -63.5, xMax: -60.1, zMin: -25.0,  zMax: -3.85,  topY: 2.62, isHighPerch: true, openSky: true, loc: '西側倉庫 屋根', sub: '1F上' },
  { id: 'pf-1f-west-lockers', xMin: -45.1, xMax: -41.5, zMin: -24.7,  zMax: -0.95,  topY: 2.55, isHighPerch: true, openSky: true, loc: '西側ロッカー上', sub: '1F上' },

  // --- 2F 外廊下・渡り廊下・西テラス（全領域の床判定＋外廊下との隙間ゼロ接続） ---
  { id: 'pf-2f-main-w-terrace', xMin: -56.55, xMax: -46.25, zMin: 12.65, zMax: 25.70, topY: 4.04, isHighPerch: true, openSky: true, loc: '本館 2F 西テラス', sub: '2F' },
  { id: 'pf-2f-main-w',       xMin: -46.45, xMax: -37.1, zMin: 12.60, zMax: 14.55,  topY: 4.04, ceilingY: 7.12, wallSouth: 14.38, loc: '本館 2F 外廊下', sub: '2F' },
  { id: 'pf-2f-main-m',       xMin: -33.7,  xMax: 12.05, zMin: 12.60, zMax: 14.55,  topY: 4.04, ceilingY: 7.12, wallSouth: 14.38, loc: '本館 2F 外廊下', sub: '2F' },
  { id: 'pf-2f-main-e',       xMin: 19.95,  xMax: 27.60, zMin: 12.60, zMax: 14.55,  topY: 4.04, ceilingY: 7.12, wallSouth: 14.38, loc: '本館 2F 外廊下', sub: '2F' },
  { id: 'pf-2f-skybridge',    xMin: 27.40,  xMax: 36.00, zMin: 12.60, zMax: 14.55,  topY: 4.07, ceilingY: 7.12, wallEast: 35.75, loc: '2F 連絡渡り廊下', sub: '2F' },
  { id: 'pf-2f-west-bridge',  xMin: -37.25, xMax: -33.55, zMin: -15.05, zMax: 14.55, topY: 3.84, openSky: true, loc: '2F 西側渡り廊下', sub: '2F' },
  { id: 'pf-2f-spec-m',       xMin: -33.7,  xMax: 12.05, zMin: -15.05, zMax: -13.10, topY: 4.04, ceilingY: 7.12, wallNorth: -14.88, loc: '特別教室棟 2F 外廊下', sub: '2F' },
  { id: 'pf-2f-spec-e',       xMin: 19.95,  xMax: 34.45, zMin: -15.05, zMax: -13.10, topY: 4.04, ceilingY: 7.12, wallNorth: -14.88, loc: '特別教室棟 2F 外廊下', sub: '2F' },
  { id: 'pf-2f-mc-terrace',   xMin: 43.9,   xMax: 63.6,  zMin: -4.55, zMax: -1.40,  topY: 3.78, isHighPerch: true, openSky: true, loc: 'メディアC 2F テラス', sub: '2F' },

  // --- 2F 手すり・パラペット・門型フレーム梁（2F → 3F へのステップ） ---
  { id: 'pf-2f-rail-wt-n',    xMin: -56.40, xMax: -46.40, zMin: 12.56, zMax: 12.92, topY: 5.20, isHighPerch: true, isThinRail: true, openSky: true, loc: '本館 2F 西テラス 手すり', sub: '2F' },
  { id: 'pf-2f-rail-wt-w',    xMin: -56.50, xMax: -56.14, zMin: 12.68, zMax: 25.65, topY: 5.20, isHighPerch: true, isThinRail: true, openSky: true, loc: '本館 2F 西テラス 手すり', sub: '2F' },
  { id: 'pf-2f-rail-wt-s',    xMin: -56.40, xMax: -46.45, zMin: 25.42, zMax: 25.78, topY: 5.20, isHighPerch: true, isThinRail: true, openSky: true, loc: '本館 2F 西テラス 手すり', sub: '2F' },
  { id: 'pf-2f-rail-mw',      xMin: -46.45, xMax: -37.25, zMin: 12.56, zMax: 12.92, topY: 5.16, isHighPerch: true, isThinRail: true, openSky: true, loc: '本館 2F 手すり', sub: '2F' },
  { id: 'pf-2f-rail-mm',      xMin: -33.55, xMax: 11.95,  zMin: 12.56, zMax: 12.92, topY: 5.16, isHighPerch: true, isThinRail: true, openSky: true, loc: '本館 2F 手すり', sub: '2F' },
  { id: 'pf-2f-rail-me',      xMin: 20.05,  xMax: 27.55,  zMin: 12.56, zMax: 12.92, topY: 5.16, isHighPerch: true, isThinRail: true, openSky: true, loc: '本館 2F 手すり', sub: '2F' },
  { id: 'pf-2f-rail-sky-n',   xMin: 27.50,  xMax: 36.00,  zMin: 12.34, zMax: 12.70, topY: 5.16, isHighPerch: true, isThinRail: true, openSky: true, loc: '2F 渡り廊下 手すり', sub: '2F' },
  { id: 'pf-2f-rail-sky-s',   xMin: 27.50,  xMax: 36.00,  zMin: 14.44, zMax: 14.80, topY: 5.16, isHighPerch: true, isThinRail: true, openSky: true, loc: '2F 渡り廊下 手すり', sub: '2F' },
  { id: 'pf-2f-rail-wb-w',    xMin: -37.24, xMax: -36.88, zMin: -14.90, zMax: 12.70, topY: 4.94, isHighPerch: true, isThinRail: true, openSky: true, loc: '西渡り廊下 手すり', sub: '2F' },
  { id: 'pf-2f-rail-wb-e',    xMin: -33.92, xMax: -33.56, zMin: -13.15, zMax: 12.70, topY: 4.94, isHighPerch: true, isThinRail: true, openSky: true, loc: '西渡り廊下 手すり', sub: '2F' },
  { id: 'pf-2f-beam-wb-n',    xMin: -37.25, xMax: -33.55, zMin: -15.05, zMax: -14.55, topY: 6.18, isHighPerch: true, isThinRail: true, openSky: true, loc: '西渡り廊下 門型梁', sub: '2F上' },
  { id: 'pf-2f-beam-wb-s',    xMin: -37.25, xMax: -33.55, zMin: 14.08,  zMax: 14.58,  topY: 6.18, isHighPerch: true, isThinRail: true, openSky: true, loc: '西渡り廊下 門型梁', sub: '2F上' },
  { id: 'pf-2f-rail-sm',      xMin: -33.55, xMax: 11.95,  zMin: -13.36, zMax: -13.00, topY: 5.16, isHighPerch: true, isThinRail: true, openSky: true, loc: '特別教室棟 2F 手すり', sub: '2F' },
  { id: 'pf-2f-rail-se',      xMin: 20.05,  xMax: 34.45,  zMin: -13.36, zMax: -13.00, topY: 5.16, isHighPerch: true, isThinRail: true, openSky: true, loc: '特別教室棟 2F 手すり', sub: '2F' },

  // --- 3F 外廊下・屋上渡り廊下・露天渡り廊下・メディアC開放テラス ---
  { id: 'pf-3f-main-all',     xMin: -46.45, xMax: 27.60, zMin: 12.60, zMax: 14.55,  topY: 7.64, ceilingY: 10.72, wallSouth: 14.38, loc: '本館 3F 外廊下', sub: '3F' },
  { id: 'pf-3f-skybridge',    xMin: 27.40,  xMax: 36.00, zMin: 12.60, zMax: 14.55,  topY: 7.67, openSky: true, wallEast: 35.75, loc: '3F 露天渡り廊下', sub: '3F' },
  { id: 'pf-3f-conn-roof',    xMin: 11.95,  xMax: 20.05, zMin: -15.05, zMax: 14.55, topY: 7.71, openSky: true, loc: '屋上の渡り廊下', sub: '3F' },
  { id: 'pf-3f-spec-all',     xMin: -37.95, xMax: 34.45, zMin: -15.05, zMax: -13.10, topY: 7.64, ceilingY: 10.72, wallNorth: -14.88, loc: '特別教室棟 3F 外廊下', sub: '3F' },
  { id: 'pf-3f-mc-terrace-a', xMin: 43.9,   xMax: 53.7,  zMin: -1.24, zMax: 4.30,   topY: 7.38, isHighPerch: true, openSky: true, loc: 'メディアC 3F 開放テラス', sub: '3F' },
  { id: 'pf-3f-mc-terrace-b', xMin: 51.1,   xMax: 53.7,  zMin: 4.20,  zMax: 13.30,  topY: 7.38, isHighPerch: true, openSky: true, loc: 'メディアC 3F 開放テラス', sub: '3F' },

  // --- 3F 手すり・パイプ・門型フレーム梁（3F → 屋上・4F へのステップ） ---
  { id: 'pf-3f-rail-mw',      xMin: -46.45, xMax: 11.95, zMin: 12.56, zMax: 12.92,  topY: 8.76, isHighPerch: true, isThinRail: true, openSky: true, loc: '本館 3F 手すり', sub: '3F' },
  { id: 'pf-3f-rail-me',      xMin: 20.05,  xMax: 27.55, zMin: 12.56, zMax: 12.92,  topY: 8.76, isHighPerch: true, isThinRail: true, openSky: true, loc: '本館 3F 手すり', sub: '3F' },
  { id: 'pf-3f-rail-sky-n',   xMin: 27.50,  xMax: 36.00, zMin: 12.34, zMax: 12.70,  topY: 9.06, isHighPerch: true, isThinRail: true, openSky: true, loc: '3F 渡り廊下 パイプ手すり', sub: '3F' },
  { id: 'pf-3f-rail-sky-s',   xMin: 27.50,  xMax: 36.00, zMin: 14.44, zMax: 14.80,  topY: 9.06, isHighPerch: true, isThinRail: true, openSky: true, loc: '3F 渡り廊下 パイプ手すり', sub: '3F' },
  { id: 'pf-3f-rail-cr-w',    xMin: 11.54,  xMax: 11.90, zMin: -13.15, zMax: 12.70, topY: 8.80, isHighPerch: true, isThinRail: true, openSky: true, loc: '屋上渡り廊下 手すり', sub: '3F' },
  { id: 'pf-3f-rail-cr-e',    xMin: 20.10,  xMax: 20.46, zMin: -13.15, zMax: 12.70, topY: 8.80, isHighPerch: true, isThinRail: true, openSky: true, loc: '屋上渡り廊下 手すり', sub: '3F' },
  { id: 'pf-3f-beam-cr-n',    xMin: 12.25,  xMax: 19.75, zMin: -15.05, zMax: -14.50, topY: 9.86, isHighPerch: true, isThinRail: true, openSky: true, loc: '屋上渡り廊下 門型梁', sub: '3F上' },
  { id: 'pf-3f-beam-cr-s',    xMin: 12.25,  xMax: 19.75, zMin: 14.00,  zMax: 14.55,  topY: 9.86, isHighPerch: true, isThinRail: true, openSky: true, loc: '屋上渡り廊下 門型梁', sub: '3F上' },
  { id: 'pf-3f-rail-sw',      xMin: -37.95, xMax: 11.95, zMin: -13.36, zMax: -13.00, topY: 8.76, isHighPerch: true, isThinRail: true, openSky: true, loc: '特別教室棟 3F 手すり', sub: '3F' },
  { id: 'pf-3f-rail-se',      xMin: 20.05,  xMax: 34.45, zMin: -13.36, zMax: -13.00, topY: 8.76, isHighPerch: true, isThinRail: true, openSky: true, loc: '特別教室棟 3F 手すり', sub: '3F' },

  // --- 4F 本館外廊下・手すり（4F → 本館屋上 へのステップ） ---
  { id: 'pf-4f-main-all',     xMin: -46.45, xMax: 27.55, zMin: 12.60, zMax: 14.55,  topY: 11.24, ceilingY: 14.32, wallSouth: 14.38, loc: '本館 4F 外廊下', sub: '4F' },
  { id: 'pf-4f-rail-main',    xMin: -46.45, xMax: 27.55, zMin: 12.56, zMax: 12.92,  topY: 12.36, isHighPerch: true, isThinRail: true, openSky: true, loc: '本館 4F 手すり', sub: '4F' },

  // --- 特別教室棟 屋上・天文台・ドーム・高架水槽（初期化時に実メッシュ Box3.max.y へ自動同期） ---
  { id: 'pf-rf-spec-deck',    xMin: -38.45, xMax: 34.95, zMin: -26.35, zMax: -13.00, topY: 11.24, isHighPerch: true, openSky: true, loc: '特別教室棟 屋上', sub: '屋上' },
  { id: 'pf-rf-spec-rail',    xMin: -38.35, xMax: -12.95, zMin: -13.28, zMax: -12.86, topY: 12.38, isHighPerch: true, isThinRail: true, openSky: true, loc: '特別教室棟 屋上手すり', sub: '屋上' },
  { id: 'pf-rf-spec-pent',    xMin: -36.05, xMax: -25.95, zMin: -23.95, zMax: -17.65, topY: 13.68, isHighPerch: true, openSky: true, loc: '天文台 展望デッキ', sub: '屋上' },
  { id: 'pf-rf-obs-base',     xMin: -25.45, xMax: -18.95, zMin: -23.65, zMax: -17.35, topY: 12.42, isHighPerch: true, openSky: true, loc: '天文台', sub: 'ドーム基壇' },
  { id: 'pf-rf-obs-drum',     isCyl: true, cx: -22.2, cz: -20.5, r: 2.55, topY: 13.665, isHighPerch: true, openSky: true, loc: '天文台', sub: 'ドーム台座' },
  { id: 'pf-rf-obs-dome',     isDome: true, cx: -22.2, cz: -20.5, r: 2.48, baseY: 13.62, domeH: 2.48, topY: 16.10, isHighPerch: true, openSky: true, loc: '天文台ドーム', sub: '最上展望' },
  { id: 'pf-rf-wt-base',      xMin: 10.45,  xMax: 17.95,  zMin: -23.65, zMax: -17.35, topY: 11.92, isHighPerch: true, openSky: true, loc: '高架水槽テラス', sub: '屋上' },
  { id: 'pf-rf-wt-tank',      xMin: 12.05,  xMax: 16.35,  zMin: -22.15, zMax: -18.85, topY: 14.62, isHighPerch: true, openSky: true, loc: '高架水槽上', sub: '屋上' },

  // --- メディアセンター 屋上・塔屋（室外機・パラペット・南東張り出しは実メッシュ自動スキャンで補完） ---
  { id: 'pf-rf-mc-w',         xMin: 35.50,  xMax: 44.30,  zMin: -1.70,  zMax: 18.55,  topY: 11.22, isHighPerch: true, openSky: true, loc: 'メディアセンター 屋上', sub: '屋上' },
  { id: 'pf-rf-mc-e',         xMin: 53.30,  xMax: 63.95,  zMin: -1.70,  zMax: 18.55,  topY: 11.22, isHighPerch: true, openSky: true, loc: 'メディアセンター 屋上', sub: '屋上' },
  { id: 'pf-rf-mc-s',         xMin: 44.20,  xMax: 53.40,  zMin: 12.85,  zMax: 18.55,  topY: 11.22, isHighPerch: true, openSky: true, loc: 'メディアセンター 屋上', sub: '屋上' },
  { id: 'pf-rf-mc-tower',     xMin: 49.90,  xMax: 55.40,  zMin: 18.00,  zMax: 22.45,  topY: 13.30, isHighPerch: true, openSky: true, loc: 'メディアセンター 塔屋', sub: '屋上' },

  // --- 本館 4F 屋上全面・屋上手すり・塔屋（各段差・パラペット・太陽光パネル傾斜面は実メッシュ自動スキャンで厳密一致） ---
  { id: 'pf-rf-main-deck',    xMin: -47.65, xMax: 28.65,  zMin: 12.45,  zMax: 26.95,  topY: 14.79, isHighPerch: true, openSky: true, loc: '本館 屋上', sub: 'RF' },
  { id: 'pf-rf-main-rail',    xMin: -46.80, xMax: -35.75, zMin: 12.40,  zMax: 12.84,  topY: 15.98, isHighPerch: true, isThinRail: true, openSky: true, loc: '本館 屋上手すり', sub: 'RF' },
  { id: 'pf-rf-main-hvac',    xMin: -28.55, xMax: -26.45, zMin: 18.85,  zMax: 20.75,  topY: 16.20, isHighPerch: true, openSky: true, loc: '本館 屋上設備', sub: 'RF' },
  { id: 'pf-rf-main-pent',    xMin: -36.15, xMax: -28.45, zMin: 16.95,  zMax: 22.65,  topY: 17.87, isHighPerch: true, openSky: true, loc: '本館 屋上塔屋', sub: '最上階' }
];

// メディアセンター北側 屋外折り返し階段（campus-scene.js の形状定数と 1:1 一致：各フライト 9 段の数値AABB）
//  北レーン Z:-4.30..-3.00 は西へ上る（A: 1F→中間, C: 2F→中間）、南レーン Z:-3.00..-1.55 は東へ上る（B: →2F, D: →3F）
(function addMediaCenterNorthStairPlatforms() {
  const STEPS = 9;
  const LOC = 'メディアC 北側外階段';
  const flights = [
    { xLow: 43.0, xHigh: 40.0, yLow: 0.00, yHigh: 1.89, z1: -4.30, z2: -3.00, sub: '1F→2F' },
    { xLow: 40.0, xHigh: 43.0, yLow: 1.89, yHigh: 3.78, z1: -3.00, z2: -1.55, sub: '1F→2F' },
    { xLow: 43.0, xHigh: 40.0, yLow: 3.78, yHigh: 5.58, z1: -4.30, z2: -3.00, sub: '2F→3F' },
    { xLow: 40.0, xHigh: 43.0, yLow: 5.58, yHigh: 7.38, z1: -3.00, z2: -1.55, sub: '2F→3F' }
  ];
  flights.forEach((f, fi) => {
    const run = (f.xHigh - f.xLow) / STEPS;
    const rise = (f.yHigh - f.yLow) / STEPS;
    for (let i = 1; i <= STEPS; i++) {
      const xa = f.xLow + (i - 1) * run;
      const xb = f.xLow + i * run;
      PARKOUR_PLATFORMS.push({
        id: `pf-mc-nstair-${fi}-${i}`,
        xMin: Math.min(xa, xb), xMax: Math.max(xa, xb),
        zMin: f.z1, zMax: f.z2,
        topY: +(f.yLow + i * rise).toFixed(3),
        openSky: true, loc: LOC, sub: f.sub
      });
    }
  });
  PARKOUR_PLATFORMS.push(
    { id: 'pf-mc-nstair-m1', xMin: 38.90, xMax: 40.00, zMin: -4.50, zMax: -1.55, topY: 1.89, openSky: true, loc: LOC, sub: '1F〜2F 踊り場' },
    { id: 'pf-mc-nstair-u2', xMin: 43.00, xMax: 43.96, zMin: -4.30, zMax: -1.55, topY: 3.78, openSky: true, loc: LOC, sub: '2F 踊り場' },
    { id: 'pf-mc-nstair-m2', xMin: 38.90, xMax: 40.00, zMin: -4.50, zMax: -1.55, topY: 5.58, openSky: true, loc: LOC, sub: '2F〜3F 踊り場' },
    { id: 'pf-mc-nstair-u3', xMin: 43.00, xMax: 45.05, zMin: -3.00, zMax: -1.20, topY: 7.38, isHighPerch: true, openSky: true, loc: LOC, sub: '3F 踊り場' },
    { id: 'pf-mc-nstair-lowwall', xMin: 38.90, xMax: 42.40, zMin: -4.95, zMax: -4.70, topY: 1.10, isHighPerch: true, isThinRail: true, openSky: true, loc: 'メディアC 北側 目隠し腰壁', sub: '1F' },
    { id: 'pf-rf-mc-nw-tower', xMin: 36.00, xMax: 38.90, zMin: -4.50, zMax: -1.49, topY: 11.22, isHighPerch: true, openSky: true, loc: 'メディアセンター 屋上', sub: '屋上' }
  );
})();

// 建物外壁・屋上塔屋壁・腰高フェンスの立体ソリッドAABB（yMax - 0.35 以上では上を歩ける！）
// 体育館入口・連続アーチ通路屋根・格技室玄関庇・特別教室棟1F東庇（赤線ルート全域を屋根上で端から端までパルクール横断可能）
PARKOUR_PLATFORMS.push(
  { id: 'pf-gym-shoe-rack',    xMin: 27.20, xMax: 28.85, zMin: -77.85, zMax: -77.45, topY: 1.75, isHighPerch: true, openSky: true, loc: '体育館入口 下駄箱', sub: '1F' },
  { id: 'pf-gym-porch-eave',   xMin: 26.80, xMax: 29.08, zMin: -77.95, zMax: -75.20, topY: 3.12, isHighPerch: true, openSky: true, loc: '体育館入口 屋根', sub: '屋根上' },
  { id: 'pf-gym-arch-roof',    xMin: 26.80, xMax: 37.05, zMin: -75.25, zMax: -72.75, topY: 3.35, isArch: true, archAxis: 'x', archCenter: -74.0,  archHW: 1.25, archR: 2.153125, isHighPerch: true, openSky: true, loc: '体育館前 アーチ屋根', sub: '屋根上' },
  { id: 'pf-north-walk-arch',  xMin: 34.55, xMax: 37.05, zMin: -75.25, zMax: -26.00, topY: 3.35, isArch: true, archAxis: 'z', archCenter: 35.8,   archHW: 1.25, archR: 2.153125, isHighPerch: true, openSky: true, loc: '体育館通路 アーチ屋根', sub: '屋根上' },
  { id: 'pf-dojo-arch-canopy', xMin: 36.85, xMax: 38.15, zMin: -49.35, zMax: -44.15, topY: 4.06, isArch: true, archAxis: 'x', archCenter: -46.75, archHW: 2.60, archR: 5.311,    isHighPerch: true, openSky: true, loc: '格技室 玄関庇', sub: '屋根上' },
  { id: 'pf-spec-east-eave',   xMin: 34.50, xMax: 37.05, zMin: -26.05, zMax: -13.10, topY: 3.08, isHighPerch: true, openSky: true, loc: '特別教室棟 1F東庇', sub: '屋根上' }
);

const BUILDING_SOLIDS = [
  // 本館 1F-4F コア本体（屋上 Y=14.82 上は歩行可能）
  { xMin: -46.45, xMax: 27.45, zMin: 14.55, zMax: 25.45, yMin: 0.0, yMax: 14.78 },
  // 本館 1F 西ウイング（2F 西テラス Y=4.04 上は歩行可能）
  { xMin: -56.25, xMax: -46.40, zMin: 14.55, zMax: 25.45, yMin: 0.0, yMax: 4.02 },
  // 特別教室棟 1F-3F コア本体（屋上 Y=11.24 上は歩行可能）
  { xMin: -37.95, xMax: 34.45, zMin: -25.95, zMax: -15.05, yMin: 0.0, yMax: 11.22 },
  // 連絡棟 1F 北側・南側ソリッド（Z: -6.4..-1.4 の生徒昇降口ピロティは完全開放）
  { xMin: 12.05, xMax: 19.95, zMin: -14.95, zMax: -6.45, yMin: 0.0, yMax: 3.60 },
  { xMin: 12.05, xMax: 19.95, zMin: -1.35,  zMax: 14.45, yMin: 0.0, yMax: 3.60 },
  // 連絡棟 2F ソリッド（3F 屋上渡り廊下 Y=7.71 上は歩行可能）
  { xMin: 12.05, xMax: 19.95, zMin: -14.95, zMax: 14.45, yMin: 3.60, yMax: 7.68 },
  // メディアセンター 1F-3F 本体ウイング（屋上 Y=11.22 上は歩行可能）
  { xMin: 36.05, xMax: 43.95, zMin: -1.40, zMax: 18.25, yMin: 0.0, yMax: 11.20 },
  { xMin: 53.50, xMax: 63.45, zMin: -1.40, zMax: 18.25, yMin: 0.0, yMax: 11.20 },
  { xMin: 43.95, xMax: 53.50, zMin: 13.10, zMax: 18.25, yMin: 0.0, yMax: 11.20 },
  // メディアセンター 北面（実写準拠）：北西タワー妻壁・1F北東張り出しブロック（2Fテラス Y=3.78 上は歩行可）
  { xMin: 36.00, xMax: 38.90, zMin: -4.50, zMax: -1.49, yMin: 0.0, yMax: 11.20 },
  { xMin: 43.96, xMax: 63.50, zMin: -4.50, zMax: -1.40, yMin: 0.0, yMax: 3.76 },
  { xMin: 43.95, xMax: 53.50, zMin: -1.49, zMax: 4.03, yMin: 3.60, yMax: 7.36 },
  // 北側外階段：中間踊り場 M1 下部の塊・フライト B 下部・1F 目隠し腰壁・3F スクリーン壁（出入口 X:43.96..45.2 は開放）
  { xMin: 38.90, xMax: 40.00, zMin: -4.50, zMax: -1.55, yMin: 0.0, yMax: 1.87 },
  { xMin: 40.00, xMax: 43.00, zMin: -3.00, zMax: -1.55, yMin: 0.0, yMax: 1.87 },
  { xMin: 38.90, xMax: 42.40, zMin: -4.95, zMax: -4.70, yMin: 0.0, yMax: 1.10 },
  { xMin: 45.20, xMax: 53.66, zMin: -1.49, zMax: -1.24, yMin: 7.38, yMax: 11.20 },
  { xMin: 43.96, xMax: 45.20, zMin: -1.49, zMax: -1.24, yMin: 9.62, yMax: 11.20 },
  // 2Fテラス 腰高パラペット・外階段の斜め手すり壁／踊り場手すり（通常歩行で転落せず、ジャンプでは飛び乗り可）
  { xMin: 43.96, xMax: 63.50, zMin: -4.50, zMax: -4.25, yMin: 3.78, yMax: 4.78, groundOnly: true },
  { xMin: 63.25, xMax: 63.50, zMin: -4.25, zMax: -1.49, yMin: 3.78, yMax: 4.78, groundOnly: true },
  { xMin: 43.96, xMax: 44.21, zMin: -4.25, zMax: -3.00, yMin: 3.78, yMax: 4.78, groundOnly: true },
  { xMin: 40.00, xMax: 43.00, zMin: -4.50, zMax: -4.30, yMin: 0.00, yMax: 2.94, groundOnly: true },
  { xMin: 38.90, xMax: 40.00, zMin: -4.50, zMax: -4.42, yMin: 1.89, yMax: 2.97, groundOnly: true },
  { xMin: 43.00, xMax: 43.96, zMin: -4.50, zMax: -4.30, yMin: 3.78, yMax: 4.78, groundOnly: true },
  { xMin: 40.00, xMax: 43.00, zMin: -4.50, zMax: -4.30, yMin: 3.78, yMax: 6.63, groundOnly: true },
  { xMin: 38.90, xMax: 40.00, zMin: -4.50, zMax: -4.42, yMin: 5.58, yMax: 6.66, groundOnly: true },
  { xMin: 43.00, xMax: 45.20, zMin: -3.15, zMax: -3.00, yMin: 7.38, yMax: 8.38, groundOnly: true },
  { xMin: 45.05, xMax: 45.20, zMin: -3.00, zMax: -1.49, yMin: 7.38, yMax: 8.60, groundOnly: true },
  // 体育館・格技室
  { xMin: -12.0, xMax: 26.85, zMin: -108.0, zMax: -74.0, yMin: 0.0, yMax: 10.6 },
  // 体育館 東付属棟（入口ポーチ北側、屋根 Y≈4.7）
  { xMin: 26.85, xMax: 30.0, zMin: -108.0, zMax: -77.88, yMin: 0.0, yMax: 4.68 },
  // 体育館入口スロープ両側・ポーチ南縁のパイプ手すり（接地時のみ・上端付近まで跳べば越えられる）
  { xMin: 29.0,  xMax: 34.6,  zMin: -75.05, zMax: -74.90, yMin: 0.0, yMax: 1.40, groundOnly: true },
  { xMin: 26.95, xMax: 34.6,  zMin: -73.10, zMax: -72.95, yMin: 0.0, yMax: 1.40, groundOnly: true },
  // 外置き下駄箱（上面 Y=1.75 はジャンプで乗れる）
  { xMin: 27.20, xMax: 28.85, zMin: -77.85, zMax: -77.45, yMin: 0.5, yMax: 1.73 },
  { xMin: 37.0,  xMax: 50.0, zMin: -71.0,  zMax: -36.0, yMin: 0.0, yMax: 7.4 },
  // 西側倉庫列・東側ロッカー列・北側フェンス（ジャンプで上に乗れる）
  { xMin: -63.45, xMax: -60.15, zMin: -24.95, zMax: -3.90, yMin: 0.0, yMax: 2.58 },
  { xMin: -45.05, xMax: -41.55, zMin: -24.65, zMax: -1.00, yMin: 0.0, yMax: 2.52 },
  { xMin: -66.90, xMax: -37.90, zMin: -26.70, zMax: -26.25, yMin: 0.0, yMax: 2.08 },
  // 屋上構造物（塔屋・天文台基壇・塔屋東側袖壁 — ジャンプで上に登れる！）
  { xMin: -35.85, xMax: -26.15, zMin: -23.75, zMax: -17.85, yMin: 11.24, yMax: 13.64 },
  { xMin: -25.35, xMax: -19.05, zMin: -23.55, zMax: -17.45, yMin: 11.24, yMax: 12.38 },
  { xMin: -35.95, xMax: -28.65, zMin: 17.15,  zMax: 22.45,  yMin: 14.80, yMax: 17.85 },
  { xMin: -30.40, xMax: -28.60, zMin: 17.10,  zMax: 22.50,  yMin: 14.80, yMax: 18.22 },

  // 外廊下・2F西テラス外周の手すり腰壁（通常歩行でうっかり転落せず、ジャンプ中は自由に飛び越え・上の階へ飛び乗れる！通路接続部は完全開放）
  { xMin: -56.40, xMax: -46.40, zMin: 12.66, zMax: 12.82, yMin: 4.04, yMax: 5.04, groundOnly: true },
  { xMin: -56.41, xMax: -56.25, zMin: 12.73, zMax: 25.60, yMin: 4.04, yMax: 5.04, groundOnly: true },
  { xMin: -56.40, xMax: -46.45, zMin: 25.52, zMax: 25.68, yMin: 4.04, yMax: 5.04, groundOnly: true },
  { xMin: -46.45, xMax: -37.25, zMin: 12.66, zMax: 12.82, yMin: 4.04, yMax: 5.04, groundOnly: true },
  { xMin: -33.55, xMax: 11.95,  zMin: 12.66, zMax: 12.82, yMin: 4.04, yMax: 5.04, groundOnly: true },
  { xMin: 20.05,  xMax: 27.55,  zMin: 12.66, zMax: 12.82, yMin: 4.04, yMax: 5.04, groundOnly: true },
  { xMin: -33.55, xMax: 11.95,  zMin: -13.26, zMax: -13.10, yMin: 4.04, yMax: 5.04, groundOnly: true },
  { xMin: 20.05,  xMax: 34.45,  zMin: -13.26, zMax: -13.10, yMin: 4.04, yMax: 5.04, groundOnly: true },
  { xMin: -46.45, xMax: 11.95,  zMin: 12.66, zMax: 12.82, yMin: 7.64, yMax: 8.64, groundOnly: true },
  { xMin: 20.05,  xMax: 27.55,  zMin: 12.66, zMax: 12.82, yMin: 7.64, yMax: 8.64, groundOnly: true },
  { xMin: -37.95, xMax: 11.95,  zMin: -13.26, zMax: -13.10, yMin: 7.64, yMax: 8.64, groundOnly: true },
  { xMin: 20.05,  xMax: 34.45,  zMin: -13.26, zMax: -13.10, yMin: 7.64, yMax: 8.64, groundOnly: true },
  { xMin: -46.45, xMax: 27.55,  zMin: 12.66, zMax: 12.82, yMin: 11.24, yMax: 12.24, groundOnly: true }
];

function getPlatformSurfaceY(pf, x, z, padExtra = 0) {
  if (pf.isDome) {
    const rEff = pf.r + padExtra;
    const dx = x - pf.cx;
    const dz = z - pf.cz;
    const d2 = dx * dx + dz * dz;
    if (d2 > rEff * rEff) return null;
    const clampedD2 = Math.min(d2, pf.r * pf.r * 0.99);
    return pf.baseY + Math.sqrt(Math.max(0, pf.r * pf.r - clampedD2));
  }
  if (pf.isCyl) {
    const rEff = pf.r + padExtra;
    const dx = x - pf.cx;
    const dz = z - pf.cz;
    if (dx * dx + dz * dz > rEff * rEff) return null;
    return pf.topY;
  }
  const pad = padExtra + (pf.isThinRail ? 0.18 : 0.06);
  if (x >= pf.xMin - pad && x <= pf.xMax + pad && z >= pf.zMin - pad && z <= pf.zMax + pad) {
    if (pf.isArch) {
      const coord = pf.archAxis === 'z' ? x : z;
      const u = Math.min(pf.archHW, Math.abs(coord - pf.archCenter));
      return pf.topY - pf.archR + Math.sqrt(Math.max(0, pf.archR * pf.archR - u * u));
    }
    return pf.topY;
  }
  return null;
}

const _FLOOR_GEO_TYPES = new Set([
  'BoxGeometry',
  'ExtrudeGeometry',
  'PlaneGeometry',
  'CircleGeometry',
  'ShapeGeometry'
]);
const _FLOOR_SKIP_NAMES = new Set([
  'WalkStarHuntGroup',
  'WalkPawBalloonGroup',
  'ProceduralCatAvatar',
  'OpenWorldAnimeEnv',
  'BousaiLayer',
  'MeasureOverlay',
  'GroundGrid10m'
]);

function pointIn2DTriangles(x, z, tris) {
  const eps = 1e-4;
  for (let i = 0; i < tris.length; i += 6) {
    const ax = tris[i],     az = tris[i + 1];
    const bx = tris[i + 2], bz = tris[i + 3];
    const cx = tris[i + 4], cz = tris[i + 5];
    const d1 = (x - bx) * (az - bz) - (ax - bx) * (z - bz);
    const d2 = (x - cx) * (bz - cz) - (bx - cx) * (z - cz);
    const d3 = (x - ax) * (cz - az) - (cx - ax) * (z - az);
    const hasNeg = (d1 < -eps) || (d2 < -eps) || (d3 < -eps);
    const hasPos = (d1 >  eps) || (d2 >  eps) || (d3 >  eps);
    if (!(hasNeg && hasPos)) return true;
  }
  return false;
}

function evalSlopeTrianglesY(x, z, slopeTris) {
  let bestY = -Infinity;
  for (let i = 0; i < slopeTris.length; i += 9) {
    const ax = slopeTris[i],     ay = slopeTris[i + 1], az = slopeTris[i + 2];
    const bx = slopeTris[i + 3], by = slopeTris[i + 4], bz = slopeTris[i + 5];
    const cx = slopeTris[i + 6], cy = slopeTris[i + 7], cz = slopeTris[i + 8];
    const v0x = bx - ax, v0z = bz - az;
    const v1x = cx - ax, v1z = cz - az;
    const v2x = x - ax,  v2z = z - az;
    const det = v0x * v1z - v1x * v0z;
    if (Math.abs(det) < 1e-6) continue;
    const invDet = 1 / det;
    const v = (v2x * v1z - v1x * v2z) * invDet;
    const w = (v0x * v2z - v2x * v0z) * invDet;
    const u = 1 - v - w;
    if (u >= -1e-3 && v >= -1e-3 && w >= -1e-3) {
      const y = u * ay + v * by + w * cy;
      if (y > bestY) bestY = y;
    }
  }
  return bestY > -Infinity ? bestY : null;
}

function evalScannedSurfaceY(sf, x, z, padExtra = 0) {
  if (sf.isCyl) {
    const rEff = sf.r + padExtra;
    const dx = x - sf.cx;
    const dz = z - sf.cz;
    return (dx * dx + dz * dz <= rEff * rEff) ? sf.topY : null;
  }
  if (x < sf.xMin - padExtra || x > sf.xMax + padExtra || z < sf.zMin - padExtra || z > sf.zMax + padExtra) {
    return null;
  }
  if (sf.slopeTris) {
    // Clamp sample slightly inward when edge-mantling so tilted planes resolve cleanly at their rim
    const sx = padExtra > 0 ? Math.max(sf.xMin + 0.02, Math.min(sf.xMax - 0.02, x)) : x;
    const sz = padExtra > 0 ? Math.max(sf.zMin + 0.02, Math.min(sf.zMax - 0.02, z)) : z;
    return evalSlopeTrianglesY(sx, sz, sf.slopeTris);
  }
  if (sf.tris && padExtra === 0 && !pointIn2DTriangles(x, z, sf.tris)) {
    return null;
  }
  return sf.topY;
}

/**
 * Synchronizes key named PARKOUR_PLATFORMS entries (2F West Terrace, rooftop penthouses, observatory base/drum/dome)
 * directly to the live world Box3 of their rendered Three.js meshes once on Walk Mode startup.
 */
function syncPlatformsToSceneMeshes(scene) {
  if (!scene) return;
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const byId = new Map();
  for (let i = 0; i < PARKOUR_PLATFORMS.length; i++) {
    byId.set(PARKOUR_PLATFORMS[i].id, PARKOUR_PLATFORMS[i]);
  }

  const syncBox = (meshName, pfId, opts = {}) => {
    const obj = scene.getObjectByName(meshName);
    const pf = byId.get(pfId);
    if (!obj || !pf) return;
    box.setFromObject(obj);
    if (box.isEmpty()) return;
    if (pf.isDome) {
      pf.cx = (box.min.x + box.max.x) * 0.5;
      pf.cz = (box.min.z + box.max.z) * 0.5;
      pf.r = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * 0.5;
      pf.baseY = box.min.y;
      pf.domeH = box.max.y - box.min.y;
      pf.topY = box.max.y;
    } else if (pf.isCyl) {
      pf.cx = (box.min.x + box.max.x) * 0.5;
      pf.cz = (box.min.z + box.max.z) * 0.5;
      pf.r = ((box.max.x - box.min.x) + (box.max.z - box.min.z)) * 0.25;
      pf.topY = box.max.y;
    } else {
      pf.xMin = box.min.x + (opts.padXMin || 0);
      pf.xMax = box.max.x + (opts.padXMax || 0);
      pf.zMin = box.min.z + (opts.padZMin || 0);
      pf.zMax = box.max.z + (opts.padZMax || 0);
      pf.topY = box.max.y;
    }
  };

  // Exact full-slab 2F West Terrace collider with +0.15m east overlap into 2F open corridor (zero gap!)
  syncBox('MainBuilding2FWestTerraceSlab', 'pf-2f-main-w-terrace', { padXMax: 0.15 });
  syncBox('MainBuildingPenthouseRoof', 'pf-rf-main-pent');
  syncBox('SpecialBuildingPenthouseRoof', 'pf-rf-spec-pent');
  syncBox('ObservatoryBase', 'pf-rf-obs-base');
  syncBox('ObservatoryDomeDrum', 'pf-rf-obs-drum');
  syncBox('ObservatoryDomeCap', 'pf-rf-obs-dome');
}

/**
 * One-time static 1F + elevated rooftop/terrace/slab/solar-panel scanner (runs ONCE on Walk Mode init; zero per-frame Raycaster).
 * Extracts exact world Box3.max.y (plus 2D top-face triangles for polygons and 3D barycentric slope triangles for tilted solar panels)
 * so the cat's white paws and contact shadow sit flush on EVERY 1F, 2F terrace, corridor, skybridge, and rooftop mesh.
 */
function scanStaticWalkSurfaces(scene, excludeRoot) {
  if (!scene) return [];
  scene.updateMatrixWorld(true);
  const floors = [];
  const box = new THREE.Box3();
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const fn = new THREE.Vector3();

  const walkNode = (node, inRoofGroup) => {
    if (!node || !node.visible || node === excludeRoot) return;
    if (node.name && _FLOOR_SKIP_NAMES.has(node.name)) return;

    const nextInRoof = inRoofGroup ||
      (node.name && (node.name.startsWith('CampusRoofLayer_') || node.name === 'CampusAthleticRoofs'));

    if (node.isMesh && !node.isInstancedMesh && node.geometry) {
      const gType = node.geometry.type;
      const mat = Array.isArray(node.material) ? node.material[0] : node.material;
      const isTaggedWalkable = !!(node.userData && node.userData.walkableSurface);
      const isElevatedCandidate = nextInRoof || isTaggedWalkable;

      if (isElevatedCandidate) {
        const skipElevMat = !mat || mat.wireframe || mat.depthWrite === false || mat.transparent || (mat.alphaTest > 0);
        if (!skipElevMat && node.name !== 'ObservatoryDomeCap') {
          box.setFromObject(node);
          const topY = box.max.y;
          const sizeX = box.max.x - box.min.x;
          const sizeZ = box.max.z - box.min.z;

          if (sizeX >= 0.24 && sizeZ >= 0.24 && sizeX <= 360 && sizeZ <= 360 && topY >= 0.45) {
            if (gType === 'CylinderGeometry' && node.name === 'ObservatoryDomeDrum') {
              floors.push({
                isCyl: true,
                cx: (box.min.x + box.max.x) * 0.5,
                cz: (box.min.z + box.max.z) * 0.5,
                r: (sizeX + sizeZ) * 0.25,
                xMin: box.min.x,
                xMax: box.max.x,
                zMin: box.min.z,
                zMax: box.max.z,
                topY,
                minTopY: topY,
                isElevated: true
              });
            } else if (gType === 'BoxGeometry') {
              const me = node.matrixWorld.elements;
              const isFlatHoriz = Math.abs(me[5]) > 0.999 && Math.abs(me[1]) < 1e-3 && Math.abs(me[9]) < 1e-3;
              const isAxisAlignedXZ = isFlatHoriz && Math.abs(me[2]) < 1e-3 && Math.abs(me[8]) < 1e-3;

              if (isAxisAlignedXZ) {
                floors.push({
                  xMin: box.min.x,
                  xMax: box.max.x,
                  zMin: box.min.z,
                  zMax: box.max.z,
                  topY,
                  minTopY: topY,
                  tris: null,
                  slopeTris: null,
                  isElevated: true
                });
              } else {
                // Sloped or rotated roof/panel mesh (e.g., tilted solar panel banks): exact upward-face 3D triangles
                const posAttr = node.geometry.attributes && node.geometry.attributes.position;
                if (posAttr) {
                  const idxAttr = node.geometry.index;
                  const slopeList = [];
                  const triCount = idxAttr ? idxAttr.count : posAttr.count;
                  let minTy = Infinity;
                  let maxTy = -Infinity;
                  for (let i = 0; i < triCount; i += 3) {
                    const i0 = idxAttr ? idxAttr.getX(i)     : i;
                    const i1 = idxAttr ? idxAttr.getX(i + 1) : i + 1;
                    const i2 = idxAttr ? idxAttr.getX(i + 2) : i + 2;
                    vA.fromBufferAttribute(posAttr, i0).applyMatrix4(node.matrixWorld);
                    vB.fromBufferAttribute(posAttr, i1).applyMatrix4(node.matrixWorld);
                    vC.fromBufferAttribute(posAttr, i2).applyMatrix4(node.matrixWorld);
                    e1.subVectors(vB, vA);
                    e2.subVectors(vC, vA);
                    fn.crossVectors(e1, e2);
                    const nLen = fn.length();
                    if (nLen > 0.002 && (fn.y / nLen) > 0.55) {
                      slopeList.push(vA.x, vA.y, vA.z, vB.x, vB.y, vB.z, vC.x, vC.y, vC.z);
                      const triMinY = Math.min(vA.y, vB.y, vC.y);
                      const triMaxY = Math.max(vA.y, vB.y, vC.y);
                      if (triMinY < minTy) minTy = triMinY;
                      if (triMaxY > maxTy) maxTy = triMaxY;
                    }
                  }
                  if (slopeList.length >= 9) {
                    floors.push({
                      xMin: box.min.x,
                      xMax: box.max.x,
                      zMin: box.min.z,
                      zMax: box.max.z,
                      topY: maxTy,
                      minTopY: minTy,
                      tris: null,
                      slopeTris: new Float32Array(slopeList),
                      isElevated: true
                    });
                  }
                }
              }
            }
          }
        }
      } else {
        const isCrest = node.name === 'CourtyardSchoolCrest';
        const skipMat = !mat || mat.wireframe || (!isCrest && (mat.depthWrite === false || mat.transparent));

        if (_FLOOR_GEO_TYPES.has(gType) && !skipMat) {
          box.setFromObject(node);
          const topY = box.max.y;
          const sizeX = box.max.x - box.min.x;
          const sizeY = box.max.y - box.min.y;
          const sizeZ = box.max.z - box.min.z;

          // Qualify flat 1F ground/slab/lawn/curb/step/stone meshes (0.015m .. 0.45m topY, <= 0.55m thick)
          if (
            topY >= 0.015 && topY <= 0.45 &&
            sizeY <= 0.55 &&
            sizeX >= 0.18 && sizeZ >= 0.18 &&
            sizeX <= 360 && sizeZ <= 360
          ) {
            const isAxisBox = (gType === 'BoxGeometry' || gType === 'PlaneGeometry') &&
              Math.abs(node.matrixWorld.elements[2]) < 1e-3 &&
              Math.abs(node.matrixWorld.elements[8]) < 1e-3;

            let tris = null;
            if (!isAxisBox) {
              const posAttr = node.geometry.attributes && node.geometry.attributes.position;
              if (posAttr) {
                const idxAttr = node.geometry.index;
                const triList = [];
                const triCount = idxAttr ? idxAttr.count : posAttr.count;
                const yThresh = topY - 0.035;
                for (let i = 0; i < triCount; i += 3) {
                  const i0 = idxAttr ? idxAttr.getX(i)     : i;
                  const i1 = idxAttr ? idxAttr.getX(i + 1) : i + 1;
                  const i2 = idxAttr ? idxAttr.getX(i + 2) : i + 2;
                  vA.fromBufferAttribute(posAttr, i0).applyMatrix4(node.matrixWorld);
                  vB.fromBufferAttribute(posAttr, i1).applyMatrix4(node.matrixWorld);
                  vC.fromBufferAttribute(posAttr, i2).applyMatrix4(node.matrixWorld);
                  if (vA.y >= yThresh && vB.y >= yThresh && vC.y >= yThresh) {
                    const area2 = Math.abs((vB.x - vA.x) * (vC.z - vA.z) - (vC.x - vA.x) * (vB.z - vA.z));
                    if (area2 > 0.002) {
                      triList.push(vA.x, vA.z, vB.x, vB.z, vC.x, vC.z);
                    }
                  }
                }
                if (triList.length >= 6) {
                  tris = new Float32Array(triList);
                }
              }
            }

            floors.push({
              xMin: box.min.x,
              xMax: box.max.x,
              zMin: box.min.z,
              zMax: box.max.z,
              topY,
              minTopY: topY,
              tris,
              slopeTris: null,
              isElevated: false
            });
          }
        }
      }
    }

    const ch = node.children;
    for (let i = 0; i < ch.length; i++) {
      walkNode(ch[i], nextInRoof);
    }
  };

  walkNode(scene, false);
  return floors;
}

function findSupportBelow(x, z, footY, prevY, grounded, scannedSurfaces = null) {
  const baseGroundY = getGroundHeight(1, x, z, null);
  let bestY = baseGroundY;
  let bestPf = null;
  // 0.48m grounded step clearance lets the cat step cleanly onto low rooftop parapets (0.34–0.46m) without leg clipping
  const maxStep = grounded ? 0.48 : 0.24;
  const ceilingRef = Math.max(footY, prevY) + maxStep;

  // 1) Exact 1-time scanned static floor & rooftop meshes (1F lawns/slabs/curbs/stones + 2F terrace + roof decks/eaves/parapets/solar panels/HVAC)
  if (scannedSurfaces && scannedSurfaces.length > 0) {
    for (let i = 0; i < scannedSurfaces.length; i++) {
      const sf = scannedSurfaces[i];
      if (sf.topY <= bestY || sf.minTopY > ceilingRef) continue;
      const surfY = evalScannedSurfaceY(sf, x, z, 0);
      if (surfY !== null && surfY <= ceilingRef && surfY > bestY) {
        bestY = surfY;
      }
    }
  }

  // 2) Upper-floor corridors, railings, beams, canopies, benches, roofs & analytic observatory dome
  for (let i = 0; i < PARKOUR_PLATFORMS.length; i++) {
    const pf = PARKOUR_PLATFORMS[i];
    const surfY = getPlatformSurfaceY(pf, x, z, 0);
    if (surfY === null || surfY > ceilingRef) continue;
    if (surfY > bestY) {
      bestY = surfY;
      bestPf = pf;
    } else if (!bestPf && Math.abs(surfY - bestY) < 0.06) {
      // Preserve location/openSky metadata when scanned mesh height matches a named platform (e.g. 2F West Terrace)
      bestPf = pf;
    }
  }
  return { topY: bestY, platform: bestPf };
}

function clampCampusOuter(x, z) {
  let cx = x;
  let cz = z;
  if (cz > 79.5) {
    // Kyokyo Road south avenue corridor
    cx = Math.max(-35.6, Math.min(-25.2, cx));
    cz = Math.min(245.5, cz);
  } else {
    cx = Math.max(-200.2, Math.min(68.5, cx));
    cz = Math.max(-105.0, Math.min(80.2, cz));
  }
  return { x: cx, z: cz };
}

function resolveHorizontalSolids(curX, curZ, nextX, nextZ, footY, grounded = true) {
  let x = nextX;
  let z = nextZ;
  const catR = 0.20;
  const catH = 0.34;

  for (let i = 0; i < BUILDING_SOLIDS.length; i++) {
    const s = BUILDING_SOLIDS[i];
    if (s.groundOnly && !grounded) continue;
    // Allow stepping/mantling cleanly once feet are within 0.35m of solid top
    if (footY >= s.yMax - 0.35 || footY + catH <= s.yMin + 0.04) continue;
    const minX = s.xMin - catR;
    const maxX = s.xMax + catR;
    const minZ = s.zMin - catR;
    const maxZ = s.zMax + catR;
    if (x > minX && x < maxX && z > minZ && z < maxZ) {
      const penL = Math.abs(x - minX);
      const penR = Math.abs(maxX - x);
      const penN = Math.abs(z - minZ);
      const penS = Math.abs(maxZ - z);
      const minPen = Math.min(penL, penR, penN, penS);
      if (minPen === penL) x = minX;
      else if (minPen === penR) x = maxX;
      else if (minPen === penN) z = minZ;
      else z = maxZ;
    }
  }
  return { x, z };
}

function tryEdgeMantle(x, z, footY, moveDirX, moveDirZ, scannedSurfaces = null) {
  // Generous 0.38m feline mantle assist onto nearby railing/beam/roof/solar-panel ledges
  const probeX = x + moveDirX * 0.26;
  const probeZ = z + moveDirZ * 0.26;
  let bestPf = null;
  let bestY = -Infinity;
  let landX = x;
  let landZ = z;
  let found = false;

  for (let i = 0; i < PARKOUR_PLATFORMS.length; i++) {
    const pf = PARKOUR_PLATFORMS[i];
    const surfY = getPlatformSurfaceY(pf, probeX, probeZ, 0.24);
    if (surfY === null) continue;
    const dy = surfY - footY;
    if (dy > 0.02 && dy <= 0.38 && surfY > bestY) {
      bestY = surfY;
      bestPf = pf;
      found = true;
      if (pf.isCyl || pf.isDome) {
        const dx = probeX - pf.cx;
        const dz = probeZ - pf.cz;
        const dist = Math.hypot(dx, dz);
        const maxR = Math.max(0.2, pf.r - 0.14);
        if (dist > maxR && dist > 0.001) {
          landX = pf.cx + (dx / dist) * maxR;
          landZ = pf.cz + (dz / dist) * maxR;
        } else {
          landX = probeX;
          landZ = probeZ;
        }
      } else {
        landX = Math.max(pf.xMin + 0.08, Math.min(pf.xMax - 0.08, probeX));
        landZ = Math.max(pf.zMin + 0.08, Math.min(pf.zMax - 0.08, probeZ));
      }
    }
  }

  // Also check scanned elevated roof surfaces (parapets, HVAC, penthouse wings, tilted solar panels)
  if (scannedSurfaces && scannedSurfaces.length > 0) {
    for (let i = 0; i < scannedSurfaces.length; i++) {
      const sf = scannedSurfaces[i];
      if (!sf.isElevated) continue;
      if (sf.topY <= footY + 0.02 || sf.minTopY > footY + 0.42) continue;
      const surfY = evalScannedSurfaceY(sf, probeX, probeZ, 0.20);
      if (surfY === null) continue;
      const dy = surfY - footY;
      if (dy > 0.02 && dy <= 0.38 && surfY > bestY) {
        bestY = surfY;
        bestPf = null;
        found = true;
        if (sf.isCyl) {
          const dx = probeX - sf.cx;
          const dz = probeZ - sf.cz;
          const dist = Math.hypot(dx, dz);
          const maxR = Math.max(0.2, sf.r - 0.14);
          if (dist > maxR && dist > 0.001) {
            landX = sf.cx + (dx / dist) * maxR;
            landZ = sf.cz + (dz / dist) * maxR;
          } else {
            landX = probeX;
            landZ = probeZ;
          }
        } else {
          landX = Math.max(sf.xMin + 0.08, Math.min(sf.xMax - 0.08, probeX));
          landZ = Math.max(sf.zMin + 0.08, Math.min(sf.zMax - 0.08, probeZ));
        }
      }
    }
  }

  if (!found) return null;
  return { x: landX, z: landZ, y: bestY, platform: bestPf };
}

function resolveCurrentLocationInfo(x, y, z, currentPlatform) {
  if (currentPlatform && currentPlatform.loc) {
    return { name: currentPlatform.loc, sub: currentPlatform.sub || '' };
  }
  if (y >= 16.4 && x < -26.0 && z > 14.0) return { name: '本館 屋上塔屋', sub: '最上階' };
  if (y >= 14.4 && z > 12.0) return { name: '本館 屋上', sub: 'RF' };
  if (y >= 13.5 && Math.hypot(x - (-22.2), z - (-20.5)) < 4.5) return { name: '天文台ドーム', sub: '最上展望' };
  if (y >= 11.8 && x >= -36.5 && x <= -17.5 && z <= -15.0) return { name: '天文台', sub: '屋上' };
  if (y >= 10.8 && z < -12.0) return { name: '特別教室棟 屋上', sub: '屋上' };
  if (y >= 10.8 && x > 35.0) return { name: 'メディアセンター 屋上', sub: '屋上' };
  if (y >= 10.6) return { name: '本館 4F 外廊下', sub: '4F' };
  if (y >= 0.5 && x >= 38.8 && x <= 63.6 && z >= -5.0 && z <= -1.2) {
    return { name: 'メディアC 北側外階段・テラス', sub: y >= 7.0 ? '3F' : (y >= 3.2 ? '2F' : '1F') };
  }
  if (y >= 7.0) {
    if (x > 27.5 && z > 11.0) return { name: '3F 露天渡り廊下', sub: '3F' };
    if (x >= 11.5 && x <= 20.5 && z > -14.5 && z < 13.5) return { name: '屋上の渡り廊下', sub: '3F' };
    return z < 0 ? { name: '特別教室棟 3F 外廊下', sub: '3F' } : { name: '本館 3F 外廊下', sub: '3F' };
  }
  if (y >= 3.2) {
    if (x >= -56.6 && x <= -46.3 && z >= 12.5 && z <= 25.8) return { name: '本館 2F 西テラス', sub: '2F' };
    if (x >= -37.5 && x <= -33.2 && z > -14.5 && z < 13.5) return { name: '2F 西側渡り廊下', sub: '2F' };
    if (x > 27.5 && z > 11.0) return { name: '2F 連絡渡り廊下', sub: '2F' };
    return z < 0 ? { name: '特別教室棟 2F 外廊下', sub: '2F' } : { name: '本館 2F 外廊下', sub: '2F' };
  }
  // 1F ground areas
  if (x <= -123.0) return { name: 'グラウンド（人工芝）', sub: '1F' };
  if (x < -66.8) return { name: 'グラウンド（トラック）', sub: '1F' };
  if (z >= 78.5) return { name: '京教ロード', sub: '1F' };
  if (x >= 11.0 && x <= 26.5 && z >= 26.5 && z <= 46.5) return { name: '常香庵・前庭', sub: '1F' };
  if (z >= 25.5) return { name: '正面ロータリー・前庭', sub: '1F' };
  if (x >= 11.0 && x <= 22.0 && z >= -7.0 && z <= -0.5) return { name: '生徒昇降口', sub: '1F' };
  if (z <= -70.0) return { name: '体育館前', sub: '1F' };
  if (z <= -26.0) return { name: '体育館への道', sub: '1F' };
  if (x >= -33.5 && x <= 11.5 && z >= -14.8 && z <= 14.2) return { name: '校章の中庭コート', sub: '1F' };
  if (x > 20.0) return { name: '生徒昇降口 広場', sub: '1F' };
  return { name: 'キャンパス 1F', sub: '1F' };
}

// ============================================================================
// 9C. 「7つの星集め（Star Hunt）」ミニゲーム ＋ Web Audio API 合成サウンド（キラリン＋にゃー）
//     - 3難易度バケット（初級8→2・中級8→3・上級8→2、上級のうち1個以上は本館屋上or天文台を保証）
//     - 全星 castShadow=false / MeshBasicMaterial の超軽量立体スター（静止時はGPU描画停止に完全追従）
// ============================================================================
const STAR_CANDIDATES = {
  easy: [
    { id: 'st-e-kyokyo',  x: -30.4,  y: 0.08, z: 162.0, label: '京教ロード並木道' },
    { id: 'st-e-rotary',  x: -29.0,  y: 0.09, z: 33.2,  label: '正面ロータリー' },
    { id: 'st-e-jokoan',  x: 17.5,   y: 0.18, z: 35.8,  label: '常香庵 茶庭門前' },
    { id: 'st-e-piloti',  x: 16.0,   y: 0.36, z: -3.9,  label: '生徒昇降口 ピロティ' },
    { id: 'st-e-court',   x: -10.8,  y: 0.16, z: 0.04,  label: '校章の中庭コート' },
    { id: 'st-e-track',   x: -95.0,  y: 0.04, z: 27.5,  label: 'グラウンド 土トラック' },
    { id: 'st-e-turf',    x: -159.5, y: 0.04, z: 27.5,  label: 'グラウンド 人工芝' },
    { id: 'st-e-gym',     x: 24.0,   y: 0.00, z: -72.2, label: '体育館前アプローチ' }
  ],
  mid: [
    { id: 'st-m-canopy',  x: 20.8,   y: 3.53, z: -3.9,  label: '生徒昇降口 ひさし' },
    { id: 'st-m-wter',    x: -51.4,  y: 4.04, z: 20.0,  label: '本館 2F 西テラス' },
    { id: 'st-m-m2rail',  x: -8.0,   y: 5.16, z: 12.74, label: '本館 2F 手すり' },
    { id: 'st-m-s2rail',  x: -10.0,  y: 5.16, z: -13.18, label: '特別教室棟 2F 手すり' },
    { id: 'st-m-wbeam',   x: -35.4,  y: 6.18, z: -14.80, label: '西側渡り廊下 門型梁' },
    { id: 'st-m-m3rail',  x: -22.0,  y: 8.76, z: 12.74, label: '本館 3F 手すり' },
    { id: 'st-m-sky3',    x: 31.6,   y: 9.06, z: 12.52, label: '3F 渡り廊下 パイプ手すり' },
    { id: 'st-m-crbeam',  x: 16.0,   y: 9.86, z: -14.78, label: '屋上渡り廊下 門型梁' }
  ],
  hard: [
    { id: 'st-h-mroof-e', x: 22.0,   y: 14.82, z: 19.5,  label: '本館 屋上（東端）', priority: true },
    { id: 'st-h-mroof-r', x: -41.5,  y: 15.98, z: 12.62, label: '本館 屋上手すり', priority: true },
    { id: 'st-h-mpent',   x: -32.3,  y: 17.87, z: 19.8,  label: '本館 屋上塔屋', priority: true },
    { id: 'st-h-obsbase', x: -19.6,  y: 12.42, z: -18.0, label: '天文台 ドーム基壇', priority: true },
    { id: 'st-h-obsdeck', x: -31.0,  y: 13.68, z: -20.8, label: '天文台 展望デッキ', priority: true },
    { id: 'st-h-obsdome', x: -22.2,  y: 16.10, z: -20.5, label: '天文台ドーム頂上', priority: true },
    { id: 'st-h-wtank',   x: 14.2,   y: 14.62, z: -20.5, label: '特別教室棟 高架水槽上' },
    { id: 'st-h-mcroof',  x: 40.0,   y: 11.22, z: 15.5,  label: 'メディアセンター 屋上' }
  ]
};

function shufflePick(arr, count) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy.slice(0, count);
}

function pickSevenStars() {
  const easyPicks = shufflePick(STAR_CANDIDATES.easy, 2);
  const midPicks = shufflePick(STAR_CANDIDATES.mid, 3);
  const hardPriority = STAR_CANDIDATES.hard.filter((c) => c.priority);
  const firstHard = shufflePick(hardPriority, 1)[0];
  const restHard = STAR_CANDIDATES.hard.filter((c) => c.id !== firstHard.id);
  const secondHard = shufflePick(restHard, 1)[0];
  return [...easyPicks, ...midPicks, firstHard, secondHard];
}

function createStarGeometry(outerR = 0.28, innerR = 0.125, depth = 0.10) {
  // Ultra-lightweight 20-triangle faceted 3D 5-pointed star (zero external assets)
  const positions = [];
  const ring = [];
  for (let i = 0; i < 10; i++) {
    const ang = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    ring.push([Math.cos(ang) * r, Math.sin(ang) * r]);
  }
  for (let i = 0; i < 10; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % 10];
    // Front pyramid face
    positions.push(0, 0, depth, a[0], a[1], 0, b[0], b[1], 0);
    // Back pyramid face (reversed winding)
    positions.push(0, 0, -depth, b[0], b[1], 0, a[0], a[1], 0);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

class CatStarSynth {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this._noiseBuf = null;
  }

  unlock() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch (_) {}
  }

  setEnabled(on) {
    this.enabled = !!on;
  }

  _getNoiseBuffer() {
    if (this._noiseBuf || !this.ctx) return this._noiseBuf;
    const len = Math.floor(this.ctx.sampleRate * 0.25);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this._noiseBuf = buf;
    return buf;
  }

  playCollect(isComplete = false) {
    if (!this.enabled) return;
    try {
      this.unlock();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const now = this.ctx.currentTime + 0.01;
      this._playChime(now, isComplete);
      this._playMeow(now + 0.03, isComplete);
    } catch (_) {}
  }

  // Cheerful soft "ポンッ♪" pop + gentle breeze puff when paw parachute opens
  playParachuteOpen() {
    if (!this.enabled) return;
    try {
      this.unlock();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const ctx = this.ctx;
      const t0 = ctx.currentTime + 0.008;

      // 1) Cute buoyant pop tone (310Hz -> 690Hz)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(310, t0);
      osc.frequency.exponentialRampToValueAtTime(690, t0 + 0.085);
      osc.frequency.exponentialRampToValueAtTime(580, t0 + 0.14);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.14, t0 + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.18);

      // 2) Soft canopy billow breeze puff (filtered cached white noise)
      const noiseBuf = this._getNoiseBuffer();
      if (noiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.setValueAtTime(1.4, t0);
        bp.frequency.setValueAtTime(750, t0);
        bp.frequency.exponentialRampToValueAtTime(1550, t0 + 0.15);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, t0);
        nGain.gain.linearRampToValueAtTime(0.065, t0 + 0.025);
        nGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
        src.connect(bp);
        bp.connect(nGain);
        nGain.connect(ctx.destination);
        src.start(t0);
        src.stop(t0 + 0.20);
      }
    } catch (_) {}
  }

  // Crisp subtle "シュッ" fold-away sound when closing parachute manually mid-air
  playParachuteClose() {
    if (!this.enabled) return;
    try {
      this.unlock();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const ctx = this.ctx;
      const t0 = ctx.currentTime + 0.008;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, t0);
      osc.frequency.exponentialRampToValueAtTime(220, t0 + 0.09);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.075, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.105);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.12);

      const noiseBuf = this._getNoiseBuffer();
      if (noiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.setValueAtTime(2.0, t0);
        bp.frequency.setValueAtTime(1950, t0);
        bp.frequency.exponentialRampToValueAtTime(620, t0 + 0.10);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, t0);
        nGain.gain.linearRampToValueAtTime(0.06, t0 + 0.014);
        nGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.115);
        src.connect(bp);
        bp.connect(nGain);
        nGain.connect(ctx.destination);
        src.start(t0);
        src.stop(t0 + 0.13);
      }
    } catch (_) {}
  }

  // Energetic "にゃん♪" + airy wind whoosh when diving out of the Paw Hot-Air Balloon
  playSkydiveLaunch() {
    if (!this.enabled) return;
    this.playJumpMeow();
    try {
      this.unlock();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const ctx = this.ctx;
      const t0 = ctx.currentTime + 0.01;
      const dur = 0.42;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) ch[i] = (Math.random() * 2 - 1) * 0.5;
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(1.4, t0);
      bp.frequency.setValueAtTime(1250, t0);
      bp.frequency.exponentialRampToValueAtTime(420, t0 + dur);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.095, t0 + 0.055);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      noise.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      noise.start(t0);
      noise.stop(t0 + dur + 0.02);
    } catch (_) {}
  }

  // Short chirpy "にゃんっ♪" feline voice ONLY on real ground/platform leaps (±5% pitch variance)
  playJumpMeow() {
    if (!this.enabled) return;
    try {
      this.unlock();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const ctx = this.ctx;
      const t0 = ctx.currentTime + 0.006;
      const dur = 0.165;
      const pitchMul = 0.95 + Math.random() * 0.10; // ±5% natural organic variance

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';

      const f0 = 630 * pitchMul;
      const fPeak = 935 * pitchMul;
      const fEnd = 745 * pitchMul;
      osc1.frequency.setValueAtTime(f0, t0);
      osc1.frequency.exponentialRampToValueAtTime(fPeak, t0 + 0.055);
      osc1.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur);

      osc2.frequency.setValueAtTime(f0 * 1.005, t0);
      osc2.frequency.exponentialRampToValueAtTime(fPeak * 1.005, t0 + 0.055);
      osc2.frequency.exponentialRampToValueAtTime(fEnd * 1.005, t0 + dur);

      const formant = ctx.createBiquadFilter();
      formant.type = 'bandpass';
      formant.Q.setValueAtTime(2.9, t0);
      formant.frequency.setValueAtTime(1080 * pitchMul, t0);
      formant.frequency.exponentialRampToValueAtTime(1820 * pitchMul, t0 + 0.06);
      formant.frequency.exponentialRampToValueAtTime(1240 * pitchMul, t0 + dur);

      const smooth = ctx.createBiquadFilter();
      smooth.type = 'lowpass';
      smooth.frequency.setValueAtTime(2600, t0);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(0.115, t0 + 0.022);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc1.connect(formant);
      osc2.connect(formant);
      formant.connect(smooth);
      smooth.connect(env);
      env.connect(ctx.destination);

      osc1.start(t0);
      osc2.start(t0);
      osc1.stop(t0 + dur + 0.02);
      osc2.stop(t0 + dur + 0.02);
    } catch (_) {}
  }

  // Light, cute "て・ち・て・ち…" paw-pad tap synced to quadruped footfalls (zero heavy bass, 35–40ms crisp envelope)
  // Soft sleepy "ふわぁ〜…" yawn synth (gentle rising->falling arc + airy breath; skips when tab hidden)
  playYawn() {
    if (!this.enabled || document.hidden) return;
    try {
      this.unlock();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const ctx = this.ctx;
      const t0 = ctx.currentTime + 0.02;
      const dur = 1.25;

      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(380, t0);
      osc.frequency.exponentialRampToValueAtTime(590, t0 + 0.42);
      osc.frequency.exponentialRampToValueAtTime(285, t0 + dur);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1100, t0);
      lp.frequency.exponentialRampToValueAtTime(620, t0 + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.048, t0 + 0.30);
      gain.gain.linearRampToValueAtTime(0.036, t0 + 0.85);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);

      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) ch[i] = (Math.random() * 2 - 1) * 0.45;
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(1.8, t0);
      bp.frequency.setValueAtTime(920, t0);
      bp.frequency.exponentialRampToValueAtTime(540, t0 + dur);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, t0);
      nGain.gain.linearRampToValueAtTime(0.026, t0 + 0.35);
      nGain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(t0);
      noise.stop(t0 + dur + 0.03);
    } catch (_) {}
  }

  // Emote 1: Soft rhythmic fur-grooming brush ("くしっ、くしっ…")
  playGroomBrush() {
    if (!this.enabled || document.hidden) return;
    try {
      this.unlock();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const ctx = this.ctx;
      const noiseBuf = this._getNoiseBuffer();
      if (!noiseBuf) return;
      [0.45, 1.27, 2.09].forEach((offset) => {
        const t0 = ctx.currentTime + offset;
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.setValueAtTime(2.6, t0);
        bp.frequency.setValueAtTime(2400, t0);
        bp.frequency.exponentialRampToValueAtTime(1600, t0 + 0.14);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.022, t0 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.15);
        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(t0);
        src.stop(t0 + 0.16);
      });
    } catch (_) {}
  }

  // Emote 2: Cozy low cat purr ("ゴロゴロ…", ~26Hz AM on warm 56Hz tone, ~2.0s)
  playPurr() {
    if (!this.enabled || document.hidden) return;
    try {
      this.unlock();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const ctx = this.ctx;
      const t0 = ctx.currentTime + 0.55;
      const dur = 2.05;
      const carrier = ctx.createOscillator();
      carrier.type = 'triangle';
      carrier.frequency.setValueAtTime(56, t0);
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(25.5, t0);
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.setValueAtTime(0.018, t0);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(210, t0);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(0.034, t0 + 0.25);
      env.gain.linearRampToValueAtTime(0.030, t0 + dur - 0.35);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      lfo.connect(lfoDepth);
      lfoDepth.connect(env.gain);
      carrier.connect(lp);
      lp.connect(env);
      env.connect(ctx.destination);
      carrier.start(t0);
      lfo.start(t0);
      carrier.stop(t0 + dur + 0.04);
      lfo.stop(t0 + dur + 0.04);
    } catch (_) {}
  }

  // Emote 3: Tiny soft airy sigh ("ふぅー…") at peak yoga cat stretch
  playStretchSigh() {
    if (!this.enabled || document.hidden) return;
    try {
      this.unlock();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const ctx = this.ctx;
      const t0 = ctx.currentTime + 0.72;
      const dur = 0.85;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) ch[i] = (Math.random() * 2 - 1) * 0.4;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(680, t0);
      lp.frequency.exponentialRampToValueAtTime(340, t0 + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.028, t0 + 0.22);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(lp);
      lp.connect(g);
      g.connect(ctx.destination);
      src.start(t0);
      src.stop(t0 + dur + 0.03);
    } catch (_) {}
  }

  // Emote 4: Light rapid ear-scratch rustle ("カサカサッ") + soft head-shake flutter ("ブルッ")
  playEarScratch() {
    if (!this.enabled || document.hidden) return;
    try {
      this.unlock();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const ctx = this.ctx;
      const noiseBuf = this._getNoiseBuffer();
      if (!noiseBuf) return;
      for (let i = 0; i < 8; i++) {
        const t0 = ctx.currentTime + 0.42 + i * 0.145;
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.setValueAtTime(2.8, t0);
        bp.frequency.setValueAtTime(2700 + (i % 2) * 320, t0);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.020, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.065);
        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(t0);
        src.stop(t0 + 0.075);
      }
      // Subtle low flutter for head shake ("ブルッ") at ~1.95s
      const ts = ctx.currentTime + 1.95;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, ts);
      osc.frequency.exponentialRampToValueAtTime(75, ts + 0.26);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, ts);
      sg.gain.linearRampToValueAtTime(0.026, ts + 0.05);
      sg.gain.exponentialRampToValueAtTime(0.0001, ts + 0.28);
      osc.connect(sg);
      sg.connect(ctx.destination);
      osc.start(ts);
      osc.stop(ts + 0.30);
    } catch (_) {}
  }

  // Soft distant reply "にゃーん♪" from off-screen when player calls cat back from its stroll
  playDistantMeow() {
    if (!this.enabled || document.hidden) return;
    try {
      this.unlock();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const ctx = this.ctx;
      const t0 = ctx.currentTime + 0.02;
      const dur = 0.34;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, t0);
      osc.frequency.exponentialRampToValueAtTime(960, t0 + 0.11);
      osc.frequency.exponentialRampToValueAtTime(720, t0 + dur);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(2.4, t0);
      bp.frequency.setValueAtTime(1250, t0);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.068, t0 + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch (_) {}
  }

  playPawStep(isDashing = false, gainScale = 1.0) {
    if (!this.enabled || document.hidden) return;
    try {
      this.unlock();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const ctx = this.ctx;
      const t0 = ctx.currentTime + 0.003;

      // Alternate odd ("て": x1.06) and even ("ち": x0.95) steps + ±2% micro-jitter + +9% dash lift
      this._stepParity = this._stepParity ? 0 : 1;
      const parityMul = this._stepParity ? 1.06 : 0.95;
      const jitter = 0.98 + Math.random() * 0.04;
      const dashMul = isDashing ? 1.09 : 1.0;
      const pitchScale = parityMul * dashMul * jitter;

      // 1) Main rounded mid-high tone: soft felt-marimba "ちょん" pitch drop (1120Hz -> 700Hz, zero low-end)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const pitchDropDur = isDashing ? 0.026 : 0.032;
      const toneDur = isDashing ? 0.035 : 0.042;
      osc.frequency.setValueAtTime(1120 * pitchScale, t0);
      osc.frequency.exponentialRampToValueAtTime(700 * pitchScale, t0 + pitchDropDur);

      const gMul = Math.max(0.05, Math.min(1.0, gainScale));
      const tonePeak = (isDashing ? 0.052 : 0.044) * gMul;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(tonePeak, t0 + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + toneDur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = () => {
        try { osc.disconnect(); gain.disconnect(); } catch (_) {}
      };
      osc.start(t0);
      osc.stop(t0 + toneDur + 0.006);

      // 2) Crisp dry paw-pad contact attack (1800–2400Hz bandpass noise, 18ms ultra-short decay, zero bass mud)
      const noiseBuf = this._getNoiseBuffer();
      if (noiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.setValueAtTime(2.4, t0);
        bp.frequency.setValueAtTime(Math.min(2400, Math.max(1800, 2050 * pitchScale)), t0);

        const nGain = ctx.createGain();
        const tapDur = isDashing ? 0.016 : 0.019;
        const tapPeak = (isDashing ? 0.026 : 0.020) * gMul;
        nGain.gain.setValueAtTime(0.0001, t0);
        nGain.gain.linearRampToValueAtTime(tapPeak, t0 + 0.0025);
        nGain.gain.exponentialRampToValueAtTime(0.0001, t0 + tapDur);

        src.connect(bp);
        bp.connect(nGain);
        nGain.connect(ctx.destination);
        src.onended = () => {
          try { src.disconnect(); bp.disconnect(); nGain.disconnect(); } catch (_) {}
        };
        src.start(t0);
        src.stop(t0 + tapDur + 0.006);
      }
    } catch (_) {}
  }

  _playChime(t0, isComplete) {
    const ctx = this.ctx;
    const notes = isComplete
      ? [
          { f: 1046.5, dt: 0.00, dur: 0.34, g: 0.14 }, // C6
          { f: 1318.5, dt: 0.08, dur: 0.34, g: 0.14 }, // E6
          { f: 1568.0, dt: 0.16, dur: 0.38, g: 0.15 }, // G6
          { f: 1975.5, dt: 0.24, dur: 0.42, g: 0.13 }, // B6
          { f: 2093.0, dt: 0.34, dur: 0.62, g: 0.16 }  // C7
        ]
      : [
          { f: 1318.5, dt: 0.00, dur: 0.24, g: 0.13 }, // E6
          { f: 1975.5, dt: 0.075, dur: 0.34, g: 0.15 } // B6 ("キラリン♪")
        ];

    notes.forEach(({ f, dt, dur, g }) => {
      const start = t0 + dt;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      overtone.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);
      overtone.frequency.setValueAtTime(f * 2.0, start);

      const overGain = ctx.createGain();
      overGain.gain.setValueAtTime(0.18, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(g, start + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + dur + 0.02);
      overtone.stop(start + dur + 0.02);
    });
  }

  _playMeow(t0, isComplete) {
    const ctx = this.ctx;
    const dur = isComplete ? 0.56 : 0.30;
    const jitter = (Math.random() - 0.5) * 48;

    // Warm feline vocal source (sawtooth + triangle) -> formant bandpass + soft lowpass
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';

    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.Q.setValueAtTime(3.2, t0);

    const smooth = ctx.createBiquadFilter();
    smooth.type = 'lowpass';
    smooth.frequency.setValueAtTime(2400, t0);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);

    if (isComplete) {
      // Happy longer expressive "にゃ〜お♪"
      const fStart = 530 + jitter;
      osc1.frequency.setValueAtTime(fStart, t0);
      osc1.frequency.exponentialRampToValueAtTime(870 + jitter, t0 + 0.14);
      osc1.frequency.exponentialRampToValueAtTime(780 + jitter, t0 + 0.34);
      osc1.frequency.exponentialRampToValueAtTime(570 + jitter, t0 + dur);

      osc2.frequency.setValueAtTime(fStart * 1.005, t0);
      osc2.frequency.exponentialRampToValueAtTime((870 + jitter) * 1.005, t0 + 0.14);
      osc2.frequency.exponentialRampToValueAtTime((780 + jitter) * 1.005, t0 + 0.34);
      osc2.frequency.exponentialRampToValueAtTime((570 + jitter) * 1.005, t0 + dur);

      formant.frequency.setValueAtTime(920, t0);
      formant.frequency.exponentialRampToValueAtTime(1680, t0 + 0.16);
      formant.frequency.exponentialRampToValueAtTime(860, t0 + dur);

      env.gain.linearRampToValueAtTime(0.16, t0 + 0.055);
      env.gain.setValueAtTime(0.15, t0 + 0.30);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    } else {
      // Chirpy cute "にゃー♪"
      const fStart = 560 + jitter;
      osc1.frequency.setValueAtTime(fStart, t0);
      osc1.frequency.exponentialRampToValueAtTime(790 + jitter, t0 + 0.09);
      osc1.frequency.exponentialRampToValueAtTime(610 + jitter, t0 + dur);

      osc2.frequency.setValueAtTime(fStart * 1.006, t0);
      osc2.frequency.exponentialRampToValueAtTime((790 + jitter) * 1.006, t0 + 0.09);
      osc2.frequency.exponentialRampToValueAtTime((610 + jitter) * 1.006, t0 + dur);

      formant.frequency.setValueAtTime(960, t0);
      formant.frequency.exponentialRampToValueAtTime(1550, t0 + 0.10);
      formant.frequency.exponentialRampToValueAtTime(900, t0 + dur);

      env.gain.linearRampToValueAtTime(0.15, t0 + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    }

    osc1.connect(formant);
    osc2.connect(formant);
    formant.connect(smooth);
    smooth.connect(env);
    env.connect(ctx.destination);

    osc1.start(t0);
    osc2.start(t0);
    osc1.stop(t0 + dur + 0.02);
    osc2.stop(t0 + dur + 0.02);
  }
}

function createPawBalloonTexture() {
  // Crisp 512x512 CanvasTexture (generated once, zero jaggies)
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const stripes = 8;
  const sw = c.width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#e07b2e' : '#f9f5ec';
    ctx.fillRect(i * sw, 0, sw + 1, c.height);
  }
  // Clean equator trim band
  ctx.fillStyle = 'rgba(154, 76, 22, 0.24)';
  ctx.fillRect(0, 352, c.width, 20);
  // Crisp high-res cat paw-print medallions on opposite sides (compensated for sphere UV aspect)
  const drawPaw = (cx, cy) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1.0, 1.38);
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c8651e';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.fillStyle = '#b45318';
    ctx.beginPath();
    ctx.ellipse(0, 10, 18.5, 14.5, 0, 0, Math.PI * 2);
    ctx.fill();
    [[-19, -9], [-7.5, -20.5], [7.5, -20.5], [19, -9]].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.ellipse(dx, dy, 7.0, 8.6, dx * 0.022, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  };
  drawPaw(128, 232);
  drawPaw(384, 232);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

class PawHotAirBalloon {
  constructor(parentGroup) {
    this.root = new THREE.Group();
    this.root.name = 'WalkPawBalloonGroup';
    this.root.visible = false;
    parentGroup.add(this.root);

    const envMat = new THREE.MeshLambertMaterial({ map: createPawBalloonTexture() });
    const throatMat = new THREE.MeshLambertMaterial({ color: 0xe68436 });
    const wickerMat = new THREE.MeshLambertMaterial({ color: 0xa46e3c });
    const rimMat = new THREE.MeshLambertMaterial({ color: 0x7a4d24 });
    const burnerMat = new THREE.MeshBasicMaterial({ color: 0xffc65c });
    const ropeMat = new THREE.LineBasicMaterial({ color: 0xd8cdb8 });

    // Compact cat-sized mini hot-air balloon (~37% scale so it never blocks the campus view!)
    const envelope = new THREE.Mesh(new THREE.SphereGeometry(0.96, 22, 16), envMat);
    envelope.scale.set(1.0, 1.15, 1.0);
    envelope.position.set(0, 1.98, 0);
    const throat = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.27, 0.48, 16), throatMat);
    throat.position.set(0, 1.02, 0);
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.10, 8), burnerMat);
    burner.position.set(0, 0.80, 0);
    this.root.add(envelope, throat, burner);

    // 4 slender suspension ropes
    const rPts = [
      -0.22, 0.80, -0.22, -0.25, 0.32, -0.25,
       0.22, 0.80, -0.22,  0.25, 0.32, -0.25,
      -0.22, 0.80,  0.22, -0.25, 0.32,  0.25,
       0.22, 0.80,  0.22,  0.25, 0.32,  0.25
    ];
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPts, 3));
    this.root.add(new THREE.LineSegments(rGeo, ropeMat));

    // Snug cat-sized wicker gondola basket (cat's face & ears peek adorably above the 0.32m rim!)
    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      this.root.add(m);
    };
    addBox(0.56, 0.08, 0.56, 0, 0.04, 0, wickerMat);   // floor (top Y=0.08)
    addBox(0.56, 0.22, 0.05, 0, 0.19, -0.26, wickerMat);
    addBox(0.56, 0.22, 0.05, 0, 0.19,  0.26, wickerMat);
    addBox(0.05, 0.22, 0.48, -0.26, 0.19, 0, wickerMat);
    addBox(0.05, 0.22, 0.48,  0.26, 0.19, 0, wickerMat);
    addBox(0.60, 0.04, 0.07, 0, 0.31, -0.26, rimMat);
    addBox(0.60, 0.04, 0.07, 0, 0.31,  0.26, rimMat);
    addBox(0.07, 0.04, 0.52, -0.26, 0.31, 0, rimMat);
    addBox(0.07, 0.04, 0.52,  0.26, 0.31, 0, rimMat);

    this.root.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });

    this.state = 'hidden'; // 'hidden' | 'riding' | 'departing'
    this.pos = new THREE.Vector3(58, 112, 58);
    this.dir = new THREE.Vector3(-1, 0, -1).normalize();
    this.speed = 7.4;
    this.flightElapsed = 0;
    this.maxFlightTime = 26.0;
    this.departElapsed = 0;
    this.yaw = Math.atan2(-this.dir.x, -this.dir.z);
  }

  isActive() {
    return this.state !== 'hidden';
  }

  startFlight() {
    // High panoramic pass at 112m altitude overlooking the entire campus, surrounding town & all rooftop stars
    this.pos.set(58, 112.0, 58);
    this.dir.set(-134, 0, -134).normalize();
    this.yaw = Math.atan2(-this.dir.x, -this.dir.z);
    this.flightElapsed = 0;
    this.departElapsed = 0;
    this.state = 'riding';
    this.root.position.copy(this.pos);
    this.root.rotation.set(0, this.yaw, 0);
    this.root.scale.set(1, 1, 1);
    this.root.visible = true;
  }

  startDepart() {
    if (this.state !== 'riding') return;
    this.state = 'departing';
    this.departElapsed = 0;
  }

  hideImmediate() {
    this.state = 'hidden';
    this.root.visible = false;
    this.root.scale.set(1, 1, 1);
  }

  update(dt) {
    if (this.state === 'hidden') return { reachedEnd: false };
    this.flightElapsed += dt;
    const bob = Math.sin(this.flightElapsed * 1.65) * 0.22;

    if (this.state === 'riding') {
      this.pos.x += this.dir.x * this.speed * dt;
      this.pos.z += this.dir.z * this.speed * dt;
      this.root.position.set(this.pos.x, this.pos.y + bob, this.pos.z);
      this.root.rotation.set(0, this.yaw, Math.sin(this.flightElapsed * 1.2) * 0.03);
      return { reachedEnd: this.flightElapsed >= this.maxFlightTime };
    }

    if (this.state === 'departing') {
      this.departElapsed += dt;
      this.pos.x += this.dir.x * (this.speed * 1.15) * dt;
      this.pos.z += this.dir.z * (this.speed * 1.15) * dt;
      this.pos.y += 2.4 * dt;
      this.root.position.set(this.pos.x, this.pos.y + bob, this.pos.z);
      const fadeDur = 3.6;
      if (this.departElapsed > 2.2) {
        const k = Math.max(0.02, 1 - (this.departElapsed - 2.2) / (fadeDur - 2.2));
        this.root.scale.setScalar(k);
      }
      if (this.departElapsed >= fadeDur) {
        this.hideImmediate();
      }
    }
    return { reachedEnd: false };
  }
}

class StarHuntManager {
  constructor(parentGroup) {
    this.group = new THREE.Group();
    this.group.name = 'WalkStarHuntGroup';
    parentGroup.add(this.group);

    this.starGeo = createStarGeometry(0.28, 0.125, 0.10);
    this.coreGeo = new THREE.OctahedronGeometry(0.11, 0);
    this.haloGeo = new THREE.RingGeometry(0.32, 0.48, 16);
    this.haloGeo.rotateX(-Math.PI / 2);
    this.shardGeo = new THREE.OctahedronGeometry(0.065, 0);

    this.starMat = new THREE.MeshBasicMaterial({ color: 0xffd84d });
    this.coreMat = new THREE.MeshBasicMaterial({ color: 0xfffbe0, transparent: true, opacity: 0.78 });

    this.stars = [];
    this.pops = [];
    this.total = 7;
    this.collected = 0;
    this._animTime = 0;
  }

  resetAndSpawn() {
    // Clear previous star meshes & pop particles
    this.stars.forEach((s) => {
      if (s.mesh && s.mesh.parent) s.mesh.parent.remove(s.mesh);
      if (s.haloMat) s.haloMat.dispose();
    });
    this.pops.forEach((p) => {
      if (p.grp && p.grp.parent) p.grp.parent.remove(p.grp);
      if (p.mat) p.mat.dispose();
    });
    this.stars = [];
    this.pops = [];
    this.collected = 0;

    const chosen = pickSevenStars();
    chosen.forEach((spot, idx) => {
      const holder = new THREE.Group();
      const baseY = spot.y + 0.48;
      holder.position.set(spot.x, baseY, spot.z);

      const starMesh = new THREE.Mesh(this.starGeo, this.starMat);
      starMesh.castShadow = false;
      starMesh.receiveShadow = false;
      const coreMesh = new THREE.Mesh(this.coreGeo, this.coreMat);
      coreMesh.castShadow = false;
      coreMesh.receiveShadow = false;
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xffe86b,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const haloMesh = new THREE.Mesh(this.haloGeo, haloMat);
      haloMesh.castShadow = false;
      haloMesh.receiveShadow = false;
      haloMesh.visible = false;
      holder.add(starMesh, coreMesh, haloMesh);
      this.group.add(holder);

      this.stars.push({
        spot,
        mesh: holder,
        haloMesh,
        haloMat,
        baseY,
        phase: idx * 0.92,
        collected: false
      });
    });
  }

  hasActivePop() {
    return this.pops.length > 0;
  }

  _spawnPop(x, y, z, isComplete) {
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    const mat = new THREE.MeshBasicMaterial({
      color: isComplete ? 0xfff08a : 0xffd54f,
      transparent: true,
      opacity: 1.0,
      depthWrite: false
    });
    const shards = [];
    const count = isComplete ? 12 : 8;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const speed = (isComplete ? 2.4 : 1.7) + (i % 3) * 0.35;
      const m = new THREE.Mesh(this.shardGeo, mat);
      m.castShadow = false;
      m.receiveShadow = false;
      grp.add(m);
      shards.push({
        mesh: m,
        vx: Math.cos(ang) * speed,
        vy: 1.5 + (i % 2) * 0.9,
        vz: Math.sin(ang) * speed
      });
    }
    this.group.add(grp);
    this.pops.push({ grp, mat, shards, age: 0, dur: isComplete ? 0.65 : 0.50 });
  }

  /**
   * Runs ONLY during Active frames (when player moves, looks, jumps, or pop particles animate).
   * Returns { collectedNow, isComplete } if a star was collected on this frame.
   */
  update(dt, catPos, camPos = null) {
    this._animTime += dt;
    let collectedNow = false;
    let isComplete = false;

    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      if (s.collected) continue;

      // Gentle spin + subtle vertical float (pauses automatically during Smart Idle sleep!)
      s.mesh.rotation.y += dt * 1.95;
      s.mesh.position.y = s.baseY + Math.sin(this._animTime * 2.6 + s.phase) * 0.075;

      // Distant aerial visibility boost: when viewed from high altitude (>14m), gently scale up + gleam ring
      if (camPos) {
        const cdx = camPos.x - s.spot.x;
        const cdy = camPos.y - s.baseY;
        const cdz = camPos.z - s.spot.z;
        const camDist = Math.hypot(cdx, cdy, cdz);
        const farBoost = smoothstep(14.0, 128.0, camDist);
        const visScale = 1.0 + farBoost * 2.35;
        s.mesh.scale.setScalar(visScale);
        if (farBoost > 0.02) {
          s.haloMesh.visible = true;
          const pulse = 0.65 + 0.25 * Math.sin(this._animTime * 4.4 + s.phase);
          s.haloMat.opacity = farBoost * pulse;
          const ringSc = 1.0 + farBoost * 1.65 + Math.sin(this._animTime * 3.2 + s.phase) * 0.14 * farBoost;
          s.haloMesh.scale.setScalar(ringSc);
        } else {
          s.haloMesh.visible = false;
        }
      }

      // Collection proximity check (~0.78m horizontal, ~0.85m vertical from cat torso)
      const dx = catPos.x - s.spot.x;
      const dz = catPos.z - s.spot.z;
      if (dx * dx + dz * dz <= 0.78 * 0.78 && Math.abs((catPos.y + 0.24) - s.baseY) <= 0.85) {
        s.collected = true;
        s.mesh.visible = false;
        this.collected++;
        collectedNow = true;
        isComplete = this.collected >= this.total;
        this._spawnPop(s.spot.x, s.mesh.position.y, s.spot.z, isComplete);
      }
    }

    // Update short-lived star burst particles
    for (let i = this.pops.length - 1; i >= 0; i--) {
      const p = this.pops[i];
      p.age += dt;
      const t = Math.min(1, p.age / p.dur);
      p.mat.opacity = 1 - t * t;
      const sc = Math.max(0.01, (1 - t * 0.75));
      for (let j = 0; j < p.shards.length; j++) {
        const sh = p.shards[j];
        sh.vy -= 4.2 * dt;
        sh.mesh.position.x += sh.vx * dt;
        sh.mesh.position.y += sh.vy * dt;
        sh.mesh.position.z += sh.vz * dt;
        sh.mesh.rotation.x += dt * 7.0;
        sh.mesh.rotation.y += dt * 8.5;
        sh.mesh.scale.setScalar(sc);
      }
      if (p.age >= p.dur) {
        if (p.grp.parent) p.grp.parent.remove(p.grp);
        p.mat.dispose();
        this.pops.splice(i, 1);
      }
    }

    return { collectedNow, isComplete };
  }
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
    this.camPitch = 0.02;
    this.currentCamDist = 2.60;
    this.savedBirdCam = new THREE.Vector3();
    this.savedBirdTarget = new THREE.Vector3();
    this.savedFloor = 'all';

    // Avatar & 3D portal beacon group
    this.walkGroup = new THREE.Group();
    this.walkGroup.visible = false;
    this.scene.add(this.walkGroup);

    this.avatar = new ProceduralCatAvatar();
    this.walkGroup.add(this.avatar.root);

    // Randomized 7-Star Hunt mini-game + Web Audio chime/meow synth
    this.starHunt = new StarHuntManager(this.walkGroup);
    this.skyBalloon = new PawHotAirBalloon(this.walkGroup);
    this.skydiving = false;
    // Graduated Idle Easter Egg (2.8s sit -> 17s yawn/doze -> 60s slow stroll -> ~2.7s pause + slow return; pure setTimeout!)
    this._idleEggState = 'none'; // 'none' | 'sitting' | 'sat' | 'yawning' | 'dozing' | 'leaving' | 'away' | 'returning'
    this._sitTimer = null;
    this._yawnTimer = null;
    this._strollTimer = null;
    this._returnWaitTimer = null;
    this._strollProgress = 0;
    this._strollVecX = 1;
    this._strollVecZ = 0;
    this._strollSavedYaw = 0;
    this._strollRoute = null; // planned terrain-aware route ({ pattern:'A'|'B', dx, dz, totalDist, edgeDist, landDist, yStart, yLand, leaveDur, retDur })
    this._strollJumpHopPlayed = false;
    this._returnRunning = false;
    this.starSynth = new CatStarSynth();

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
    this._cancelIdleEgg({ snapCatBack: true });
    this._abortSkyBalloon();
    this._camSettling = false;
    this._signAnimating = false;
    this._ySettling = false;
    this._pendingCelebration = false;
    this._celebrateTargetYaw = null;
    this._celebrateLockUntil = 0;
    this._starPopTimer = null;

    // 3D Cat Parkour & Paw-Parachute physics state (zero Raycaster)
    this.vy = 0;
    this.velX = 0;
    this.velZ = 0;
    this.grounded = true;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.landSquash = 0;
    this._runMomentum = 0;
    this._dashMomentum = 0;
    this._isDashing = false;
    this._scannedSurfaces = null;
    this._currentPlatform = null;
    this.fallingDuration = 0;
    this.parachuteOpen = false;
    this.parachuteManualClosed = false;
    this._lastLocName = '';
    this._lastLocSub = '';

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
    this.elSkyHint = document.getElementById('walk-sky-hint');
    this.elEmoteArc = document.getElementById('walk-emote-arc');
    this._emoteMenuOpen = false;
    this._emoteProjVec = new THREE.Vector3();
    this._catTapStart = null;
    this.elPortalBtn = document.getElementById('walk-portal-pill');
    this.elPortalIcon = document.getElementById('walk-portal-icon');
    this.elPortalLabel = document.getElementById('walk-portal-label');
    this.elTopLeft = document.getElementById('walk-top-left');
    this.elLocPill = document.getElementById('walk-loc-pill');
    this.elLocName = document.getElementById('walk-loc-name');
    this.elLocSub = document.getElementById('walk-loc-sub');
    this.elStarPill = document.getElementById('walk-star-pill');
    this.elStarCount = document.getElementById('walk-star-count');
    this.elSoundBtn = document.getElementById('walk-sound-btn');
    this.elStarRetry = document.getElementById('walk-star-retry');
    this.elShuffleStars = document.getElementById('walk-btn-shuffle-stars');
    this.elJumpBtn = document.getElementById('walk-jump-btn');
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

  _updateLocationDisplay() {
    if (!this.elLocName) return;
    let info;
    if (this.skyBalloon && this.skyBalloon.state === 'riding') {
      info = { name: '上空', sub: '熱気球' };
    } else if (this.skydiving && !this.grounded && this.pos.y > 18.0) {
      info = { name: '上空', sub: this.parachuteOpen ? '滑空中' : '降下中' };
    } else {
      info = resolveCurrentLocationInfo(this.pos.x, this.pos.y, this.pos.z, this._currentPlatform);
    }
    if (info.name !== this._lastLocName) {
      this._lastLocName = info.name;
      this.elLocName.textContent = info.name;
    }
    if (this.elLocSub && info.sub !== this._lastLocSub) {
      this._lastLocSub = info.sub;
      this.elLocSub.textContent = info.sub;
    }
  }

  _syncStarHud(popPulse = false) {
    if (!this.starHunt) return;
    const complete = this.starHunt.collected >= this.starHunt.total;
    if (this.elStarCount) {
      this.elStarCount.textContent = `${this.starHunt.collected} / ${this.starHunt.total}`;
    }
    if (this.elStarPill) {
      this.elStarPill.classList.toggle('is-complete', complete);
      if (popPulse) {
        clearTimeout(this._starPopTimer);
        this.elStarPill.classList.remove('is-pop');
        void this.elStarPill.offsetWidth;
        this.elStarPill.classList.add('is-pop');
        this._starPopTimer = setTimeout(() => {
          if (this.elStarPill) this.elStarPill.classList.remove('is-pop');
        }, 260);
      }
    }
    if (this.elStarRetry) {
      this.elStarRetry.classList.toggle('is-visible', complete);
    }
  }

  _resetStarHunt() {
    this.avatar.stopCelebration();
    this._pendingCelebration = false;
    this._celebrateTargetYaw = null;
    this._celebrateLockUntil = 0;
    if (this.starHunt) {
      this.starHunt.resetAndSpawn();
      this._syncStarHud(false);
    }
    if (this.active) this.wakeWalkRender();
  }

  _toggleSound() {
    const nextOn = !this.starSynth.enabled;
    this.starSynth.setEnabled(nextOn);
    if (nextOn) this.starSynth.unlock();
    if (this.elSoundBtn) {
      this.elSoundBtn.classList.toggle('is-muted', !nextOn);
      this.elSoundBtn.setAttribute('aria-pressed', String(nextOn));
    }
  }

  _setParachuteOpen(open, { manual = false, playSound = true } = {}) {
    const next = !!open;
    if (next === this.parachuteOpen) return;
    this.parachuteOpen = next;
    if (next) {
      this.parachuteManualClosed = false;
      // Never act as a double-jump: clamp any slight upward residual velocity to 0
      if (this.vy > 0) this.vy = 0;
      this.avatar.setParachuteOpen(true);
      if (playSound) this.starSynth.playParachuteOpen();
    } else {
      if (manual) this.parachuteManualClosed = true;
      this.avatar.setParachuteOpen(false);
      if (playSound) this.starSynth.playParachuteClose();
    }
    this.wakeWalkRender();
  }

  _resetParachuteState({ immediate = false } = {}) {
    this.fallingDuration = 0;
    this.parachuteOpen = false;
    this.parachuteManualClosed = false;
    if (immediate) {
      this.avatar.resetParachuteImmediate();
    } else {
      this.avatar.setParachuteOpen(false);
    }
  }

  _clearIdleEggTimers() {
    if (this._sitTimer !== null) { clearTimeout(this._sitTimer); this._sitTimer = null; }
    if (this._yawnTimer !== null) { clearTimeout(this._yawnTimer); this._yawnTimer = null; }
    if (this._strollTimer !== null) { clearTimeout(this._strollTimer); this._strollTimer = null; }
    if (this._returnWaitTimer !== null) { clearTimeout(this._returnWaitTimer); this._returnWaitTimer = null; }
  }

  _scheduleIdleEggTimers() {
    if (!this.active || !this.grounded || this.skydiving) return;
    if (this.skyBalloon && this.skyBalloon.isActive()) return;
    if (this.avatar.celebrating || this._pendingCelebration) return;
    if (this._idleEggState !== 'none') return;
    if (this._sitTimer !== null || this._yawnTimer !== null || this._strollTimer !== null) return;

    // Pure setTimeout timeline (zero rAF / zero GPU cost while sleeping!)
    this._sitTimer = setTimeout(() => {
      this._sitTimer = null;
      this._startIdleSit();
    }, 2800);
    this._yawnTimer = setTimeout(() => {
      this._yawnTimer = null;
      this._startIdleYawn();
    }, 17000);
    this._strollTimer = setTimeout(() => {
      this._strollTimer = null;
      this._startIdleStrollLeave();
    }, 60000);
  }

  _startIdleSit() {
    if (!this.active || !this.grounded || this.skydiving) return;
    if (this.skyBalloon && this.skyBalloon.isActive()) return;
    if (this.avatar.celebrating || this._pendingCelebration) return;
    if (this._idleEggState !== 'none') return;
    if (this.avatar.sitProgress >= 0.999) {
      this._idleEggState = 'sat';
      return;
    }
    this._idleEggState = 'sitting';
    this.avatar.startGroundSit();
    this.wakeWalkRender();
  }

  _startIdleYawn() {
    if (!this.active || !this.grounded || this.skydiving) return;
    if (this.skyBalloon && this.skyBalloon.isActive()) return;
    if (this.avatar.celebrating || this._pendingCelebration) return;
    if (this._idleEggState !== 'none' && this._idleEggState !== 'sitting' && this._idleEggState !== 'sat') return;
    if (this._emoteMenuOpen) this._setEmoteMenuOpen(false);
    if (this.avatar.emoteType) this.avatar.stopEmote();
    this._idleEggState = 'yawning';
    this.avatar.startYawn();
    this.starSynth.playYawn();
    this.wakeWalkRender();
  }

  /**
   * Pre-scans 8 directions around current logical pos at 0.5m increments (up to 9.0m) using existing
   * collider & ground-height queries (zero Raycaster).
   * Returns:
   *  - Pattern A: flat continuous surface (|dy|<=0.42m) all the way off-screen
   *  - Pattern B: manageable drop ledge (0.42m < drop <= 4.5m) with safe landing floor to off-screen
   *  - null (Pattern C): cliff > 4.5m or blocked in all directions -> high-perch curled-up deep sleep!
   */
  _planIdleStrollRoute() {
    const ox = this.pos.x;
    const oy = this.pos.y;
    const oz = this.pos.z;
    // Camera-relative directions: sideways right/left, diagonal front-right/left, diagonal back-right/left, toward-camera-angled
    const sideSign = Math.random() < 0.5 ? 1 : -1;
    const relAngles = [
      sideSign * Math.PI * 0.50,
     -sideSign * Math.PI * 0.50,
      sideSign * Math.PI * 0.34,
     -sideSign * Math.PI * 0.34,
      sideSign * Math.PI * 0.68,
     -sideSign * Math.PI * 0.68,
      sideSign * Math.PI * 0.20,
     -sideSign * Math.PI * 0.20
    ];
    const tmpProj = this._emoteProjVec;
    const isOffScreen = (wx, wy, wz) => {
      tmpProj.set(wx, wy + 0.22, wz);
      tmpProj.project(this.camera);
      return tmpProj.z > 1.0 || Math.abs(tmpProj.x) > 1.16 || Math.abs(tmpProj.y) > 1.16;
    };

    let bestA = null;
    let bestB = null;
    const step = 0.5;
    const maxDist = 9.0;

    for (let ai = 0; ai < relAngles.length; ai++) {
      // Camera looks toward (-sin(camYaw), -cos(camYaw)); camera right is (cos(camYaw), -sin(camYaw))
      // Angle 0 = toward camera (+sin(camYaw), +cos(camYaw)); +/-PI/2 = camera right/left
      const ang = this.camYaw + relAngles[ai];
      const dx = Math.sin(ang);
      const dz = Math.cos(ang);

      let curX = ox, curZ = oz, curY = oy;
      let flatOnly = true;
      let jumpEdge = -1;
      let jumpLand = -1;
      let yBeforeJump = oy;
      let yAfterJump = oy;
      let offDist = -1;
      let aborted = false;

      for (let d = step; d <= maxDist + 0.01; d += step) {
        const nx = ox + dx * d;
        const nz = oz + dz * d;
        const outer = clampCampusOuter(nx, nz);
        if (Math.hypot(outer.x - nx, outer.z - nz) > 0.15) { aborted = true; break; }
        const res = resolveHorizontalSolids(curX, curZ, nx, nz, curY, true);
        if (Math.hypot(res.x - nx, res.z - nz) > 0.18) { aborted = true; break; }

        const sup = findSupportBelow(nx, nz, curY, curY, true, this._scannedSurfaces);
        const drop = curY - sup.topY;

        if (Math.abs(drop) <= 0.42) {
          curY = sup.topY;
        } else if (drop > 0.42 && drop <= 4.50 && flatOnly && d <= 5.5) {
          // Candidate Pattern B: manageable drop ledge! Check landing spot 1.0m further along
          const landD = d + 1.0;
          const lx = ox + dx * landD;
          const lz = oz + dz * landD;
          const lOuter = clampCampusOuter(lx, lz);
          const lRes = resolveHorizontalSolids(nx, nz, lx, lz, sup.topY, false);
          if (Math.hypot(lOuter.x - lx, lOuter.z - lz) > 0.15 || Math.hypot(lRes.x - lx, lRes.z - lz) > 0.22) {
            aborted = true;
            break;
          }
          const landSup = findSupportBelow(lx, lz, curY, curY, false, this._scannedSurfaces);
          const trueDrop = curY - landSup.topY;
          if (trueDrop < 0.42 || trueDrop > 4.50) {
            aborted = true;
            break;
          }
          flatOnly = false;
          jumpEdge = Math.max(0.25, d - 0.35);
          jumpLand = landD;
          yBeforeJump = curY;
          yAfterJump = landSup.topY;
          curY = landSup.topY;
          curX = lx;
          curZ = lz;
          d = landD;
          if (d >= 3.2 && isOffScreen(lx, curY, lz)) {
            offDist = d + 0.6;
            break;
          }
          continue;
        } else {
          // Drop > 4.5m cliff or steep wall up (>0.42m) or second drop
          aborted = true;
          break;
        }

        curX = nx;
        curZ = nz;
        if (d >= 3.5 && isOffScreen(nx, curY, nz)) {
          offDist = d + 0.6;
          break;
        }
      }

      if (!aborted && offDist > 0) {
        const cand = {
          pattern: flatOnly ? 'A' : 'B',
          dx,
          dz,
          totalDist: Math.min(maxDist, offDist),
          edgeDist: jumpEdge,
          landDist: jumpLand,
          yStart: yBeforeJump,
          yLand: yAfterJump,
          leaveDur: Math.max(4.1, Math.min(5.0, offDist * 0.92)),
          retDur: Math.max(3.6, Math.min(4.4, offDist * 0.82))
        };
        if (flatOnly) {
          if (!bestA) bestA = cand;
        } else {
          if (!bestB) bestB = cand;
        }
      }
    }
    return bestA || bestB || null;
  }

  _startIdleStrollLeave() {
    if (!this.active || !this.grounded || this.skydiving) return;
    if (this.skyBalloon && this.skyBalloon.isActive()) return;
    if (this.avatar.celebrating || this._pendingCelebration) return;
    if (this._idleEggState === 'leaving' || this._idleEggState === 'away' || this._idleEggState === 'returning' || this._idleEggState === 'curling' || this._idleEggState === 'curled' || this._idleEggState === 'waking') return;

    if (this._emoteMenuOpen) this._setEmoteMenuOpen(false);
    if (this.avatar.emoteType) this.avatar.stopEmote();
    this.avatar.stopYawnAndDoze();

    const route = this._planIdleStrollRoute();
    if (!route) {
      // Pattern C: Narrow high perch surrounded by >4.5m cliffs -> Ammonite curled-up deep sleep!
      this._idleEggState = 'curling';
      this._strollRoute = null;
      this.avatar.startCurlSleep();
      this.wakeWalkRender();
      return;
    }

    this._strollRoute = route;
    this._idleEggState = 'leaving';
    this._strollProgress = 0;
    this._strollJumpHopPlayed = false;
    this._strollSavedYaw = this.avatarYaw;
    this._strollVecX = route.dx;
    this._strollVecZ = route.dz;
    this.avatar.root.visible = true;
    this.wakeWalkRender();
  }

  _startIdleStrollReturn() {
    if (this._idleEggState !== 'away') return;
    this._clearIdleEggTimers();
    this._idleEggState = 'returning';
    this._returnRunning = false;
    this._strollProgress = 1.0;
    this._strollJumpHopPlayed = false;
    this.keys.clear();
    this.jumpBufferTimer = 0;
    this.starSynth.playDistantMeow();
    // Capricious ~2.7s pause before leisurely walking back in from off-screen (no UI text!)
    this._returnWaitTimer = setTimeout(() => {
      this._returnWaitTimer = null;
      if (!this.active || this._idleEggState !== 'returning') return;
      this._returnRunning = true;
      this._strollProgress = 1.0;
      this._strollJumpHopPlayed = false;
      this.avatar.root.visible = true;
      this.wakeWalkRender();
    }, 2700);
    this.wakeWalkRender();
  }

  _startCurlWakeUp() {
    if (this._idleEggState !== 'curling' && this._idleEggState !== 'curled') return;
    this._clearIdleEggTimers();
    this._idleEggState = 'waking';
    this.keys.clear();
    this.jumpBufferTimer = 0;
    this.avatar.startCurlWake();
    this.wakeWalkRender();
  }

  _cancelIdleEgg({ snapCatBack = true } = {}) {
    if (this._emoteMenuOpen) this._setEmoteMenuOpen(false);
    if (this.avatar && this.avatar.emoteType) this.avatar.stopEmote();
    this._clearIdleEggTimers();
    const prev = this._idleEggState;
    this._idleEggState = 'none';
    this._returnRunning = false;
    this._strollProgress = 0;
    this._strollRoute = null;
    this.avatar.stopYawnAndDoze();
    if (snapCatBack && prev !== 'none') {
      this.avatar.root.visible = true;
      this.avatar.root.position.copy(this.pos);
      this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
      this.avatar.setShadowOffset(0);
    }
  }

  _canOpenEmoteMenu() {
    if (!this.active || !this.grounded || this.skydiving) return false;
    if (this.skyBalloon && this.skyBalloon.isActive()) return false;
    if (this.parachuteOpen) return false;
    if (this.avatar.celebrating || this._pendingCelebration) return false;
    if (this._idleEggState === 'leaving' || this._idleEggState === 'away' || this._idleEggState === 'returning' || this._idleEggState === 'curling' || this._idleEggState === 'curled' || this._idleEggState === 'waking') return false;
    return true;
  }

  _getCatScreenPos() {
    this._emoteProjVec.set(this.pos.x, this.pos.y + 0.19, this.pos.z);
    this._emoteProjVec.project(this.camera);
    if (this._emoteProjVec.z > 1) return null;
    const x = (this._emoteProjVec.x * 0.5 + 0.5) * this._viewW;
    const y = (-this._emoteProjVec.y * 0.5 + 0.5) * this._viewH;
    return { x, y };
  }

  _positionEmoteArc() {
    if (!this._emoteMenuOpen || !this.elEmoteArc) return;
    const pt = this._getCatScreenPos();
    if (!pt) {
      this._setEmoteMenuOpen(false);
      return;
    }
    const cx = Math.max(96, Math.min(this._viewW - 96, pt.x));
    const cy = Math.max(108, Math.min(this._viewH - 64, pt.y - 26));
    this.elEmoteArc.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
  }

  _setEmoteMenuOpen(open) {
    const next = !!open && this._canOpenEmoteMenu();
    if (next === this._emoteMenuOpen) {
      if (next) this._positionEmoteArc();
      return;
    }
    this._emoteMenuOpen = next;
    if (this.elEmoteArc) {
      this.elEmoteArc.classList.toggle('is-open', next);
      this.elEmoteArc.setAttribute('aria-hidden', String(!next));
      if (next) this._positionEmoteArc();
    }
    if (next) this._clearIdleEggTimers();
    if (this.active) this.wakeWalkRender();
  }

  _triggerEmote(type) {
    if (!this._canOpenEmoteMenu()) return;
    this._setEmoteMenuOpen(false);
    this._cancelIdleEgg({ snapCatBack: false });
    // Oblique yaw tweak for grooming so cat does not stare directly at camera
    if (type === 'groom') {
      this.avatarYaw = this.camYaw + Math.PI * 0.72;
    }
    this.avatar.startEmote(type);
    if (type === 'groom') this.starSynth.playGroomBrush();
    else if (type === 'loaf') this.starSynth.playPurr();
    else if (type === 'stretch') this.starSynth.playStretchSigh();
    else if (type === 'scratch') this.starSynth.playEarScratch();
    this.wakeWalkRender();
  }

  _tryCatTap(clientX, clientY, startMeta) {
    if (!startMeta || !this._canOpenEmoteMenu()) return false;
    const dtMs = performance.now() - startMeta.t;
    const distPx = Math.hypot(clientX - startMeta.x, clientY - startMeta.y);
    if (dtMs > 280 || distPx > 8) return false;
    const pt = this._getCatScreenPos();
    if (pt && Math.hypot(clientX - pt.x, clientY - pt.y) <= 56) {
      if (this._idleEggState === 'yawning' || this._idleEggState === 'dozing') {
        this._cancelIdleEgg({ snapCatBack: false });
      }
      this._setEmoteMenuOpen(!this._emoteMenuOpen);
      return true;
    }
    if (this._emoteMenuOpen) {
      this._setEmoteMenuOpen(false);
    }
    return false;
  }

  /**
   * Called on any user input (keys, jump, drag, touch).
   * Returns true if the input should be consumed/locked (cat is away or returning).
   */
  _handleIdleEggInput({ keepEmote = false } = {}) {
    if (this._idleEggState === 'away') {
      this._startIdleStrollReturn();
      return true;
    }
    if (this._idleEggState === 'returning' || this._idleEggState === 'waking') {
      return true;
    }
    if (this._idleEggState === 'curling' || this._idleEggState === 'curled') {
      this._startCurlWakeUp();
      return true;
    }
    if (!keepEmote) {
      if (this._emoteMenuOpen) this._setEmoteMenuOpen(false);
      if (this.avatar.emoteType) this.avatar.stopEmote();
    }
    if (this._idleEggState !== 'none') {
      this._cancelIdleEgg({ snapCatBack: true });
    } else {
      this._clearIdleEggTimers();
    }
    return false;
  }

  _requestJump() {
    if (!this.active) return;
    this.starSynth.unlock();
    if (this._handleIdleEggInput()) return;
    if (this._popoverOpen) this._setPopoverOpen(false);
    if (this.avatar.celebrating || this._pendingCelebration) {
      this.avatar.stopCelebration();
      this._pendingCelebration = false;
      this._celebrateTargetYaw = null;
      this._celebrateLockUntil = 0;
    }

    // Riding the Paw Hot-Air Balloon -> Space / JUMP launches Fortnite-style skydive!
    if (this.skyBalloon && this.skyBalloon.state === 'riding') {
      this._launchSkydive();
      return;
    }

    // Mid-air Space / JUMP button toggles Paw Parachute (never a double-jump!)
    if (!this.grounded && this.coyoteTimer <= 0) {
      if (this.parachuteOpen) {
        this._setParachuteOpen(false, { manual: true, playSound: true });
        return;
      }
      const sup = findSupportBelow(this.pos.x, this.pos.z, this.pos.y, this.pos.y, false, this._scannedSurfaces);
      const heightAbove = Math.max(0, this.pos.y - sup.topY);
      if (heightAbove >= 1.2 && this.vy <= 0.5) {
        this._setParachuteOpen(true, { manual: true, playSound: true });
        return;
      }
      // Near ground (< 1.2m): allow standard jump-buffer right before touchdown
      if (heightAbove < 0.9) {
        this.jumpBufferTimer = 0.14;
      }
      this.wakeWalkRender();
      return;
    }

    this.jumpBufferTimer = 0.14;
    this.wakeWalkRender();
  }

  isIdleReady() {
    if (!this.active) return true;
    if (this.keys.size > 0 || this.mouseDragging || this.touchMoveId !== null || this.touchLookId !== null) {
      return false;
    }
    if (!this.grounded || Math.abs(this.vy) > 0.01 || this.landSquash > 0.005 || this.jumpBufferTimer > 0) {
      return false;
    }
    if (this._idleEggState === 'sitting' || this._idleEggState === 'yawning' || this._idleEggState === 'leaving' || this._idleEggState === 'returning' || this._idleEggState === 'curling' || this._idleEggState === 'waking') return false;
    if (this._idleEggState === 'away' || this._idleEggState === 'curled') return true;
    if (this.skydiving || (this.skyBalloon && this.skyBalloon.isActive())) return false;
    if (this.parachuteOpen || (this.avatar && this.avatar.isParachuteAnimating())) return false;
    if (this.starHunt && this.starHunt.hasActivePop()) return false;
    if (this._pendingCelebration || this._celebrateTargetYaw !== null) return false;
    if (this.avatar && (this.avatar.stride > 0.001 || this.avatar.dashBlend > 0.005 || this.avatar.isBusySitting())) return false;
    if (this._camSettling || this._signAnimating || this._ySettling) return false;
    if (this._idleEggState === 'none') this._scheduleIdleEggTimers();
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
        this.starSynth.unlock();
        this._setPopoverOpen(!this._popoverOpen);
      });
    }

    if (this.elBtnExit) {
      this.elBtnExit.addEventListener('click', (e) => {
        e.stopPropagation();
        this.exit();
      });
    }

    if (this.elSoundBtn) {
      this.elSoundBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._toggleSound();
        this._touchHudActivity();
      });
    }

    if (this.elStarRetry) {
      this.elStarRetry.addEventListener('click', (e) => {
        e.stopPropagation();
        this.starSynth.unlock();
        this._resetStarHunt();
        this._touchHudActivity();
      });
    }

    if (this.elShuffleStars) {
      this.elShuffleStars.addEventListener('click', (e) => {
        e.stopPropagation();
        this.starSynth.unlock();
        this._resetStarHunt();
        this._setPopoverOpen(false);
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
        this.starSynth.unlock();
        if (this._nearestPortal) {
          this.usePortal(this._nearestPortal);
        }
      });
    }

    if (this.elEmoteArc) {
      this.elEmoteArc.addEventListener('pointerdown', (e) => e.stopPropagation());
      this.elEmoteArc.querySelectorAll('[data-walk-emote]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.starSynth.unlock();
          this._triggerEmote(btn.dataset.walkEmote);
        });
      });
    }

    if (this.elJumpBtn) {
      const pressJump = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.elJumpBtn.classList.add('is-pressed');
        this._requestJump();
      };
      const releaseJump = (e) => {
        e.stopPropagation();
        this.elJumpBtn.classList.remove('is-pressed');
      };
      this.elJumpBtn.addEventListener('touchstart', pressJump, { passive: false });
      this.elJumpBtn.addEventListener('touchend', releaseJump, { passive: true });
      this.elJumpBtn.addEventListener('touchcancel', releaseJump, { passive: true });
      this.elJumpBtn.addEventListener('mousedown', pressJump);
      this.elJumpBtn.addEventListener('mouseup', releaseJump);
      this.elJumpBtn.addEventListener('mouseleave', releaseJump);
    }

    window.addEventListener('keydown', (e) => {
      if (!this.active) return;
      this.starSynth.unlock();
      const code = e.code;
      if (code === 'Escape') {
        e.preventDefault();
        if (this._emoteMenuOpen) {
          this._setEmoteMenuOpen(false);
          return;
        }
        this.exit();
        return;
      }
      if (code === 'Space') {
        e.preventDefault();
        if (!e.repeat) this._requestJump();
        return;
      }
      if ((code === 'KeyE' || code === 'Enter') && this._nearestPortal && !this._popoverOpen) {
        e.preventDefault();
        this.usePortal(this._nearestPortal);
        return;
      }
      const keyLower = typeof e.key === 'string' ? e.key.toLowerCase() : '';
      if ((code === 'KeyE' || keyLower === 'e') && !e.repeat && !this._popoverOpen) {
        e.preventDefault();
        if (this._handleIdleEggInput({ keepEmote: true })) return;
        if (this._canOpenEmoteMenu()) this._setEmoteMenuOpen(!this._emoteMenuOpen);
        return;
      }
      if (this._emoteMenuOpen && !e.repeat) {
        const keyMap = { Digit1: 'groom', Digit2: 'loaf', Digit3: 'stretch', Digit4: 'scratch', '1': 'groom', '2': 'loaf', '3': 'stretch', '4': 'scratch' };
        const chosen = keyMap[code] || keyMap[keyLower];
        if (chosen) {
          e.preventDefault();
          this._triggerEmote(chosen);
          return;
        }
      }
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].includes(code)) {
        if (this._handleIdleEggInput()) return;
        this.keys.add(code);
        if (code !== 'ShiftLeft' && code !== 'ShiftRight' && this._popoverOpen) this._setPopoverOpen(false);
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
      this.starSynth.unlock();
      if (this._handleIdleEggInput({ keepEmote: true })) return;
      if (this._popoverOpen) this._setPopoverOpen(false);
      this._catTapStart = { x: e.clientX, y: e.clientY, t: performance.now() };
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
      if (this._emoteMenuOpen && this._catTapStart && Math.hypot(e.clientX - this._catTapStart.x, e.clientY - this._catTapStart.y) > 8) {
        this._setEmoteMenuOpen(false);
      }
      this._applyLookDelta(dx, dy, 0.0062);
      this.wakeWalkRender();
    });

    window.addEventListener('mouseup', (e) => {
      if (this.mouseDragging) {
        this.mouseDragging = false;
        const tapMeta = this._catTapStart;
        this._catTapStart = null;
        if (this.active) {
          this._tryCatTap(e.clientX, e.clientY, tapMeta);
          this.wakeWalkRender();
        }
      }
    });

    // Split-Screen Disappearing Touch Controls
    canvas.addEventListener('touchstart', (e) => {
      if (!this.active) return;
      this.starSynth.unlock();
      if (this._handleIdleEggInput({ keepEmote: true })) return;
      if (this._popoverOpen) this._setPopoverOpen(false);
      if (e.touches.length === 1 && e.changedTouches.length === 1) {
        const t0 = e.changedTouches[0];
        this._catTapStart = { x: t0.clientX, y: t0.clientY, t: performance.now(), id: t0.identifier };
      } else {
        this._catTapStart = null;
      }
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
        if (this._catTapStart && t.identifier === this._catTapStart.id) {
          const tapMeta = this._catTapStart;
          this._catTapStart = null;
          if (this.active) this._tryCatTap(t.clientX, t.clientY, tapMeta);
        }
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
    const isAerial = (this.skyBalloon && this.skyBalloon.state === 'riding') || this.skydiving || (this.parachuteOpen && this.pos.y > 16.0);
    const minPitch = isAerial ? -1.18 : -0.58;
    const maxPitch = isAerial ? 0.34 : 0.44;
    this.camPitch = Math.max(minPitch, Math.min(maxPitch, this.camPitch - dy * sensitivity));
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
    if (this.elTopLeft) this.elTopLeft.setAttribute('aria-hidden', 'false');
    if (this.elJumpBtn) this.elJumpBtn.setAttribute('aria-hidden', 'false');
    this._setPopoverOpen(false);
    this._touchHudActivity();

    // Activate Open-World Anime Visual Atmosphere + External TPS Camera
    this.campus.setOpenWorldVisualMode(true);
    // One-time static 1F + rooftop/terrace/solar-panel Box3 & slope-triangle scan + named platform sync (zero per-frame Raycaster!)
    if (!this._scannedSurfaces) {
      syncPlatformsToSceneMeshes(this.scene);
      this._scannedSurfaces = scanStaticWalkSurfaces(this.scene, this.walkGroup);
    }
    this.setCalendarSeason(initialSeason, { silentCallback: false });
    this.jumpToLocation(initialLocation);
    this._resetStarHunt();

    this.campus.setExternalCameraControl(true);
    this.campus.setWalkFrameCallback((dt, now) => this._tick(dt, now));
    if (typeof this.campus.setWalkIdleCheck === 'function') {
      this.campus.setWalkIdleCheck(() => this.isIdleReady());
    }
    this.wakeWalkRender();

    if (this.elHint) {
      clearTimeout(this._hintTimer);
      this.elHint.classList.add('is-visible');
      this._hintTimer = setTimeout(() => {
        if (this.elHint) this.elHint.classList.remove('is-visible');
      }, 3400);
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
    this.vy = 0;
    this.velX = 0;
    this.velZ = 0;
    this.grounded = true;
    this.jumpBufferTimer = 0;
    this.coyoteTimer = 0;
    this.landSquash = 0;
    this._runMomentum = 0;
    this._dashMomentum = 0;
    this._isDashing = false;
    this._resetParachuteState({ immediate: true });
    this.avatar.stopCelebration();
    this._pendingCelebration = false;
    this._celebrateTargetYaw = null;
    this._celebrateLockUntil = 0;
    this._hideTouchRing();
    this._setPopoverOpen(false);
    clearTimeout(this._hintTimer);
    clearTimeout(this._hudDimTimer);
    clearTimeout(this._starPopTimer);
    if (this.elHint) this.elHint.classList.remove('is-visible');
    if (this._portalBtnVisible && this.elPortalBtn) {
      this.elPortalBtn.classList.remove('is-visible');
    }
    if (this.elTopLeft) this.elTopLeft.setAttribute('aria-hidden', 'true');
    if (this.elJumpBtn) {
      this.elJumpBtn.setAttribute('aria-hidden', 'true');
      this.elJumpBtn.classList.remove('is-pressed');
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

  _setSkyHintVisible(visible) {
    if (!this.elSkyHint) return;
    this.elSkyHint.classList.toggle('is-visible', !!visible);
    this.elSkyHint.setAttribute('aria-hidden', String(!visible));
  }

  _abortSkyBalloon() {
    this.skydiving = false;
    if (this.skyBalloon) this.skyBalloon.hideImmediate();
    this._setSkyHintVisible(false);
  }

  enterSkyBalloon() {
    this._cancelIdleEgg({ snapCatBack: true });
    this._resetParachuteState({ immediate: true });
    this.avatar.stopCelebration();
    this._pendingCelebration = false;
    this._celebrateTargetYaw = null;
    this._celebrateLockUntil = 0;
    this.skydiving = false;
    this.skyBalloon.startFlight();
    this.floor = 4;
    this.pos.set(this.skyBalloon.pos.x, this.skyBalloon.pos.y + 0.09, this.skyBalloon.pos.z);
    this.vy = 0;
    this.velX = 0;
    this.velZ = 0;
    this.grounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.landSquash = 0;
    this._runMomentum = 0;
    this._dashMomentum = 0;
    this._isDashing = false;
    this._ySettling = false;
    this._currentPlatform = null;
    this.avatarYaw = this.skyBalloon.yaw;
    this.camYaw = this.skyBalloon.yaw;
    this.camPitch = -0.64;
    this.currentCamDist = 5.4;
    this._camDistSmooth = 5.4;
    this._camLiftSmooth = 0.52;
    this._setSkyHintVisible(true);
    this._syncPopoverState();
    this._updateLocationDisplay();
    this.wakeWalkRender();
  }

  _launchSkydive() {
    if (!this.skyBalloon || this.skyBalloon.state !== 'riding') return;
    this.skyBalloon.startDepart();
    this._setSkyHintVisible(false);
    this.skydiving = true;
    this.grounded = false;
    this.fallingDuration = 0;
    this.parachuteManualClosed = false;
    this.vy = -2.2;
    const fwdX = -Math.sin(this.camYaw);
    const fwdZ = -Math.cos(this.camYaw);
    this.velX = fwdX * 5.2;
    this.velZ = fwdZ * 5.2;
    this.avatarYaw = this.camYaw;
    // Step cleanly outside the gondola rim so cat doesn't clip the basket on exit
    this.pos.x += fwdX * 0.85;
    this.pos.z += fwdZ * 0.85;
    this.pos.y = Math.max(20, this.pos.y - 0.35);
    this.starSynth.playSkydiveLaunch();
    this._updateLocationDisplay();
    this.wakeWalkRender();
  }

  jumpToLocation(locKey) {
    this._cancelIdleEgg({ snapCatBack: true });
    if (locKey === 'sky') {
      this.enterSkyBalloon();
      return;
    }
    this._abortSkyBalloon();
    const sp = LOCATION_SPAWNS[locKey] || LOCATION_SPAWNS.kyokyo;
    this._resetParachuteState({ immediate: true });
    this.avatar.stopCelebration();
    this._pendingCelebration = false;
    this._celebrateTargetYaw = null;
    this._celebrateLockUntil = 0;
    this.floor = sp.floor;
    const clamped = clampToFloorZones(this.floor, sp.x, sp.z, sp.x, sp.z);
    const baseY = getGroundHeight(this.floor, clamped.x, clamped.z, clamped.zone);
    const sup = findSupportBelow(clamped.x, clamped.z, baseY, baseY, true, this._scannedSurfaces);
    const spawnY = Math.max(baseY, sup.topY);
    this.pos.set(clamped.x, spawnY, clamped.z);
    this.vy = 0;
    this.velX = 0;
    this.velZ = 0;
    this.grounded = true;
    this.coyoteTimer = 0.12;
    this.jumpBufferTimer = 0;
    this.landSquash = 0;
    this._runMomentum = 0;
    this._dashMomentum = 0;
    this._isDashing = false;
    this._ySettling = false;
    this._currentPlatform = sup.platform;
    this.avatarYaw = sp.yaw;
    this.camYaw = sp.yaw;
    this.camPitch = sp.pitch;
    this.currentCamDist = this.floor === 1 ? 2.60 : 2.35;
    this._portalCooldownUntil = performance.now() + 500;
    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
    this.avatar.setShadowOffset(0);
    this._syncPopoverState();
    this._updateLocationDisplay();
    this.wakeWalkRender();
  }

  usePortal(portal) {
    if (!portal || !portal.to) return;
    const now = performance.now();
    if (now < this._portalCooldownUntil) return;
    this._portalCooldownUntil = now + 900;

    this._resetParachuteState({ immediate: true });
    this.avatar.stopCelebration();
    this._pendingCelebration = false;
    this._celebrateTargetYaw = null;
    this._celebrateLockUntil = 0;

    const t = portal.to;
    this.floor = t.floor;
    const exitYaw = typeof t.yaw === 'number' ? t.yaw : this.avatarYaw;
    // Step ~1.35m ahead along exit direction so landing is clean and avoids immediate re-trigger loops
    const lx = t.x - Math.sin(exitYaw) * 1.35;
    const lz = t.z - Math.cos(exitYaw) * 1.35;
    const clamped = clampToFloorZones(this.floor, t.x, t.z, lx, lz);
    const baseY = getGroundHeight(this.floor, clamped.x, clamped.z, clamped.zone);
    const sup = findSupportBelow(clamped.x, clamped.z, baseY, baseY, true, this._scannedSurfaces);
    const spawnY = Math.max(baseY, sup.topY);
    this.pos.set(clamped.x, spawnY, clamped.z);
    this.vy = 0;
    this.velX = 0;
    this.velZ = 0;
    this.grounded = true;
    this.coyoteTimer = 0.12;
    this.jumpBufferTimer = 0;
    this.landSquash = 0;
    this._runMomentum = 0;
    this._dashMomentum = 0;
    this._isDashing = false;
    this._ySettling = false;
    this._currentPlatform = sup.platform;
    this.avatarYaw = exitYaw;
    this.camYaw = exitYaw;
    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
    this.avatar.setShadowOffset(0);
    this._syncPopoverState();
    this._updateLocationDisplay();
    if (this._portalBtnVisible && this.elPortalBtn) {
      this.elPortalBtn.classList.remove('is-visible');
    }
    this._portalBtnVisible = false;
    this._nearestPortal = null;
    this._lastPortalId = null;
    this.wakeWalkRender();
  }

  _resolveTpsCamera(targetPos, desiredPos, activeZone, currentPlatform, safeDelta) {
    const isHighRoof = this.pos.y >= 10.9 && (!currentPlatform || currentPlatform.openSky);
    const isOpenSky = this.parachuteOpen || isHighRoof || !!(currentPlatform && currentPlatform.openSky) || !!(activeZone && activeZone.openSky && this.floor === 1);
    const maxDist = this.parachuteOpen ? 2.90 : (isHighRoof ? 2.90 : (isOpenSky ? 2.65 : 2.38));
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

    // Only apply interior corridor wall/ceiling clips when standing inside a covered corridor (never on open roofs/railings/gliding!)
    const clipSrc = currentPlatform || activeZone;
    if (clipSrc && !isHighRoof && !this.parachuteOpen) {
      if (typeof clipSrc.wallSouth === 'number' && dz > 0.01) clipPlane(targetPos.z, clipSrc.wallSouth, dz, 0.24);
      if (typeof clipSrc.wallNorth === 'number' && dz < -0.01) clipPlane(targetPos.z, clipSrc.wallNorth, dz, 0.24);
      if (typeof clipSrc.wallEast === 'number' && dx > 0.01) clipPlane(targetPos.x, clipSrc.wallEast, dx, 0.24);
      if (typeof clipSrc.ceilingY === 'number' && dy > 0.01) clipPlane(targetPos.y, clipSrc.ceilingY, dy, 0.22);
    }
    if (dy < -0.01) {
      const floorBase = currentPlatform ? currentPlatform.topY : (activeZone ? activeZone.y : this.pos.y);
      const floorMinY = Math.min(this.pos.y, floorBase) + 0.22;
      clipPlane(targetPos.y, floorMinY, dy, 0.06);
    }

    if (this.floor === 1 && this.pos.y < 2.6) {
      const inPilotiBand = targetPos.z > -6.3 && targetPos.z < -1.5;
      if (targetPos.z > -14.8 && targetPos.z < 14.3) {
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

    if (this.floor === 2 && this.pos.y >= 3.5 && this.pos.y < 5.0) {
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

    const out = this._desiredCamPos.copy(targetPos).addScaledVector(this._rayDir, this.currentCamDist);

    // Keep camera smoothly outside the Astronomical Observatory dome sphere so dome never occludes view
    if (out.y > 13.1 && out.x > -26.0 && out.x < -18.5 && out.z > -24.2 && out.z < -16.8) {
      const ddx = out.x - (-22.2);
      const ddy = out.y - 13.62;
      const ddz = out.z - (-20.5);
      const dLen = Math.hypot(ddx, ddy, ddz);
      const minDomeR = 2.74;
      if (dLen < minDomeR && dLen > 0.001) {
        const push = minDomeR / dLen;
        out.set(-22.2 + ddx * push, Math.max(out.y, 13.62 + ddy * push), -20.5 + ddz * push);
      }
    }
    return out;
  }

  _tick(dt, now) {
    if (!this.active) return;
    // Allow full 30–36fps delta (up to 0.1s) so walk & jump physics stay 100% consistent at 33fps cap
    const safeDelta = Math.min(Math.max(dt, 0), 0.1);

    // Handle Idle Easter Egg active animation states (sitting -> sat, yawning -> dozing, slow leaving -> away, slow returning -> none)
    if (this._idleEggState === 'sitting') {
      this.avatar.updatePose(safeDelta, 0, { grounded: true, onHighPerch: true });
      if (this.avatar.sitProgress >= 0.999) {
        this._idleEggState = 'sat';
      }
      return;
    }
    if (this._idleEggState === 'yawning') {
      this.avatar.updatePose(safeDelta, 0, { grounded: true, onHighPerch: true });
      if (!this.avatar.yawnActive && this.avatar.dozing) {
        this._idleEggState = 'dozing';
      }
      return;
    }
    if (this._idleEggState === 'away') {
      return;
    }
    if (this._idleEggState === 'curling') {
      this.avatar.updatePose(safeDelta, 0, { grounded: true });
      if (this.avatar.curlState === 'curled') {
        this._idleEggState = 'curled';
      }
      return;
    }
    if (this._idleEggState === 'curled') {
      return;
    }
    if (this._idleEggState === 'waking') {
      this.avatar.updatePose(safeDelta, 0, { grounded: true });
      if (this.avatar.curlState === 'none') {
        this._idleEggState = 'none';
        this.wakeWalkRender();
      }
      return;
    }
    if (this._idleEggState === 'leaving') {
      const rt = this._strollRoute;
      const leaveDur = rt ? rt.leaveDur : 4.50;
      this._strollProgress = Math.min(1, this._strollProgress + safeDelta / leaveDur);
      const totalD = rt ? rt.totalDist : 4.3;
      const dist = this._strollProgress * totalD;
      const rx = this.pos.x + this._strollVecX * dist;
      const rz = this.pos.z + this._strollVecZ * dist;
      const walkYaw = Math.atan2(-this._strollVecX, -this._strollVecZ);
      this.avatar.root.rotation.y = walkYaw + Math.PI;

      const inJump = !!(rt && rt.pattern === 'B' && dist >= rt.edgeDist && dist <= rt.landDist);
      if (inJump) {
        const jt = Math.max(0, Math.min(1, (dist - rt.edgeDist) / Math.max(0.2, rt.landDist - rt.edgeDist)));
        const arcH = 0.52;
        const ry = rt.yStart * (1 - jt) + rt.yLand * jt + 4 * arcH * jt * (1 - jt);
        const simVy = (rt.yLand - rt.yStart) + 4 * arcH * (1 - 2 * jt);
        const groundBelow = findSupportBelow(rx, rz, ry, ry, false, this._scannedSurfaces).topY;
        this.avatar.root.position.set(rx, ry, rz);
        this.avatar.setShadowOffset(groundBelow - ry);
        this.avatar.updatePose(safeDelta, 0, { grounded: false, vy: simVy });
      } else {
        const refY = (rt && rt.pattern === 'B' && dist > rt.landDist) ? rt.yLand : this.pos.y;
        const groundY = findSupportBelow(rx, rz, refY, refY, true, this._scannedSurfaces).topY;
        this.avatar.root.position.set(rx, groundY, rz);
        this.avatar.setShadowOffset(0);
        const gainFade = Math.max(0.12, 0.78 * (1 - this._strollProgress * 0.85));
        this.avatar.updatePose(safeDelta, 0.36, {
          grounded: true,
          onFootstep: () => this.starSynth.playPawStep(false, gainFade)
        });
      }
      if (this._strollProgress >= 1) {
        this.avatar.root.visible = false;
        this._idleEggState = 'away';
      }
      return;
    }
    if (this._idleEggState === 'returning') {
      if (!this._returnRunning) {
        return;
      }
      const rt = this._strollRoute;
      const retDur = rt ? rt.retDur : 4.00;
      this._strollProgress = Math.max(0, this._strollProgress - safeDelta / retDur);
      const totalD = rt ? rt.totalDist : 4.3;
      const dist = this._strollProgress * totalD;
      const rx = this.pos.x + this._strollVecX * dist;
      const rz = this.pos.z + this._strollVecZ * dist;
      const backYaw = Math.atan2(this._strollVecX, this._strollVecZ);
      this.avatar.root.rotation.y = backYaw + Math.PI;

      const inJumpUp = !!(rt && rt.pattern === 'B' && dist >= rt.edgeDist && dist <= rt.landDist);
      if (inJumpUp) {
        // Reverse parabolic hop UP from lower floor onto upper ledge!
        const jt = Math.max(0, Math.min(1, (rt.landDist - dist) / Math.max(0.2, rt.landDist - rt.edgeDist)));
        const arcH = 0.65;
        const ry = rt.yLand * (1 - jt) + rt.yStart * jt + 4 * arcH * jt * (1 - jt);
        const simVy = (rt.yStart - rt.yLand) + 4 * arcH * (1 - 2 * jt);
        const groundBelow = findSupportBelow(rx, rz, ry, ry, false, this._scannedSurfaces).topY;
        this.avatar.root.position.set(rx, ry, rz);
        this.avatar.setShadowOffset(groundBelow - ry);
        this.avatar.updatePose(safeDelta, 0, { grounded: false, vy: simVy });
      } else {
        const refY = (rt && rt.pattern === 'B' && dist > rt.landDist) ? rt.yLand : this.pos.y;
        const groundY = findSupportBelow(rx, rz, refY, refY, true, this._scannedSurfaces).topY;
        this.avatar.root.position.set(rx, groundY, rz);
        this.avatar.setShadowOffset(0);
        const gainGrow = Math.min(0.85, 0.20 + (1 - this._strollProgress) * 0.65);
        this.avatar.updatePose(safeDelta, 0.40, {
          grounded: true,
          dashing: false,
          onFootstep: () => this.starSynth.playPawStep(false, gainGrow)
        });
      }
      if (this._strollProgress <= 0) {
        this.avatar.root.position.copy(this.pos);
        this.avatar.setShadowOffset(0);
        this.avatarYaw = this._strollSavedYaw;
        this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
        this.avatar.updatePose(0.016, 0, { grounded: true });
        this._idleEggState = 'none';
        this._returnRunning = false;
        this._strollRoute = null;
        this.starSynth.playJumpMeow();
        this.wakeWalkRender();
      }
      return;
    }

    // Advance Paw Hot-Air Balloon (cruising while riding, drifting & fading out after dive)
    if (this.skyBalloon && this.skyBalloon.isActive()) {
      const bRes = this.skyBalloon.update(safeDelta);
      if (this.skyBalloon.state === 'riding') {
        this.pos.set(this.skyBalloon.root.position.x, this.skyBalloon.root.position.y + 0.09, this.skyBalloon.root.position.z);
        this.avatarYaw = this.skyBalloon.yaw;
        this.avatar.root.position.copy(this.pos);
        this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
        this.avatar.setShadowOffset(-0.01);
        this.avatar.updatePose(safeDelta, 0, { grounded: false, ridingBalloon: true });

        // High-rear oblique panoramic chase camera: mini balloon sits neatly in upper-center while campus fills the view
        const goalDist = 5.4;
        const goalLift = 0.52;
        if (this._camDistSmooth === undefined) { this._camDistSmooth = goalDist; this._camLiftSmooth = goalLift; }
        const camEase = 1 - Math.exp(-6.0 * safeDelta);
        this._camDistSmooth += (goalDist - this._camDistSmooth) * camEase;
        this._camLiftSmooth += (goalLift - this._camLiftSmooth) * camEase;
        this._targetPos.set(this.pos.x, this.pos.y + this._camLiftSmooth, this.pos.z);
        const skyPitch = Math.max(-1.22, Math.min(0.28, this.camPitch));
        const cP = Math.cos(skyPitch);
        const sP = Math.sin(skyPitch);
        this.camera.position.set(
          this._targetPos.x + Math.sin(this.camYaw) * cP * this._camDistSmooth,
          this._targetPos.y + (-sP + 0.30) * this._camDistSmooth,
          this._targetPos.z + Math.cos(this.camYaw) * cP * this._camDistSmooth
        );
        // Look slightly ahead & below the basket so 80% of the screen shows the campus and gleaming stars below
        this.camera.lookAt(
          this._targetPos.x - Math.sin(this.camYaw) * 1.4,
          this._targetPos.y - 1.55,
          this._targetPos.z - Math.cos(this.camYaw) * 1.4
        );

        this._updateLocationDisplay();
        this.starHunt.update(safeDelta, this.pos, this.camera.position);
        if (bRes.reachedEnd) {
          this._launchSkydive();
        }
        return;
      }
    }

    let inFwd = 0;
    let inRight = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) inFwd += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) inFwd -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) inRight += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) inRight -= 1;

    const usingTouchStick = this.touchMoveId !== null;
    if (usingTouchStick) {
      inFwd -= this.touchMoveVec.y;
      inRight += this.touchMoveVec.x;
    }

    // Brief grace lock right after collecting the 7th star so held W/A/S/D doesn't instantly cancel Maneki-Neko pose
    if (now < this._celebrateLockUntil) {
      inFwd = 0;
      inRight = 0;
    }

    // Normalize input direction vector BEFORE clamping magnitude to 1.0 (fixes √2 diagonal speed bug!)
    const rawMag = Math.hypot(inFwd, inRight);
    const inputMag = Math.min(1, rawMag);
    if (inputMag > 0.06) {
      if (this._emoteMenuOpen) this._setEmoteMenuOpen(false);
      if (this.avatar.emoteType) this.avatar.stopEmote();
    }
    const shiftHeld = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    // PC: Shift + move => Dash | Touch stick: tilt >= 78% of max radius => automatic Dash (no extra button!)
    const isDashing = rawMag > 0.06 && (shiftHeld || (usingTouchStick && inputMag >= 0.78));
    this._isDashing = isDashing;

    let moveDirX = 0;
    let moveDirZ = 0;
    if (rawMag > 0.06) {
      const normFwd = inFwd / rawMag;
      const normRight = inRight / rawMag;
      if (this._popoverOpen) this._setPopoverOpen(false);
      if (this.avatar.celebrating || this._pendingCelebration) {
        this.avatar.stopCelebration();
        this._pendingCelebration = false;
        this._celebrateTargetYaw = null;
      }
      this._fwdVec.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
      this._rightVec.set(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
      moveDirX = this._fwdVec.x * normFwd + this._rightVec.x * normRight;
      moveDirZ = this._fwdVec.z * normFwd + this._rightVec.z * normRight;
    }

    // Brisk pace on Kyokyo Road, Sports Ground & open roofs; nimble pace on corridors/railings
    const isWideOpen = this.pos.y >= 10.9 || (this.pos.y < 2.6 && (this.pos.z > 65 || this.pos.x < -66.5));
    const baseSpeed = isWideOpen ? 5.4 : (this.pos.y < 2.6 ? 4.4 : 3.9);
    const dashMult = 1.50; // 1.50x normal walk max speed (uniform in cardinal & diagonal directions)
    const walkThrottle = (usingTouchStick && !isDashing) ? Math.min(1, inputMag / 0.78) : inputMag;
    const desiredHorizSpeed = isDashing ? (baseSpeed * dashMult) : (baseSpeed * walkThrottle);
    const prevX = this.pos.x;
    const prevY = this.pos.y;
    const prevZ = this.pos.z;

    // 1) Horizontal velocity (snappy on ground, responsive glider steering while parachuting!)
    if (this.grounded) {
      const targetVx = inputMag > 0.06 ? moveDirX * desiredHorizSpeed : 0;
      const targetVz = inputMag > 0.06 ? moveDirZ * desiredHorizSpeed : 0;
      this.velX = targetVx;
      this.velZ = targetVz;
    } else if (this.parachuteOpen) {
      const glideSpeed = this.skydiving ? 7.2 : 4.6;
      if (inputMag > 0.06) {
        const glideTargetVx = moveDirX * glideSpeed * inputMag;
        const glideTargetVz = moveDirZ * glideSpeed * inputMag;
        const glideAlpha = 1 - Math.exp(-5.8 * safeDelta);
        this.velX += (glideTargetVx - this.velX) * glideAlpha;
        this.velZ += (glideTargetVz - this.velZ) * glideAlpha;
      } else {
        const drag = Math.exp(-1.9 * safeDelta);
        this.velX *= drag;
        this.velZ *= drag;
      }
    } else {
      if (inputMag > 0.06) {
        const airTargetSpeed = this.skydiving ? (9.6 * inputMag) : desiredHorizSpeed;
        const airTargetVx = moveDirX * airTargetSpeed;
        const airTargetVz = moveDirZ * airTargetSpeed;
        const airAlpha = 1 - Math.exp((this.skydiving ? -9.0 : -7.5) * safeDelta);
        this.velX += (airTargetVx - this.velX) * airAlpha;
        this.velZ += (airTargetVz - this.velZ) * airAlpha;
      } else {
        const drag = Math.exp(-1.4 * safeDelta);
        this.velX *= drag;
        this.velZ *= drag;
      }
    }

    // 2) Trigger 3-Tier Balanced Momentum Jump:
    //    - Standing (~1.28m, vy=6.80)
    //    - Walk-speed running jump (~2.53m, vy=9.54)
    //    - Dash jump (~2.85m, vy=10.12 — gentle +12.6% height & slightly longer horizontal reach)
    this.coyoteTimer = this.grounded ? 0.12 : Math.max(0, this.coyoteTimer - safeDelta);
    this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - safeDelta);

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      const curSpeed = Math.hypot(this.velX, this.velZ);
      const curWalkRatio = Math.min(1, curSpeed / Math.max(1, baseSpeed));
      const walkFactor = smoothstep(0.22, 0.85, Math.max(curWalkRatio, this._runMomentum));
      const curDashRatio = Math.min(1, Math.max(0, (curSpeed - baseSpeed * 1.05) / Math.max(0.5, baseSpeed * (dashMult - 1.05))));
      const dashFactor = smoothstep(0.15, 0.80, Math.max(curDashRatio, this._dashMomentum));
      // Gravity = 18.0 m/s² -> 6.80 (1.28m) -> 9.54 (2.53m) -> 10.12 (2.85m)
      this.vy = 6.80 + (9.54 - 6.80) * walkFactor + (10.12 - 9.54) * dashFactor;
      if ((walkFactor > 0.08 || dashFactor > 0.05) && inputMag > 0.06) {
        const boost = 1.30 * walkFactor + 0.50 * dashFactor;
        this.velX += moveDirX * boost;
        this.velZ += moveDirZ * boost;
      }
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.landSquash = 0;
      this.fallingDuration = 0;
      this.parachuteManualClosed = false;
      this._currentPlatform = null;
      this.starSynth.playJumpMeow();
      this.wakeWalkRender();
    }

    // 3) Advance Horizontal Position + Outer Campus Clamp + 3D Solid Wall Resolution
    const rawNextX = this.pos.x + this.velX * safeDelta;
    const rawNextZ = this.pos.z + this.velZ * safeDelta;
    const outer = clampCampusOuter(rawNextX, rawNextZ);
    const resolved = resolveHorizontalSolids(this.pos.x, this.pos.z, outer.x, outer.z, this.pos.y, this.grounded);
    this.pos.x = resolved.x;
    this.pos.z = resolved.z;

    const actualMoved = Math.hypot(this.pos.x - prevX, this.pos.z - prevZ);
    let speedRatio = 0;
    let dashSpeedRatio = 0;
    if (actualMoved > 0.0005 && inputMag > 0.06) {
      const actualSpeed = actualMoved / Math.max(0.001, safeDelta);
      speedRatio = Math.min(1, actualSpeed / Math.max(0.001, baseSpeed));
      dashSpeedRatio = isDashing
        ? Math.min(1, Math.max(0, (actualSpeed - baseSpeed * 1.05) / Math.max(0.5, baseSpeed * (dashMult - 1.05))))
        : 0;
      const targetYaw = Math.atan2(-moveDirX, -moveDirZ);
      let diff = targetYaw - this.avatarYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const yawRate = this.parachuteOpen ? 8.5 : 20.0;
      this.avatarYaw += diff * (1 - Math.exp(-yawRate * safeDelta));
    }

    // Track walk & dash momentum with short grace window so releasing W/Shift right at Space still sprint/dash-jumps
    if (this.grounded) {
      if (speedRatio > this._runMomentum) {
        this._runMomentum = speedRatio;
      } else {
        this._runMomentum = Math.max(0, this._runMomentum - safeDelta * 5.2);
      }
      if (dashSpeedRatio > this._dashMomentum) {
        this._dashMomentum = dashSpeedRatio;
      } else {
        this._dashMomentum = Math.max(0, this._dashMomentum - safeDelta * 5.2);
      }
    }

    // 4) Vertical Gravity, Paw-Parachute Auto-Deploy/Glide, Landing & 0.38m Edge Mantle (Zero Raycaster!)
    let support = findSupportBelow(this.pos.x, this.pos.z, this.pos.y, prevY, this.grounded, this._scannedSurfaces);

    if (this.grounded) {
      const dySup = support.topY - this.pos.y;
      if (dySup < -0.42) {
        // Stepped off a railing / ledge / roof -> enter smooth freefall!
        this.grounded = false;
        this.vy = 0;
        this.fallingDuration = 0;
        this.parachuteManualClosed = false;
        this._currentPlatform = null;
        this._ySettling = false;
      } else {
        this.fallingDuration = 0;
        this.parachuteManualClosed = false;
        if (this.parachuteOpen) {
          this._setParachuteOpen(false, { manual: false, playSound: false });
        }
        if (Math.abs(dySup) < 0.0015) {
          this.pos.y = support.topY;
          this._ySettling = false;
        } else {
          const yRate = dySup > 0 ? 34.0 : 24.0;
          this.pos.y += dySup * (1 - Math.exp(-yRate * safeDelta));
          this._ySettling = true;
        }
        this._currentPlatform = support.platform;
      }
    } else {
      const prevVy = this.vy;

      // Track continuous downward fall time & check auto-deploy (>=0.45s falling AND >=1.8m clearance)
      if (this.vy < -0.05) {
        this.fallingDuration += safeDelta;
      } else {
        this.fallingDuration = 0;
      }
      const heightAboveSupport = Math.max(0, this.pos.y - support.topY);
      const shouldAutoDeploy = this.skydiving
        ? (heightAboveSupport <= 20.0 && heightAboveSupport >= 1.8)
        : (this.fallingDuration >= 0.45 && heightAboveSupport >= 1.8);
      if (
        !this.parachuteOpen &&
        !this.parachuteManualClosed &&
        this.vy < -0.1 &&
        shouldAutoDeploy
      ) {
        this._setParachuteOpen(true, { manual: false, playSound: true });
      }

      if (this.parachuteOpen) {
        // Cushioned terminal glide velocity (-2.0 m/s; slightly brisker -3.4 m/s while descending from high sky)
        const targetGlideVy = (this.skydiving && heightAboveSupport > 18.0) ? -3.4 : -2.0;
        const dampRate = this.vy < targetGlideVy ? 12.0 : 5.5;
        this.vy += (targetGlideVy - this.vy) * (1 - Math.exp(-dampRate * safeDelta));
      } else {
        const maxFall = this.skydiving ? -13.5 : -22.0;
        this.vy = Math.max(maxFall, this.vy - 18.0 * safeDelta);
      }
      const nextY = this.pos.y + this.vy * safeDelta;

      // Check graceful feline edge mantle (+0.38m climb-up when jumping onto railing/beam/roof/solar-panel; disabled while gliding)
      const hasHorizIntent = inputMag > 0.06 || Math.hypot(this.velX, this.velZ) > 0.85;
      const mantleDirX = inputMag > 0.06 ? moveDirX : -Math.sin(this.avatarYaw);
      const mantleDirZ = inputMag > 0.06 ? moveDirZ : -Math.cos(this.avatarYaw);
      const mantle = (!this.parachuteOpen && hasHorizIntent && this.vy <= 3.2 && this.vy >= -6.5)
        ? tryEdgeMantle(this.pos.x, this.pos.z, nextY, mantleDirX, mantleDirZ, this._scannedSurfaces)
        : null;

      if (mantle) {
        this.pos.set(mantle.x, mantle.y, mantle.z);
        this.vy = 0;
        this.grounded = true;
        this.landSquash = 0.52;
        this._currentPlatform = mantle.platform;
        this._ySettling = false;
        this.skydiving = false;
        this._resetParachuteState({ immediate: false });
        support = { topY: mantle.y, platform: mantle.platform };
      } else if (this.vy <= 0 && nextY <= support.topY) {
        // Touchdown! Auto-fold parachute cleanly & return to 4-paw stance
        const wasGliding = this.parachuteOpen;
        this.pos.y = support.topY;
        this.vy = 0;
        this.grounded = true;
        this.skydiving = false;
        this.landSquash = wasGliding
          ? 0.22
          : Math.min(1.0, Math.max(0.25, Math.abs(prevVy) / 11.5));
        this._currentPlatform = support.platform;
        this._ySettling = false;
        this._resetParachuteState({ immediate: false });
      } else {
        this.pos.y = nextY;
        this._ySettling = false;
      }
    }

    if (this.landSquash > 0) {
      this.landSquash = Math.max(0, this.landSquash - safeDelta * 7.5);
    }

    // 5) Sync logical floor & dynamic current location badge
    const nextFloor = this.pos.y < 2.8 ? 1 : (this.pos.y < 6.4 ? 2 : (this.pos.y < 10.2 ? 3 : 4));
    if (nextFloor !== this.floor) {
      this.floor = nextFloor;
      this._syncPopoverState();
    }
    this._updateLocationDisplay();

    // 5B) Randomized 7-Star Hunt update (runs ONLY during Active frames; zero GPU draw when Smart Idle sleeps!)
    const starRes = this.starHunt.update(safeDelta, this.pos, this.camera.position);
    if (starRes.collectedNow) {
      this.starSynth.playCollect(starRes.isComplete);
      this._syncStarHud(true);
      this._touchHudActivity();
      this.wakeWalkRender();
      if (starRes.isComplete) {
        this._pendingCelebration = true;
        this._celebrateLockUntil = now + 650;
        this.velX = 0;
        this.velZ = 0;
        this._runMomentum = 0;
        this._dashMomentum = 0;
      }
    }

    // Trigger Maneki-Neko pose once grounded, turning cat to 3/4 face camera so smiling (^ ^) eyes & waving paw shine
    if (this._pendingCelebration && this.grounded) {
      this._pendingCelebration = false;
      this.avatar.startCelebration();
      this._celebrateTargetYaw = this.camYaw + Math.PI - 0.32;
      this.wakeWalkRender();
    }
    if (this._celebrateTargetYaw !== null && this.avatar.celebrating) {
      let diff = this._celebrateTargetYaw - this.avatarYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) < 0.015) {
        this.avatarYaw = this._celebrateTargetYaw;
        this._celebrateTargetYaw = null;
      } else {
        this.avatarYaw += diff * (1 - Math.exp(-12.0 * safeDelta));
      }
    }

    // 6) Update Cat Avatar Pose (trot, dash, leap, paw-parachute dangle, touchdown cushion, loaf sit, 7/7 Maneki-Neko)
    const onHighPerch = !!(this._currentPlatform && this._currentPlatform.isHighPerch) || this.pos.y >= 11.0;
    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
    this.avatar.setShadowOffset(support.topY - this.pos.y);
    this.avatar.updatePose(safeDelta, speedRatio, {
      grounded: this.grounded,
      vy: this.vy,
      landSquash: this.landSquash,
      onHighPerch,
      parachuting: this.parachuteOpen,
      skydiving: this.skydiving && !this.parachuteOpen,
      dashing: isDashing && dashSpeedRatio > 0.15,
      onFootstep: (dashStep) => this.starSynth.playPawStep(dashStep)
    });

    // 7) Wide-View Cat TPS Chase Camera (frames full paw-print canopy while gliding; frames close on 7/7 celebration!)
    const activeZone = findZone(this.floor, this.pos.x, this.pos.z);
    const isHighRoof = this.pos.y >= 10.9 && (!this._currentPlatform || this._currentPlatform.openSky);
    const isCeleb = this.avatar.celebrating;
    const isGliding = this.parachuteOpen;
    // Keep the cat's apparent on-screen size continuous while gliding: no big pull-back,
    // only a tiny framing lift so the canopy fits, eased smoothly (no sudden zoom jump).
    const baseDist = isHighRoof ? 2.88 : ((activeZone && activeZone.openSky && this.floor === 1) ? 2.60 : 2.35);
    const goalDist = isCeleb ? 1.78 : (isGliding ? Math.max(baseDist, 2.45) : baseDist);
    const goalLift = isCeleb ? 0.56 : (isGliding ? 0.97 : 0.90);
    if (this._camDistSmooth === undefined) { this._camDistSmooth = goalDist; this._camLiftSmooth = goalLift; }
    const camEase = 1 - Math.exp(-6.0 * safeDelta);
    this._camDistSmooth += (goalDist - this._camDistSmooth) * camEase;
    this._camLiftSmooth += (goalLift - this._camLiftSmooth) * camEase;
    if (Math.abs(goalDist - this._camDistSmooth) < 0.002) this._camDistSmooth = goalDist;
    if (Math.abs(goalLift - this._camLiftSmooth) < 0.002) this._camLiftSmooth = goalLift;
    this._camZoomEasing = this._camDistSmooth !== goalDist || this._camLiftSmooth !== goalLift;
    this._targetPos.set(this.pos.x, this.pos.y + this._camLiftSmooth, this.pos.z);
    const isHighAir = this.skydiving || (this.parachuteOpen && this.pos.y > 16.0);
    const tpsPitch = Math.max(isHighAir ? -1.18 : -0.58, Math.min(isHighAir ? 0.34 : 0.44, this.camPitch));
    const cP = Math.cos(tpsPitch);
    const sP = Math.sin(tpsPitch);
    const nominalDist = this._camDistSmooth;

    this._desiredCamPos.set(
      this._targetPos.x + Math.sin(this.camYaw) * cP * nominalDist,
      this._targetPos.y + (-sP + 0.16) * nominalDist,
      this._targetPos.z + Math.cos(this.camYaw) * cP * nominalDist
    );
    const safePos = this._resolveTpsCamera(this._targetPos, this._desiredCamPos, activeZone, this._currentPlatform, safeDelta);
    this.camera.position.copy(safePos);
    this.camera.lookAt(this._targetPos);

    if (this._emoteMenuOpen) this._positionEmoteArc();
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
      if (p.floor !== this.floor || Math.abs(this.pos.y - p.y) > 2.2) {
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

      if (!inCooldown && this.grounded && d < 2.15 && d < nearestDist) {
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
      const isRoofSign = s.floor === 'roof';
      const yTol = isRoofSign ? 3.8 : 2.2;
      const floorOk = isRoofSign ? (this.pos.y >= 10.6) : (s.floor === this.floor);

      if (!floorOk || Math.abs(s.y - refY) > yTol) {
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
