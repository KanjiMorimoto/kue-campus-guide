/**
 * Kyoto Univ. of Education Senior High School — Independent "Campus Walk" Mode (?mode=walk)
 * - Open-world anime atmosphere (Pokémon-style sunlit cel lighting, clouds, breeze motes — strictly Walk Mode only)
 * - VRM Hybrid Loader (@pixiv/three-vrm CDN): auto-loads ./assets/student_slacks.vrm, ./assets/student_skirt.vrm,
 *   or ./assets/student.vrm when present, with zero-error silent fallback to the 6.2-head Anime Toon Student Avatar
 * - 6.2-head stylized anime toon avatar (MeshToonMaterial 3-tone cel ramp + normal-extruded BackSide outline + Fresnel rim)
 * - Dedicated 360° TPS chase camera with corridor wall/ceiling collision pullback
 * - Full walkable campus network: 1F Courtyard ⇄ Piloti ⇄ Covered Walkway to Gym ⇄ Front Garden / Joko-an, plus 2F-4F open corridors & skybridges
 * - Open-world RPG diamond discovery plates (◆ 化学室, ◆ 常香庵, ◆ 校章の中庭コート, ◆ 体育館, etc.)
 */
import * as THREE from 'three';

// ============================================================================
// 1. 制服＆スリッパ＆四季コンフィグ（編集しやすい定数オブジェクト）
//    - NEW_UNIFORM_CONFIG: 2027年春「NEW 京教スタイル」新制服
//    - LEGACY_UNIFORM_CONFIG: 旧標準服（男子：濃紺詰襟・金ボタン5個／女子：濃紺ブレザー＋Vネックベスト＋銀バッジ）
// ============================================================================
export const NEW_UNIFORM_CONFIG = {
  height: 1.62,                 // アバター身長（約6.2頭身スタイリッシュアニメデフォルメ）
  jacket: 0x8e959f,             // 冬服ブレザー：パンフレット準拠の上品で明るいミドルグレー
  jacketLapel: 0x7d8490,        // テーラード折り返し襟（ラペル）の陰影トーン
  jacketPocket: 0x808792,       // フラップポケットの陰影トーン
  shirt: 0xf8fafc,              // 清潔感のある明るい白シャツ
  bottoms: 0x1b263b,            // 深いネイビーのテーパードスラックス／プリーツスカート
  tieMain: 0xd2c9a6,            // ネクタイ上部のシャンパンベージュ
  tieStripe: 0x2c3e5e,          // ネクタイの繊細な斜めアクセントライン
  tieNavy: 0x1b263b,            // ネクタイ下部のディープネイビー
  ribbonMain: 0x1b263b,         // リボン本体（ディープネイビー）
  ribbonAccent: 0xd2c9a6,       // リボンのシャンパンゴールドアクセント
  buttonMetal: 0xe2e7ee,        // 校章入り風シルバーシャンパンボタン
  emblemBg: 0x232a34,           // 左胸オリジナルエンブレム（盾型ベース）
  emblemGold: 0xdfd1a7,         // エンブレムのゴールド刺繍ライン
  socks: 0x1b263b,              // ネイビーソックス
  shoes: 0x221c19,              // ダークブラウン／ブラックのローファー
  skin: 0xf7dac3,               // アニメ調の明るく温かみのある肌色
  hair: 0x262226,               // 柔らかなダークトーンのアニメヘアカラー
  outline: 0x222838             // 極細セルルック輪郭線カラー（濃紺チャコール）
};

export const LEGACY_UNIFORM_CONFIG = {
  gakuran: 0x15253c,            // 旧標準服（スラックス）：濃紺詰襟・学ラン本体
  gakuranPocket: 0x111f33,      // 詰襟ポケット陰影トーン
  gakuranCollarTrim: 0xf5f8fc,  // 立ち襟首元の細い白パイピング（カラー）
  gakuranButtonGold: 0xd4af37,  // フロント中央縦一列の金色ボタン（5個）
  blazer: 0x15253b,             // 旧標準服（スカート）：濃紺テーラードブレザー
  blazerLapel: 0x101d30,        // 濃紺ブレザーの折り返し襟
  blazerPocket: 0x111e32,       // 濃紺ブレザーのポケット陰影
  vest: 0x111e33,               // インナー濃紺Vネックベスト
  badgeSilver: 0xdce4ee,        // 左ラペルの小さな丸型シルバー校章バッジ
  bottoms: 0x142238,            // 同色ダークネイビースラックス／膝丈プリーツスカート
  socks: 0x141926,              // 黒〜濃紺のハイソックス
  buttonDark: 0x1c2c44          // 濃紺ブレザー用ボタン
};

// 後方互換エイリアス
export const UNIFORM_CONFIG = NEW_UNIFORM_CONFIG;

// 学校用上履きスリッパ3色（赤・黄・青）＆ 手動4択フットウェア定義（エリア自動切替なし）
export const SLIPPER_COLORS = {
  red:    { hex: 0xb8333a, shadeHex: 0x701c21, label: '赤' },
  yellow: { hex: 0xd9a426, shadeHex: 0x876210, label: '黄' },
  blue:   { hex: 0x2563a8, shadeHex: 0x153b6b, label: '青' }
};

export const FOOTWEAR_OPTIONS = {
  loafer: { key: 'loafer', label: 'ローファー', isSlipper: false, hex: 0x221e1d, shadeHex: 0x121010 },
  red:    { key: 'red',    label: '赤スリッパ', isSlipper: true,  hex: 0xb8333a, shadeHex: 0x701c21 },
  yellow: { key: 'yellow', label: '黄スリッパ', isSlipper: true,  hex: 0xd9a426, shadeHex: 0x876210 },
  blue:   { key: 'blue',   label: '青スリッパ', isSlipper: true,  hex: 0x2563a8, shadeHex: 0x153b6b }
};

const VRM_TARGET_HEIGHT = 1.70; // 廊下・手すり・ドアに対する自然な高校生身長（1.68〜1.72m）

// 四季システム（SunCalc日付 ＋ 衣替え連動）
export const WALK_SEASONS = {
  spring: { key: 'spring', label: '春', month: 4,  day: 10, dress: 'winter', meta: '4/10 ・ 冬服' },
  summer: { key: 'summer', label: '夏', month: 7,  day: 20, dress: 'summer', meta: '7/20 ・ 夏服' },
  autumn: { key: 'autumn', label: '秋', month: 11, day: 12, dress: 'winter', meta: '11/12 ・ 冬服' },
  winter: { key: 'winter', label: '冬', month: 1,  day: 15, dress: 'winter', meta: '1/15 ・ 冬服' }
};

// VRMファイル候補パス（配置すると自動で読み込み、未配置時はトゥーンキャラへ静かにフォールバック）
export const VRM_ASSET_PATHS = {
  slacks: './assets/student_slacks.vrm',
  skirt: './assets/student_skirt.vrm',
  legacySlacks: './assets/student_legacy_slacks.vrm',
  legacySkirt: './assets/student_legacy_skirt.vrm',
  fallback: './assets/student.vrm'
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
// 3. 歩行可能ゾーン（1F地上は京教ロード〜常香庵〜昇降口ピロティ〜中庭〜体育館道までワープなしで完全連続！）
//    ※ 外廊下・屋上の行き止まり手すりの約0.35m内側で安全にクランプ
// ============================================================================
const WALK_ZONES = {
  1: [
    // 京教ロード（南口横断歩道〜正門まで全長徒歩アプローチ）
    { id: 'g1-kyokyo',       xMin: -35.6, xMax: -25.2, zMin: 76.5,  zMax: 245.5, y: 0.08, openSky: true },
    // 正門〜正面ロータリー南〜前庭東西アプローチ（常香庵前へ直結）
    { id: 'g1-gate-drive',   xMin: -35.6, xMax: 35.15, zMin: 47.0,  zMax: 78.5,  y: 0.09, openSky: true },
    // 正面ロータリー西側・北側（本館正面玄関前）・東側
    { id: 'g1-rotary-w',     xMin: -43.0, xMax: -34.2, zMin: 29.2,  zMax: 54.0,  y: 0.09, openSky: true },
    { id: 'g1-rotary-n',     xMin: -43.0, xMax: -13.0, zMin: 27.6,  zMax: 35.2,  y: 0.09, openSky: true },
    { id: 'g1-rotary-e',     xMin: -17.0, xMax: -9.0,  zMin: 29.2,  zMax: 54.0,  y: 0.09, openSky: true },
    // 本館前庭プロムナード ＆ 茶庭「常香庵」アプローチ（東西アプローチと渡り廊下下へ完全連結）
    { id: 'g1-jokoan-lawn',  xMin: 10.50, xMax: 35.15, zMin: 26.40, zMax: 48.20, y: 0.16, openSky: true },
    // 渡り廊下下の通り抜け（前庭・常香庵 ⇄ 連絡棟東側広場へ連続接続）
    { id: 'g1-under-sky',    xMin: 27.95, xMax: 35.15, zMin: 13.20, zMax: 29.20, y: 0.08, openSky: true },
    // 連絡棟東側広場（生徒昇降口正面）
    { id: 'g1-east-plaza',   xMin: 20.45, xMax: 35.15, zMin: -14.8, zMax: 13.85, y: 0.08, openSky: true },
    // 連絡棟（生徒昇降口）1F ピロティ吹き抜け通り抜け（東側広場 ⇄ 1F 校章の中庭コートへ徒歩直結！）
    { id: 'g1-conn-piloti',  xMin: 10.80, xMax: 21.10, zMin: -5.85, zMax: -1.95, y: 0.16, ceilingY: 3.04 },
    // 1F 校章の中庭コート
    { id: 'g1-court',        xMin: -33.2, xMax: 11.45, zMin: -14.35, zMax: 13.85, y: 0.16, openSky: true },
    // 1F 西側ピロティ下通路
    { id: 'g1-piloti',       xMin: -37.2, xMax: -33.0, zMin: -14.35, zMax: 13.85, y: 0.24, ceilingY: 3.15 },
    // 1F 西側アプローチ（特別教室棟西脇）
    { id: 'g1-west-link',    xMin: -41.0, xMax: -36.9, zMin: -35.2,  zMax: 13.85, y: 0.08, openSky: true },
    // 1F 特別教室棟北側プロムナード（バレーコート南側沿い）
    { id: 'g1-north-walk',   xMin: -41.0, xMax: 36.65, zMin: -35.2,  zMax: -26.6, y: 0.08, openSky: true },
    // 1F 特別教室棟東脇の接続通路（東側広場 ⇄ 体育館への屋根付き通路）
    { id: 'g1-east-link',    xMin: 34.75, xMax: 36.65, zMin: -27.2,  zMax: -14.4, y: 0.08, openSky: true },
    // 1F 体育館への屋根付き屋外通路（バレーコートと格技室・トレ室の間）
    { id: 'g1-gym-walk',     xMin: 35.10, xMax: 36.50, zMin: -73.8,  zMax: -26.2, y: 0.08, ceilingY: 3.04 },
    // 1F 体育館入口前アプローチ（南側正面〜東側テニスコート脇）
    { id: 'g1-gym-front',    xMin: 11.5,  xMax: 36.65, zMin: -73.4,  zMax: -71.3, y: 0.08, openSky: true },
    { id: 'g1-gym-east',     xMin: 30.7,  xMax: 36.65, zMin: -87.5,  zMax: -71.3, y: 0.08, openSky: true }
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
    a: { floor: 1, x: 9.2,   z: 12.6,  y: 0.16, exitYaw: 0.08,           labelToB: '本館 2F 外廊下へ' },
    b: { floor: 2, x: 9.0,   z: 13.55, y: 4.04, exitYaw: Math.PI * 0.5,  labelToA: '1F 生徒昇降口・中庭へ' }
  },
  // 本館 東側階段（1F 東側広場 ⇄ 本館 2F 渡り廊下側）
  {
    id: 'link-g1-m2e',
    a: { floor: 1, x: 24.4,  z: 12.6,  y: 0.08, exitYaw: 0.0,            labelToB: '本館 2F（渡り廊下側）へ' },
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
    a: { floor: 1, x: -28.0, z: 12.6,  y: 0.16, exitYaw: -0.15,          labelToB: '本館 2F 外廊下（西）へ' },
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
    a: { floor: 1, x: -21.2, z: -13.2, y: 0.16, exitYaw: Math.PI,        labelToB: '特別教室棟 2F 外廊下へ' },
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
    a: { floor: 1, x: 23.2,  z: -13.4, y: 0.08, exitYaw: Math.PI,        labelToB: '特別教室棟 2F（東）へ' },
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
  kyokyo:    { floor: 1, x: -30.4, z: 222.0,  yaw: 0.0,            pitch: 0.03  }, // 京教ロード南口（並木道の先に正門・校舎を望む登校スタート）
  courtyard: { floor: 1, x: -10.8, z: 4.8,    yaw: 0.08,           pitch: 0.06  }, // 1F 校章の中庭コート
  jokoan:    { floor: 1, x: 18.4,  z: 38.6,   yaw: 0.24,           pitch: 0.04  }, // 1F 前庭・常香庵（茶庭門前）
  gymway:    { floor: 1, x: 35.8,  z: -41.5,  yaw: 0.04,           pitch: -0.02 }, // 1F 体育館への道
  f2:        { floor: 2, x: 24.5,  z: 13.55,  yaw: Math.PI * 0.45, pitch: -0.05 }, // 本館 2F 外廊下
  f3:        { floor: 3, x: 28.4,  z: 13.55,  yaw: Math.PI * 0.44, pitch: -0.06 }, // 本館 3F・露天渡り廊下入口
  f4:        { floor: 4, x: 20.5,  z: 13.55,  yaw: Math.PI * 0.44, pitch: -0.08 }, // 本館 4F 最上階パノラマ
  skybridge: { floor: 3, x: 31.2,  z: 13.55,  yaw: Math.PI * 0.48, pitch: -0.04 }, // 3F 露天渡り廊下中央
  special:   { floor: 3, x: -4.5,  z: -14.05, yaw: Math.PI * 0.54, pitch: -0.05 }  // 特別教室棟 3F（物理・地学・天文台）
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
// 5. スカルプト用ロフトジオメトリ＆セルルック用トゥーンマテリアル／極細輪郭線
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
    const sq = ring.squircle || 0;
    const pAmp = ring.pleatAmp || 0;
    const pCnt = ring.pleatCount || 16;
    const slit = ring.frontSlit || 0;

    for (let s = 0; s <= radialSegs; s++) {
      const a = (s / radialSegs) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const sqMult = sq > 0 ? (1 + sq * Math.pow(Math.sin(2 * a), 2)) : 1;
      const pleatMult = pAmp > 0 ? (1 + pAmp * Math.cos(a * pCnt)) : 1;

      const x = sa * rx * sqMult * pleatMult;
      const z = ca * rz * sqMult * pleatMult + zOff;
      let y = ring.y;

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

// 3-tone crisp cel-shading gradient map for MeshToonMaterial
function createToonGradientMap() {
  const data = new Uint8Array([
    122, 122, 122, 255, // Luminous anime shadow band
    208, 208, 208, 255, // Clean sunlit midtone
    255, 255, 255, 255  // Bright highlight band
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

// Lightweight MeshToonMaterial with subtle sunlit Fresnel backlight rim highlight
function createAnimeToonMat(colorHex, gradientMap, { rimStrength = 0.20, rimColor = 0xeef7ff, map = null, transparent = false } = {}) {
  const opts = {
    color: colorHex,
    gradientMap
  };
  if (map) opts.map = map;
  if (transparent) opts.transparent = true;
  const mat = new THREE.MeshToonMaterial(opts);

  if (rimStrength > 0) {
    const rc = new THREE.Color(rimColor);
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uRimColor = { value: rc };
      shader.uniforms.uRimStrength = { value: rimStrength };
      shader.fragmentShader = `
        uniform vec3 uRimColor;
        uniform float uRimStrength;
      ` + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        vec3 rimN = normalize(vNormal);
        vec3 rimV = normalize(vViewPosition);
        float rimF = pow(1.0 - max(dot(rimN, rimV), 0.0), 3.0);
        gl_FragColor.rgb += uRimColor * rimF * uRimStrength;
        #include <dithering_fragment>
        `
      );
    };
  }
  return mat;
}

// Uniform-thickness BackSide normal-extruded outline material (zero uneven scale artifacts!)
function createOutlineMaterial(colorHex = UNIFORM_CONFIG.outline, width = 0.0068) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uWidth: { value: width }
    },
    vertexShader: `
      uniform float uWidth;
      void main() {
        vec3 extruded = position + normalize(normal) * uWidth;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
    side: THREE.BackSide
  });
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

  ctx.strokeStyle = 'rgba(223, 209, 167, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#2d3644';
  ctx.beginPath();
  ctx.moveTo(42, 34);
  ctx.lineTo(86, 34);
  ctx.lineTo(86, 62);
  ctx.quadraticCurveTo(86, 82, 64, 92);
  ctx.quadraticCurveTo(42, 82, 42, 62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ece2c0';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#d4c9a2';
  ctx.fillRect(44, 36, 20, 22);
  ctx.fillRect(64, 58, 20, 20);

  ctx.strokeStyle = '#efe7cb';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(64, 62, 31, Math.PI * 0.72, Math.PI * 1.18);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(64, 62, 31, -Math.PI * 0.18, Math.PI * 0.28);
  ctx.stroke();

  ctx.fillStyle = '#efe7cb';
  ctx.beginPath();
  ctx.moveTo(56, 28);
  ctx.lineTo(58, 20);
  ctx.lineTo(64, 25);
  ctx.lineTo(70, 20);
  ctx.lineTo(72, 28);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#e8ddb9';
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
// 7. 6.2頭身スタイリッシュアニメ調トゥーン生徒アバター（VRM未配置時フォールバック）
//    - MeshToonMaterial (3階調セルシェーディング + 逆光リムライト)
//    - 極細背面法線押し出しアウトライン
//    - 曲線ロフトAラインブレザー（BoxGeometry不使用）
// ============================================================================
function createAnimeToonStudentAvatar() {
  const root = new THREE.Group();
  root.name = 'AnimeToonStudentAvatar';

  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  const U = NEW_UNIFORM_CONFIG;
  const L = LEGACY_UNIFORM_CONFIG;
  const gradMap = createToonGradientMap();
  const outlineMat = createOutlineMaterial(U.outline, 0.0068);
  const outlineFineMat = createOutlineMaterial(U.outline, 0.0046);

  const matJacket = createAnimeToonMat(U.jacket, gradMap, { rimStrength: 0.22, rimColor: 0xf4f9ff });
  const matLapel = createAnimeToonMat(U.jacketLapel, gradMap, { rimStrength: 0.14 });
  const matPocket = createAnimeToonMat(U.jacketPocket, gradMap, { rimStrength: 0.10 });
  const matShirt = createAnimeToonMat(U.shirt, gradMap, { rimStrength: 0.18 });
  const matBottom = createAnimeToonMat(U.bottoms, gradMap, { rimStrength: 0.18, rimColor: 0xbcd4ff });
  const matTieMain = createAnimeToonMat(U.tieMain, gradMap, { rimStrength: 0.12 });
  const matTieStripe = createAnimeToonMat(U.tieStripe, gradMap, { rimStrength: 0.10 });
  const matTieNavy = createAnimeToonMat(U.tieNavy, gradMap, { rimStrength: 0.12 });
  const matButton = createAnimeToonMat(U.buttonMetal, gradMap, { rimStrength: 0.28 });
  const matGoldBtn = createAnimeToonMat(L.gakuranButtonGold, gradMap, { rimStrength: 0.36, rimColor: 0xfff3c4 });
  const matSilverBadge = createAnimeToonMat(L.badgeSilver, gradMap, { rimStrength: 0.35, rimColor: 0xffffff });
  const matVest = createAnimeToonMat(L.vest, gradMap, { rimStrength: 0.16, rimColor: 0x9ec0ff });
  const matEmblem = new THREE.MeshBasicMaterial({ map: createEmblemTexture(), transparent: true });
  const matSocks = createAnimeToonMat(U.socks, gradMap, { rimStrength: 0.14 });
  const matShoes = createAnimeToonMat(U.shoes, gradMap, { rimStrength: 0.16 });
  const matSlipper = createAnimeToonMat(SLIPPER_COLORS.red.hex, gradMap, { rimStrength: 0.20, rimColor: 0xffffff });
  const matSlipperSole = createAnimeToonMat(0xd6d9df, gradMap, { rimStrength: 0.08 });
  const matSkin = createAnimeToonMat(U.skin, gradMap, { rimStrength: 0.16, rimColor: 0xfff3e6 });
  const matHair = createAnimeToonMat(U.hair, gradMap, { rimStrength: 0.26, rimColor: 0xa8c6ff });

  const makeMesh = (geo, mat, px = 0, py = 0, pz = 0, parent = bodyRig, outlineMode = 'none') => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px, py, pz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    if (outlineMode !== 'none') {
      const oMat = outlineMode === 'fine' ? outlineFineMat : outlineMat;
      const om = new THREE.Mesh(geo, oMat);
      om.castShadow = false;
      om.receiveShadow = false;
      m.add(om);
    }
    return m;
  };

  // --- 6.2-head anime proportions: HIP_Y = 0.80, neck base = 1.31, head crown = 1.62 (~0.26m head = 6.23 heads) ---
  const HIP_Y = 0.80;
  const upperGroup = new THREE.Group();
  upperGroup.position.set(0, HIP_Y, 0);
  bodyRig.add(upperGroup);

  // =========================================================================
  // [WINTER BLAZER] Tailored A-Line Blazer (Shared by 2027 New Uniform & Legacy Skirt Blazer)
  // =========================================================================
  const winterTorso = new THREE.Group();
  upperGroup.add(winterTorso);

  const blazerGeo = createEllipticalLoft([
    { y: -0.145, rx: 0.172, rz: 0.104, squircle: 0.14, frontSlit: 0.068 }, // Graceful A-line hem flare + cutaway slit
    { y: -0.050, rx: 0.158, rz: 0.096, squircle: 0.14 },
    { y:  0.045, rx: 0.142, rz: 0.088, squircle: 0.13 },
    { y:  0.145, rx: 0.130, rz: 0.083, squircle: 0.12 }, // Crisp waist shape
    { y:  0.255, rx: 0.148, rz: 0.094, squircle: 0.14 },
    { y:  0.355, rx: 0.168, rz: 0.100, squircle: 0.16 },
    { y:  0.425, rx: 0.176, rz: 0.092, squircle: 0.14 }, // Smooth sloping tailored shoulders
    { y:  0.468, rx: 0.138, rz: 0.080, squircle: 0.08 },
    { y:  0.496, rx: 0.082, rz: 0.066, squircle: 0.03 },
    { y:  0.510, rx: 0.062, rz: 0.056, squircle: 0.0 }
  ], 28);
  makeMesh(blazerGeo, matJacket, 0, 0, 0, winterTorso, 'normal');

  const blazerCollarGeo = createEllipticalLoft([
    { y: 0.488, rx: 0.070, rz: 0.064, zOff: -0.006 },
    { y: 0.522, rx: 0.064, rz: 0.058, zOff: -0.008 }
  ], 20, { capBottom: false, capTop: true });
  makeMesh(blazerCollarGeo, matLapel, 0, 0, 0, winterTorso, 'fine');

  // Crisp White Shirt V-Zone Insert
  const vZoneShape = new THREE.Shape();
  vZoneShape.moveTo(0, 0.232);
  vZoneShape.lineTo(0.066, 0.482);
  vZoneShape.lineTo(0.046, 0.510);
  vZoneShape.lineTo(-0.046, 0.510);
  vZoneShape.lineTo(-0.066, 0.482);
  vZoneShape.closePath();
  const vZoneMesh = makeMesh(new THREE.ExtrudeGeometry(vZoneShape, { depth: 0.014, bevelEnabled: false }), matShirt, 0, 0, 0.095, winterTorso);
  vZoneMesh.rotation.x = -0.052;

  // [LEGACY SKIRT] Dark Navy V-Neck Vest Insert layered cleanly inside Blazer V-Zone (leaving white shirt collar open at top!)
  const vestVShape = new THREE.Shape();
  vestVShape.moveTo(0, 0.225);
  vestVShape.lineTo(0.064, 0.452);
  vestVShape.lineTo(0.042, 0.456);
  vestVShape.lineTo(0, 0.362);
  vestVShape.lineTo(-0.042, 0.456);
  vestVShape.lineTo(-0.064, 0.452);
  vestVShape.closePath();
  const legacyVestMesh = makeMesh(new THREE.ExtrudeGeometry(vestVShape, { depth: 0.014, bevelEnabled: false }), matVest, 0, 0, 0.098, winterTorso);
  legacyVestMesh.rotation.x = -0.052;
  legacyVestMesh.visible = false;

  // Sculpted 3D Notched Lapels
  function createNotchedLapel(side) {
    const sh = new THREE.Shape();
    sh.moveTo(side * 0.005, 0.230);
    sh.lineTo(side * 0.066, 0.484);
    sh.lineTo(side * 0.095, 0.470);
    sh.lineTo(side * 0.078, 0.424);
    sh.lineTo(side * 0.092, 0.412);
    sh.lineTo(side * 0.052, 0.298);
    sh.lineTo(side * 0.014, 0.228);
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.0025, bevelSegments: 2 });
    const m = makeMesh(geo, matLapel, 0, 0, 0.100, winterTorso);
    m.rotation.x = -0.052;
    return m;
  }
  createNotchedLapel(1);
  createNotchedLapel(-1);

  // 2 Metallic School-Crest Buttons
  const btnGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.009, 14);
  btnGeo.rotateX(Math.PI / 2);
  makeMesh(btnGeo, matButton, 0.010, 0.220, 0.098, winterTorso);
  makeMesh(btnGeo, matButton, 0.010, 0.120, 0.092, winterTorso);

  // [NEW UNIFORM] Left-Chest Shield Emblem
  const emblemPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.048, 0.054), matEmblem);
  emblemPlane.position.set(0.086, 0.326, 0.103);
  emblemPlane.rotation.y = 0.22;
  emblemPlane.rotation.x = -0.06;
  winterTorso.add(emblemPlane);

  // [LEGACY SKIRT] Small Round Silver School Badge on Left Lapel (matches official photo)
  const badgeGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.006, 14);
  badgeGeo.rotateX(Math.PI / 2);
  const legacyBadgeMesh = makeMesh(badgeGeo, matSilverBadge, 0.066, 0.378, 0.112, winterTorso);
  legacyBadgeMesh.rotation.y = 0.16;
  legacyBadgeMesh.visible = false;

  // Slim Tailored Flap Pockets
  const pocketShape = new THREE.Shape();
  pocketShape.moveTo(-0.040, 0);
  pocketShape.lineTo(0.040, 0);
  pocketShape.lineTo(0.036, -0.021);
  pocketShape.lineTo(-0.036, -0.021);
  pocketShape.closePath();
  const pocketGeo = new THREE.ExtrudeGeometry(pocketShape, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 });
  const pockL = makeMesh(pocketGeo, matPocket, 0.085, 0.042, 0.094, winterTorso);
  pockL.rotation.y = 0.26;
  const pockR = makeMesh(pocketGeo, matPocket, -0.085, 0.042, 0.094, winterTorso);
  pockR.rotation.y = -0.26;

  // =========================================================================
  // [LEGACY GAKURAN] Deep Dark-Navy Stand-Collar Gakuran (詰襟・白パイピング・金ボタン5個)
  // =========================================================================
  const gakuranTorso = new THREE.Group();
  gakuranTorso.visible = false;
  upperGroup.add(gakuranTorso);

  const gakuranBodyGeo = createEllipticalLoft([
    { y: -0.140, rx: 0.164, rz: 0.098, squircle: 0.16 }, // Crisp straight tailored gakuran hem
    { y: -0.045, rx: 0.155, rz: 0.094, squircle: 0.16 },
    { y:  0.055, rx: 0.144, rz: 0.089, squircle: 0.15 },
    { y:  0.155, rx: 0.138, rz: 0.086, squircle: 0.14 },
    { y:  0.265, rx: 0.154, rz: 0.095, squircle: 0.16 },
    { y:  0.365, rx: 0.172, rz: 0.100, squircle: 0.17 },
    { y:  0.430, rx: 0.178, rz: 0.093, squircle: 0.15 }, // Structured shoulders
    { y:  0.472, rx: 0.140, rz: 0.080, squircle: 0.08 },
    { y:  0.498, rx: 0.072, rz: 0.064, squircle: 0.02 },
    { y:  0.512, rx: 0.062, rz: 0.058, squircle: 0.0 }
  ], 28);
  makeMesh(gakuranBodyGeo, matJacket, 0, 0, 0, gakuranTorso, 'normal');

  // Stand-up Gakuran Collar (詰襟立ち襟) + Crisp White Inner Collar Piping (白カラー)
  const standCollarGeo = createEllipticalLoft([
    { y: 0.496, rx: 0.064, rz: 0.060, zOff: 0.002 },
    { y: 0.542, rx: 0.058, rz: 0.056, zOff: 0.002 }
  ], 22, { capBottom: false, capTop: true });
  makeMesh(standCollarGeo, matJacket, 0, 0, 0, gakuranTorso, 'fine');

  const whiteCollarTrimGeo = createEllipticalLoft([
    { y: 0.538, rx: 0.056, rz: 0.054, zOff: 0.002 },
    { y: 0.550, rx: 0.055, rz: 0.053, zOff: 0.002 }
  ], 22, { capBottom: false, capTop: true });
  makeMesh(whiteCollarTrimGeo, matShirt, 0, 0, 0, gakuranTorso);

  // 5 Crisp Gold Metallic Buttons vertically aligned down center front (official photo faithful)
  const goldBtnGeo = new THREE.CylinderGeometry(0.0115, 0.0115, 0.009, 14);
  goldBtnGeo.rotateX(Math.PI / 2);
  [
    [0.448, 0.094],
    [0.362, 0.100],
    [0.274, 0.097],
    [0.184, 0.090],
    [0.094, 0.091]
  ].forEach(([by, bz]) => {
    makeMesh(goldBtnGeo, matGoldBtn, 0, by, bz, gakuranTorso);
  });

  // Subtle chest pocket welt on gakuran left chest
  const gPocket = makeMesh(pocketGeo, matPocket, 0.082, 0.342, 0.100, gakuranTorso);
  gPocket.scale.set(0.85, 0.65, 0.8);
  gPocket.rotation.y = 0.24;

  // =========================================================================
  // [SUMMER] Crisp Tailored White Short-Sleeve Dress Shirt (+ Optional Legacy Dark-Navy Vest)
  // =========================================================================
  const summerTorso = new THREE.Group();
  summerTorso.visible = false;
  upperGroup.add(summerTorso);

  const shirtGeo = createEllipticalLoft([
    { y:  0.018, rx: 0.130, rz: 0.083, squircle: 0.12 },
    { y:  0.135, rx: 0.126, rz: 0.080, squircle: 0.12 },
    { y:  0.255, rx: 0.142, rz: 0.090, squircle: 0.14 },
    { y:  0.360, rx: 0.160, rz: 0.095, squircle: 0.15 },
    { y:  0.428, rx: 0.166, rz: 0.086, squircle: 0.12 },
    { y:  0.470, rx: 0.128, rz: 0.074, squircle: 0.07 },
    { y:  0.502, rx: 0.064, rz: 0.058, squircle: 0.02 }
  ], 26);
  makeMesh(shirtGeo, matShirt, 0, 0, 0, summerTorso, 'normal');

  // Optional Summer Dark-Navy V-Neck Vest (for Legacy Skirt Summer style)
  const summerVestGeo = createEllipticalLoft([
    { y:  0.022, rx: 0.134, rz: 0.087, squircle: 0.12 },
    { y:  0.135, rx: 0.130, rz: 0.084, squircle: 0.12 },
    { y:  0.255, rx: 0.146, rz: 0.094, squircle: 0.14 },
    { y:  0.355, rx: 0.156, rz: 0.096, squircle: 0.14 },
    { y:  0.422, rx: 0.148, rz: 0.086, squircle: 0.10 }
  ], 26);
  const summerVestMesh = makeMesh(summerVestGeo, matVest, 0, 0, 0, summerTorso, 'fine');
  summerVestMesh.visible = false;

  const beltGeo = createEllipticalLoft([
    { y: -0.015, rx: 0.138, rz: 0.087, squircle: 0.13 },
    { y:  0.030, rx: 0.134, rz: 0.085, squircle: 0.13 }
  ], 24);
  makeMesh(beltGeo, matBottom, 0, 0, 0, summerTorso);

  // Crisp White Shirt Collar (shared; hidden when wearing stand-collar Gakuran)
  const collarRingGeo = createEllipticalLoft([
    { y: 0.492, rx: 0.062, rz: 0.058 },
    { y: 0.528, rx: 0.055, rz: 0.052 }
  ], 18, { capBottom: false, capTop: true });
  const shirtCollarMesh = makeMesh(collarRingGeo, matShirt, 0, 0, 0.002, upperGroup, 'fine');

  // =========================================================================
  // Smart Neckwear: Champagne+Navy Tie (Slacks) OR Layered Ribbon (Skirt)
  // =========================================================================
  const tieGroup = new THREE.Group();
  tieGroup.position.set(0, 0.484, 0.101);
  upperGroup.add(tieGroup);

  const knotGeo = new THREE.CylinderGeometry(0.015, 0.012, 0.026, 10);
  knotGeo.scale(1.1, 1.0, 0.65);
  makeMesh(knotGeo, matTieMain, 0, -0.005, 0.006, tieGroup);

  const tieUpperSh = new THREE.Shape();
  tieUpperSh.moveTo(-0.011, -0.016);
  tieUpperSh.lineTo( 0.011, -0.016);
  tieUpperSh.lineTo( 0.020, -0.110);
  tieUpperSh.lineTo(-0.019, -0.138);
  tieUpperSh.closePath();
  const tieUpperMesh = makeMesh(new THREE.ExtrudeGeometry(tieUpperSh, { depth: 0.007, bevelEnabled: false }), matTieMain, 0, 0, 0.003, tieGroup);
  tieUpperMesh.rotation.x = -0.048;

  const tieStripeSh = new THREE.Shape();
  tieStripeSh.moveTo( 0.020, -0.110);
  tieStripeSh.lineTo( 0.021, -0.124);
  tieStripeSh.lineTo(-0.020, -0.152);
  tieStripeSh.lineTo(-0.019, -0.138);
  tieStripeSh.closePath();
  const tieStripeMesh = makeMesh(new THREE.ExtrudeGeometry(tieStripeSh, { depth: 0.008, bevelEnabled: false }), matTieStripe, 0, 0, 0.0035, tieGroup);
  tieStripeMesh.rotation.x = -0.048;

  const tieLowerSh = new THREE.Shape();
  tieLowerSh.moveTo( 0.021, -0.124);
  tieLowerSh.lineTo( 0.023, -0.200);
  tieLowerSh.lineTo( 0.000, -0.234);
  tieLowerSh.lineTo(-0.022, -0.200);
  tieLowerSh.lineTo(-0.020, -0.152);
  tieLowerSh.closePath();
  const tieLowerMesh = makeMesh(new THREE.ExtrudeGeometry(tieLowerSh, { depth: 0.007, bevelEnabled: false }), matTieNavy, 0, 0, 0.003, tieGroup);
  tieLowerMesh.rotation.x = -0.048;

  // Ribbon Tie (Skirt)
  const ribbonGroup = new THREE.Group();
  ribbonGroup.position.set(0, 0.468, 0.106);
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
  rTailLSh.lineTo(0.036, -0.056);
  rTailLSh.lineTo(0.014, -0.066);
  rTailLSh.lineTo(-0.004, -0.012);
  rTailLSh.closePath();
  makeMesh(new THREE.ExtrudeGeometry(rTailLSh, { depth: 0.006, bevelEnabled: false }), matTieMain, 0, 0, 0.0, ribbonGroup);

  const rTailRSh = new THREE.Shape();
  rTailRSh.moveTo(-0.003, -0.006);
  rTailRSh.lineTo(-0.036, -0.056);
  rTailRSh.lineTo(-0.014, -0.066);
  rTailRSh.lineTo(0.004, -0.012);
  rTailRSh.closePath();
  makeMesh(new THREE.ExtrudeGeometry(rTailRSh, { depth: 0.006, bevelEnabled: false }), matTieNavy, 0, 0, 0.0, ribbonGroup);

  // =========================================================================
  // 6.2-Head Stylized Anime Head, Neck & Layered Hair (Smooth + Crisp Outline)
  // =========================================================================
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.514, 0);
  upperGroup.add(headGroup);

  const neckGeo = createEllipticalLoft([
    { y: -0.012, rx: 0.050, rz: 0.046 },
    { y:  0.046, rx: 0.043, rz: 0.042 },
    { y:  0.092, rx: 0.046, rz: 0.046 }
  ], 16);
  makeMesh(neckGeo, matSkin, 0, 0, 0, headGroup, 'fine');

  // Expressive 6.2-head stylized anime head (~0.255m tall: y=0.060..0.312 => total ~1.625m)
  const headGeo = createEllipticalLoft([
    { y: 0.060, rx: 0.034, rz: 0.036, zOff: 0.018 }, // Soft anime chin
    { y: 0.102, rx: 0.078, rz: 0.084, zOff: 0.012 }, // Jaw
    { y: 0.165, rx: 0.104, rz: 0.112, zOff: 0.005 }, // Cheeks
    { y: 0.232, rx: 0.108, rz: 0.118, zOff: -0.002 }, // Brow / temples
    { y: 0.285, rx: 0.088, rz: 0.098, zOff: -0.006 }, // Crown
    { y: 0.310, rx: 0.040, rz: 0.046, zOff: -0.008 }  // Apex
  ], 24);
  makeMesh(headGeo, matSkin, 0, 0, 0, headGroup, 'fine');

  // Helper for smooth anime hair tufts with fine outline
  const hairSphereGeo = new THREE.SphereGeometry(1, 14, 10);
  const addHairLock = (parent, rx, ry, rz, px, py, pz, rotX = 0, rotY = 0, rotZ = 0, withOutline = false) => {
    const m = new THREE.Mesh(hairSphereGeo, matHair);
    m.scale.set(rx, ry, rz);
    m.position.set(px, py, pz);
    m.rotation.set(rotX, rotY, rotZ);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    if (withOutline) {
      const om = new THREE.Mesh(hairSphereGeo, outlineFineMat);
      m.add(om);
    }
    return m;
  };

  // --- Hair Style A: Fresh Anime Layered Short Mash (Slacks) ---
  const hairShort = new THREE.Group();
  headGroup.add(hairShort);
  addHairLock(hairShort, 0.116, 0.098, 0.128, 0, 0.244, -0.012, -0.10, 0, 0, true);
  // Dynamic airy anime swept bangs (3 soft overlapping tufts)
  addHairLock(hairShort, 0.064, 0.040, 0.048,  0.040, 0.232, 0.090, 0.24, -0.26, -0.20, false);
  addHairLock(hairShort, 0.060, 0.038, 0.046, -0.042, 0.236, 0.088, 0.24,  0.26,  0.18, false);
  addHairLock(hairShort, 0.050, 0.034, 0.040,  0.004, 0.246, 0.096, 0.18,  0.04,  0.05, false);
  // Layered side locks & tapered anime back volume
  addHairLock(hairShort, 0.040, 0.082, 0.068,  0.092, 0.192, -0.012, 0.08,  0.12, -0.14, true);
  addHairLock(hairShort, 0.040, 0.082, 0.068, -0.092, 0.192, -0.012, 0.08, -0.12,  0.14, true);
  addHairLock(hairShort, 0.098, 0.084, 0.074,  0.000, 0.182, -0.074, 0.16,  0.0,   0.0,  true);
  addHairLock(hairShort, 0.068, 0.058, 0.046,  0.000, 0.122, -0.068, 0.26,  0.0,   0.0,  false);

  // --- Hair Style B: Fresh Anime Layered Bob / Semi-Long (Skirt) ---
  const hairBob = new THREE.Group();
  hairBob.visible = false;
  headGroup.add(hairBob);
  addHairLock(hairBob, 0.118, 0.100, 0.130, 0, 0.244, -0.012, -0.08, 0, 0, true);
  addHairLock(hairBob, 0.064, 0.036, 0.044,  0.038, 0.234, 0.092, 0.24, -0.22, -0.14, false);
  addHairLock(hairBob, 0.064, 0.036, 0.044, -0.038, 0.234, 0.092, 0.24,  0.22,  0.14, false);
  addHairLock(hairBob, 0.042, 0.114, 0.074,  0.096, 0.156, -0.006, 0.06,  0.10, -0.10, true);
  addHairLock(hairBob, 0.042, 0.114, 0.074, -0.096, 0.156, -0.006, 0.06, -0.10,  0.10, true);
  const bobBackGeo = createEllipticalLoft([
    { y: 0.032, rx: 0.108, rz: 0.054, zOff: -0.074 },
    { y: 0.095, rx: 0.124, rz: 0.066, zOff: -0.076 },
    { y: 0.172, rx: 0.118, rz: 0.076, zOff: -0.066 },
    { y: 0.242, rx: 0.102, rz: 0.074, zOff: -0.048 }
  ], 20);
  makeMesh(bobBackGeo, matHair, 0, 0, 0, hairBob, 'fine');

  // =========================================================================
  // Seamless 2-Segment Relaxed Arms (Tucked cleanly inside sloped shoulder)
  // =========================================================================
  function buildArm(side) {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.154, 0.408, -0.004);
    shoulderPivot.rotation.z = side * 0.09; // ~5° relaxed natural drape
    upperGroup.add(shoulderPivot);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.232, 0);
    elbowPivot.rotation.x = -0.14;
    shoulderPivot.add(elbowPivot);

    // [WINTER] Smooth tapered blazer sleeve + crisp white cuff
    const winterUpperGeo = createEllipticalLoft([
      { y: -0.240, rx: 0.040, rz: 0.040 },
      { y: -0.118, rx: 0.043, rz: 0.045 },
      { y: -0.020, rx: 0.045, rz: 0.048 },
      { y:  0.006, rx: 0.028, rz: 0.034 }
    ], 14);
    const winterUpper = makeMesh(winterUpperGeo, matJacket, 0, 0, 0, shoulderPivot, 'fine');

    const winterLower = new THREE.Group();
    elbowPivot.add(winterLower);
    const winterForeGeo = createEllipticalLoft([
      { y: -0.228, rx: 0.033, rz: 0.034 },
      { y: -0.115, rx: 0.037, rz: 0.038 },
      { y:  0.012, rx: 0.040, rz: 0.040 }
    ], 14);
    makeMesh(winterForeGeo, matJacket, 0, 0, 0, winterLower, 'fine');
    const cuffGeo = createEllipticalLoft([
      { y: -0.244, rx: 0.030, rz: 0.031 },
      { y: -0.224, rx: 0.032, rz: 0.033 }
    ], 12);
    makeMesh(cuffGeo, matShirt, 0, 0, 0, winterLower);

    // [SUMMER] Crisp white short sleeve + slender bare forearm
    const summerUpper = new THREE.Group();
    summerUpper.visible = false;
    shoulderPivot.add(summerUpper);
    const shortSlvGeo = createEllipticalLoft([
      { y: -0.170, rx: 0.042, rz: 0.043 },
      { y: -0.080, rx: 0.044, rz: 0.047 },
      { y: -0.018, rx: 0.044, rz: 0.047 },
      { y:  0.006, rx: 0.028, rz: 0.034 }
    ], 14);
    makeMesh(shortSlvGeo, matShirt, 0, 0, 0, summerUpper, 'fine');
    const bareUpperGeo = createEllipticalLoft([
      { y: -0.238, rx: 0.030, rz: 0.031 },
      { y: -0.162, rx: 0.034, rz: 0.035 }
    ], 12);
    makeMesh(bareUpperGeo, matSkin, 0, 0, 0, summerUpper);

    const summerLower = new THREE.Group();
    summerLower.visible = false;
    elbowPivot.add(summerLower);
    const bareForeGeo = createEllipticalLoft([
      { y: -0.232, rx: 0.024, rz: 0.025 },
      { y: -0.112, rx: 0.028, rz: 0.029 },
      { y:  0.010, rx: 0.030, rz: 0.031 }
    ], 12);
    makeMesh(bareForeGeo, matSkin, 0, 0, 0, summerLower, 'fine');

    const hand = makeMesh(new THREE.SphereGeometry(0.029, 10, 8), matSkin, 0, -0.262, 0.006, elbowPivot, 'fine');
    hand.scale.set(0.82, 1.28, 0.72);

    return { shoulderPivot, elbowPivot, winterUpper, winterLower, summerUpper, summerLower };
  }
  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);

  // =========================================================================
  // Sculpted 16-Pleat Knee-Length Skirt (Tucked cleanly inside blazer hem)
  // =========================================================================
  const skirtGroup = new THREE.Group();
  skirtGroup.position.set(0, HIP_Y, 0);
  skirtGroup.visible = false;
  bodyRig.add(skirtGroup);

  const skirtGeo = createEllipticalLoft([
    { y: -0.370, rx: 0.232, rz: 0.172, squircle: 0.08, pleatAmp: 0.055, pleatCount: 16 },
    { y: -0.245, rx: 0.196, rz: 0.134, squircle: 0.10, pleatAmp: 0.044, pleatCount: 16 },
    { y: -0.155, rx: 0.150, rz: 0.088, squircle: 0.12, pleatAmp: 0.020, pleatCount: 16 },
    { y: -0.065, rx: 0.134, rz: 0.080, squircle: 0.12, pleatAmp: 0.010, pleatCount: 16 },
    { y:  0.018, rx: 0.128, rz: 0.078, squircle: 0.12, pleatAmp: 0.005, pleatCount: 16 }
  ], 48, { capBottom: true, capTop: true });
  makeMesh(skirtGeo, matBottom, 0, 0, 0, skirtGroup, 'normal');

  // =========================================================================
  // Slim Tailored Tapered Legs & Sculpted Loafers (y = 0.00 .. 0.80)
  // =========================================================================
  function buildLeg(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.079, HIP_Y, 0);
    bodyRig.add(pivot);

    const slacksGeo = createEllipticalLoft([
      { y: -0.735, rx: 0.046, rz: 0.051 },
      { y: -0.420, rx: 0.054, rz: 0.059 },
      { y: -0.165, rx: 0.066, rz: 0.072 },
      { y:  0.028, rx: 0.072, rz: 0.078 }
    ], 16);
    const slacksLeg = makeMesh(slacksGeo, matBottom, 0, 0, 0, pivot, 'fine');

    const skirtLeg = new THREE.Group();
    skirtLeg.visible = false;
    pivot.add(skirtLeg);
    const thighKneeGeo = createEllipticalLoft([
      { y: -0.445, rx: 0.039, rz: 0.041 },
      { y: -0.325, rx: 0.044, rz: 0.047 },
      { y: -0.115, rx: 0.056, rz: 0.060 },
      { y:  0.018, rx: 0.062, rz: 0.066 }
    ], 14);
    makeMesh(thighKneeGeo, matSkin, 0, 0, 0, skirtLeg);

    const sockGeo = createEllipticalLoft([
      { y: -0.740, rx: 0.032, rz: 0.035 },
      { y: -0.580, rx: 0.040, rz: 0.043 },
      { y: -0.435, rx: 0.040, rz: 0.042 }
    ], 14);
    makeMesh(sockGeo, matSocks, 0, 0, 0, skirtLeg, 'fine');

    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -HIP_Y, 0);
    pivot.add(shoeGroup);

    // Outdoor Loafer (外履き：1F 京教ロード・常香庵・中庭・体育館道)
    const loaferGeo = createEllipticalLoft([
      { y: 0.000, rx: 0.041, rz: 0.096, zOff: 0.028, squircle: 0.14 },
      { y: 0.024, rx: 0.043, rz: 0.098, zOff: 0.028, squircle: 0.12 },
      { y: 0.055, rx: 0.038, rz: 0.070, zOff: 0.014, squircle: 0.06 },
      { y: 0.070, rx: 0.034, rz: 0.045, zOff: 0.002, squircle: 0.02 }
    ], 16);
    const loaferMesh = makeMesh(loaferGeo, matShoes, 0, 0, 0, shoeGroup, 'fine');

    // Indoor Japanese School Slipper (上履きスリッパ：赤・黄・青 / 丸いつま先＋甲カバー＋ソックスの踵見え)
    const slipperGroup = new THREE.Group();
    slipperGroup.visible = false;
    shoeGroup.add(slipperGroup);

    const slipperSoleGeo = createEllipticalLoft([
      { y: 0.000, rx: 0.044, rz: 0.104, zOff: 0.028, squircle: 0.16 },
      { y: 0.016, rx: 0.045, rz: 0.105, zOff: 0.028, squircle: 0.16 }
    ], 16);
    makeMesh(slipperSoleGeo, matSlipperSole, 0, 0, 0, slipperGroup, 'fine');

    // Rounded closed-toe & vamp upper (tinted red / yellow / blue)
    const slipperUpperGeo = createEllipticalLoft([
      { y: 0.015, rx: 0.043, rz: 0.074, zOff: 0.058, squircle: 0.14 },
      { y: 0.038, rx: 0.042, rz: 0.068, zOff: 0.054, squircle: 0.12 },
      { y: 0.054, rx: 0.034, rz: 0.048, zOff: 0.042, squircle: 0.08 }
    ], 16);
    makeMesh(slipperUpperGeo, matSlipper, 0, 0, 0, slipperGroup, 'fine');

    // Exposed sock heel resting cleanly on the rear of the slipper footbed
    const sockHeelGeo = createEllipticalLoft([
      { y: 0.016, rx: 0.034, rz: 0.040, zOff: -0.014 },
      { y: 0.048, rx: 0.033, rz: 0.038, zOff: -0.010 },
      { y: 0.074, rx: 0.032, rz: 0.035, zOff: -0.004 }
    ], 14);
    makeMesh(sockHeelGeo, matSocks, 0, 0, 0, slipperGroup);

    return { pivot, slacksLeg, skirtLeg, loaferMesh, slipperGroup };
  }
  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  const styleState = {
    era: 'new',            // 'new' (2027 新制服) | 'legacy' (旧標準服)
    bottoms: 'slacks',     // 'slacks' | 'skirt'
    season: 'winter',      // 'winter' | 'summer' (auto-synced from calendar season)
    slipperColor: 'red',   // 'red' | 'yellow' | 'blue'
    footwear: 'loafer'     // 'loafer' (1F outdoor) | 'slipper' (2F+ indoor)
  };
  function applyStyle({ era, bottoms, season, slipperColor, footwear } = {}) {
    if (era) styleState.era = era;
    if (bottoms) styleState.bottoms = bottoms;
    if (season) styleState.season = season;
    if (slipperColor && SLIPPER_COLORS[slipperColor]) styleState.slipperColor = slipperColor;
    if (footwear) styleState.footwear = footwear;

    const isLegacy = styleState.era === 'legacy';
    const isSkirt = styleState.bottoms === 'skirt';
    const isWinter = styleState.season === 'winter';
    const isGakuran = isLegacy && !isSkirt && isWinter;
    const isLegacyBlazer = isLegacy && isSkirt && isWinter;
    const isSlipper = styleState.footwear === 'slipper';

    // 1) Dynamic palette swap between 2027 New Uniform & Legacy Standard Uniform
    if (isLegacy) {
      matJacket.color.setHex(isSkirt ? L.blazer : L.gakuran);
      matLapel.color.setHex(L.blazerLapel);
      matPocket.color.setHex(isSkirt ? L.blazerPocket : L.gakuranPocket);
      matButton.color.setHex(L.buttonDark);
      matBottom.color.setHex(L.bottoms);
      matSocks.color.setHex(L.socks);
    } else {
      matJacket.color.setHex(U.jacket);
      matLapel.color.setHex(U.jacketLapel);
      matPocket.color.setHex(U.jacketPocket);
      matButton.color.setHex(U.buttonMetal);
      matBottom.color.setHex(U.bottoms);
      matSocks.color.setHex(U.socks);
    }

    // 2) Torso & Collar & Vest & Emblem/Badge visibility
    winterTorso.visible = isWinter && !isGakuran;
    gakuranTorso.visible = isGakuran;
    summerTorso.visible = !isWinter;
    shirtCollarMesh.visible = !isGakuran;

    emblemPlane.visible = !isLegacy;
    legacyVestMesh.visible = isLegacyBlazer;
    legacyBadgeMesh.visible = isLegacyBlazer;
    summerVestMesh.visible = !isWinter && isLegacy && isSkirt;

    // 3) Sleeves (winter jacket/gakuran sleeves vs summer short-sleeve white shirt)
    leftArm.winterUpper.visible = isWinter;
    leftArm.winterLower.visible = isWinter;
    leftArm.summerUpper.visible = !isWinter;
    leftArm.summerLower.visible = !isWinter;
    rightArm.winterUpper.visible = isWinter;
    rightArm.winterLower.visible = isWinter;
    rightArm.summerUpper.visible = !isWinter;
    rightArm.summerLower.visible = !isWinter;

    // 4) Neckwear: 2027 New Uniform wears tie/ribbon; Legacy Uniform wears NO tie/ribbon (matches official photo!)
    tieGroup.visible = !isLegacy && !isSkirt;
    ribbonGroup.visible = !isLegacy && isSkirt;
    tieGroup.position.z = isWinter ? 0.101 : 0.085;
    ribbonGroup.position.z = isWinter ? 0.106 : 0.090;

    // 5) Bottoms & Hair silhouette
    skirtGroup.visible = isSkirt;
    leftLeg.slacksLeg.visible = !isSkirt;
    rightLeg.slacksLeg.visible = !isSkirt;
    leftLeg.skirtLeg.visible = isSkirt;
    rightLeg.skirtLeg.visible = isSkirt;
    hairShort.visible = !isSkirt;
    hairBob.visible = isSkirt;

    // 6) Automatic Footwear Swap (Outdoor Loafer vs Indoor 3-Color School Slipper)
    matSlipper.color.setHex(SLIPPER_COLORS[styleState.slipperColor].hex);
    leftLeg.loaferMesh.visible = !isSlipper;
    rightLeg.loaferMesh.visible = !isSlipper;
    leftLeg.slipperGroup.visible = isSlipper;
    rightLeg.slipperGroup.visible = isSlipper;
  }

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
    const armSwing = Math.sin(walkPhase) * 0.42 * currentStride;
    const bob = Math.abs(Math.sin(walkPhase)) * 0.026 * currentStride;

    leftLeg.pivot.rotation.x = legSwing;
    rightLeg.pivot.rotation.x = -legSwing;
    leftArm.shoulderPivot.rotation.x = -armSwing;
    rightArm.shoulderPivot.rotation.x = armSwing;
    leftArm.elbowPivot.rotation.x = -0.14 - Math.max(0, armSwing) * 0.45;
    rightArm.elbowPivot.rotation.x = -0.14 - Math.max(0, -armSwing) * 0.45;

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
// 8. VRM ハイブリッドローダー（@pixiv/three-vrm CDN + ボーン歩行アニメ対応）
//    - 新制服: ./assets/student_slacks.vrm / ./assets/student_skirt.vrm / ./assets/student.vrm
//    - 旧標準服: ./assets/student_legacy_slacks.vrm / ./assets/student_legacy_skirt.vrm
//    - 未配置時はコンソールエラーを出さず即座にトゥーンアバターへフォールバック
// ============================================================================
class VrmHybridAvatarHost {
  constructor() {
    this.root = new THREE.Group();
    this.root.name = 'CampusWalkAvatarHost';

    this.fallback = createAnimeToonStudentAvatar();
    this.root.add(this.fallback.root);

    this.vrmCache = new Map(); // url -> { vrm, wrapper, vrmDir, footwearCtrl, baseY }
    this.vrmLoadingPromises = new Map();
    this.activeEntry = null;
    this.activeVrm = null;
    this.activeVrmWrapper = null;
    // Default to 旧標準服 + スラックス so assets/student_legacy_slacks.vrm loads immediately when entering Walk Mode
    this.activeStyle = {
      era: 'legacy',
      bottoms: 'slacks',
      season: 'winter',
      footwearChoice: 'loafer',
      slipperColor: 'red',
      footwear: 'loafer'
    };
    this.fallback.applyStyle(this.activeStyle);

    this.probeDone = false;
    this.availableUrls = { slacks: null, skirt: null, legacySlacks: null, legacySkirt: null, fallback: null };
    this.vrmWalkPhase = 0;
    this.vrmIdlePhase = 0;
    this.vrmStride = 0;
    this.vrmLibPromise = null;
    this._loadSeq = 0;
  }

  async _checkAssetExists(url) {
    try {
      const res = await fetch(url, { method: 'HEAD', cache: 'no-cache' });
      return !!(res && res.ok);
    } catch {
      return false;
    }
  }

  async _probeVrmAssetsOnce() {
    if (this.probeDone) return;
    this.probeDone = true;
    // Check optional lightweight manifest first (if present) to avoid unnecessary 404 probes
    try {
      const mRes = await fetch('./assets/avatars.json', { cache: 'no-cache' });
      if (mRes && mRes.ok) {
        const cfg = await mRes.json();
        if (cfg && typeof cfg === 'object') {
          if (cfg.slacks && await this._checkAssetExists(cfg.slacks)) this.availableUrls.slacks = cfg.slacks;
          if (cfg.skirt && await this._checkAssetExists(cfg.skirt)) this.availableUrls.skirt = cfg.skirt;
          if (cfg.legacySlacks && await this._checkAssetExists(cfg.legacySlacks)) this.availableUrls.legacySlacks = cfg.legacySlacks;
          if (cfg.legacySkirt && await this._checkAssetExists(cfg.legacySkirt)) this.availableUrls.legacySkirt = cfg.legacySkirt;
          if (cfg.default && await this._checkAssetExists(cfg.default)) this.availableUrls.fallback = cfg.default;
          if (cfg.autoProbe === false) return;
        }
      }
    } catch {
      // Manifest absent — proceed silently to standard VRM file check
    }

    const checks = [
      ['legacySlacks', VRM_ASSET_PATHS.legacySlacks],
      ['legacySkirt', VRM_ASSET_PATHS.legacySkirt],
      ['slacks', VRM_ASSET_PATHS.slacks],
      ['skirt', VRM_ASSET_PATHS.skirt],
      ['fallback', VRM_ASSET_PATHS.fallback]
    ];
    for (let i = 0; i < checks.length; i++) {
      const [key, url] = checks[i];
      if (!this.availableUrls[key] && await this._checkAssetExists(url)) {
        this.availableUrls[key] = url;
      }
    }
  }

  async _loadVrmLibraries() {
    if (!this.vrmLibPromise) {
      this.vrmLibPromise = Promise.all([
        import('three/addons/loaders/GLTFLoader.js'),
        import('@pixiv/three-vrm')
      ]).then(([gltfMod, vrmMod]) => ({
        GLTFLoader: gltfMod.GLTFLoader,
        VRMLoaderPlugin: vrmMod.VRMLoaderPlugin,
        VRMUtils: vrmMod.VRMUtils
      }));
    }
    return this.vrmLibPromise;
  }

  // Create a sleek, curved closed-toe school slipper / loafer shell fitted around VRM foot bones (used when VRM clothes are atlased)
  _createVrmSlipperOverlay(matUpper, matSole, matTrim, vrmDir) {
    const grp = new THREE.Group();
    grp.name = 'VrmSchoolFootwear';
    // Direction toward toes in raw foot bone local frame (-Z for VRM 0.0, +Z for VRM 1.0)
    const fwd = -vrmDir;

    // 1) Rounded elliptical sole tucked cleanly beneath the shoe (zero rectangular ski corners!)
    const soleGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.020, 18);
    const sole = new THREE.Mesh(soleGeo, matSole);
    sole.scale.set(0.122, 1.0, 0.312);
    sole.position.set(0, -0.118, fwd * 0.064);
    sole.castShadow = true;
    sole.receiveShadow = true;
    grp.add(sole);

    // 2) Main smooth curved forefoot & upper shell covering the base VRM shoe cleanly
    const upperGeo = new THREE.SphereGeometry(0.5, 18, 12);
    const upper = new THREE.Mesh(upperGeo, matUpper);
    upper.scale.set(0.128, 0.092, 0.316);
    upper.position.set(0, -0.078, fwd * 0.066);
    upper.castShadow = true;
    upper.receiveShadow = true;
    grp.add(upper);

    // 3) Rounded toe-box cap so base shoe toe never peeks through
    const toeGeo = new THREE.SphereGeometry(0.5, 16, 10);
    const toe = new THREE.Mesh(toeGeo, matUpper);
    toe.scale.set(0.122, 0.074, 0.174);
    toe.position.set(0, -0.086, fwd * 0.138);
    toe.castShadow = true;
    grp.add(toe);

    // 4) Heel cup back-band
    const heelGeo = new THREE.CylinderGeometry(0.054, 0.056, 0.064, 14);
    const heel = new THREE.Mesh(heelGeo, matUpper);
    heel.position.set(0, -0.080, -fwd * 0.036);
    grp.add(heel);

    // 5) Subtle collar piping trim (visible on indoor school slippers; hidden on dark leather loafers)
    const trimGeo = new THREE.TorusGeometry(0.052, 0.007, 8, 18);
    trimGeo.rotateX(Math.PI / 2);
    const trim = new THREE.Mesh(trimGeo, matTrim);
    trim.scale.set(1.04, 1.0, 1.34);
    trim.position.set(0, -0.044, fwd * 0.006);
    grp.add(trim);

    grp.userData.trimMesh = trim;
    grp.visible = true;
    return grp;
  }

  // Detect dedicated shoe materials on VRM; if clothing/shoes are atlased into one material, attach sleek rounded footwear shells to foot bones
  _prepareVrmFootwear(vrm, vrmDir) {
    const shoeRegex = /(shoe|shoes|footwear|boot|loafer|slipper|uwabaki|sneaker)/i;
    const excludeRegex = /(skin|face|eye|brow|mouth|hair|top|bottom|cloth|shirt|jacket|blazer|gakuran|pants|slacks|skirt|sock|body|tie|ribbon|vest)/i;
    const shoeMaterials = [];
    const seen = new Set();

    vrm.scene.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const meshIsShoe = shoeRegex.test(obj.name || '') && !excludeRegex.test(obj.name || '');
      mats.forEach((mat) => {
        if (!mat || seen.has(mat)) return;
        const mName = mat.name || '';
        const matIsShoe = shoeRegex.test(mName) && !excludeRegex.test(mName);
        if (matIsShoe || (meshIsShoe && !excludeRegex.test(mName))) {
          seen.add(mat);
          const rec = {
            mat,
            origColor: mat.color ? mat.color.clone() : null,
            origShade: mat.shadeColorFactor ? mat.shadeColorFactor.clone() : null,
            origUniformLit: (mat.uniforms && mat.uniforms.litFactor && mat.uniforms.litFactor.value)
              ? mat.uniforms.litFactor.value.clone() : null,
            origUniformShade: (mat.uniforms && mat.uniforms.shadeColorFactor && mat.uniforms.shadeColorFactor.value)
              ? mat.uniforms.shadeColorFactor.value.clone() : null
          };
          shoeMaterials.push(rec);
        }
      });
    });

    if (shoeMaterials.length > 0) {
      return { mode: 'material', shoeMaterials, overlays: [] };
    }

    // Fallback for atlased VRoid VRMs (e.g. merged N00_007_01_Tops_01_CLOTH):
    // Attach sleek rounded footwear shells directly to Left/Right Foot bones (supports dark loafer + 3 slipper colors!)
    const overlays = [];
    const matUpper = new THREE.MeshStandardMaterial({ color: 0x221e1d, roughness: 0.48, metalness: 0.06 });
    const matSole = new THREE.MeshStandardMaterial({ color: 0x1a1818, roughness: 0.82 });
    const matTrim = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 });

    const h = vrm.humanoid;
    const lFootRaw = h && (typeof h.getRawBoneNode === 'function' ? h.getRawBoneNode('leftFoot') : null);
    const rFootRaw = h && (typeof h.getRawBoneNode === 'function' ? h.getRawBoneNode('rightFoot') : null);
    if (lFootRaw) {
      const ovL = this._createVrmSlipperOverlay(matUpper, matSole, matTrim, vrmDir);
      lFootRaw.add(ovL);
      overlays.push(ovL);
    }
    if (rFootRaw) {
      const ovR = this._createVrmSlipperOverlay(matUpper, matSole, matTrim, vrmDir);
      rFootRaw.add(ovR);
      overlays.push(ovR);
    }
    return { mode: 'overlay', shoeMaterials: [], overlays, matUpper, matSole };
  }

  _applyFootwearToVrmEntry(entry, footwearKey) {
    if (!entry || !entry.footwearCtrl) return;
    const opt = FOOTWEAR_OPTIONS[footwearKey] || FOOTWEAR_OPTIONS.loafer;
    const ctrl = entry.footwearCtrl;

    if (ctrl.mode === 'material') {
      ctrl.shoeMaterials.forEach((rec) => {
        const m = rec.mat;
        if (!opt.isSlipper) {
          if (m.color && rec.origColor) m.color.copy(rec.origColor);
          if (m.shadeColorFactor && rec.origShade) m.shadeColorFactor.copy(rec.origShade);
          if (m.uniforms && m.uniforms.litFactor && rec.origUniformLit) m.uniforms.litFactor.value.copy(rec.origUniformLit);
          if (m.uniforms && m.uniforms.shadeColorFactor && rec.origUniformShade) m.uniforms.shadeColorFactor.value.copy(rec.origUniformShade);
        } else {
          if (m.color) m.color.setHex(opt.hex);
          if (m.shadeColorFactor) m.shadeColorFactor.setHex(opt.shadeHex);
          if (m.uniforms && m.uniforms.litFactor && m.uniforms.litFactor.value) m.uniforms.litFactor.value.setHex(opt.hex);
          if (m.uniforms && m.uniforms.shadeColorFactor && m.uniforms.shadeColorFactor.value) m.uniforms.shadeColorFactor.value.setHex(opt.shadeHex);
        }
        m.needsUpdate = true;
      });
    } else if (ctrl.mode === 'overlay') {
      if (ctrl.matUpper) {
        ctrl.matUpper.color.setHex(opt.hex);
        ctrl.matUpper.roughness = opt.isSlipper ? 0.56 : 0.36;
      }
      if (ctrl.matSole) {
        ctrl.matSole.color.setHex(opt.isSlipper ? 0xd8dce3 : 0x181616);
      }
      for (let i = 0; i < ctrl.overlays.length; i++) {
        ctrl.overlays[i].visible = true;
        if (ctrl.overlays[i].userData && ctrl.overlays[i].userData.trimMesh) {
          ctrl.overlays[i].userData.trimMesh.visible = !!opt.isSlipper;
        }
      }
    }
  }

  _applyVrmPose(entry, dt, speedRatio) {
    if (!entry || !entry.vrm || !entry.vrm.humanoid) return;
    const vrm = entry.vrm;
    const vrmDir = entry.vrmDir; // +1 for VRM 0.0 (-Z forward, -X left), -1 for VRM 1.0 (+Z forward, +X left)

    const targetStride = Math.min(1, Math.max(0, speedRatio));
    this.vrmStride += (targetStride - this.vrmStride) * Math.min(1, dt * 11.5);
    this.vrmIdlePhase += dt * 1.95;
    if (this.vrmStride > 0.01) {
      this.vrmWalkPhase += dt * (5.4 + 3.6 * this.vrmStride);
    } else {
      this.vrmStride = 0;
    }

    const stride = this.vrmStride;
    const wp = this.vrmWalkPhase;
    const breath = Math.sin(this.vrmIdlePhase);
    const h = vrm.humanoid;
    const getBone = (name) => (typeof h.getNormalizedBoneNode === 'function' ? h.getNormalizedBoneNode(name) : null);

    const hips = getBone('hips');
    const spine = getBone('spine');
    const chest = getBone('chest');
    const upperChest = getBone('upperChest');
    const neck = getBone('neck');
    const head = getBone('head');
    const lShoulder = getBone('leftShoulder');
    const rShoulder = getBone('rightShoulder');
    const lUpArm = getBone('leftUpperArm');
    const rUpArm = getBone('rightUpperArm');
    const lLoArm = getBone('leftLowerArm');
    const rLoArm = getBone('rightLowerArm');
    const lHand = getBone('leftHand');
    const rHand = getBone('rightHand');
    const lUpLeg = getBone('leftUpperLeg');
    const rUpLeg = getBone('rightUpperLeg');
    const lLoLeg = getBone('leftLowerLeg');
    const rLoLeg = getBone('rightLowerLeg');
    const lFoot = getBone('leftFoot');
    const rFoot = getBone('rightFoot');

    // 1) Legs: Refined high-school walking stride (clean backward knee bend + gentle ankle flex, no gakuran hem clipping)
    const legSwing = Math.sin(wp) * 0.42 * stride;
    const lKneeBend = (Math.max(0, -Math.cos(wp)) * 0.56 + Math.max(0, -Math.sin(wp)) * 0.20) * stride;
    const rKneeBend = (Math.max(0, Math.cos(wp)) * 0.56 + Math.max(0, Math.sin(wp)) * 0.20) * stride;
    const lAnkle = Math.cos(wp) * 0.14 * stride;
    const rAnkle = -Math.cos(wp) * 0.14 * stride;

    if (lUpLeg) lUpLeg.rotation.set(vrmDir * legSwing, 0, vrmDir * 0.02);
    if (rUpLeg) rUpLeg.rotation.set(-vrmDir * legSwing, 0, -vrmDir * 0.02);
    if (lLoLeg) lLoLeg.rotation.set(-vrmDir * lKneeBend, 0, 0);
    if (rLoLeg) rLoLeg.rotation.set(-vrmDir * rKneeBend, 0, 0);
    if (lFoot) lFoot.rotation.set(vrmDir * lAnkle, 0, 0);
    if (rFoot) rFoot.rotation.set(vrmDir * rAnkle, 0, 0);

    // 2) Arms: Completely eliminate T-pose — relaxed natural drop close to torso (~1.38 rad) + gentle breathing & opposite walk swing
    const armSwing = Math.sin(wp) * 0.34 * stride;
    const idleArmDrop = 1.38 + breath * 0.015 * (1 - stride);
    if (lShoulder) lShoulder.rotation.set(0, 0, vrmDir * (0.055 - breath * 0.012));
    if (rShoulder) rShoulder.rotation.set(0, 0, -vrmDir * (0.055 - breath * 0.012));
    if (lUpArm) lUpArm.rotation.set(vrmDir * (0.04 - armSwing), 0, vrmDir * idleArmDrop);
    if (rUpArm) rUpArm.rotation.set(vrmDir * (0.04 + armSwing), 0, -vrmDir * idleArmDrop);

    // Forearms hinge forward around Y in T-pose local space (relaxed subtle bend in idle, deeper bend on forward swing)
    const lElbowBend = 0.20 + Math.max(0, -armSwing) * 0.44 + 0.04 * stride;
    const rElbowBend = 0.20 + Math.max(0, armSwing) * 0.44 + 0.04 * stride;
    if (lLoArm) lLoArm.rotation.set(0, -lElbowBend, 0);
    if (rLoArm) rLoArm.rotation.set(0, rElbowBend, 0);
    if (lHand) lHand.rotation.set(0, 0, -vrmDir * 0.06);
    if (rHand) rHand.rotation.set(0, 0, vrmDir * 0.06);

    // 3) Torso, Breathing Idle & Subtle Walking Forward Lean + Counter-Twist
    const idleBreathPitch = breath * 0.014 * (1 - stride * 0.7);
    if (hips) hips.rotation.set(0, -Math.sin(wp) * 0.045 * stride, Math.sin(wp) * 0.016 * stride);
    if (spine) spine.rotation.set(-vrmDir * (0.042 * stride - idleBreathPitch), Math.sin(wp) * 0.045 * stride, 0);
    if (chest) chest.rotation.set(vrmDir * (idleBreathPitch * 1.1), Math.sin(wp) * 0.035 * stride, 0);
    if (upperChest) upperChest.rotation.set(vrmDir * (idleBreathPitch * 0.7), 0, 0);
    if (neck) neck.rotation.set(vrmDir * (0.015 * stride - idleBreathPitch * 0.5), 0, 0);
    if (head) head.rotation.set(0, -Math.sin(wp) * 0.025 * stride, Math.sin(this.vrmIdlePhase * 0.5) * 0.01 * (1 - stride));

    // Subtle vertical stride bounce anchored precisely on ground level
    if (entry.wrapper) {
      const bounce = Math.abs(Math.sin(wp)) * 0.022 * stride;
      entry.wrapper.position.y = bounce;
    }

    // Advance SpringBone physics (hair & uniform hem) and sync humanoid normalized -> raw bones
    if (typeof vrm.update === 'function') {
      vrm.update(dt);
    }
  }

  async ensureVrmForCurrentStyle(onLoaded) {
    const seq = ++this._loadSeq;
    await this._probeVrmAssetsOnce();
    if (seq !== this._loadSeq) return;

    const isLegacy = this.activeStyle.era === 'legacy';
    const isSkirt = this.activeStyle.bottoms === 'skirt';
    // Select exact VRM for active era & bottoms; missing combinations fall back smoothly to procedural anime avatar
    const targetUrl = isLegacy
      ? (isSkirt ? this.availableUrls.legacySkirt : this.availableUrls.legacySlacks)
      : (this.availableUrls[this.activeStyle.bottoms] || this.availableUrls.fallback);

    if (!targetUrl) {
      this._activateVrm(null);
      return;
    }
    if (this.vrmCache.has(targetUrl)) {
      const cached = this.vrmCache.get(targetUrl);
      this._applyFootwearToVrmEntry(cached, this.activeStyle.footwearChoice);
      this._activateVrm(cached);
      if (onLoaded) onLoaded();
      return;
    }

    try {
      let loadPromise = this.vrmLoadingPromises.get(targetUrl);
      if (!loadPromise) {
        loadPromise = (async () => {
          const { GLTFLoader, VRMLoaderPlugin, VRMUtils } = await this._loadVrmLibraries();
          const loader = new GLTFLoader();
          loader.register((parser) => new VRMLoaderPlugin(parser));
          const gltf = await loader.loadAsync(targetUrl);
          const vrm = gltf.userData.vrm;
          if (!vrm) return null;

          if (VRMUtils) {
            if (typeof VRMUtils.removeUnnecessaryVertices === 'function') {
              VRMUtils.removeUnnecessaryVertices(gltf.scene);
            }
            if (typeof VRMUtils.combineSkeletons === 'function') {
              VRMUtils.combineSkeletons(gltf.scene);
            }
            if (typeof VRMUtils.rotateVRM0 === 'function') {
              VRMUtils.rotateVRM0(vrm);
            }
          }

          const isVrm1 = !!(vrm.meta && vrm.meta.metaVersion === '1');
          const vrmDir = isVrm1 ? -1 : 1;

          const wrapper = new THREE.Group();
          wrapper.visible = false;
          wrapper.add(vrm.scene);

          // Normalize VRM height to ~1.70m (natural high-school student proportion) and plant soles flush at Y = 0
          vrm.scene.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(vrm.scene);
          const rawH = Math.max(0.5, box.max.y - box.min.y);
          const normScale = VRM_TARGET_HEIGHT / rawH;
          vrm.scene.scale.setScalar(normScale);
          vrm.scene.position.y = -box.min.y * normScale;

          vrm.scene.traverse((obj) => {
            if (obj.isMesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
              obj.frustumCulled = false; // Prevent skinned-mesh disappearing when camera orbits close
            }
          });

          const footwearCtrl = this._prepareVrmFootwear(vrm, vrmDir);
          const entry = { vrm, wrapper, vrmDir, footwearCtrl };
          this._applyFootwearToVrmEntry(entry, this.activeStyle.footwearChoice);
          // Apply natural relaxed Idle pose BEFORE first visible frame so T-pose is never seen!
          this._applyVrmPose(entry, 0, 0);

          this.vrmCache.set(targetUrl, entry);
          this.root.add(wrapper);
          return entry;
        })();
        this.vrmLoadingPromises.set(targetUrl, loadPromise);
      }

      const entry = await loadPromise;
      this.vrmLoadingPromises.delete(targetUrl);
      if (seq !== this._loadSeq) return;

      if (entry) {
        this._applyFootwearToVrmEntry(entry, this.activeStyle.footwearChoice);
        this._applyVrmPose(entry, 0, 0);
        this._activateVrm(entry);
        if (onLoaded) onLoaded();
      } else {
        this._activateVrm(null);
      }
    } catch {
      this.vrmLoadingPromises.delete(targetUrl);
      if (seq === this._loadSeq) {
        this._activateVrm(null);
      }
    }
  }

  _activateVrm(entry) {
    if (this.activeVrmWrapper) this.activeVrmWrapper.visible = false;
    if (entry && entry.vrm) {
      this.activeEntry = entry;
      this.activeVrm = entry.vrm;
      this.activeVrmWrapper = entry.wrapper;
      this.activeVrmWrapper.visible = true;
      this.fallback.root.visible = false;
    } else {
      this.activeEntry = null;
      this.activeVrm = null;
      this.activeVrmWrapper = null;
      this.fallback.root.visible = true;
    }
  }

  applyStyle(stylePatch = {}, onLoaded) {
    let modelChanged = false;
    if (stylePatch.era && stylePatch.era !== this.activeStyle.era) {
      this.activeStyle.era = stylePatch.era;
      modelChanged = true;
    }
    if (stylePatch.bottoms && stylePatch.bottoms !== this.activeStyle.bottoms) {
      this.activeStyle.bottoms = stylePatch.bottoms;
      modelChanged = true;
    }
    if (stylePatch.season) this.activeStyle.season = stylePatch.season;
    if (stylePatch.footwearChoice && FOOTWEAR_OPTIONS[stylePatch.footwearChoice]) {
      const opt = FOOTWEAR_OPTIONS[stylePatch.footwearChoice];
      this.activeStyle.footwearChoice = opt.key;
      this.activeStyle.footwear = opt.isSlipper ? 'slipper' : 'loafer';
      if (opt.isSlipper) this.activeStyle.slipperColor = opt.key;
    } else {
      if (stylePatch.slipperColor) this.activeStyle.slipperColor = stylePatch.slipperColor;
      if (stylePatch.footwear) this.activeStyle.footwear = stylePatch.footwear;
    }

    // Apply immediately to both procedural fallback & active VRM model
    this.fallback.applyStyle(this.activeStyle);
    if (this.activeEntry) {
      this._applyFootwearToVrmEntry(this.activeEntry, this.activeStyle.footwearChoice);
    }
    if (this.probeDone && modelChanged) {
      this.ensureVrmForCurrentStyle(onLoaded);
    }
  }

  getStyle() {
    return { ...this.activeStyle };
  }

  updatePose(dt, speedRatio) {
    if (this.activeEntry && this.activeVrm && this.activeVrm.humanoid) {
      this._applyVrmPose(this.activeEntry, dt, speedRatio);
    } else {
      this.fallback.updatePose(dt, speedRatio);
    }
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

    this.avatar = new VrmHybridAvatarHost();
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
    this._portalCooldownUntil = 0;
    this._lastPortalId = '';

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
    this.elFootwearStatus = document.getElementById('walk-footwear-status');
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
    if (this.floor === 4) return 'f4';
    if (this.floor === 3) {
      if (this.pos.x > 28.8 && this.pos.z > 11.0) return 'skybridge';
      if (this.pos.z < -10.0) return 'special';
      return 'f3';
    }
    if (this.pos.z > 74.0) return 'kyokyo';
    if (this.pos.z > 24.0) return 'jokoan';
    return this.pos.z < -24.0 ? 'gymway' : 'courtyard';
  }

  setCalendarSeason(seasonKey, { silentCallback = false } = {}) {
    const cfg = WALK_SEASONS[seasonKey] || WALK_SEASONS.spring;
    this.calendarSeason = cfg.key;
    // Automatically sync summer/winter school dress code with the selected season!
    this.avatar.applyStyle({ season: cfg.dress }, () => this.markShadowDirty());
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
    this.markShadowDirty();
  }

  _syncPopoverState() {
    const st = this.avatar.getStyle();
    if (!this.elPopover) return;
    const locKey = this._inferLocationKey();
    this.activeLocationKey = locKey;
    const fwKey = st.footwearChoice || 'loafer';
    const fwOpt = FOOTWEAR_OPTIONS[fwKey] || FOOTWEAR_OPTIONS.loafer;
    this.elPopover.querySelectorAll('[data-walk-era]').forEach((b) => {
      b.classList.toggle('active', b.dataset.walkEra === st.era);
    });
    this.elPopover.querySelectorAll('[data-walk-bottoms]').forEach((b) => {
      b.classList.toggle('active', b.dataset.walkBottoms === st.bottoms);
    });
    this.elPopover.querySelectorAll('[data-walk-footwear]').forEach((b) => {
      b.classList.toggle('active', b.dataset.walkFootwear === fwKey);
    });
    this.elPopover.querySelectorAll('[data-walk-calendar]').forEach((b) => {
      b.classList.toggle('active', b.dataset.walkCalendar === this.calendarSeason);
    });
    this.elPopover.querySelectorAll('[data-walk-loc]').forEach((b) => {
      b.classList.toggle('active', b.dataset.walkLoc === locKey);
    });
    if (this.elFootwearStatus) {
      this.elFootwearStatus.textContent = fwOpt.label;
    }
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
      });

      this.elPopover.querySelectorAll('[data-walk-era]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.avatar.applyStyle({ era: btn.dataset.walkEra }, () => this.markShadowDirty());
          this._syncPopoverState();
          this.markShadowDirty();
        });
      });

      this.elPopover.querySelectorAll('[data-walk-bottoms]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.avatar.applyStyle({ bottoms: btn.dataset.walkBottoms }, () => this.markShadowDirty());
          this._syncPopoverState();
          this.markShadowDirty();
        });
      });

      this.elPopover.querySelectorAll('[data-walk-footwear]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.avatar.applyStyle({ footwearChoice: btn.dataset.walkFootwear }, () => this.markShadowDirty());
          this._syncPopoverState();
          this.markShadowDirty();
        });
      });

      this.elPopover.querySelectorAll('[data-walk-calendar]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.setCalendarSeason(btn.dataset.walkCalendar);
          this._touchHudActivity();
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

    // Split-Screen Disappearing Touch Controls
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
    if (typeof this.campus.updateWalkShadowFocus === 'function') {
      this.campus.updateWalkShadowFocus(this.pos.x, this.pos.y, this.pos.z, true);
    } else {
      this.markShadowDirty();
    }

    // Silently check for user-provided VRM models in ./assets/ (zero-error fallback to anime toon avatar)
    this.avatar.ensureVrmForCurrentStyle(() => this.markShadowDirty());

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
    this._lastPortalId = null;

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

    // Completely revert Open-World Anime shaders, clouds, breeze, lighting, seasons & material vibrancy
    this.campus.setWalkFrameCallback(null);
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
    this.pos.set(clamped.x, clamped.zone ? clamped.zone.y : 0.06, clamped.z);
    this.avatarYaw = sp.yaw;
    this.camYaw = sp.yaw;
    this.camPitch = sp.pitch;
    this.currentCamDist = this.floor === 1 ? 2.72 : 2.45;
    this._portalCooldownUntil = performance.now() + 500;
    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
    this._syncPopoverState();
    if (typeof this.campus.updateWalkShadowFocus === 'function') {
      this.campus.updateWalkShadowFocus(this.pos.x, this.pos.y, this.pos.z, true);
    } else {
      this.markShadowDirty();
    }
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
    this.pos.set(clamped.x, clamped.zone ? clamped.zone.y : this.pos.y, clamped.z);
    this.avatarYaw = exitYaw;
    this.camYaw = exitYaw;
    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
    this._syncPopoverState();
    if (this.elPortalBtn) this.elPortalBtn.classList.remove('is-visible');
    this._nearestPortal = null;
    this._lastPortalId = null;

    if (typeof this.campus.updateWalkShadowFocus === 'function') {
      this.campus.updateWalkShadowFocus(this.pos.x, this.pos.y, this.pos.z, true);
    } else {
      this.markShadowDirty();
    }
  }

  _resolveTpsCamera(targetPos, desiredPos, activeZone) {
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
      if (dy < -0.01) clipPlane(targetPos.y, activeZone.y + 0.30, dy, 0.08);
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

    if (safeDist < this.currentCamDist) {
      this.currentCamDist += (safeDist - this.currentCamDist) * 0.45;
    } else {
      this.currentCamDist += (safeDist - this.currentCamDist) * 0.14;
    }
    return this._desiredCamPos.copy(targetPos).addScaledVector(this._rayDir, this.currentCamDist);
  }

  _tick(dt, now) {
    if (!this.active) return;

    if (this.elHud && !this._popoverOpen && now - this._lastHudInteract > 3500) {
      this.elHud.classList.add('is-dimmed');
    }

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

    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
    this.avatar.updatePose(dt, speedRatio);

    if (speedRatio > 0.02) {
      if (typeof this.campus.updateWalkShadowFocus === 'function') {
        this.campus.updateWalkShadowFocus(this.pos.x, this.pos.y, this.pos.z, false);
      } else if (now - this._lastShadowTick > 110) {
        this._lastShadowTick = now;
        this.markShadowDirty();
      }
    }

    // Dedicated 360° TPS Chase Camera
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
    const safePos = this._resolveTpsCamera(this._targetPos, this._desiredCamPos, activeZone);
    this.camera.position.copy(safePos);
    this.camera.lookAt(this._targetPos);

    this._updatePortals(now);
    this._updateProximitySigns(dt);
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
        this.elPortalBtn.classList.add('is-visible');
      } else {
        this._lastPortalId = null;
        this.elPortalBtn.classList.remove('is-visible');
      }
    }
  }

  _updateProximitySigns(dt) {
    if (!this.signNodes.length) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const refY = this.pos.y + 1.44;
    const maxDist = 9.0;
    const fullDist = 4.8;

    for (let i = 0; i < this.signNodes.length; i++) {
      const node = this.signNodes[i];
      const s = node.sign;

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
      if (d > maxDist) {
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
      }
      const p = node.popProgress;
      const bounce = p < 1 ? (1 - Math.pow(1 - p, 3) + Math.sin(p * Math.PI) * 0.09) : 1.0;

      const distFade = d <= fullDist ? 1.0 : smoothstep(maxDist, fullDist, d);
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
  }
}
