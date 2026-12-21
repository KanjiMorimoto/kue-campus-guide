/**
 * Kyoto Univ. of Education Senior High School — Cinematic New Uniform Walk Mode (PR Mode Only, TPS Dedicated)
 * - 2027 Spring "NEW 京教スタイル" tailored 7.4-head high-schooler avatar (curved multi-ring loft, zero BoxGeometry torso)
 * - Bright middle-gray tailored blazer, notched lapels, front inverted-V hem cutaway, KUE shield emblem, tie/ribbon
 * - Dedicated 360° TPS chase camera with corridor wall/ceiling collision pullback (FPS removed)
 * - Full walkable campus routes: 1F Courtyard ⇄ Piloti ⇄ Covered Walkway to Gymnasium, plus 2F / 3F / 4F open corridors & skybridges
 * - Ultra-minimal 2-icon cinematic HUD (👔 settings popover + ✕ exit), disappearing touch joystick, proximity room/facility plates
 */
import * as THREE from 'three';

// ============================================================================
// 1. 2027年春「NEW 京教スタイル」新制服カラー＆スタイル定数（編集しやすい設定）
// ============================================================================
export const UNIFORM_CONFIG = {
  height: 1.66,                 // アバター身長（約7.4頭身スタイリッシュシルエット）
  jacket: 0x9198a2,             // 冬服ブレザー：明るく洗練された上品なミドルグレー
  jacketLapel: 0x828993,        // テーラード折り返し襟（ラペル）の陰影トーン
  jacketPocket: 0x858c96,       // フラップポケットの陰影トーン
  shirt: 0xf8fafc,              // 清潔感のある明るい白シャツ
  bottoms: 0x1b263b,            // 深いネイビーのテーパードスラックス／プリーツスカート
  bottomsPleat: 0x141d2e,       // プリーツ陰影アクセント
  tieMain: 0xcfc6a2,            // ネクタイ上部のシャンパンベージュ
  tieStripe: 0x2a3954,          // ネクタイの繊細な斜めアクセントライン
  tieNavy: 0x1b263b,            // ネクタイ下部のディープネイビー
  ribbonMain: 0x1b263b,         // リボン本体（ディープネイビー）
  ribbonAccent: 0xcfc6a2,       // リボンのシャンパンゴールドアクセント
  buttonMetal: 0xdce1e8,        // 校章入り風シルバーシャンパンボタン
  emblemBg: 0x232a34,           // 左胸オリジナルエンブレム（盾型ベース）
  emblemGold: 0xd9cba0,         // エンブレムのゴールド刺繍ライン
  socks: 0x1b263b,              // ネイビーソックス
  shoes: 0x1f1a18,              // ダークブラウン／ブラックのローファー
  skin: 0xf3d4bc,               // 建築添景風の自然で明るい肌色
  hair: 0x24201f                // 柔らかなダークブラウン〜ソフトブラックの髪色
};

// ============================================================================
// 2. 近接教室・施設プレートデータ配列
//    ※ 実際の部屋割りや表現に合わせて name / sub / floor / x / y / z を自由に編集可能
//    ※ 1F地上: y≈0.08..0.16（プレート y≈2.35..3.0）、2F: y=4.04、3F: y=7.64、4F: y=11.24
// ============================================================================
export const CORRIDOR_ROOM_SIGNS = [
  // -------------------- 1F 校章の中庭コート・生徒昇降口・体育館への道 --------------------
  { id: 'sign-g1-crest',    floor: 1, x: -10.8, y: 2.35, z: 0.04,   name: '校章の中庭コート',     sub: '1F 中庭エリア', cat: 'common' },
  { id: 'sign-g1-ent-w',    floor: 1, x: 11.7,  y: 2.70, z: -0.25,  name: '生徒昇降口',           sub: '連絡棟 1F（中庭側）', cat: 'common' },
  { id: 'sign-g1-ent-e',    floor: 1, x: 20.4,  y: 2.70, z: -0.25,  name: '生徒昇降口',           sub: '連絡棟 1F（東側正面）', cat: 'common' },
  { id: 'sign-g1-piloti',   floor: 1, x: -35.4, y: 2.55, z: 0.0,    name: '西側ピロティ通路',     sub: '1F 屋外連絡路', cat: 'common' },
  { id: 'sign-g1-chem1f',   floor: 1, x: -1.5,  y: 2.60, z: -14.8,  name: '化学室',               sub: '特別教室棟 1F', cat: 'science' },
  { id: 'sign-g1-volley',   floor: 1, x: 32.5,  y: 2.35, z: -53.5,  name: 'バレーコート',         sub: '屋外コート（3面）', cat: 'sports' },
  { id: 'sign-g1-dojo',     floor: 1, x: 38.2,  y: 2.70, z: -46.8,  name: '格技室・トレ室',       sub: '柔道・剣道／トレーニング', cat: 'sports' },
  { id: 'sign-g1-train',    floor: 1, x: 38.2,  y: 2.65, z: -62.8,  name: 'トレーニングルーム',   sub: '運動部活動施設', cat: 'sports' },
  { id: 'sign-g1-tennis',   floor: 1, x: 37.0,  y: 2.35, z: -80.5,  name: 'テニスコート',         sub: '体育館東側（2面）', cat: 'sports' },
  { id: 'sign-g1-gym',      floor: 1, x: 26.8,  y: 3.10, z: -74.0,  name: '体育館',               sub: '入口前アプローチ', cat: 'sports' },

  // -------------------- 特別教室棟 2F（南側外廊下沿い） --------------------
  { id: 'sign-s2-staff',    floor: 2, x: -24.5, y: 6.35, z: -14.88, name: '職員室',               sub: '特別教室棟 2F', cat: 'admin' },
  { id: 'sign-s2-career',   floor: 2, x: -16.8, y: 6.35, z: -14.88, name: '進路室',               sub: '特別教室棟 2F', cat: 'study' },
  { id: 'sign-s2-chem',     floor: 2, x: -9.0,  y: 6.35, z: -14.88, name: '化学室',               sub: '特別教室棟 理科エリア', cat: 'science' },
  { id: 'sign-s2-bio',      floor: 2, x: 1.5,   y: 6.35, z: -14.88, name: '生物室',               sub: '特別教室棟 2F', cat: 'science' },
  { id: 'sign-s2-callig',   floor: 2, x: 22.8,  y: 6.35, z: -14.88, name: '書道教室',             sub: '特別教室棟 2F', cat: 'arts' },
  { id: 'sign-s2-civics',   floor: 2, x: 30.8,  y: 6.35, z: -14.88, name: '公民科準備室',         sub: '特別教室棟 2F', cat: 'admin' },

  // -------------------- 特別教室棟 3F（南側外廊下沿い） --------------------
  { id: 'sign-s3-obs',      floor: 3, x: -31.5, y: 9.95, z: -14.88, name: '天文台入口',           sub: '屋上天体観測ドームへ', cat: 'science' },
  { id: 'sign-s3-earth',    floor: 3, x: -21.5, y: 9.95, z: -14.88, name: '地学室',               sub: '特別教室棟 3F', cat: 'science' },
  { id: 'sign-s3-phys',     floor: 3, x: -1.8,  y: 9.95, z: -14.88, name: '物理室',               sub: '物理実験室・講義室', cat: 'science' },
  { id: 'sign-s3-music',    floor: 3, x: 24.5,  y: 9.95, z: -14.88, name: '音楽教室',             sub: '特別教室棟 3F', cat: 'arts' },

  // -------------------- 本館 2F（北側外廊下・連絡棟・メディアC渡り廊下） --------------------
  { id: 'sign-m2-hr-w',     floor: 2, x: -24.0, y: 6.35, z: 14.38,  name: '普通教室（3-1・3-2）', sub: '本館 2F', cat: 'homeroom' },
  { id: 'sign-m2-hr-e',     floor: 2, x: 2.5,   y: 6.35, z: 14.38,  name: '普通教室（3-3・3-4）', sub: '本館 2F', cat: 'homeroom' },
  { id: 'sign-m2-conn',     floor: 2, x: 11.2,  y: 6.35, z: 13.55,  name: '生徒昇降口・連絡棟',   sub: '1F 昇降口 ／ 2F 会議室', cat: 'common' },
  { id: 'sign-m2-study',    floor: 2, x: 24.0,  y: 6.35, z: 14.38,  name: '自習室',               sub: '本館 2F 東側', cat: 'study' },
  { id: 'sign-mc2-lib',     floor: 2, x: 35.6,  y: 6.35, z: 13.55,  name: 'メディアセンター（図書室）', sub: '2F 連絡通路口', cat: 'media' },

  // -------------------- 本館 3F（北側外廊下・屋上渡り廊下・3F露天渡り廊下） --------------------
  { id: 'sign-m3-prep',     floor: 3, x: -39.5, y: 9.95, z: 14.38,  name: '教科準備室（国・社・英）', sub: '本館 3F 西側', cat: 'admin' },
  { id: 'sign-m3-hr-w',     floor: 3, x: -22.5, y: 9.95, z: 14.38,  name: '普通教室（2-1・2-2）', sub: '本館 3F', cat: 'homeroom' },
  { id: 'sign-m3-hr-e',     floor: 3, x: 3.5,   y: 9.95, z: 14.38,  name: '普通教室（2-3・2-4）', sub: '本館 3F', cat: 'homeroom' },
  { id: 'sign-c3-roofwalk', floor: 3, x: 16.0,  y: 9.85, z: 0.0,    name: '屋上の渡り廊下',       sub: '生徒昇降口上 ／ 本館↔特別教室棟', cat: 'common' },
  { id: 'sign-m3-study',    floor: 3, x: 24.2,  y: 9.95, z: 14.38,  name: '学習室（3F）',         sub: '本館 3F 東端', cat: 'study' },
  { id: 'sign-mc3-pc',      floor: 3, x: 35.6,  y: 9.95, z: 13.55,  name: 'メディアセンター（PC教室）', sub: '3F 露天渡り廊下口', cat: 'media' },

  // -------------------- 本館 4F（北側外廊下・最上階パノラマ） --------------------
  { id: 'sign-m4-geo',      floor: 4, x: -39.5, y: 13.55, z: 14.38, name: '地理教室',             sub: '本館 4F 西側', cat: 'science' },
  { id: 'sign-m4-hr-w',     floor: 4, x: -22.5, y: 13.55, z: 14.38, name: '普通教室（1-1・1-2）', sub: '本館 4F', cat: 'homeroom' },
  { id: 'sign-m4-hr-e',     floor: 4, x: 3.5,   y: 13.55, z: 14.38, name: '普通教室（1-3・1-4）', sub: '本館 4F', cat: 'homeroom' },
  { id: 'sign-m4-study',    floor: 4, x: 23.8,  y: 13.55, z: 14.38, name: '学習室（4F）',         sub: '本館 4F 東端', cat: 'study' }
];

// ============================================================================
// 3. 歩行可能ゾーン（NavMesh風矩形リスト：1F地上連続ルート 〜 2F・3F・4F空中廊下）
// ============================================================================
const WALK_ZONES = {
  1: [
    // 1F 校章の中庭コート（本館・特別教室棟・連絡棟に囲まれた全面青いコート）
    { id: 'g1-court',      xMin: -33.2, xMax: 11.45, zMin: -14.35, zMax: 13.85, y: 0.16, openSky: true },
    // 1F 西側ピロティ下通路（中庭から特別教室棟西脇へ徒歩で連続移動）
    { id: 'g1-piloti',     xMin: -37.2, xMax: -33.0, zMin: -14.35, zMax: 13.85, y: 0.24, ceilingY: 3.15 },
    // 1F 西側アプローチ（特別教室棟西端の外側を通って北側プロムナードへ）
    { id: 'g1-west-link',  xMin: -41.0, xMax: -36.9, zMin: -35.2,  zMax: 13.85, y: 0.08, openSky: true },
    // 1F 特別教室棟北側プロムナード（バレーコート南側沿いに東の体育館通路へ直結）
    { id: 'g1-north-walk', xMin: -41.0, xMax: 36.65, zMin: -35.2,  zMax: -26.6, y: 0.08, openSky: true },
    // 1F 連絡棟東側広場（生徒昇降口正面〜渡り廊下の下）
    { id: 'g1-east-plaza', xMin: 20.65, xMax: 35.15, zMin: -14.8,  zMax: 13.85, y: 0.08, openSky: true },
    // 1F 特別教室棟東脇の接続通路（東側広場 ⇄ 体育館への屋根付き通路）
    { id: 'g1-east-link',  xMin: 34.75, xMax: 36.65, zMin: -27.2,  zMax: -14.4, y: 0.08, openSky: true },
    // 1F 体育館への屋根付き屋外通路（バレーコートと格技室・トレ室の間）
    { id: 'g1-gym-walk',   xMin: 35.10, xMax: 36.50, zMin: -73.8,  zMax: -26.2, y: 0.08, ceilingY: 3.04 },
    // 1F 体育館入口前アプローチ（南側正面〜東側テニスコート脇）
    { id: 'g1-gym-front',  xMin: 11.5,  xMax: 36.65, zMin: -73.4,  zMax: -71.3, y: 0.08, openSky: true },
    { id: 'g1-gym-east',   xMin: 30.7,  xMax: 36.65, zMin: -87.5,  zMax: -71.3, y: 0.08, openSky: true }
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
// 4. 階・棟移動ポイント（近づいた時だけ足元に浮かぶ控えめなポータル）
// ============================================================================
const WALK_PORTALS = [
  // 1F 生徒昇降口 通り抜け（中庭 ⇄ 東側広場・体育館方面）
  { id: 'p-g1-thru-e', floor: 1, x: 11.0,  z: -0.25, y: 0.16, label: '🚪 昇降口から東側・体育館方面へ', to: { floor: 1, x: 21.2, z: -0.25, yaw: -Math.PI * 0.5 } },
  { id: 'p-g1-thru-w', floor: 1, x: 21.1,  z: -0.25, y: 0.08, label: '🚪 昇降口から1F中庭へ',           to: { floor: 1, x: 10.6, z: -0.25, yaw: Math.PI * 0.5 } },
  // 1F ⇄ 上階（本館・特別教室棟の階段付近）
  { id: 'p-g1-to-m2',  floor: 1, x: 8.6,   z: 13.1,  y: 0.16, label: '🔼 本館 2F 外廊下へ',             to: { floor: 2, x: 8.6,  z: 13.55, yaw: Math.PI * 0.48 } },
  { id: 'p-g1-to-m3',  floor: 1, x: 24.4,  z: 12.6,  y: 0.08, label: '🔼 本館 3F・渡り廊下へ',          to: { floor: 3, x: 24.4, z: 13.55, yaw: Math.PI * 0.46 } },
  { id: 'p-g1-to-s2',  floor: 1, x: -20.0, z: -13.6, y: 0.16, label: '🔼 特別教室棟 2Fへ',              to: { floor: 2, x: -19.2, z: -14.05, yaw: -Math.PI * 0.5 } },

  // 本館 2F 東・中央・西
  { id: 'p-m2e-up',   floor: 2, x: 22.8,  z: 13.55, y: 4.04, label: '🔼 本館 3Fへ',                    to: { floor: 3, x: 22.8, z: 13.55, yaw: Math.PI * 0.48 } },
  { id: 'p-m2e-west', floor: 2, x: 21.0,  z: 13.55, y: 4.04, label: '⬅️ 本館中央へ',                   to: { floor: 2, x: 10.4, z: 13.55, yaw: Math.PI * 0.5 } },
  { id: 'p-m2c-east', floor: 2, x: 10.9,  z: 13.55, y: 4.04, label: '➡️ 渡り廊下側へ',                 to: { floor: 2, x: 21.5, z: 13.55, yaw: -Math.PI * 0.5 } },
  { id: 'p-m2c-dn',   floor: 2, x: 8.4,   z: 13.55, y: 4.04, label: '🔽 1F 中庭へ',                    to: { floor: 1, x: 8.4,  z: 11.8,  yaw: 0.2 } },
  { id: 'p-s2c-main', floor: 2, x: 10.8,  z: -14.05, y: 4.04, label: '➡️ 本館 2Fへ',                   to: { floor: 2, x: 9.4,  z: 13.55, yaw: Math.PI * 0.5 } },
  { id: 'p-s2e-west', floor: 2, x: 21.1,  z: -14.05, y: 4.04, label: '⬅️ 特別教室棟中央へ',             to: { floor: 2, x: 10.2, z: -14.05, yaw: Math.PI * 0.5 } },

  // 本館 3F 東階段付近（2F / 4F）
  { id: 'p-m3e-up',   floor: 3, x: 21.8,  z: 13.55, y: 7.64, label: '🔼 本館 4Fへ',                    to: { floor: 4, x: 22.0, z: 13.55, yaw: Math.PI * 0.46 } },
  { id: 'p-m3e-dn',   floor: 3, x: 24.4,  z: 13.55, y: 7.64, label: '🔽 本館 2Fへ',                    to: { floor: 2, x: 23.2, z: 13.55, yaw: -Math.PI * 0.5 } },
  // 本館 4F 東・西階段付近
  { id: 'p-m4e-dn',   floor: 4, x: 22.0,  z: 13.55, y: 11.24, label: '🔽 本館 3Fへ',                   to: { floor: 3, x: 22.4, z: 13.55, yaw: Math.PI * 0.46 } },
  { id: 'p-m4w-dn',   floor: 4, x: -27.0, z: 13.55, y: 11.24, label: '🔽 本館 3Fへ',                   to: { floor: 3, x: -27.0, z: 13.55, yaw: -Math.PI * 0.5 } },

  // 本館 西階段付近
  { id: 'p-m2w-up',   floor: 2, x: -26.5, z: 13.55, y: 4.04, label: '🔼 本館 3Fへ',                    to: { floor: 3, x: -26.5, z: 13.55, yaw: -Math.PI * 0.5 } },
  { id: 'p-m2w-dn',   floor: 2, x: -29.0, z: 13.55, y: 4.04, label: '🔽 1F 中庭へ',                    to: { floor: 1, x: -28.0, z: 11.8, yaw: -0.3 } },
  { id: 'p-m3w-up',   floor: 3, x: -28.2, z: 13.55, y: 7.64, label: '🔼 本館 4Fへ',                    to: { floor: 4, x: -27.0, z: 13.55, yaw: -Math.PI * 0.5 } },
  { id: 'p-m3w-dn',   floor: 3, x: -25.4, z: 13.55, y: 7.64, label: '🔽 本館 2Fへ',                    to: { floor: 2, x: -26.5, z: 13.55, yaw: -Math.PI * 0.5 } },

  // 特別教室棟 西階段付近（1F ↔ 2F ↔ 3F）
  { id: 'p-s2w-up',   floor: 2, x: -19.2, z: -14.05, y: 4.04, label: '🔼 特別教室棟 3Fへ',             to: { floor: 3, x: -19.2, z: -14.05, yaw: -Math.PI * 0.5 } },
  { id: 'p-s2w-dn',   floor: 2, x: -21.8, z: -14.05, y: 4.04, label: '🔽 1F 中庭へ',                   to: { floor: 1, x: -20.5, z: -12.0, yaw: Math.PI } },
  { id: 'p-s3w-dn',   floor: 3, x: -19.2, z: -14.05, y: 7.64, label: '🔽 特別教室棟 2Fへ',             to: { floor: 2, x: -19.2, z: -14.05, yaw: -Math.PI * 0.5 } }
];

// 場所ジャンプ先プリセット（👔ミニ設定ポップオーバーからワンタップ移動）
const LOCATION_SPAWNS = {
  courtyard: { floor: 1, x: -10.8, z: 4.8,   yaw: 0.08,           pitch: 0.06  }, // 1F 校章の中庭コート（校舎と天文台を見上げる）
  gymway:    { floor: 1, x: 35.8,  z: -41.5, yaw: 0.04,           pitch: -0.02 }, // 1F 体育館への道（屋根付き通路から体育館・コートを一望）
  f2:        { floor: 2, x: 28.8,  z: 13.55, yaw: Math.PI * 0.45, pitch: -0.05 }, // 2F 渡り廊下〜本館外廊下
  f3:        { floor: 3, x: 28.4,  z: 13.55, yaw: Math.PI * 0.44, pitch: -0.06 }, // 3F 露天渡り廊下入口（日向・中庭＆天文台を一望）
  f4:        { floor: 4, x: 20.5,  z: 13.55, yaw: Math.PI * 0.44, pitch: -0.08 }  // 4F 本館最上階外廊下（高所パノラマ）
};

const CAT_DOT_COLORS = {
  science: '#0ea5e9',
  homeroom: '#3b82f6',
  media: '#8b5cf6',
  arts: '#ec4899',
  study: '#10b981',
  common: '#f59e0b',
  sports: '#22c55e',
  admin: '#94a3b8'
};

// ============================================================================
// 5. スカルプト用カスタムロフトジオメトリ（脱・真四角BoxGeometry）
//    rings: Array<{ y, rx, rz, zOff?, squircle?, pleatAmp?, pleatCount?, frontSlit? }>
// ============================================================================
function createEllipticalLoft(rings, radialSegs = 24, { capBottom = true, capTop = true } = {}) {
  const positions = [];
  const indices = [];
  const stride = radialSegs + 1;

  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r];
    const rx = ring.rx;
    const rz = ring.rz;
    const zOff = ring.zOff || 0;
    const sq = ring.squircle || 0; // 0 = pure ellipse, 0.25..0.4 = soft rounded-rectangle
    const pAmp = ring.pleatAmp || 0;
    const pCnt = ring.pleatCount || 16;
    const slit = ring.frontSlit || 0; // Small inverted-V notch at front center (+Z)

    for (let s = 0; s <= radialSegs; s++) {
      const a = (s / radialSegs) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // Soft squircle factor keeps rounded natural torso breadth without hard corners
      const sqMult = sq > 0 ? (1 + sq * Math.pow(Math.sin(2 * a), 2)) : 1;
      const pleatMult = pAmp > 0 ? (1 + pAmp * Math.cos(a * pCnt)) : 1;

      const x = sa * rx * sqMult * pleatMult;
      const z = ca * rz * sqMult * pleatMult + zOff;
      let y = ring.y;

      // Subtle tailored blazer front-center cutaway slit (+Z side where ca -> 1)
      if (slit > 0 && ca > 0.72) {
        const f = (ca - 0.72) / 0.28;
        y += slit * f * f;
      }

      positions.push(x, y, z);
    }
  }

  for (let r = 0; r < rings.length - 1; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = r * stride + s;
      const b = (r + 1) * stride + s;
      const c = (r + 1) * stride + (s + 1);
      const d = r * stride + (s + 1);
      indices.push(a, d, b, b, d, c);
    }
  }

  if (capBottom && rings.length > 0) {
    const bot = rings[0];
    const centerIdx = positions.length / 3;
    positions.push(0, bot.y, bot.zOff || 0);
    for (let s = 0; s < radialSegs; s++) {
      indices.push(centerIdx, s, s + 1);
    }
  }

  if (capTop && rings.length > 0) {
    const top = rings[rings.length - 1];
    const base = (rings.length - 1) * stride;
    const centerIdx = positions.length / 3;
    positions.push(0, top.y, top.zOff || 0);
    for (let s = 0; s < radialSegs; s++) {
      indices.push(centerIdx, base + s + 1, base + s);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 6. 新制服オリジナルエンブレム（左胸の盾型ワッペン・高精細128×128）
// ============================================================================
function createEmblemTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);

  // Dark charcoal-navy contoured outer patch
  ctx.fillStyle = '#212832';
  ctx.beginPath();
  ctx.moveTo(64, 10);
  ctx.bezierCurveTo(104, 10, 114, 34, 112, 72);
  ctx.bezierCurveTo(118, 92, 116, 106, 98, 112);
  ctx.quadraticCurveTo(64, 122, 30, 112);
  ctx.bezierCurveTo(12, 106, 10, 92, 16, 72);
  ctx.bezierCurveTo(14, 34, 24, 10, 64, 10);
  ctx.closePath();
  ctx.fill();

  // Subtle dark-gold outer stitched edge
  ctx.strokeStyle = 'rgba(217, 203, 160, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Inner shield crest (K U E)
  ctx.fillStyle = '#2d3644';
  ctx.beginPath();
  ctx.moveTo(42, 34);
  ctx.lineTo(86, 34);
  ctx.lineTo(86, 62);
  ctx.quadraticCurveTo(86, 82, 64, 92);
  ctx.quadraticCurveTo(42, 82, 42, 62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e5dbb8';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Champagne quarter panels (top-left & bottom-right)
  ctx.fillStyle = '#cfc49b';
  ctx.fillRect(44, 36, 20, 22);
  ctx.fillRect(64, 58, 20, 20);

  // Crown & laurel wreath strokes
  ctx.strokeStyle = '#e6dec2';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(64, 62, 31, Math.PI * 0.72, Math.PI * 1.18);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(64, 62, 31, -Math.PI * 0.18, Math.PI * 0.28);
  ctx.stroke();

  // Tiny crown above shield
  ctx.fillStyle = '#e6dec2';
  ctx.beginPath();
  ctx.moveTo(56, 28);
  ctx.lineTo(58, 20);
  ctx.lineTo(64, 25);
  ctx.lineTo(70, 20);
  ctx.lineTo(72, 28);
  ctx.closePath();
  ctx.fill();

  // Bottom scroll ribbon
  ctx.strokeStyle = '#e2d7b4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(32, 98);
  ctx.quadraticCurveTo(64, 110, 96, 98);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// 7. 2027「NEW 京教スタイル」スタイリッシュ高校生アバター（7.4頭身・曲線テーラード）
// ============================================================================
function createStudentAvatar() {
  const root = new THREE.Group();
  root.name = 'NewUniformStudentAvatar';

  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  const U = UNIFORM_CONFIG;
  const matJacket = new THREE.MeshStandardMaterial({ color: U.jacket, roughness: 0.80, metalness: 0.02 });
  const matLapel = new THREE.MeshStandardMaterial({ color: U.jacketLapel, roughness: 0.78, metalness: 0.02 });
  const matPocket = new THREE.MeshStandardMaterial({ color: U.jacketPocket, roughness: 0.82, metalness: 0.02 });
  const matShirt = new THREE.MeshStandardMaterial({ color: U.shirt, roughness: 0.62 });
  const matBottom = new THREE.MeshStandardMaterial({ color: U.bottoms, roughness: 0.80, metalness: 0.03 });
  const matTieMain = new THREE.MeshStandardMaterial({ color: U.tieMain, roughness: 0.54 });
  const matTieStripe = new THREE.MeshStandardMaterial({ color: U.tieStripe, roughness: 0.56 });
  const matTieNavy = new THREE.MeshStandardMaterial({ color: U.tieNavy, roughness: 0.58 });
  const matButton = new THREE.MeshStandardMaterial({ color: U.buttonMetal, roughness: 0.28, metalness: 0.58 });
  const matEmblem = new THREE.MeshStandardMaterial({ map: createEmblemTexture(), transparent: true, roughness: 0.58 });
  const matSocks = new THREE.MeshStandardMaterial({ color: U.socks, roughness: 0.84 });
  const matShoes = new THREE.MeshStandardMaterial({ color: U.shoes, roughness: 0.42, metalness: 0.10 });
  const matSkin = new THREE.MeshStandardMaterial({ color: U.skin, roughness: 0.70 });
  const matHair = new THREE.MeshStandardMaterial({ color: U.hair, roughness: 0.76 });

  const makeMesh = (geo, mat, px = 0, py = 0, pz = 0, parent = bodyRig) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px, py, pz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // --- Pelvis / Hip Anchor (y = 0.85m; total height ~1.66m = ~7.4 heads) ---
  const HIP_Y = 0.85;
  const upperGroup = new THREE.Group();
  upperGroup.position.set(0, HIP_Y, 0);
  bodyRig.add(upperGroup);

  // =========================================================================
  // [WINTER] Tailored Middle-Gray Blazer (Curved Multi-Ring Loft — NO BoxGeometry!)
  // =========================================================================
  const winterTorso = new THREE.Group();
  upperGroup.add(winterTorso);

  const blazerGeo = createEllipticalLoft([
    // Bottom blazer hem with crisp center front inverted-V cutaway slit
    { y: -0.145, rx: 0.168, rz: 0.102, squircle: 0.16, frontSlit: 0.068 },
    { y: -0.055, rx: 0.162, rz: 0.098, squircle: 0.16 },
    // Lower hip -> tailored waist pinch (くびれ)
    { y:  0.045, rx: 0.148, rz: 0.091, squircle: 0.15 },
    { y:  0.145, rx: 0.136, rz: 0.086, squircle: 0.14 },
    // Ribcage -> sculpted chest
    { y:  0.265, rx: 0.154, rz: 0.097, squircle: 0.16 },
    { y:  0.375, rx: 0.174, rz: 0.103, squircle: 0.18 },
    // Natural sloping tailored shoulders (なで肩 — completely smooth, zero box corners!)
    { y:  0.455, rx: 0.184, rz: 0.094, squircle: 0.16 },
    { y:  0.498, rx: 0.145, rz: 0.082, squircle: 0.10 },
    { y:  0.528, rx: 0.086, rz: 0.068, squircle: 0.04 },
    { y:  0.542, rx: 0.064, rz: 0.058, squircle: 0.0 }
  ], 28);
  makeMesh(blazerGeo, matJacket, 0, 0, 0, winterTorso);

  // Tailored back blazer collar hugging the neck
  const blazerCollarGeo = createEllipticalLoft([
    { y: 0.520, rx: 0.072, rz: 0.066, zOff: -0.006 },
    { y: 0.556, rx: 0.066, rz: 0.060, zOff: -0.008 }
  ], 20, { capBottom: false, capTop: true });
  makeMesh(blazerCollarGeo, matLapel, 0, 0, 0, winterTorso);

  // Crisp White Shirt V-Zone Insert contoured cleanly on front upper chest (+Z)
  const vZoneShape = new THREE.Shape();
  vZoneShape.moveTo(0, 0.248);
  vZoneShape.lineTo(0.068, 0.510);
  vZoneShape.lineTo(0.048, 0.542);
  vZoneShape.lineTo(-0.048, 0.542);
  vZoneShape.lineTo(-0.068, 0.510);
  vZoneShape.closePath();
  const vZoneGeo = new THREE.ExtrudeGeometry(vZoneShape, { depth: 0.014, bevelEnabled: false });
  const vZoneMesh = makeMesh(vZoneGeo, matShirt, 0, 0, 0.098, winterTorso);
  vZoneMesh.rotation.x = -0.055;

  // Sculpted 3D Notched Blazer Lapels (Left & Right) sweeping sharply down to top button
  function createNotchedLapel(side) {
    const sh = new THREE.Shape();
    sh.moveTo(side * 0.005, 0.245);
    sh.lineTo(side * 0.068, 0.512);
    sh.lineTo(side * 0.098, 0.498);
    // Subtle classic notch cut
    sh.lineTo(side * 0.080, 0.450);
    sh.lineTo(side * 0.095, 0.436);
    sh.lineTo(side * 0.054, 0.316);
    sh.lineTo(side * 0.014, 0.242);
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.0025, bevelSegments: 2 });
    const m = makeMesh(geo, matLapel, 0, 0, 0.104, winterTorso);
    m.rotation.x = -0.055;
    return m;
  }
  createNotchedLapel(1);
  createNotchedLapel(-1);

  // Subtle front button placket seam & 2 small metallic crest buttons
  const btnGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.009, 14);
  btnGeo.rotateX(Math.PI / 2);
  makeMesh(btnGeo, matButton, 0.010, 0.236, 0.101, winterTorso);
  makeMesh(btnGeo, matButton, 0.010, 0.130, 0.095, winterTorso);

  // Delicate Left-Chest Shield Emblem (+X = avatar's left)
  const emblemPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.050, 0.056), matEmblem);
  emblemPlane.position.set(0.090, 0.345, 0.106);
  emblemPlane.rotation.y = 0.22;
  emblemPlane.rotation.x = -0.06;
  winterTorso.add(emblemPlane);

  // Slim tailored flap pockets on lower front left & right
  const pocketShape = new THREE.Shape();
  pocketShape.moveTo(-0.042, 0);
  pocketShape.lineTo(0.042, 0);
  pocketShape.lineTo(0.038, -0.022);
  pocketShape.lineTo(-0.038, -0.022);
  pocketShape.closePath();
  const pocketGeo = new THREE.ExtrudeGeometry(pocketShape, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 });
  const pockL = makeMesh(pocketGeo, matPocket, 0.088, 0.048, 0.096, winterTorso);
  pockL.rotation.y = 0.26;
  const pockR = makeMesh(pocketGeo, matPocket, -0.088, 0.048, 0.096, winterTorso);
  pockR.rotation.y = -0.26;

  // =========================================================================
  // [SUMMER] Crisp Tailored White Short-Sleeve Dress Shirt (Curved Loft)
  // =========================================================================
  const summerTorso = new THREE.Group();
  summerTorso.visible = false;
  upperGroup.add(summerTorso);

  const shirtGeo = createEllipticalLoft([
    { y:  0.020, rx: 0.136, rz: 0.086, squircle: 0.12 },
    { y:  0.140, rx: 0.132, rz: 0.083, squircle: 0.12 },
    { y:  0.265, rx: 0.148, rz: 0.092, squircle: 0.14 },
    { y:  0.380, rx: 0.166, rz: 0.098, squircle: 0.16 },
    { y:  0.455, rx: 0.174, rz: 0.088, squircle: 0.14 },
    { y:  0.500, rx: 0.134, rz: 0.076, squircle: 0.08 },
    { y:  0.534, rx: 0.068, rz: 0.060, squircle: 0.02 }
  ], 26);
  makeMesh(shirtGeo, matShirt, 0, 0, 0, summerTorso);

  // Navy tailored waistband for summer tucked-in look
  const beltGeo = createEllipticalLoft([
    { y: -0.015, rx: 0.144, rz: 0.090, squircle: 0.14 },
    { y:  0.032, rx: 0.140, rz: 0.088, squircle: 0.14 }
  ], 24);
  makeMesh(beltGeo, matBottom, 0, 0, 0, summerTorso);

  // Crisp White Shirt Collar (shared by both Winter & Summer!)
  const collarRingGeo = createEllipticalLoft([
    { y: 0.522, rx: 0.064, rz: 0.060 },
    { y: 0.562, rx: 0.056, rz: 0.054 }
  ], 18, { capBottom: false, capTop: true });
  makeMesh(collarRingGeo, matShirt, 0, 0, 0.002, upperGroup);

  // =========================================================================
  // Smart Neckwear: Champagne+Navy Tapered Necktie (Slacks) OR Layered Ribbon (Skirt)
  // =========================================================================
  const tieGroup = new THREE.Group();
  tieGroup.position.set(0, 0.512, 0.104);
  upperGroup.add(tieGroup);

  // Sculpted tie knot
  const knotGeo = new THREE.CylinderGeometry(0.016, 0.012, 0.028, 10);
  knotGeo.scale(1.1, 1.0, 0.65);
  makeMesh(knotGeo, matTieMain, 0, -0.006, 0.006, tieGroup);

  // Tapered upper champagne-beige tie blade
  const tieUpperSh = new THREE.Shape();
  tieUpperSh.moveTo(-0.012, -0.018);
  tieUpperSh.lineTo( 0.012, -0.018);
  tieUpperSh.lineTo( 0.021, -0.118);
  tieUpperSh.lineTo(-0.020, -0.148);
  tieUpperSh.closePath();
  const tieUpperMesh = makeMesh(new THREE.ExtrudeGeometry(tieUpperSh, { depth: 0.007, bevelEnabled: false }), matTieMain, 0, 0, 0.003, tieGroup);
  tieUpperMesh.rotation.x = -0.05;

  // Crisp diagonal accent stripe between champagne & navy
  const tieStripeSh = new THREE.Shape();
  tieStripeSh.moveTo( 0.021, -0.118);
  tieStripeSh.lineTo( 0.022, -0.132);
  tieStripeSh.lineTo(-0.021, -0.162);
  tieStripeSh.lineTo(-0.020, -0.148);
  tieStripeSh.closePath();
  const tieStripeMesh = makeMesh(new THREE.ExtrudeGeometry(tieStripeSh, { depth: 0.008, bevelEnabled: false }), matTieStripe, 0, 0, 0.0035, tieGroup);
  tieStripeMesh.rotation.x = -0.05;

  // Tapered lower deep-navy pointed blade
  const tieLowerSh = new THREE.Shape();
  tieLowerSh.moveTo( 0.022, -0.132);
  tieLowerSh.lineTo( 0.024, -0.215);
  tieLowerSh.lineTo( 0.000, -0.250);
  tieLowerSh.lineTo(-0.023, -0.215);
  tieLowerSh.lineTo(-0.021, -0.162);
  tieLowerSh.closePath();
  const tieLowerMesh = makeMesh(new THREE.ExtrudeGeometry(tieLowerSh, { depth: 0.007, bevelEnabled: false }), matTieNavy, 0, 0, 0.003, tieGroup);
  tieLowerMesh.rotation.x = -0.05;

  // Refined Ribbon Tie (Skirt style)
  const ribbonGroup = new THREE.Group();
  ribbonGroup.position.set(0, 0.496, 0.094);
  ribbonGroup.visible = false;
  upperGroup.add(ribbonGroup);
  const rKnot = makeMesh(new THREE.SphereGeometry(0.015, 10, 8), matTieNavy, 0, 0, 0.006, ribbonGroup);
  rKnot.scale.set(1.05, 0.9, 0.65);

  function createBowWing(side) {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0.004);
    sh.quadraticCurveTo(side * 0.038, 0.028, side * 0.056, 0.016);
    sh.quadraticCurveTo(side * 0.062, -0.006, side * 0.048, -0.022);
    sh.quadraticCurveTo(side * 0.024, -0.020, 0, -0.006);
    sh.closePath();
    return makeMesh(new THREE.ExtrudeGeometry(sh, { depth: 0.009, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 }), matTieNavy, 0, 0, 0.001, ribbonGroup);
  }
  createBowWing(1);
  createBowWing(-1);

  const rTailLSh = new THREE.Shape();
  rTailLSh.moveTo(0.003, -0.006);
  rTailLSh.lineTo(0.036, -0.058);
  rTailLSh.lineTo(0.014, -0.068);
  rTailLSh.lineTo(-0.004, -0.012);
  rTailLSh.closePath();
  makeMesh(new THREE.ExtrudeGeometry(rTailLSh, { depth: 0.006, bevelEnabled: false }), matTieMain, 0, 0, 0.0, ribbonGroup);

  const rTailRSh = new THREE.Shape();
  rTailRSh.moveTo(-0.003, -0.006);
  rTailRSh.lineTo(-0.036, -0.058);
  rTailRSh.lineTo(-0.014, -0.068);
  rTailRSh.lineTo(0.004, -0.012);
  rTailRSh.closePath();
  makeMesh(new THREE.ExtrudeGeometry(rTailRSh, { depth: 0.006, bevelEnabled: false }), matTieNavy, 0, 0, 0.0, ribbonGroup);

  // =========================================================================
  // Graceful Head, Neck & Organic Layered High-Schooler Hair (NO Blocky Helmet!)
  // =========================================================================
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.548, 0);
  upperGroup.add(headGroup);

  // Smooth tapered neck
  const neckGeo = createEllipticalLoft([
    { y: -0.012, rx: 0.052, rz: 0.048 },
    { y:  0.048, rx: 0.044, rz: 0.043 },
    { y:  0.095, rx: 0.046, rz: 0.046 }
  ], 16);
  makeMesh(neckGeo, matSkin, 0, 0, 0, headGroup);

  // Sculpted slightly oval stylized head (chin gently narrower than brow)
  const headGeo = createEllipticalLoft([
    { y: 0.072, rx: 0.032, rz: 0.034, zOff: 0.016 }, // Chin tip
    { y: 0.105, rx: 0.068, rz: 0.076, zOff: 0.012 }, // Jawline
    { y: 0.155, rx: 0.088, rz: 0.098, zOff: 0.006 }, // Cheeks
    { y: 0.212, rx: 0.092, rz: 0.104, zOff: 0.000 }, // Temples / brow
    { y: 0.256, rx: 0.076, rz: 0.086, zOff: -0.004 }, // Upper crown
    { y: 0.278, rx: 0.034, rz: 0.040, zOff: -0.005 }  // Crown apex (total y = 0.85+0.548+0.278 ≈ 1.67m)
  ], 22);
  makeMesh(headGeo, matSkin, 0, 0, 0, headGroup);

  // --- Hair Style A: Modern Layered Short Mash (Slacks) ---
  const hairShort = new THREE.Group();
  headGroup.add(hairShort);
  const addHairPuff = (parent, rx, ry, rz, px, py, pz, rotX = 0, rotY = 0, rotZ = 0) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), matHair);
    m.scale.set(rx, ry, rz);
    m.position.set(px, py, pz);
    m.rotation.set(rotX, rotY, rotZ);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  // Soft rounded crown volume
  addHairPuff(hairShort, 0.098, 0.084, 0.110, 0, 0.222, -0.010, -0.10, 0, 0);
  // Textured side-swept bangs framing forehead softly
  addHairPuff(hairShort, 0.056, 0.034, 0.042,  0.034, 0.212, 0.078,  0.22, -0.25, -0.18);
  addHairPuff(hairShort, 0.052, 0.032, 0.040, -0.036, 0.216, 0.076,  0.22,  0.25,  0.15);
  addHairPuff(hairShort, 0.044, 0.028, 0.036,  0.002, 0.224, 0.082,  0.16,  0.0,   0.04);
  // Natural layered side locks & tapered back nape (zero square edges!)
  addHairPuff(hairShort, 0.034, 0.068, 0.058,  0.076, 0.178, -0.012,  0.08,  0.12, -0.14);
  addHairPuff(hairShort, 0.034, 0.068, 0.058, -0.076, 0.178, -0.012,  0.08, -0.12,  0.14);
  addHairPuff(hairShort, 0.082, 0.072, 0.062,  0.000, 0.168, -0.064,  0.16,  0.0,   0.0);
  addHairPuff(hairShort, 0.056, 0.048, 0.038,  0.000, 0.118, -0.060,  0.24,  0.0,   0.0);

  // --- Hair Style B: Natural Layered Bob / Semi-Long (Skirt) ---
  const hairBob = new THREE.Group();
  hairBob.visible = false;
  headGroup.add(hairBob);
  // Smooth rounded crown
  addHairPuff(hairBob, 0.101, 0.086, 0.112, 0, 0.222, -0.010, -0.08, 0, 0);
  // Soft airy bangs
  addHairPuff(hairBob, 0.056, 0.030, 0.038,  0.032, 0.214, 0.080,  0.24, -0.22, -0.14);
  addHairPuff(hairBob, 0.056, 0.030, 0.038, -0.032, 0.214, 0.080,  0.24,  0.22,  0.14);
  // Curved face-framing bob side locks tapering gently inward at jaw
  addHairPuff(hairBob, 0.036, 0.098, 0.064,  0.082, 0.144, -0.006,  0.06,  0.10, -0.10);
  addHairPuff(hairBob, 0.036, 0.098, 0.064, -0.082, 0.144, -0.006,  0.06, -0.10,  0.10);
  // Smooth layered curved back bob draping to collar (using tapered loft — zero hard box!)
  const bobBackGeo = createEllipticalLoft([
    { y: 0.036, rx: 0.092, rz: 0.046, zOff: -0.064 },
    { y: 0.088, rx: 0.108, rz: 0.058, zOff: -0.066 },
    { y: 0.155, rx: 0.102, rz: 0.066, zOff: -0.058 },
    { y: 0.218, rx: 0.088, rz: 0.064, zOff: -0.042 }
  ], 18);
  makeMesh(bobBackGeo, matHair, 0, 0, 0, hairBob);

  // =========================================================================
  // Seamless 2-Segment Relaxed Arms (Tucked inside sloped shoulder, natural 5° hang + elbow bend)
  // =========================================================================
  function buildArm(side) {
    // Pivot sits smoothly inside sloped blazer shoulder contour (zero protruding peak!)
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.160, 0.436, -0.004);
    shoulderPivot.rotation.z = side * 0.085; // ~5° relaxed natural outward drape
    upperGroup.add(shoulderPivot);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.245, 0);
    elbowPivot.rotation.x = -0.13; // Subtle natural relaxed forward elbow bend
    shoulderPivot.add(elbowPivot);

    // [WINTER] Smooth tapered blazer upper sleeve + forearm sleeve + subtle white cuff
    const winterUpperGeo = createEllipticalLoft([
      { y: -0.252, rx: 0.041, rz: 0.041 },
      { y: -0.125, rx: 0.044, rz: 0.046 },
      { y: -0.022, rx: 0.046, rz: 0.050 },
      { y:  0.006, rx: 0.028, rz: 0.034 } // Blends cleanly inside sloped shoulder line
    ], 14);
    const winterUpper = makeMesh(winterUpperGeo, matJacket, 0, 0, 0, shoulderPivot);

    const winterLower = new THREE.Group();
    elbowPivot.add(winterLower);
    const winterForeGeo = createEllipticalLoft([
      { y: -0.240, rx: 0.034, rz: 0.035 },
      { y: -0.120, rx: 0.038, rz: 0.039 },
      { y:  0.012, rx: 0.041, rz: 0.041 }
    ], 14);
    makeMesh(winterForeGeo, matJacket, 0, 0, 0, winterLower);
    // Crisp white shirt cuff peek
    const cuffGeo = createEllipticalLoft([
      { y: -0.256, rx: 0.031, rz: 0.032 },
      { y: -0.236, rx: 0.033, rz: 0.034 }
    ], 12);
    makeMesh(cuffGeo, matShirt, 0, 0, 0, winterLower);

    // [SUMMER] Crisp white short sleeve + slender bare forearm
    const summerUpper = new THREE.Group();
    summerUpper.visible = false;
    shoulderPivot.add(summerUpper);
    const shortSlvGeo = createEllipticalLoft([
      { y: -0.180, rx: 0.043, rz: 0.044 },
      { y: -0.085, rx: 0.045, rz: 0.048 },
      { y: -0.018, rx: 0.045, rz: 0.048 },
      { y:  0.006, rx: 0.028, rz: 0.034 }
    ], 14);
    makeMesh(shortSlvGeo, matShirt, 0, 0, 0, summerUpper);
    const bareUpperGeo = createEllipticalLoft([
      { y: -0.250, rx: 0.031, rz: 0.032 },
      { y: -0.170, rx: 0.035, rz: 0.036 }
    ], 12);
    makeMesh(bareUpperGeo, matSkin, 0, 0, 0, summerUpper);

    const summerLower = new THREE.Group();
    summerLower.visible = false;
    elbowPivot.add(summerLower);
    const bareForeGeo = createEllipticalLoft([
      { y: -0.244, rx: 0.025, rz: 0.026 },
      { y: -0.120, rx: 0.029, rz: 0.030 },
      { y:  0.010, rx: 0.031, rz: 0.032 }
    ], 12);
    makeMesh(bareForeGeo, matSkin, 0, 0, 0, summerLower);

    // Sculpted relaxed hand
    const hand = makeMesh(new THREE.SphereGeometry(0.030, 10, 8), matSkin, 0, -0.274, 0.006, elbowPivot);
    hand.scale.set(0.82, 1.30, 0.72);

    return { shoulderPivot, elbowPivot, winterUpper, winterLower, summerUpper, summerLower };
  }
  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);

  // =========================================================================
  // Sculpted 16-Pleat Knee-Length Skirt (Tucks cleanly inside blazer hem, flares gracefully below!)
  // =========================================================================
  const skirtGroup = new THREE.Group();
  skirtGroup.position.set(0, HIP_Y, 0);
  skirtGroup.visible = false;
  bodyRig.add(skirtGroup);

  const skirtGeo = createEllipticalLoft([
    { y: -0.385, rx: 0.232, rz: 0.172, squircle: 0.08, pleatAmp: 0.055, pleatCount: 16 },
    { y: -0.255, rx: 0.198, rz: 0.136, squircle: 0.10, pleatAmp: 0.044, pleatCount: 16 },
    { y: -0.155, rx: 0.152, rz: 0.090, squircle: 0.12, pleatAmp: 0.020, pleatCount: 16 },
    { y: -0.065, rx: 0.138, rz: 0.082, squircle: 0.12, pleatAmp: 0.010, pleatCount: 16 },
    { y:  0.020, rx: 0.132, rz: 0.080, squircle: 0.12, pleatAmp: 0.005, pleatCount: 16 }
  ], 48, { capBottom: true, capTop: true });
  makeMesh(skirtGeo, matBottom, 0, 0, 0, skirtGroup);

  // =========================================================================
  // Slim Tailored Tapered Legs & Sculpted Loafers (y = 0.00 .. 0.85)
  // =========================================================================
  function buildLeg(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.082, HIP_Y, 0);
    bodyRig.add(pivot);

    // [SLACKS] Slim tapered deep-navy trousers
    const slacksGeo = createEllipticalLoft([
      { y: -0.785, rx: 0.047, rz: 0.052 }, // Tapered ankle cuff
      { y: -0.450, rx: 0.055, rz: 0.060 }, // Knee
      { y: -0.180, rx: 0.068, rz: 0.074 }, // Upper thigh
      { y:  0.030, rx: 0.074, rz: 0.080 }  // Hip blend
    ], 16);
    const slacksLeg = makeMesh(slacksGeo, matBottom, 0, 0, 0, pivot);

    // [SKIRT] Slender natural thigh/knee + navy calf-high socks
    const skirtLeg = new THREE.Group();
    skirtLeg.visible = false;
    pivot.add(skirtLeg);
    const thighKneeGeo = createEllipticalLoft([
      { y: -0.475, rx: 0.040, rz: 0.042 },
      { y: -0.350, rx: 0.045, rz: 0.048 },
      { y: -0.120, rx: 0.058, rz: 0.062 },
      { y:  0.020, rx: 0.064, rz: 0.068 }
    ], 14);
    makeMesh(thighKneeGeo, matSkin, 0, 0, 0, skirtLeg);

    const sockGeo = createEllipticalLoft([
      { y: -0.790, rx: 0.033, rz: 0.036 },
      { y: -0.620, rx: 0.041, rz: 0.044 },
      { y: -0.465, rx: 0.041, rz: 0.043 }
    ], 14);
    makeMesh(sockGeo, matSocks, 0, 0, 0, skirtLeg);

    // Sculpted rounded school loafer (sole touches y = -HIP_Y = 0.00m)
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -HIP_Y, 0);
    pivot.add(shoeGroup);
    const shoeGeo = createEllipticalLoft([
      { y: 0.000, rx: 0.041, rz: 0.098, zOff: 0.030, squircle: 0.14 },
      { y: 0.024, rx: 0.043, rz: 0.100, zOff: 0.030, squircle: 0.12 },
      { y: 0.056, rx: 0.038, rz: 0.072, zOff: 0.014, squircle: 0.06 },
      { y: 0.072, rx: 0.034, rz: 0.046, zOff: 0.002, squircle: 0.02 }
    ], 16);
    makeMesh(shoeGeo, matShoes, 0, 0, 0, shoeGroup);

    return { pivot, slacksLeg, skirtLeg };
  }
  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  // =========================================================================
  // Style Switcher (Slacks/Skirt + Winter/Summer)
  // =========================================================================
  const styleState = { bottoms: 'slacks', season: 'winter' };
  function applyStyle({ bottoms, season } = {}) {
    if (bottoms) styleState.bottoms = bottoms;
    if (season) styleState.season = season;
    const isSkirt = styleState.bottoms === 'skirt';
    const isWinter = styleState.season === 'winter';

    winterTorso.visible = isWinter;
    summerTorso.visible = !isWinter;
    leftArm.winterUpper.visible = isWinter;
    leftArm.winterLower.visible = isWinter;
    leftArm.summerUpper.visible = !isWinter;
    leftArm.summerLower.visible = !isWinter;
    rightArm.winterUpper.visible = isWinter;
    rightArm.winterLower.visible = isWinter;
    rightArm.summerUpper.visible = !isWinter;
    rightArm.summerLower.visible = !isWinter;

    tieGroup.visible = !isSkirt;
    ribbonGroup.visible = isSkirt;
    tieGroup.position.z = isWinter ? 0.104 : 0.088;
    ribbonGroup.position.z = isWinter ? 0.109 : 0.092;

    skirtGroup.visible = isSkirt;
    leftLeg.slacksLeg.visible = !isSkirt;
    rightLeg.slacksLeg.visible = !isSkirt;
    leftLeg.skirtLeg.visible = isSkirt;
    rightLeg.skirtLeg.visible = isSkirt;

    hairShort.visible = !isSkirt;
    hairBob.visible = isSkirt;
  }

  // Smooth natural walking animation (opposite arm/leg swing + gentle elbow flex + slight torso counter-twist)
  let walkPhase = 0;
  let currentStride = 0;
  function updatePose(dt, speedRatio) {
    const targetStride = Math.min(1, Math.max(0, speedRatio));
    currentStride += (targetStride - currentStride) * Math.min(1, dt * 11.0);
    if (currentStride > 0.01) {
      walkPhase += dt * (5.2 + 3.4 * currentStride);
    } else {
      currentStride = 0;
    }
    const legSwing = Math.sin(walkPhase) * 0.52 * currentStride;
    const armSwing = Math.sin(walkPhase) * 0.40 * currentStride;
    const bob = Math.abs(Math.sin(walkPhase)) * 0.024 * currentStride;

    leftLeg.pivot.rotation.x = legSwing;
    rightLeg.pivot.rotation.x = -legSwing;
    leftArm.shoulderPivot.rotation.x = -armSwing;
    rightArm.shoulderPivot.rotation.x = armSwing;
    // Elbow naturally bends slightly more on forward swing, relaxes to -0.13 rad at idle
    leftArm.elbowPivot.rotation.x = -0.13 - Math.max(0, armSwing) * 0.45;
    rightArm.elbowPivot.rotation.x = -0.13 - Math.max(0, -armSwing) * 0.45;

    bodyRig.position.y = bob;
    upperGroup.rotation.y = Math.sin(walkPhase) * 0.055 * currentStride;
  }

  applyStyle(styleState);

  return {
    root,
    applyStyle,
    getStyle: () => ({ ...styleState }),
    updatePose
  };
}

// ============================================================================
// 8. 歩行ゾーン判定＆滑らかな壁スライド補正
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

// ============================================================================
// 9. シネマティック新制服ウォークコントローラ（広報モード限定・TPS専用）
// ============================================================================
export class CampusWalkController {
  constructor({ campus, onExit, onTimePhaseClick, onTimeSliderInput }) {
    this.campus = campus;
    this.onExit = onExit;
    this.onTimePhaseClick = onTimePhaseClick;
    this.onTimeSliderInput = onTimeSliderInput;

    const ctx = campus.getThreeContext();
    this.scene = ctx.scene;
    this.camera = ctx.camera;
    this.controls = ctx.controls;
    this.domElement = ctx.domElement;
    this.markShadowDirty = ctx.markShadowDirty;

    this.active = false;
    this.floor = 3;
    this.activeLocationKey = 'f3';
    this.pos = new THREE.Vector3(28.4, 7.64, 13.55);
    this.avatarYaw = Math.PI * 0.44;
    this.camYaw = Math.PI * 0.44;
    this.camPitch = -0.06;
    this.currentCamDist = 2.45;
    this.savedBirdCam = new THREE.Vector3();
    this.savedBirdTarget = new THREE.Vector3();
    this.savedFloor = 'all';

    // Avatar & 3D portal beacon group
    this.walkGroup = new THREE.Group();
    this.walkGroup.visible = false;
    this.scene.add(this.walkGroup);

    this.avatar = createStudentAvatar();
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
    this._lastShadowTick = 0;
    this._lastHudInteract = performance.now();
    this._hintTimer = null;
    this._popoverOpen = false;
    this._nearestPortal = null;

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
    const ringGeo = new THREE.RingGeometry(0.32, 0.44, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const fillGeo = new THREE.CircleGeometry(0.30, 24);
    fillGeo.rotateX(-Math.PI / 2);

    WALK_PORTALS.forEach((p) => {
      const grp = new THREE.Group();
      grp.position.set(p.x, p.y + 0.03, p.z);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf8fafc,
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
      const ring = new THREE.Mesh(ringGeo, ringMat);
      const fill = new THREE.Mesh(fillGeo, fillMat);
      grp.add(fill, ring);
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
    this.elTouchRing = document.getElementById('walk-touch-ring');
    this.elTouchKnob = document.getElementById('walk-touch-knob');
    this.elHint = document.getElementById('walk-hint');
    this.elTimeSlider = document.getElementById('walk-time-slider');
    this.elTimeClock = document.getElementById('walk-time-clock');
  }

  _buildSignElements() {
    this.signNodes = [];
    if (!this.elSignsLayer) return;
    this.elSignsLayer.innerHTML = '';

    CORRIDOR_ROOM_SIGNS.forEach((sign) => {
      const el = document.createElement('div');
      el.className = 'walk-room-sign';
      el.style.display = 'none';
      const dotColor = CAT_DOT_COLORS[sign.cat] || '#94a3b8';
      el.innerHTML = `
        <div class="walk-sign-plate">
          <span class="walk-sign-dot" style="background:${dotColor}"></span>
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
        visible: false
      });
    });
  }

  _touchHudActivity() {
    this._lastHudInteract = performance.now();
    if (this.elHud) this.elHud.classList.remove('is-dimmed');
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
    if (this._popoverOpen) this._touchHudActivity();
  }

  _inferLocationKey() {
    if (this.floor === 2) return 'f2';
    if (this.floor === 3) return 'f3';
    if (this.floor === 4) return 'f4';
    return this.pos.z < -24 ? 'gymway' : 'courtyard';
  }

  _syncPopoverState() {
    const st = this.avatar.getStyle();
    if (!this.elPopover) return;
    const locKey = this._inferLocationKey();
    this.activeLocationKey = locKey;
    this.elPopover.querySelectorAll('[data-walk-bottoms]').forEach((b) => {
      b.classList.toggle('active', b.dataset.walkBottoms === st.bottoms);
    });
    this.elPopover.querySelectorAll('[data-walk-season]').forEach((b) => {
      b.classList.toggle('active', b.dataset.walkSeason === st.season);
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
      this.elPopover.querySelectorAll('[data-walk-phase]').forEach((b) => {
        b.classList.toggle('active', b.dataset.walkPhase === phase);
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

    // Popover controls
    if (this.elPopover) {
      this.elPopover.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        this._touchHudActivity();
      });

      this.elPopover.querySelectorAll('[data-walk-bottoms]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.avatar.applyStyle({ bottoms: btn.dataset.walkBottoms });
          this._syncPopoverState();
          this.markShadowDirty();
        });
      });

      this.elPopover.querySelectorAll('[data-walk-season]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.avatar.applyStyle({ season: btn.dataset.walkSeason });
          this._syncPopoverState();
          this.markShadowDirty();
        });
      });

      this.elPopover.querySelectorAll('[data-walk-loc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.jumpToLocation(btn.dataset.walkLoc);
          this._setPopoverOpen(false);
        });
      });

      this.elPopover.querySelectorAll('[data-walk-phase]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (typeof this.onTimePhaseClick === 'function') {
            this.onTimePhaseClick(btn.dataset.walkPhase);
          }
          this._touchHudActivity();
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

    // Keyboard controls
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
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.mouseDragging = false;
    });

    // 360° Mouse Orbit (allows smoothly inspecting front uniform design!)
    const canvas = this.domElement;
    canvas.addEventListener('mousedown', (e) => {
      if (!this.active || e.button !== 0) return;
      if (this._popoverOpen) this._setPopoverOpen(false);
      this.mouseDragging = true;
      this.mouseLastX = e.clientX;
      this.mouseLastY = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.active || !this.mouseDragging) return;
      const dx = e.clientX - this.mouseLastX;
      const dy = e.clientY - this.mouseLastY;
      this.mouseLastX = e.clientX;
      this.mouseLastY = e.clientY;
      this._applyLookDelta(dx, dy, 0.0048);
    });

    window.addEventListener('mouseup', () => {
      this.mouseDragging = false;
    });

    // Split-Screen Disappearing Touch Controls (Left half = floating joystick, Right half = 360° orbit)
    canvas.addEventListener('touchstart', (e) => {
      if (!this.active) return;
      if (this._popoverOpen) this._setPopoverOpen(false);
      const halfW = window.innerWidth * 0.5;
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
          this._applyLookDelta(dx, dy, 0.0056);
        }
      }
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
    };
    canvas.addEventListener('touchend', endTouch, { passive: true });
    canvas.addEventListener('touchcancel', endTouch, { passive: true });

    // Close popover when tapping anywhere outside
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

  enter() {
    if (this.active) return;
    this.active = true;

    this.savedBirdCam.copy(this.camera.position);
    this.savedBirdTarget.copy(this.controls.target);
    this.savedFloor = this.campus.getCurrentFloor();

    if (this.savedFloor !== 'all') {
      this.campus.setFloor('all');
    }

    // Spawn on 3F sunlit skybridge entrance overlooking courtyard & observatory
    this.jumpToLocation('f3');
    this.walkGroup.visible = true;
    this.avatar.root.visible = true;

    document.body.classList.add('walk-active');
    if (this.elHud) {
      this.elHud.setAttribute('aria-hidden', 'false');
      this.elHud.classList.remove('is-dimmed');
    }
    this._setPopoverOpen(false);
    this._syncPopoverState();
    this._touchHudActivity();

    this.campus.setExternalCameraControl(true);
    this.campus.setWalkFrameCallback((dt, now) => this._tick(dt, now));
    this.markShadowDirty();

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
    if (this.elHint) this.elHint.classList.remove('is-visible');
    if (this.elPortalBtn) this.elPortalBtn.classList.remove('is-visible');

    this.signNodes.forEach((n) => {
      n.visible = false;
      n.el.style.display = 'none';
    });

    this.walkGroup.visible = false;
    document.body.classList.remove('walk-active');
    if (this.elHud) this.elHud.setAttribute('aria-hidden', 'true');

    this.campus.setWalkFrameCallback(null);
    this.campus.setExternalCameraControl(false);
    this.markShadowDirty();

    if (!skipCameraRestore) {
      this.campus.animateCameraTo(
        [this.savedBirdTarget.x, this.savedBirdTarget.y, this.savedBirdTarget.z],
        [this.savedBirdCam.x, this.savedBirdCam.y, this.savedBirdCam.z],
        720
      );
    }

    if (typeof this.onExit === 'function') this.onExit();
  }

  isActive() {
    return this.active;
  }

  jumpToLocation(locKey) {
    const sp = LOCATION_SPAWNS[locKey] || LOCATION_SPAWNS.f3;
    this.floor = sp.floor;
    const clamped = clampToFloorZones(this.floor, sp.x, sp.z, sp.x, sp.z);
    this.pos.set(clamped.x, clamped.zone ? clamped.zone.y : 7.64, clamped.z);
    this.avatarYaw = sp.yaw;
    this.camYaw = sp.yaw;
    this.camPitch = sp.pitch;
    this.currentCamDist = this.floor === 1 ? 2.68 : 2.45;
    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
    this._syncPopoverState();
    this.markShadowDirty();
  }

  usePortal(portal) {
    if (!portal || !portal.to) return;
    const t = portal.to;
    this.floor = t.floor;
    const clamped = clampToFloorZones(this.floor, t.x, t.z, t.x, t.z);
    this.pos.set(clamped.x, clamped.zone ? clamped.zone.y : this.pos.y, clamped.z);
    if (typeof t.yaw === 'number') {
      this.avatarYaw = t.yaw;
      this.camYaw = t.yaw;
    }
    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
    this._syncPopoverState();
    this.markShadowDirty();
  }

  // Dedicated TPS Camera Collision Pullback (prevents clipping into walls, railings & ceilings while allowing 360° uniform inspection)
  _resolveTpsCamera(targetPos, desiredPos, activeZone) {
    const maxDist = (activeZone && activeZone.openSky && this.floor === 1) ? 2.75 : 2.50;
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
      if (typeof activeZone.wallSouth === 'number' && dz > 0.01) {
        clipPlane(targetPos.z, activeZone.wallSouth, dz, 0.24);
      }
      if (typeof activeZone.wallNorth === 'number' && dz < -0.01) {
        clipPlane(targetPos.z, activeZone.wallNorth, dz, 0.24);
      }
      if (typeof activeZone.wallEast === 'number' && dx > 0.01) {
        clipPlane(targetPos.x, activeZone.wallEast, dx, 0.24);
      }
      if (typeof activeZone.ceilingY === 'number' && dy > 0.01) {
        clipPlane(targetPos.y, activeZone.ceilingY, dy, 0.22);
      }
      // Keep camera cleanly above ground/corridor deck when looking upward at buildings & sky
      if (dy < -0.01) {
        clipPlane(targetPos.y, activeZone.y + 0.30, dy, 0.08);
      }
    }

    // 1F Courtyard & Connector wall protection so orbiting near 1F walls doesn't clip indoors
    if (this.floor === 1) {
      if (targetPos.z > -14.8 && targetPos.z < 14.3) {
        if (targetPos.x < 11.8 && dx > 0.01) clipPlane(targetPos.x, 11.85, dx, 0.22);
        if (targetPos.x > 20.2 && targetPos.x < 35.6 && dx < -0.01) clipPlane(targetPos.x, 20.15, dx, 0.22);
        if (targetPos.x > -33.6 && targetPos.x < 12.0) {
          if (dz > 0.01) clipPlane(targetPos.z, 14.35, dz, 0.22);
          if (dz < -0.01) clipPlane(targetPos.z, -14.85, dz, 0.22);
        }
      }
    }

    // Connector 2F solid walls (X: 11.8..20.2)
    if (this.floor === 2) {
      if (targetPos.x < 11.8 && dx > 0.01) clipPlane(targetPos.x, 11.75, dx, 0.22);
      if (targetPos.x > 20.2 && dx < -0.01) clipPlane(targetPos.x, 20.25, dx, 0.22);
    }

    if (safeDist < this.currentCamDist) {
      this.currentCamDist += (safeDist - this.currentCamDist) * 0.45;
    } else {
      this.currentCamDist += (safeDist - this.currentCamDist) * 0.14;
    }
    return this._desiredCamPos.copy(targetPos).addScaledVector(this._rayDir, this.currentCamDist);
  }

  _tick(dt, now) {
    if (!this.active) return;

    // 1) Auto-dim the 2 corner HUD buttons after 3.5s idle (unless popover is open)
    if (this.elHud && !this._popoverOpen && now - this._lastHudInteract > 3500) {
      this.elHud.classList.add('is-dimmed');
    }

    // 2) Gather movement input (Keyboard + Disappearing Touch Joystick)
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

      // Slightly brisker comfortable outdoor stroll on wide 1F paths, natural corridor pace indoors
      const baseSpeed = this.floor === 1 ? 4.1 : 3.35;
      const walkSpeed = baseSpeed * inputMag;
      const nextX = this.pos.x + moveDirX * walkSpeed * dt;
      const nextZ = this.pos.z + moveDirZ * walkSpeed * dt;

      const clamped = clampToFloorZones(this.floor, this.pos.x, this.pos.z, nextX, nextZ);
      const actualMoved = Math.hypot(clamped.x - this.pos.x, clamped.z - this.pos.z);
      this.pos.x = clamped.x;
      this.pos.z = clamped.z;
      activeZone = clamped.zone;

      if (actualMoved > 0.0005) {
        speedRatio = Math.min(1, actualMoved / Math.max(0.001, baseSpeed * dt));
        const targetYaw = Math.atan2(-moveDirX, -moveDirZ);
        let diff = targetYaw - this.avatarYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.avatarYaw += diff * Math.min(1, dt * 11.0);
      }
    }

    const targetY = activeZone ? activeZone.y : this.pos.y;
    this.pos.y += (targetY - this.pos.y) * Math.min(1, dt * 14.0);

    // 3) Update Avatar Position, Rotation, Gait, and Throttled Sun Shadow
    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
    this.avatar.updatePose(dt, speedRatio);

    if (speedRatio > 0.02 && now - this._lastShadowTick > 65) {
      this._lastShadowTick = now;
      this.markShadowDirty();
    }

    // 4) Dedicated 360° TPS Chase Camera
    this._targetPos.set(this.pos.x, this.pos.y + 1.46, this.pos.z);
    const tpsPitch = Math.max(-0.56, Math.min(0.68, this.camPitch));
    const cP = Math.cos(tpsPitch);
    const sP = Math.sin(tpsPitch);
    const nominalDist = (activeZone && activeZone.openSky && this.floor === 1) ? 2.75 : 2.50;

    this._desiredCamPos.set(
      this._targetPos.x + Math.sin(this.camYaw) * cP * nominalDist,
      this._targetPos.y + (-sP + 0.14) * nominalDist,
      this._targetPos.z + Math.cos(this.camYaw) * cP * nominalDist
    );
    const safePos = this._resolveTpsCamera(this._targetPos, this._desiredCamPos, activeZone);
    this.camera.position.copy(safePos);
    this.camera.lookAt(this._targetPos);

    // 5) Update Subtle Glowing Floor/Wing Portals
    this._updatePortals(now);

    // 6) Update Proximity Corridor & Facility Room Signs (d <= 9m, same floor |Δy| <= 2.2m)
    this._updateProximitySigns();
  }

  _updatePortals(now) {
    let nearest = null;
    let nearestDist = Infinity;
    const pulse = 0.78 + 0.22 * Math.sin(now * 0.0042);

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
      pm.ringMat.opacity = fade * 0.62 * pulse;
      pm.fillMat.opacity = fade * 0.24 * pulse;
      const sc = 0.92 + 0.10 * pulse;
      pm.grp.scale.set(sc, 1, sc);

      if (d < 2.1 && d < nearestDist) {
        nearestDist = d;
        nearest = p;
      }
    }

    this._nearestPortal = nearest;
    if (this.elPortalBtn) {
      if (nearest) {
        this.elPortalBtn.textContent = nearest.label;
        this.elPortalBtn.classList.add('is-visible');
      } else {
        this.elPortalBtn.classList.remove('is-visible');
      }
    }
  }

  _updateProximitySigns() {
    if (!this.signNodes.length) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const refY = this.pos.y + 1.46;

    for (let i = 0; i < this.signNodes.length; i++) {
      const node = this.signNodes[i];
      const s = node.sign;

      // Hide other floors strictly
      if (s.floor !== this.floor || Math.abs(s.y - refY) > 2.2) {
        if (node.visible) {
          node.visible = false;
          node.el.style.display = 'none';
        }
        continue;
      }

      const d = Math.hypot(this.pos.x - s.x, (refY - s.y) * 0.55, this.pos.z - s.z);
      const maxDist = this.floor === 1 ? 11.0 : 9.0;
      const fullDist = this.floor === 1 ? 5.5 : 4.5;
      if (d > maxDist) {
        if (node.visible) {
          node.visible = false;
          node.el.style.display = 'none';
        }
        continue;
      }

      this._tmpVec.copy(node.anchor).project(this.camera);
      if (this._tmpVec.z >= 1.0 || this._tmpVec.z <= -1.0) {
        if (node.visible) {
          node.visible = false;
          node.el.style.display = 'none';
        }
        continue;
      }

      const sx = (this._tmpVec.x * 0.5 + 0.5) * w;
      const sy = (-this._tmpVec.y * 0.5 + 0.5) * h;
      if (sx < -120 || sx > w + 120 || sy < -80 || sy > h + 80) {
        if (node.visible) {
          node.visible = false;
          node.el.style.display = 'none';
        }
        continue;
      }

      let alpha = 0.95;
      let scale = 1.0;
      if (d > fullDist) {
        const f = smoothstep(maxDist, fullDist, d);
        alpha = f * 0.95;
        scale = 0.90 + 0.10 * f;
      }

      if (!node.visible) {
        node.visible = true;
        node.el.style.display = 'flex';
      }
      node.el.style.opacity = alpha.toFixed(3);
      node.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%) scale(${scale.toFixed(3)})`;
    }
  }
}
