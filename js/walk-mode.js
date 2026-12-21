/**
 * Kyoto Univ. of Education Senior High School — Cinematic New Uniform Walk Mode (PR Mode Only)
 * - 2027 Spring "NEW 京教スタイル" low-poly architectural student avatar (TPS / FPS)
 * - Walkable open-corridor zones (本館 2F-4F, 渡り廊下 2F-3F, 屋上渡り廊下 3F, 西側渡り廊下 2F, 特別教室棟 2F-3F)
 * - Corridor wall/ceiling collision pullback for TPS & 1.58m eye-level 360° FPS camera
 * - Ultra-minimal cinematic HUD (3 auto-dimming corner buttons, disappearing touch joystick)
 * - Proximity-triggered architectural corridor room signs (d <= 9m smoothstep fade, same floor only)
 */
import * as THREE from 'three';

// ============================================================================
// 1. 2027年春「NEW 京教スタイル」新制服カラー＆スタイル定数（編集しやすい設定）
// ============================================================================
export const UNIFORM_CONFIG = {
  height: 1.62,                 // アバター身長（m）
  eyeHeight: 1.58,              // FPS視点の目線高さ（床面からのm）
  jacket: 0x6b7179,             // 冬服ブレザー：洗練されたミドルグレー
  jacketLapel: 0x5c626b,        // ブレザーVゾーンのラペル（襟）陰影色
  shirt: 0xf6f8fb,              // 清潔感のある白シャツ
  bottoms: 0x1d293d,            // ボトムス（スラックス／プリーツスカート）：濃紺ネイビー
  bottomsPleat: 0x152031,       // スカートプリーツの陰影アクセント
  tieMain: 0xc9c19c,            // ネクタイ上部のシャンパンベージュ
  tieNavy: 0x1d293d,            // ネクタイ斜めストライプ＆下部のネイビー
  ribbonMain: 0x1d293d,         // リボン本体（濃紺ネイビー）
  ribbonAccent: 0xc9c19c,       // リボン羽根のシャンパンゴールドライン
  buttonMetal: 0xd6dbe2,        // 校章マーク入り風フロントボタン（シルバーシャンパン）
  emblemBg: 0x242c37,           // 左胸オリジナルエンブレム（盾型ベース）
  emblemGold: 0xd8c99e,         // エンブレムのゴールド刺繍ライン
  socks: 0x1c2638,              // ネイビーハイソックス
  shoes: 0x191d24,              // ローファー（ブラック／ダークネイビー）
  skin: 0xf0cfb6,               // 建築模型風の落ち着いた肌色
  hair: 0x252120                // 落ち着いたダークヘア
};

// ============================================================================
// 2. 近接教室サイン（廊下の室名札）データ配列
//    ※ 実際の部屋割りに合わせて name / sub / floor / x / z を自由に追加・編集可能
//    ※ 本館北側外廊下の壁面は Z ≈ 14.4、特別教室棟南側外廊下の壁面は Z ≈ -14.9
//    ※ 各階の床面高さ: 2F = 4.04m, 3F = 7.64m, 4F = 11.24m（プレートはドア上 +2.35m付近）
// ============================================================================
export const CORRIDOR_ROOM_SIGNS = [
  // -------------------- 特別教室棟 2F（南側外廊下沿い） --------------------
  { id: 'sign-s2-staff',    floor: 2, x: -24.5, y: 6.35, z: -14.88, name: '職員室',             sub: '特別教室棟 2F', cat: 'admin' },
  { id: 'sign-s2-career',   floor: 2, x: -16.8, y: 6.35, z: -14.88, name: '進路室',             sub: '特別教室棟 2F', cat: 'study' },
  // ※ 化学室が1F配置の場合は floor: 1 や実配置に合わせて調整してください（2Fウォーク体験用に理科エリアへ配置）
  { id: 'sign-s2-chem',     floor: 2, x: -9.0,  y: 6.35, z: -14.88, name: '化学室',             sub: '特別教室棟 理科エリア', cat: 'science' },
  { id: 'sign-s2-bio',      floor: 2, x: 1.5,   y: 6.35, z: -14.88, name: '生物室',             sub: '特別教室棟 2F', cat: 'science' },
  { id: 'sign-s2-callig',   floor: 2, x: 22.8,  y: 6.35, z: -14.88, name: '書道教室',           sub: '特別教室棟 2F', cat: 'arts' },
  { id: 'sign-s2-civics',   floor: 2, x: 30.8,  y: 6.35, z: -14.88, name: '公民科準備室',       sub: '特別教室棟 2F', cat: 'admin' },

  // -------------------- 特別教室棟 3F（南側外廊下沿い） --------------------
  { id: 'sign-s3-obs',      floor: 3, x: -31.5, y: 9.95, z: -14.88, name: '天文台入口',         sub: '屋上天体観測ドームへ', cat: 'science' },
  { id: 'sign-s3-earth',    floor: 3, x: -21.5, y: 9.95, z: -14.88, name: '地学室',             sub: '特別教室棟 3F', cat: 'science' },
  { id: 'sign-s3-phys',     floor: 3, x: -1.8,  y: 9.95, z: -14.88, name: '物理室',             sub: '物理実験室・講義室', cat: 'science' },
  { id: 'sign-s3-music',    floor: 3, x: 24.5,  y: 9.95, z: -14.88, name: '音楽教室',           sub: '特別教室棟 3F', cat: 'arts' },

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

  // -------------------- 本館 4F（北側外廊下） --------------------
  { id: 'sign-m4-geo',      floor: 4, x: -39.5, y: 13.55, z: 14.38, name: '地理教室',             sub: '本館 4F 西側', cat: 'science' },
  { id: 'sign-m4-hr-w',     floor: 4, x: -22.5, y: 13.55, z: 14.38, name: '普通教室（1-1・1-2）', sub: '本館 4F', cat: 'homeroom' },
  { id: 'sign-m4-hr-e',     floor: 4, x: 3.5,   y: 13.55, z: 14.38, name: '普通教室（1-3・1-4）', sub: '本館 4F', cat: 'homeroom' },
  { id: 'sign-m4-study',    floor: 4, x: 23.8,  y: 13.55, z: 14.38, name: '学習室（4F）',         sub: '本館 4F 東端', cat: 'study' }
];

// ============================================================================
// 3. 歩行可能ゾーン（各階の廊下・渡り廊下の矩形リスト：壁抜け・落下防止）
// ============================================================================
const WALK_ZONES = {
  2: [
    // 本館 2F 北側外廊下（西〜中央）
    { id: 'm2-wm',  xMin: -45.7, xMax: 11.45, zMin: 12.98, zMax: 14.08, y: 4.04, wallSouth: 14.32, ceilingY: 7.12 },
    // 西側渡り廊下（2F 屋外・ピロティ上）
    { id: 'w2-con', xMin: -36.8, xMax: -34.0, zMin: -14.60, zMax: 14.08, y: 3.84, openSky: true },
    // 本館 2F 東端外廊下 ＋ 2F渡り廊下（メディアセンター直結）
    { id: 'm2-eb',  xMin: 20.45, xMax: 35.30, zMin: 12.98, zMax: 14.08, y: 4.04, wallSouth: 14.32, wallEast: 35.72, ceilingY: 7.12 },
    // 特別教室棟 2F 南側外廊下（西〜中央）
    { id: 's2-wm',  xMin: -36.8, xMax: 11.45, zMin: -14.60, zMax: -13.50, y: 4.04, wallNorth: -14.84, ceilingY: 7.12 },
    // 特別教室棟 2F 南側外廊下（東）
    { id: 's2-e',   xMin: 20.45, xMax: 33.80, zMin: -14.60, zMax: -13.50, y: 4.04, wallNorth: -14.84, ceilingY: 7.12 }
  ],
  3: [
    // 本館 3F 北側外廊下（西端〜屋上渡り廊下接続〜東端）
    { id: 'm3-all', xMin: -45.7, xMax: 27.60, zMin: 12.98, zMax: 14.08, y: 7.64, wallSouth: 14.32, ceilingY: 10.72 },
    // 本館〜メディアセンター 3F 露天渡り廊下（屋根なし・直結）
    { id: 'b3-sky', xMin: 27.20, xMax: 35.30, zMin: 12.98, zMax: 14.08, y: 7.64, wallEast: 35.72, openSky: true },
    // 3F 屋上の渡り廊下（連絡棟屋上・露天）
    { id: 'c3-top', xMin: 12.55, xMax: 19.45, zMin: -14.60, zMax: 14.08, y: 7.71, openSky: true },
    // 特別教室棟 3F 南側外廊下（西端〜東端）
    { id: 's3-all', xMin: -37.4, xMax: 33.80, zMin: -14.60, zMax: -13.50, y: 7.64, wallNorth: -14.84, ceilingY: 10.72 }
  ],
  4: [
    // 本館 4F 北側外廊下（西端〜東端手すり手前まで）
    { id: 'm4-all', xMin: -45.7, xMax: 26.85, zMin: 12.98, zMax: 14.08, y: 11.24, wallSouth: 14.32, ceilingY: 14.32 }
  ]
};

// ============================================================================
// 4. 階・棟移動ポイント（近づいた時だけ足元がうっすら光る控えめなポータル）
// ============================================================================
const WALK_PORTALS = [
  // 本館 東階段付近（渡り廊下側）
  { id: 'p-m2e-up',   floor: 2, x: 22.8, z: 13.55, y: 4.04, label: '🔼 3Fへ',           to: { floor: 3, x: 22.8, z: 13.55, yaw: Math.PI * 0.5 } },
  { id: 'p-m2e-west', floor: 2, x: 21.0, z: 13.55, y: 4.04, label: '⬅️ 本館中央へ',     to: { floor: 2, x: 10.6, z: 13.55, yaw: Math.PI * 0.5 } },
  { id: 'p-m2c-east', floor: 2, x: 10.9, z: 13.55, y: 4.04, label: '➡️ 渡り廊下側へ',   to: { floor: 2, x: 21.4, z: 13.55, yaw: -Math.PI * 0.5 } },
  { id: 'p-m2c-spec', floor: 2, x: 9.0,  z: 13.55, y: 4.04, label: '➡️ 特別教室棟へ',   to: { floor: 2, x: 9.0,  z: -14.05, yaw: Math.PI * 0.5 } },
  { id: 'p-s2c-main', floor: 2, x: 10.8, z: -14.05, y: 4.04, label: '➡️ 本館2Fへ',      to: { floor: 2, x: 9.4,  z: 13.55, yaw: Math.PI * 0.5 } },
  { id: 'p-s2e-west', floor: 2, x: 21.1, z: -14.05, y: 4.04, label: '⬅️ 特別教室棟中央へ', to: { floor: 2, x: 10.2, z: -14.05, yaw: Math.PI * 0.5 } },

  // 本館 3F 東階段付近（2F / 4F へ）
  { id: 'p-m3e-up',   floor: 3, x: 21.8, z: 13.55, y: 7.64, label: '🔼 4Fへ',           to: { floor: 4, x: 22.4, z: 13.55, yaw: Math.PI * 0.5 } },
  { id: 'p-m3e-dn',   floor: 3, x: 24.4, z: 13.55, y: 7.64, label: '🔽 2Fへ',           to: { floor: 2, x: 23.0, z: 13.55, yaw: -Math.PI * 0.5 } },
  // 本館 4F 東階段付近
  { id: 'p-m4e-dn',   floor: 4, x: 22.4, z: 13.55, y: 11.24, label: '🔽 3Fへ',          to: { floor: 3, x: 22.4, z: 13.55, yaw: Math.PI * 0.5 } },

  // 本館 西階段付近
  { id: 'p-m2w-up',   floor: 2, x: -26.5, z: 13.55, y: 4.04, label: '🔼 3Fへ',          to: { floor: 3, x: -26.5, z: 13.55, yaw: -Math.PI * 0.5 } },
  { id: 'p-m3w-up',   floor: 3, x: -28.0, z: 13.55, y: 7.64, label: '🔼 4Fへ',          to: { floor: 4, x: -27.0, z: 13.55, yaw: -Math.PI * 0.5 } },
  { id: 'p-m3w-dn',   floor: 3, x: -25.4, z: 13.55, y: 7.64, label: '🔽 2Fへ',          to: { floor: 2, x: -26.5, z: 13.55, yaw: -Math.PI * 0.5 } },
  { id: 'p-m4w-dn',   floor: 4, x: -27.0, z: 13.55, y: 11.24, label: '🔽 3Fへ',         to: { floor: 3, x: -27.0, z: 13.55, yaw: -Math.PI * 0.5 } },

  // 特別教室棟 西階段付近（2F ↔ 3F）
  { id: 'p-s2w-up',   floor: 2, x: -19.2, z: -14.05, y: 4.04, label: '🔼 3F（地学・物理）へ', to: { floor: 3, x: -19.2, z: -14.05, yaw: -Math.PI * 0.5 } },
  { id: 'p-s3w-dn',   floor: 3, x: -19.2, z: -14.05, y: 7.64, label: '🔽 2F（化学・生物）へ', to: { floor: 2, x: -19.2, z: -14.05, yaw: -Math.PI * 0.5 } }
];

// 各階ジャンプ時の初期位置（見晴らしの良い外廊下ポイント）
const FLOOR_SPAWNS = {
  2: { floor: 2, x: 28.8, z: 13.55, yaw: Math.PI * 0.45, pitch: -0.05 }, // 2F渡り廊下〜本館東側
  3: { floor: 3, x: 28.4, z: 13.55, yaw: Math.PI * 0.44, pitch: -0.06 }, // 3F露天渡り廊下入口（日向で影が落ち、中庭・天文台を一望）
  4: { floor: 4, x: 20.5, z: 13.55, yaw: Math.PI * 0.44, pitch: -0.08 }  // 4F本館外廊下（高所パノラマ）
};

const CAT_DOT_COLORS = {
  science: '#0ea5e9',
  homeroom: '#3b82f6',
  media: '#8b5cf6',
  arts: '#ec4899',
  study: '#10b981',
  common: '#f59e0b',
  admin: '#94a3b8'
};

// ============================================================================
// 5. 新制服オリジナルエンブレム（左胸の盾型ワッペン）Canvasテクスチャ
// ============================================================================
function createEmblemTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);

  // Dark shield base
  ctx.fillStyle = '#202833';
  ctx.beginPath();
  ctx.moveTo(12, 10);
  ctx.lineTo(52, 10);
  ctx.lineTo(52, 34);
  ctx.quadraticCurveTo(52, 50, 32, 58);
  ctx.quadraticCurveTo(12, 50, 12, 34);
  ctx.closePath();
  ctx.fill();

  // Champagne-gold shield border & quartering
  ctx.strokeStyle = '#d8c99e';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(216, 201, 158, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(32, 14);
  ctx.lineTo(32, 46);
  ctx.moveTo(16, 28);
  ctx.lineTo(48, 28);
  ctx.stroke();

  // Subtle KUE crest initials
  ctx.fillStyle = '#ede5c9';
  ctx.font = 'bold 11px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('K', 24, 22);
  ctx.fillText('U', 24, 37);
  ctx.fillText('E', 40, 37);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// 6. 2027「NEW 京教スタイル」ローポリ建築模型テイスト生徒アバター生成（身長1.62m）
// ============================================================================
function createStudentAvatar() {
  const root = new THREE.Group();
  root.name = 'NewUniformStudentAvatar';

  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  const U = UNIFORM_CONFIG;
  const matJacket = new THREE.MeshStandardMaterial({ color: U.jacket, roughness: 0.78, metalness: 0.04 });
  const matLapel = new THREE.MeshStandardMaterial({ color: U.jacketLapel, roughness: 0.76, metalness: 0.05 });
  const matShirt = new THREE.MeshStandardMaterial({ color: U.shirt, roughness: 0.65 });
  const matBottom = new THREE.MeshStandardMaterial({ color: U.bottoms, roughness: 0.80, metalness: 0.04 });
  const matPleat = new THREE.MeshStandardMaterial({ color: U.bottomsPleat, roughness: 0.82 });
  const matTieMain = new THREE.MeshStandardMaterial({ color: U.tieMain, roughness: 0.55 });
  const matTieNavy = new THREE.MeshStandardMaterial({ color: U.tieNavy, roughness: 0.58 });
  const matButton = new THREE.MeshStandardMaterial({ color: U.buttonMetal, roughness: 0.30, metalness: 0.65 });
  const matEmblem = new THREE.MeshStandardMaterial({ map: createEmblemTexture(), transparent: true, roughness: 0.6 });
  const matSocks = new THREE.MeshStandardMaterial({ color: U.socks, roughness: 0.85 });
  const matShoes = new THREE.MeshStandardMaterial({ color: U.shoes, roughness: 0.42, metalness: 0.12 });
  const matSkin = new THREE.MeshStandardMaterial({ color: U.skin, roughness: 0.72 });
  const matHair = new THREE.MeshStandardMaterial({ color: U.hair, roughness: 0.82 });

  const makeMesh = (geo, mat, px = 0, py = 0, pz = 0, parent = bodyRig) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px, py, pz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // --- Torso / Upper Body Group (for slight gait sway) ---
  const upperGroup = new THREE.Group();
  upperGroup.position.set(0, 0.78, 0);
  bodyRig.add(upperGroup);

  // [WINTER] Middle-Gray Blazer Torso + V-Lapels + Shield Emblem + 2 Crest Buttons
  const winterTorso = new THREE.Group();
  upperGroup.add(winterTorso);

  // Main tailored jacket core (0.78 -> 1.32)
  makeMesh(new THREE.BoxGeometry(0.32, 0.50, 0.185), matJacket, 0, 0.27, 0, winterTorso);
  // Subtle lower blazer skirt/hip hem extending cleanly over waist (y=0.69..0.82)
  makeMesh(new THREE.BoxGeometry(0.34, 0.14, 0.195), matJacket, 0, -0.02, 0, winterTorso);
  // Crisp white shirt V-zone chest insert (visible on front +Z, since avatar faces +Z locally)
  makeMesh(new THREE.BoxGeometry(0.115, 0.21, 0.02), matShirt, 0, 0.415, 0.088, winterTorso);
  // Tailored V-Lapels flanking shirt opening
  const leftLapel = makeMesh(new THREE.BoxGeometry(0.052, 0.23, 0.024), matLapel, 0.068, 0.41, 0.092, winterTorso);
  leftLapel.rotation.z = -0.18;
  const rightLapel = makeMesh(new THREE.BoxGeometry(0.052, 0.23, 0.024), matLapel, -0.068, 0.41, 0.092, winterTorso);
  rightLapel.rotation.z = 0.18;
  // Back collar rim
  makeMesh(new THREE.BoxGeometry(0.17, 0.055, 0.16), matLapel, 0, 0.515, -0.008, winterTorso);
  // 2 School-crest front buttons
  const btnGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.012, 12);
  btnGeo.rotateX(Math.PI / 2);
  makeMesh(btnGeo, matButton, 0.016, 0.245, 0.096, winterTorso);
  makeMesh(btnGeo, matButton, 0.016, 0.145, 0.096, winterTorso);
  // Original shield emblem on left chest (+X is avatar's left when facing +Z)
  const emblemPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.062, 0.068), matEmblem);
  emblemPlane.position.set(0.092, 0.345, 0.097);
  winterTorso.add(emblemPlane);
  // Pocket flap details
  makeMesh(new THREE.BoxGeometry(0.085, 0.022, 0.012), matLapel, 0.095, 0.115, 0.095, winterTorso);
  makeMesh(new THREE.BoxGeometry(0.085, 0.022, 0.012), matLapel, -0.095, 0.115, 0.095, winterTorso);

  // [SUMMER] Crisp White Short-Sleeve Shirt Torso
  const summerTorso = new THREE.Group();
  summerTorso.visible = false;
  upperGroup.add(summerTorso);
  makeMesh(new THREE.BoxGeometry(0.30, 0.49, 0.172), matShirt, 0, 0.265, 0, summerTorso);
  // Crisp shirt collar points
  const colL = makeMesh(new THREE.BoxGeometry(0.065, 0.045, 0.022), matShirt, 0.044, 0.505, 0.082, summerTorso);
  colL.rotation.z = -0.32;
  const colR = makeMesh(new THREE.BoxGeometry(0.065, 0.045, 0.022), matShirt, -0.044, 0.505, 0.082, summerTorso);
  colR.rotation.z = 0.32;
  // Dark navy waistband belt line
  makeMesh(new THREE.BoxGeometry(0.308, 0.042, 0.178), matBottom, 0, 0.025, 0, summerTorso);

  // --- Neckwear: Champagne+Navy Tie (Slacks) OR Navy+Champagne Ribbon (Skirt) ---
  const tieGroup = new THREE.Group();
  tieGroup.position.set(0, 0.49, 0.099);
  upperGroup.add(tieGroup);
  // Tie knot (champagne beige)
  makeMesh(new THREE.BoxGeometry(0.036, 0.036, 0.018), matTieMain, 0, -0.01, 0.002, tieGroup);
  // Upper blade (champagne beige)
  makeMesh(new THREE.BoxGeometry(0.042, 0.115, 0.012), matTieMain, 0, -0.082, 0, tieGroup);
  // Lower diagonal navy section
  makeMesh(new THREE.BoxGeometry(0.044, 0.105, 0.013), matTieNavy, 0, -0.185, 0.001, tieGroup);

  const ribbonGroup = new THREE.Group();
  ribbonGroup.position.set(0, 0.478, 0.102);
  ribbonGroup.visible = false;
  upperGroup.add(ribbonGroup);
  // Center bow knot
  makeMesh(new THREE.BoxGeometry(0.032, 0.030, 0.020), matTieNavy, 0, 0, 0.004, ribbonGroup);
  // Left & Right navy bow wings
  const bowL = makeMesh(new THREE.BoxGeometry(0.056, 0.044, 0.014), matTieNavy, 0.040, 0.004, 0.001, ribbonGroup);
  bowL.rotation.z = 0.20;
  const bowR = makeMesh(new THREE.BoxGeometry(0.056, 0.044, 0.014), matTieNavy, -0.040, 0.004, 0.001, ribbonGroup);
  bowR.rotation.z = -0.20;
  // Trailing navy + champagne accent tails
  const tailL = makeMesh(new THREE.BoxGeometry(0.034, 0.072, 0.012), matTieMain, 0.024, -0.044, -0.001, ribbonGroup);
  tailL.rotation.z = 0.28;
  const tailR = makeMesh(new THREE.BoxGeometry(0.034, 0.072, 0.012), matTieNavy, -0.024, -0.044, -0.001, ribbonGroup);
  tailR.rotation.z = -0.28;

  // --- Head & Stylized Hair (y: 1.32 -> 1.62 total height) ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.54, 0);
  upperGroup.add(headGroup);
  // Neck
  makeMesh(new THREE.CylinderGeometry(0.046, 0.052, 0.08, 12), matSkin, 0, 0.025, 0, headGroup);
  // Head (clean architectural sphere slightly oval)
  const headMesh = makeMesh(new THREE.SphereGeometry(0.108, 16, 14), matSkin, 0, 0.165, 0.006, headGroup);
  headMesh.scale.set(0.94, 1.06, 0.98);
  // Hair cap (base neat short style)
  const hairTop = makeMesh(new THREE.SphereGeometry(0.114, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), matHair, 0, 0.175, -0.004, headGroup);
  hairTop.scale.set(0.97, 1.05, 1.02);
  // Back hair layer (slightly longer bob when skirt style is selected)
  const hairBackShort = makeMesh(new THREE.BoxGeometry(0.19, 0.11, 0.095), matHair, 0, 0.14, -0.068, headGroup);
  const hairBackBob = makeMesh(new THREE.BoxGeometry(0.215, 0.21, 0.105), matHair, 0, 0.09, -0.068, headGroup);
  hairBackBob.visible = false;

  // --- Arms (Shoulder pivots at y = 0.49 in upperGroup => world y = 1.27) ---
  function buildArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.205, 0.48, 0);
    upperGroup.add(pivot);

    // Winter sleeve (gray blazer long sleeve + tailored shoulder cap + crisp white cuff hint)
    const winterSleeve = new THREE.Group();
    pivot.add(winterSleeve);
    makeMesh(new THREE.SphereGeometry(0.050, 10, 8), matJacket, 0, -0.01, 0, winterSleeve);
    makeMesh(new THREE.CylinderGeometry(0.048, 0.040, 0.46, 10), matJacket, 0, -0.235, 0, winterSleeve);
    makeMesh(new THREE.CylinderGeometry(0.041, 0.039, 0.025, 10), matShirt, 0, -0.47, 0, winterSleeve);

    // Summer sleeve (crisp white short sleeve + rounded shoulder cap + skin forearm)
    const summerSleeve = new THREE.Group();
    summerSleeve.visible = false;
    pivot.add(summerSleeve);
    makeMesh(new THREE.SphereGeometry(0.051, 10, 8), matShirt, 0, -0.01, 0, summerSleeve);
    makeMesh(new THREE.CylinderGeometry(0.050, 0.046, 0.19, 10), matShirt, 0, -0.10, 0, summerSleeve);
    makeMesh(new THREE.CylinderGeometry(0.036, 0.030, 0.28, 10), matSkin, 0, -0.33, 0, summerSleeve);

    // Hand
    makeMesh(new THREE.SphereGeometry(0.035, 10, 8), matSkin, 0, -0.50, 0.005, pivot);
    return { pivot, winterSleeve, summerSleeve };
  }
  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);

  // --- Skirt Mesh (Knee-length dark navy pleated skirt: y = 0.45..0.80) ---
  const skirtGroup = new THREE.Group();
  skirtGroup.position.set(0, 0.78, 0);
  skirtGroup.visible = false;
  bodyRig.add(skirtGroup);
  // Flared pleated skirt cone (16-sided faceted pleats + dark vertical pleat ribs)
  makeMesh(new THREE.CylinderGeometry(0.155, 0.235, 0.36, 16, 1, false), matBottom, 0, -0.17, 0, skirtGroup);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.35, 0.016), matPleat);
    rib.position.set(Math.sin(ang) * 0.196, -0.17, Math.cos(ang) * 0.196);
    rib.rotation.y = ang;
    rib.rotation.x = -0.21;
    rib.castShadow = true;
    skirtGroup.add(rib);
  }

  // --- Legs (Hip pivots at y = 0.78) ---
  function buildLeg(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.088, 0.78, 0);
    bodyRig.add(pivot);

    // Slacks leg (straight tailored navy trousers)
    const slacksLeg = new THREE.Group();
    pivot.add(slacksLeg);
    makeMesh(new THREE.CylinderGeometry(0.068, 0.056, 0.70, 10), matBottom, 0, -0.35, 0, slacksLeg);

    // Skirt leg (thigh/knee skin + navy high socks)
    const skirtLeg = new THREE.Group();
    skirtLeg.visible = false;
    pivot.add(skirtLeg);
    makeMesh(new THREE.CylinderGeometry(0.052, 0.044, 0.34, 10), matSkin, 0, -0.21, 0, skirtLeg);
    makeMesh(new THREE.CylinderGeometry(0.045, 0.038, 0.34, 10), matSocks, 0, -0.53, 0, skirtLeg);

    // Loafer shoe (sole at y = -0.78 => world y = 0.0)
    const shoe = makeMesh(new THREE.BoxGeometry(0.088, 0.072, 0.185), matShoes, 0, -0.744, 0.036, pivot);
    shoe.castShadow = true;
    return { pivot, slacksLeg, skirtLeg };
  }
  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  // Style switcher (Slacks/Skirt + Winter/Summer)
  const styleState = { bottoms: 'slacks', season: 'winter' };
  function applyStyle({ bottoms, season } = {}) {
    if (bottoms) styleState.bottoms = bottoms;
    if (season) styleState.season = season;
    const isSkirt = styleState.bottoms === 'skirt';
    const isWinter = styleState.season === 'winter';

    winterTorso.visible = isWinter;
    summerTorso.visible = !isWinter;
    leftArm.winterSleeve.visible = isWinter;
    leftArm.summerSleeve.visible = !isWinter;
    rightArm.winterSleeve.visible = isWinter;
    rightArm.summerSleeve.visible = !isWinter;

    tieGroup.visible = !isSkirt;
    ribbonGroup.visible = isSkirt;
    // Slightly pull tie/ribbon inward for summer shirt thickness
    const neckZ = isWinter ? 0.099 : 0.091;
    tieGroup.position.z = neckZ;
    ribbonGroup.position.z = neckZ + 0.003;

    skirtGroup.visible = isSkirt;
    leftLeg.slacksLeg.visible = !isSkirt;
    rightLeg.slacksLeg.visible = !isSkirt;
    leftLeg.skirtLeg.visible = isSkirt;
    rightLeg.skirtLeg.visible = isSkirt;

    hairBackShort.visible = !isSkirt;
    hairBackBob.visible = isSkirt;
  }

  // Smooth walking gait update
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
    const swing = Math.sin(walkPhase) * 0.56 * currentStride;
    const armSwing = Math.sin(walkPhase) * 0.44 * currentStride;
    const bob = Math.abs(Math.sin(walkPhase)) * 0.028 * currentStride;

    leftLeg.pivot.rotation.x = swing;
    rightLeg.pivot.rotation.x = -swing;
    leftArm.pivot.rotation.x = -armSwing;
    rightArm.pivot.rotation.x = armSwing;
    bodyRig.position.y = bob;
    upperGroup.rotation.y = Math.sin(walkPhase) * 0.06 * currentStride;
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
// 7. 歩行ゾーン判定＆滑らかな壁スライド補正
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
  // 1) Directly valid inside any zone
  let zHit = findZone(floor, nextX, nextZ);
  if (zHit) return { x: nextX, z: nextZ, zone: zHit };

  // 2) Try axis-aligned wall sliding (preserves smooth gliding along corridor walls & railings)
  const slideX = findZone(floor, nextX, curZ);
  const slideZ = findZone(floor, curX, nextZ);
  if (slideX && !slideZ) return { x: nextX, z: curZ, zone: slideX };
  if (slideZ && !slideX) return { x: curX, z: nextZ, zone: slideZ };

  // 3) Project onto nearest valid point across all zones on this floor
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
// 8. シネマティック新制服ウォークコントローラ（広報モード専用）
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
    this.viewMode = 'tps'; // 'tps' | 'fps'
    this.floor = 3;
    this.pos = new THREE.Vector3(26.8, 7.64, 13.55);
    this.avatarYaw = Math.PI * 0.56;
    this.camYaw = Math.PI * 0.56;
    this.camPitch = -0.08;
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

    // Input states (Keyboard + Mouse look + Touch split-screen)
    this.keys = new Set();
    this.mouseDragging = false;
    this.mouseLastX = 0;
    this.mouseLastY = 0;
    this.touchMoveId = null;
    this.touchMoveOrigin = { x: 0, y: 0 };
    this.touchMoveVec = { x: 0, y: 0 };
    this.touchLookId = null;
    this.touchLookLast = { x: 0, y: 0 };

    // DOM elements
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
    this.elBtnView = document.getElementById('walk-btn-view');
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

  _syncPopoverState() {
    const st = this.avatar.getStyle();
    if (!this.elPopover) return;
    this.elPopover.querySelectorAll('[data-walk-bottoms]').forEach((b) => {
      b.classList.toggle('active', b.dataset.walkBottoms === st.bottoms);
    });
    this.elPopover.querySelectorAll('[data-walk-season]').forEach((b) => {
      b.classList.toggle('active', b.dataset.walkSeason === st.season);
    });
    this.elPopover.querySelectorAll('[data-walk-floor]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.walkFloor) === this.floor);
    });
    if (this.elBtnView) {
      this.elBtnView.classList.toggle('is-fps', this.viewMode === 'fps');
      this.elBtnView.title = this.viewMode === 'tps' ? '生徒目線（FPS）に切替' : '新制服の後ろ姿（TPS）に切替';
      this.elBtnView.setAttribute('aria-label', this.elBtnView.title);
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
      this.elPopover.querySelectorAll('[data-walk-phase]').forEach((b) => {
        b.classList.toggle('active', b.dataset.walkPhase === phase);
      });
    }
  }

  _bindEvents() {
    if (this.elBtnView) {
      this.elBtnView.addEventListener('click', (e) => {
        e.stopPropagation();
        this._touchHudActivity();
        this.toggleViewMode();
      });
    }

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

      this.elPopover.querySelectorAll('[data-walk-floor]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const fl = Number(btn.dataset.walkFloor);
          this.jumpToFloor(fl);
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
      if (code === 'KeyV') {
        this.toggleViewMode();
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

    // Mouse look (desktop) & outside tap closes popover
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
      this._applyLookDelta(dx, dy, 0.0044);
    });

    window.addEventListener('mouseup', () => {
      this.mouseDragging = false;
    });

    // Split-screen Disappearing Touch Controls (Left half = floating joystick, Right half = look)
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
          this._applyLookDelta(dx, dy, 0.0052);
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

    // Close popover when clicking anywhere outside popover/hud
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
    this.camPitch = Math.max(-1.05, Math.min(1.18, this.camPitch - dy * sensitivity));
  }

  enter() {
    if (this.active) return;
    this.active = true;

    // Save current aerial camera & floor cutaway so we restore smoothly on exit
    this.savedBirdCam.copy(this.camera.position);
    this.savedBirdTarget.copy(this.controls.target);
    this.savedFloor = this.campus.getCurrentFloor();

    // Ensure full 3D campus buildings are visible while walking
    if (this.savedFloor !== 'all') {
      this.campus.setFloor('all');
    }

    // Spawn on 3F open corridor overlooking courtyard & observatory
    this.viewMode = 'tps';
    this.jumpToFloor(3);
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

    // Hand off camera & per-frame tick to walk controller
    this.campus.setExternalCameraControl(true);
    this.campus.setWalkFrameCallback((dt, now) => this._tick(dt, now));
    this.markShadowDirty();

    // Show subtle one-time control hint for 2.5s then fade completely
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

    // Hide all proximity signs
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

  toggleViewMode() {
    this.viewMode = this.viewMode === 'tps' ? 'fps' : 'tps';
    this.avatar.root.visible = this.viewMode === 'tps';
    if (this.viewMode === 'fps') {
      // Face camera forward cleanly in the avatar's current heading if needed
      this.camPitch = Math.max(-0.55, Math.min(0.85, this.camPitch));
    }
    this._syncPopoverState();
    this.markShadowDirty();
  }

  jumpToFloor(floorNum) {
    const sp = FLOOR_SPAWNS[floorNum] || FLOOR_SPAWNS[3];
    this.floor = sp.floor;
    const clamped = clampToFloorZones(this.floor, sp.x, sp.z, sp.x, sp.z);
    this.pos.set(clamped.x, clamped.zone ? clamped.zone.y : 7.64, clamped.z);
    this.avatarYaw = sp.yaw;
    this.camYaw = sp.yaw;
    this.camPitch = sp.pitch;
    this.currentCamDist = 2.45;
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

  // Compute safe TPS camera distance so camera never clips into classroom walls or overhead floor slabs
  _resolveTpsCamera(targetPos, desiredPos, activeZone) {
    const maxDist = 2.50;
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
      // Classroom wall on South side of 本館 North Open Corridor (Z >= wallSouth)
      if (typeof activeZone.wallSouth === 'number' && dz > 0.01) {
        clipPlane(targetPos.z, activeZone.wallSouth, dz, 0.24);
      }
      // Classroom wall on North side of 特別教室棟 South Open Corridor (Z <= wallNorth)
      if (typeof activeZone.wallNorth === 'number' && dz < -0.01) {
        clipPlane(targetPos.z, activeZone.wallNorth, dz, 0.24);
      }
      // Media Center West wall (X >= wallEast)
      if (typeof activeZone.wallEast === 'number' && dx > 0.01) {
        clipPlane(targetPos.x, activeZone.wallEast, dx, 0.24);
      }
      // Overhead floor slab above covered corridors
      if (typeof activeZone.ceilingY === 'number' && dy > 0.01) {
        clipPlane(targetPos.y, activeZone.ceilingY, dy, 0.22);
      }
      // Floor deck below so looking upward doesn't dip below floor slab
      if (dy < -0.01) {
        clipPlane(targetPos.y, activeZone.y + 0.28, dy, 0.08);
      }
    }

    // Connector 2F solid walls (X: 11.8..20.2) when walking on 2F
    if (this.floor === 2) {
      if (targetPos.x < 11.8 && dx > 0.01) clipPlane(targetPos.x, 11.75, dx, 0.22);
      if (targetPos.x > 20.2 && dx < -0.01) clipPlane(targetPos.x, 20.25, dx, 0.22);
    }

    // Smooth camera spring (pulls in immediately on collision, extends back gently)
    if (safeDist < this.currentCamDist) {
      this.currentCamDist += (safeDist - this.currentCamDist) * 0.45;
    } else {
      this.currentCamDist += (safeDist - this.currentCamDist) * 0.14;
    }
    return this._desiredCamPos.copy(targetPos).addScaledVector(this._rayDir, this.currentCamDist);
  }

  _tick(dt, now) {
    if (!this.active) return;

    // 1) Auto-dim the 3 corner HUD buttons after 3.5s idle (unless popover is open)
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
      // Forward direction in XZ from camera yaw: camera looks toward (-sin(yaw), -cos(yaw))
      this._fwdVec.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
      this._rightVec.set(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));

      const moveDirX = (this._fwdVec.x * inFwd + this._rightVec.x * inRight) / Math.max(inputMag, 0.001);
      const moveDirZ = (this._fwdVec.z * inFwd + this._rightVec.z * inRight) / Math.max(inputMag, 0.001);

      const walkSpeed = 3.25 * inputMag; // Natural brisk student corridor stroll (m/s)
      const nextX = this.pos.x + moveDirX * walkSpeed * dt;
      const nextZ = this.pos.z + moveDirZ * walkSpeed * dt;

      const clamped = clampToFloorZones(this.floor, this.pos.x, this.pos.z, nextX, nextZ);
      const actualMoved = Math.hypot(clamped.x - this.pos.x, clamped.z - this.pos.z);
      this.pos.x = clamped.x;
      this.pos.z = clamped.z;
      activeZone = clamped.zone;

      if (actualMoved > 0.0005) {
        speedRatio = Math.min(1, actualMoved / Math.max(0.001, 3.25 * dt));
        // Smoothly rotate avatar toward walking direction
        const targetYaw = Math.atan2(-moveDirX, -moveDirZ);
        let diff = targetYaw - this.avatarYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.avatarYaw += diff * Math.min(1, dt * 11.0);
      }
    }

    // Smooth vertical floor transition (e.g., 3F corridor 7.64m <-> rooftop walkway 7.71m)
    const targetY = activeZone ? activeZone.y : this.pos.y;
    this.pos.y += (targetY - this.pos.y) * Math.min(1, dt * 14.0);

    // 3) Update Avatar Position, Rotation, Gait, and Throttled Sun Shadow
    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.avatarYaw + Math.PI;
    this.avatar.updatePose(dt, speedRatio);

    if (this.viewMode === 'tps' && speedRatio > 0.02 && now - this._lastShadowTick > 65) {
      this._lastShadowTick = now;
      this.markShadowDirty();
    }

    // 4) Update TPS or FPS Camera
    const cosPitch = Math.cos(this.camPitch);
    const sinPitch = Math.sin(this.camPitch);
    const lookDirX = -Math.sin(this.camYaw) * cosPitch;
    const lookDirY = sinPitch;
    const lookDirZ = -Math.cos(this.camYaw) * cosPitch;

    if (this.viewMode === 'fps') {
      this.camera.position.set(this.pos.x, this.pos.y + UNIFORM_CONFIG.eyeHeight, this.pos.z);
      this._targetPos.set(
        this.camera.position.x + lookDirX * 10,
        this.camera.position.y + lookDirY * 10,
        this.camera.position.z + lookDirZ * 10
      );
      this.camera.lookAt(this._targetPos);
    } else {
      // TPS: target at avatar shoulder/head height (1.45m), camera behind & slightly elevated
      this._targetPos.set(this.pos.x, this.pos.y + 1.45, this.pos.z);
      const tpsPitch = Math.max(-0.58, Math.min(0.65, this.camPitch));
      const cP = Math.cos(tpsPitch);
      const sP = Math.sin(tpsPitch);
      // Camera sits behind look direction (+sin(yaw), -sin(pitch)+elev, +cos(yaw))
      this._desiredCamPos.set(
        this._targetPos.x + Math.sin(this.camYaw) * cP * 2.50,
        this._targetPos.y + (-sP + 0.16) * 2.50,
        this._targetPos.z + Math.cos(this.camYaw) * cP * 2.50
      );
      const safePos = this._resolveTpsCamera(this._targetPos, this._desiredCamPos, activeZone);
      this.camera.position.copy(safePos);
      this.camera.lookAt(this._targetPos);
    }

    // 5) Update Subtle Glowing Floor/Wing Portals
    this._updatePortals(now);

    // 6) Update Proximity Corridor Room Sign Plates (d <= 9m, same floor |Δy| <= 2.0m)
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
      const fade = smoothstep(8.5, 2.2, d);
      pm.ringMat.opacity = fade * 0.62 * pulse;
      pm.fillMat.opacity = fade * 0.24 * pulse;
      const sc = 0.92 + 0.10 * pulse;
      pm.grp.scale.set(sc, 1, sc);

      if (d < 2.0 && d < nearestDist) {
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
    const refY = this.pos.y + 1.45; // Player chest/eye vertical reference

    for (let i = 0; i < this.signNodes.length; i++) {
      const node = this.signNodes[i];
      const s = node.sign;

      // Hide other floors strictly (|Δy| > 2.0m or different floor)
      if (s.floor !== this.floor || Math.abs(s.y - refY) > 2.0) {
        if (node.visible) {
          node.visible = false;
          node.el.style.display = 'none';
        }
        continue;
      }

      const d = Math.hypot(this.pos.x - s.x, (refY - s.y) * 0.6, this.pos.z - s.z);
      if (d > 9.0) {
        if (node.visible) {
          node.visible = false;
          node.el.style.display = 'none';
        }
        continue;
      }

      // Project 3D anchor to screen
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

      // Distance-based smooth fade & scale
      let alpha = 0.95;
      let scale = 1.0;
      if (d > 4.5) {
        const f = smoothstep(9.0, 4.5, d);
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
