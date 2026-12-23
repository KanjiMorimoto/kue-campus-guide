/**
 * Kyoto Univ. of Education Senior High School — 3D Campus Scene Engine
 * Preserves the exact 1:1 true-meter 3D buildings, open corridors, courtyard crest,
 * asymmetric south rotary & diagonal roads, sports ground, floor cutaway, room search,
 * 3D route navigation, and distance measurement — enhanced with:
 * - Procedural Sky Dome & 3-phase time-of-day lighting/shadows (Morning / Afterschool / Evening)
 * - Evening Observatory Dome golden glow & pulsing starlight halo
 * - Architectural-viz leader-line building labels & interactive overlay pins
 * - AED MAP mode (?mode=aed): 3D AED location beacons (本館1F 事務室 / 体育館入口左外壁)
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  getCampusSunPosition,
  getCampusSunTimes,
  getTodayJstParts,
  SOLAR_MIN_START,
  SOLAR_MIN_END
} from './solar-engine.js';

export function createCampusMap({ container, labelsLayer, pinsLayer, compassDial, onSelectRoom, onTimeChange } = {}) {
    let renderRoomListHook = null;
    let updateFloorButtonsHook = null;

    // =========================================================================
    // 1. CONSTANTS, PALETTE & BUILDING CONFIG
    // =========================================================================
    const FLOOR_H = 3.6;
    const SLAB_H = 0.28;

    // Neutral sunlit base colors extracted from 7 Immersive View references (no pure #FFFFFF, no baked shadows)
    const COLORS = {
      mainWall: 0xcc9f6c,       // 本館 外壁（実写準拠の温かみのあるオーカー／キャメルベージュ）
      mainWallShade: 0xba8d5a,  // 本館 柱・梁・耐震ブレース（立体陰影が映えるオーカー）
      mainAccent: 0x3b3330,     // 本館 濃い焦げ茶色タイル壁①②（ダークブラウン）
      mainRoofEave: 0x9a958e,   // 本館 4F コンクリート色フラット屋根庇
      mainCanopyDark: 0x34383e, // 本館 右端1F上 濃グレー小庇
      specialWall: 0xe3e0d8,    // 特別教室棟 外壁（落ち着いたオフホワイト〜ライトグレー）
      specialTrim: 0xc8c2b4,    // 特別教室棟 縁・庇
      corridorWall: 0xd6a870,   // 外廊下奥の教室外壁（実物写真準拠の温かみのあるオーカー・ベージュ）
      corridorSlab: 0xe6dfd2,   // 外廊下の張り出し床スラブ・庇（ライトベージュ〜オフホワイト）
      corridorRail: 0xf0f3f6,   // 外廊下の白い縦格子手すり
      connectorWall: 0xc2986b,  // 連絡棟 外壁（実物写真準拠のオーカー・ベージュ系）
      mediaWall: 0xa67b66,      // メディアセンター 外壁（茶色系タイル）
      mediaAccent: 0x8f6653,    // メディアセンター 階段塔・濃茶アクセント
      mediaAtrium: 0xe4e2dc,    // メディアセンター 吹き抜け縁・パラペット
      roofGray: 0xd6dad8,       // 屋上防水シート（ニュートラルライトグレー）
      roofEdge: 0xb6bcb9,       // 屋上パラペット天端
      solarPanel: 0x26446e,     // 屋上太陽光パネル（濃紺ブルー）
      solarFrame: 0xcbd2d9,     // 太陽光パネル架台
      hvacUnit: 0xdce0e3,       // 屋上室外機・設備ブロック
      waterTankFrame: 0xd5be98, // 特別教室棟 高架水槽架台
      waterTankBody: 0xe6e9ec,  // 高架水槽タンク本体
      domeDrum: 0xd9c29e,       // 天文台ドーム下部円筒
      domeCap: 0xe8ecef,        // 天文台ドーム本体（オフホワイト）
      gymBlue: 0x8ecab7,        // 体育館 アーチ屋根（特徴的なミントグリーン系）
      gymBlueDark: 0x72b09c,    // 体育館 アーチ屋根リブ
      gymWall: 0xe2e0d8,        // 体育館 外壁（オフホワイト）
      dojoRoof: 0xcbd1d6,       // 格技室 寄棟屋根（ライトグレー）
      trainingRoof: 0x4b5563,   // トレーニングルーム 屋根（濃グレー）
      groundTurf: 0x2d8a5b,     // 運動場 人工芝（日向の鮮やかな芝グリーン）
      groundTurfAlt: 0x25774d,  // 運動場 人工芝 縞
      groundDirt: 0xcbb57d,     // 運動場 土グラウンド（日向の砂色）
      courtyardBlue: 0x2f63b8,  // 中庭 青コート（ロイヤルブルー）
      westRedCourt: 0xa84c56,   // 中庭西奥 赤系舗装エリア
      westApron: 0x434a52,      // 西側・連絡棟東側 濃グレーアスファルト舗装ヤード
      shedWall: 0xd2d8df,       // 部室・物置（ライトグレー鋼板）
      grass: 0x6f965d,          // 芝生・植栽帯
      grassLight: 0x82a86e,     // 明るい芝
      asphalt: 0x8c939b,        // 舗装道路
      asphaltLight: 0xa4abb2,   // 駐車場・明るい舗装
      courtyardTile: 0xd8d5cc,
      courtTan: 0xd3c08d,       // バレー・テニスコート土面
      water: 0x76b8d6,          // 池
      corridorFloor: 0xeceff2,  // 廊下床
      leaf1: 0x4d6e43,          // 樹木（落ち着いた濃緑）
      leaf2: 0x5f8250,          // 樹木（中緑）
      leaf3: 0x3f5e39,          // 樹木（深緑）
      trunk: 0x6b533e           // 樹幹
    };

    // Centralized Lighting & Shadow Configuration (tweakable in 1-2 lines)
    const LIGHTING = {
      skyBg: 0xdbeeff,
      exposure: 1.04,
      ambientColor: 0xf8fafc,
      ambientInt: 0.22,
      hemiSky: 0xfffef8,
      hemiGround: 0x8fa386,
      hemiInt: 0.68,
      sunColor: 0xfff7e8,
      sunInt: 1.42,
      sunPos: [-115, 160, 125],
      fillColor: 0xcfe2ff,
      fillInt: 0.34,
      fillPos: [135, 90, -110]
    };

    // Real-world orientation offset: campus axes are rotated ~15° clockwise from True North
    // (Scene -Z = NNE; True North is 15° counter-clockwise / left from -Z)
    const TRUE_NORTH_OFFSET_DEG = 15;
    const TRUE_NORTH_OFFSET_RAD = THREE.MathUtils.degToRad(TRUE_NORTH_OFFSET_DEG);
    const NORTH_COS = Math.cos(TRUE_NORTH_OFFSET_RAD);
    const NORTH_SIN = Math.sin(TRUE_NORTH_OFFSET_RAD);
    const SUN_ORBIT_DIST = 260;

    // Converts a True-Cardinal vector (east, up, south) into 3D scene coordinates (+15° CCW around +Y)
    function cardinalToScenePos(east, up, south, out) {
      return out.set(
        east * NORTH_COS + south * NORTH_SIN,
        up,
        -east * NORTH_SIN + south * NORTH_COS
      );
    }

    // Projects SunCalc true-cardinal sun vector into DirectionalLight & Sky Shader coordinates (aligned with 15° True North)
    function applySunCalcVector(sunPos, outLightPos, outSkyDir, targetPos = null) {
      const skyUp = Math.max(-0.08, sunPos.up);
      cardinalToScenePos(sunPos.east, skyUp, sunPos.south, outSkyDir).normalize();

      // Keep DirectionalLight cleanly above horizon during daylight for sharp shadows; lift softly at night for subtle rim light
      let lightUp;
      if (sunPos.up >= 0.085) {
        lightUp = sunPos.up;
      } else if (sunPos.up >= 0) {
        lightUp = 0.085; // Low golden-hour shadow elevation (~22m at 260m dist)
      } else {
        const nightT = Math.min(1, -sunPos.up / 0.25);
        lightUp = 0.12 + nightT * 0.14;
      }
      cardinalToScenePos(
        sunPos.east * SUN_ORBIT_DIST,
        lightUp * SUN_ORBIT_DIST,
        sunPos.south * SUN_ORBIT_DIST,
        outLightPos
      );
      if (targetPos) {
        outLightPos.add(targetPos);
      }
    }

    const CATEGORY_COLORS = {
      homeroom: 0xf6cf7c,   // 普通教室 (1-1..3-4)
      science: 0x7fd4b8,    // 理科・特別教室
      arts: 0xa8d672,       // 美術・音楽・書道・家庭科
      admin: 0x8ab8e6,      // 管理・職員室・会議室
      media: 0xf09aa5,      // メディア・図書・多目的
      study: 0x9cc7e8,      // 学習室・自習室・進路室
      common: 0xd8dee6,     // 玄関・ホール・昇降口・テラス
      service: 0xc2b8d9,    // トイレ・EV・倉庫・ロッカー
      campus: 0x6ea6dc      // 体育・屋外施設
    };

    const BLDG_NAMES = {
      main: '本館',
      special: '特別教室棟',
      connector: '連絡棟',
      media: 'メディアセンター',
      campus: '体育・屋外'
    };

    // =========================================================================
    // 2. COMPLETE ROOM & FACILITY DATA (Matching Blueprints & Prompt)
    // Coordinate System: North = -Z, South = +Z, East = +X, West = -X
    // =========================================================================
    const ROOM_DATA = [
      // ==================== 本館 1F ====================
      { id: 'm1-wc-w', bldg: 'main', floor: 1, name: 'トイレ(西)', x1: -31.8, x2: -29.2, z1: 10.2, z2: 15.6, cat: 'service', minor: true, desc: '本館1階西側の男女トイレ。' },
      { id: 'm1-janitor', bldg: 'main', floor: 1, name: '用務員室', x1: -31.8, x2: -29.2, z1: 15.6, z2: 18.8, cat: 'admin', desc: '本館1階西端の用務員室。' },
      { id: 'm1-principal', bldg: 'main', floor: 1, name: '校長室', x1: -29.2, x2: -26.4, z1: 10.2, z2: 18.8, cat: 'admin', desc: '本館1階西側の校長室。' },
      { id: 'm1-print', bldg: 'main', floor: 1, name: '印刷室', x1: -26.4, x2: -24.0, z1: 12.6, z2: 18.8, cat: 'admin', desc: '教材・配布物用の印刷室。' },
      { id: 'm1-office', bldg: 'main', floor: 1, name: '事務室', x1: -24.0, x2: -18.5, z1: 12.6, z2: 18.8, cat: 'admin', desc: '正面玄関西側の事務室・受付。' },
      { id: 'm1-entrance', bldg: 'main', floor: 1, name: '玄関', x1: -18.5, x2: -13.5, z1: 12.6, z2: 21.0, cat: 'common', desc: '本館南側の正面玄関。ロータリーに面しています。' },
      { id: 'm1-reception', bldg: 'main', floor: 1, name: '応接室', x1: -13.5, x2: -10.5, z1: 12.6, z2: 18.8, cat: 'admin', desc: '正面玄関東側の応接室。' },
      { id: 'm1-counsel', bldg: 'main', floor: 1, name: '相談室', x1: -10.5, x2: -7.5, z1: 12.6, z2: 18.8, cat: 'admin', desc: 'カウンセリング・面談用の相談室。' },
      { id: 'm1-nurse', bldg: 'main', floor: 1, name: '保健室', x1: -7.5, x2: -2.0, z1: 12.6, z2: 18.8, cat: 'admin', desc: '本館1階中央の保健室。' },
      { id: 'm1-wc-guest', bldg: 'main', floor: 1, name: '来客用トイレ', x1: -2.0, x2: 0.8, z1: 15.0, z2: 18.8, cat: 'service', minor: true, desc: '保健室横の来客用トイレ。' },
      { id: 'm1-locker-f', bldg: 'main', floor: 1, name: '女子ロッカー', x1: 0.8, x2: 5.4, z1: 10.6, z2: 18.8, cat: 'service', desc: '女子生徒用ロッカールーム。' },
      { id: 'm1-locker-m', bldg: 'main', floor: 1, name: '男子ロッカー', x1: 5.4, x2: 10.0, z1: 10.6, z2: 18.8, cat: 'service', desc: '男子生徒用ロッカールーム。' },
      { id: 'm1-wc-e', bldg: 'main', floor: 1, name: 'トイレ(1F東)', x1: 10.0, x2: 14.2, z1: 15.6, z2: 18.8, cat: 'service', minor: true, desc: '本館1階東側の男女トイレ。' },
      { id: 'm1-washitsu', bldg: 'main', floor: 1, name: '和室', x1: 14.2, x2: 19.8, z1: 10.2, z2: 18.8, cat: 'arts', desc: '本館1階東端の和室。庭園を望みます。' },

      // ==================== 連絡棟（生徒昇降口棟） 1F ====================
      { id: 'c1-shoe', bldg: 'connector', floor: 1, name: '生徒昇降口', x1: 11.2, x2: 15.2, z1: 4.0, z2: 9.8, cat: 'common', desc: '連絡棟1階の生徒昇降口。' },
      { id: 'c1-hall', bldg: 'connector', floor: 1, name: '玄関ホール', x1: 8.6, x2: 14.6, z1: -1.0, z2: 4.0, cat: 'common', desc: '中庭に面した連絡棟の玄関ホール。' },
      { id: 'c1-vending', bldg: 'connector', floor: 1, name: '自販機', x1: 11.2, x2: 13.1, z1: -5.4, z2: -1.0, cat: 'common', minor: true, desc: '購買部横の自動販売機コーナー。' },
      { id: 'c1-shop', bldg: 'connector', floor: 1, name: '購買部', x1: 13.1, x2: 15.3, z1: -5.4, z2: -1.0, cat: 'common', desc: 'パン・文具などを扱う購買部。' },
      { id: 'c1-storage', bldg: 'connector', floor: 1, name: '倉庫', x1: 11.2, x2: 15.3, z1: -7.8, z2: -5.4, cat: 'service', minor: true, desc: '連絡棟北端の倉庫。' },

      // ==================== 本館 2F ====================
      { id: 'm2-council', bldg: 'main', floor: 2, name: '生徒会室', x1: -25.8, x2: -22.8, z1: 12.6, z2: 18.8, cat: 'admin', desc: '本館2階西側の生徒会室。' },
      { id: 'm2-guidance', bldg: 'main', floor: 2, name: '生徒指導部室', x1: -22.8, x2: -19.5, z1: 12.6, z2: 18.8, cat: 'admin', desc: '生徒指導部室。' },
      { id: 'm2-broadcast', bldg: 'main', floor: 2, name: '放送室', x1: -19.5, x2: -15.5, z1: 15.2, z2: 18.8, cat: 'media', desc: '校内放送を行う放送室。' },
      { id: 'm2-31', bldg: 'main', floor: 2, name: '3-1', x1: -15.5, x2: -9.0, z1: 12.6, z2: 18.8, cat: 'homeroom', desc: '3年1組の普通教室。' },
      { id: 'm2-32', bldg: 'main', floor: 2, name: '3-2', x1: -9.0, x2: -2.5, z1: 12.6, z2: 18.8, cat: 'homeroom', desc: '3年2組の普通教室。' },
      { id: 'm2-wcf', bldg: 'main', floor: 2, name: '女子トイレ(2F)', x1: -2.5, x2: 0.8, z1: 15.2, z2: 18.8, cat: 'service', minor: true, desc: '本館2階中央の女子トイレ。' },
      { id: 'm2-33', bldg: 'main', floor: 2, name: '3-3', x1: 0.8, x2: 6.6, z1: 12.6, z2: 18.8, cat: 'homeroom', desc: '3年3組の普通教室。' },
      { id: 'm2-34', bldg: 'main', floor: 2, name: '3-4', x1: 6.6, x2: 12.2, z1: 12.6, z2: 18.8, cat: 'homeroom', desc: '3年4組の普通教室。' },
      { id: 'm2-wcm', bldg: 'main', floor: 2, name: '男子トイレ(2F)', x1: 12.2, x2: 15.0, z1: 15.2, z2: 18.8, cat: 'service', minor: true, desc: '本館2階東側の男子トイレ。' },
      { id: 'm2-study', bldg: 'main', floor: 2, name: '自習室', x1: 15.0, x2: 18.6, z1: 12.6, z2: 18.8, cat: 'study', desc: '本館2階東端の自習室。メディアセンター2F連絡通路に近接。' },

      // ==================== 連絡棟（東側接続棟） 2F・3F（屋上の渡り廊下） ====================
      { id: 'c2-indiv', bldg: 'connector', floor: 2, name: '個別学習室', x1: 12.0, x2: 15.4, z1: 4.5, z2: 9.7, cat: 'study', desc: '東側接続棟2階の個別学習室。' },
      { id: 'c2-meet3', bldg: 'connector', floor: 2, name: '会議室(3)', x1: 12.0, x2: 15.4, z1: 1.8, z2: 4.5, cat: 'admin', desc: '東側接続棟2階の会議室(3)。' },
      { id: 'c2-meet2', bldg: 'connector', floor: 2, name: '会議室(2)', x1: 12.0, x2: 15.4, z1: -0.9, z2: 1.8, cat: 'admin', desc: '東側接続棟2階の会議室(2)。' },
      { id: 'c2-meet1', bldg: 'connector', floor: 2, name: '会議室(1)', x1: 12.0, x2: 15.4, z1: -3.5, z2: -0.9, cat: 'admin', desc: '東側接続棟2階の会議室(1)。' },
      { id: 'c2-archive', bldg: 'connector', floor: 2, name: '資料室(2F)', x1: 12.0, x2: 15.4, z1: -5.8, z2: -3.5, cat: 'admin', desc: '東側接続棟2階の資料室。' },
      { id: 'c2-rest', bldg: 'connector', floor: 2, name: '女性休養室', x1: 12.0, x2: 15.4, z1: -7.9, z2: -5.8, cat: 'admin', desc: '東側接続棟2階北端の女性休養室。' },
      { id: 'w2-walkway', bldg: 'connector', floor: 2, name: '西側渡り廊下(2F)', shortName: '西渡り廊下', x1: -23.8, x2: -21.6, z1: -7.8, z2: 9.8, cat: 'common', isOpen: true, desc: '1階ピロティの上（2階レベル）にある西側の渡り廊下。本館2階と特別教室棟2階を結びます。' },
      { id: 'c3-walkway', bldg: 'connector', floor: 3, name: '屋上の渡り廊下', shortName: '屋上渡り廊下', x1: 11.4, x2: 15.0, z1: -7.8, z2: 9.8, cat: 'common', isOpen: true, desc: '連絡棟の屋上（3階レベル）にある渡り廊下。本館3階と特別教室棟3階を直接結びます。' },

      // ==================== 本館 3F ====================
      { id: 'm3-prep-soc', bldg: 'main', floor: 3, name: '社会科準備室', shortName: '社会準備', x1: -25.8, x2: -23.5, z1: 12.6, z2: 18.8, cat: 'admin', desc: '本館3階西側の準備室（社会）。' },
      { id: 'm3-prep-eng', bldg: 'main', floor: 3, name: '英語科準備室', shortName: '英語準備', x1: -23.5, x2: -21.2, z1: 12.6, z2: 18.8, cat: 'admin', desc: '本館3階西側の準備室（英語）。' },
      { id: 'm3-prep-jpn', bldg: 'main', floor: 3, name: '国語科準備室', shortName: '国語準備', x1: -21.2, x2: -18.8, z1: 12.6, z2: 18.8, cat: 'admin', desc: '本館3階西側の準備室（国語）。' },
      { id: 'm3-archive', bldg: 'main', floor: 3, name: '資料室(3F)', shortName: '資料室', x1: -18.8, x2: -15.5, z1: 15.2, z2: 18.8, cat: 'study', desc: '本館3階の資料室。' },
      { id: 'm3-21', bldg: 'main', floor: 3, name: '2-1', x1: -15.5, x2: -9.0, z1: 12.6, z2: 18.8, cat: 'homeroom', desc: '2年1組の普通教室。' },
      { id: 'm3-22', bldg: 'main', floor: 3, name: '2-2', x1: -9.0, x2: -2.5, z1: 12.6, z2: 18.8, cat: 'homeroom', desc: '2年2組の普通教室。' },
      { id: 'm3-wcm', bldg: 'main', floor: 3, name: '男子トイレ(3F)', x1: -2.5, x2: 0.8, z1: 15.2, z2: 18.8, cat: 'service', minor: true, desc: '本館3階中央の男子トイレ。' },
      { id: 'm3-23', bldg: 'main', floor: 3, name: '2-3', x1: 0.8, x2: 6.6, z1: 12.6, z2: 18.8, cat: 'homeroom', desc: '2年3組の普通教室。' },
      { id: 'm3-24', bldg: 'main', floor: 3, name: '2-4', x1: 6.6, x2: 12.2, z1: 12.6, z2: 18.8, cat: 'homeroom', desc: '2年4組の普通教室。' },
      { id: 'm3-wcf', bldg: 'main', floor: 3, name: '女子トイレ(3F)', x1: 12.2, x2: 15.0, z1: 15.2, z2: 18.8, cat: 'service', minor: true, desc: '本館3階東側の女子トイレ。' },
      { id: 'm3-study', bldg: 'main', floor: 3, name: '学習室(3F)', x1: 15.0, x2: 18.6, z1: 12.6, z2: 18.8, cat: 'study', desc: '本館3階東端の学習室。メディアセンター3F連絡通路に近接。' },

      // ==================== 本館 4F ====================
      { id: 'm4-geo', bldg: 'main', floor: 4, name: '地理教室', x1: -25.8, x2: -18.8, z1: 12.6, z2: 18.8, cat: 'science', desc: '本館4階西側の地理教室。' },
      { id: 'm4-geoprep', bldg: 'main', floor: 4, name: '地理準備室', shortName: '地理準備', x1: -18.8, x2: -15.5, z1: 15.2, z2: 18.8, cat: 'science', desc: '地理教室横の地理準備室。' },
      { id: 'm4-11', bldg: 'main', floor: 4, name: '1-1', x1: -15.5, x2: -9.0, z1: 12.6, z2: 18.8, cat: 'homeroom', desc: '1年1組の普通教室。' },
      { id: 'm4-12', bldg: 'main', floor: 4, name: '1-2', x1: -9.0, x2: -2.5, z1: 12.6, z2: 18.8, cat: 'homeroom', desc: '1年2組の普通教室。' },
      { id: 'm4-wcf', bldg: 'main', floor: 4, name: '女子トイレ(4F)', x1: -2.5, x2: 0.8, z1: 15.2, z2: 18.8, cat: 'service', minor: true, desc: '本館4階中央の女子トイレ。' },
      { id: 'm4-13', bldg: 'main', floor: 4, name: '1-3', x1: 0.8, x2: 6.6, z1: 12.6, z2: 18.8, cat: 'homeroom', desc: '1年3組の普通教室。' },
      { id: 'm4-14', bldg: 'main', floor: 4, name: '1-4', x1: 6.6, x2: 12.2, z1: 12.6, z2: 18.8, cat: 'homeroom', desc: '1年4組の普通教室。' },
      { id: 'm4-wcm', bldg: 'main', floor: 4, name: '男子トイレ(4F)', x1: 12.2, x2: 15.0, z1: 15.2, z2: 18.8, cat: 'service', minor: true, desc: '本館4階東側の男子トイレ。' },
      { id: 'm4-study', bldg: 'main', floor: 4, name: '学習室(4F)', x1: 15.0, x2: 19.8, z1: 12.6, z2: 18.8, cat: 'study', desc: '本館4階東端の学習室。' },

      // ==================== 特別教室棟 1F ====================
      { id: 's1-homeprep', bldg: 'special', floor: 1, name: '家庭科準備室', shortName: '家庭準備', x1: -23.8, x2: -19.2, z1: -16.8, z2: -13.4, cat: 'arts', desc: '特別教室棟1階西側の家庭科準備室。' },
      { id: 's1-home', bldg: 'special', floor: 1, name: '家庭科教室', x1: -19.2, x2: -8.2, z1: -16.8, z2: -10.6, cat: 'arts', desc: '調理・被服実習などを行う家庭科教室。' },
      { id: 's1-chemprep', bldg: 'special', floor: 1, name: '化学準備室', shortName: '化学準備', x1: -8.2, x2: -4.4, z1: -16.8, z2: -10.6, cat: 'science', desc: '化学実験用の薬品・器具を備えた化学準備室。' },
      { id: 's1-chem', bldg: 'special', floor: 1, name: '化学教室', x1: -4.4, x2: 5.8, z1: -16.8, z2: -10.6, cat: 'science', desc: '特別教室棟1階中央の化学教室。' },
      { id: 's1-wcm', bldg: 'special', floor: 1, name: '男子トイレ(特1F)', x1: 5.8, x2: 9.8, z1: -16.8, z2: -13.4, cat: 'service', minor: true, desc: '特別教室棟1階の男子トイレ。' },
      { id: 's1-art', bldg: 'special', floor: 1, name: '美術教室', x1: 9.8, x2: 16.6, z1: -16.8, z2: -10.6, cat: 'arts', desc: '絵画・工芸制作を行う美術教室。' },
      { id: 's1-artprep', bldg: 'special', floor: 1, name: '美術準備室', shortName: '美術準備', x1: 16.6, x2: 19.8, z1: -16.8, z2: -10.6, cat: 'arts', desc: '特別教室棟1階東端の美術準備室。' },

      // ==================== 特別教室棟 2F ====================
      { id: 's2-staff', bldg: 'special', floor: 2, name: '職員室', x1: -19.2, x2: -12.0, z1: -16.8, z2: -10.6, cat: 'admin', desc: '特別教室棟2階西側の職員室。' },
      { id: 's2-career', bldg: 'special', floor: 2, name: '進路室', x1: -12.0, x2: -8.2, z1: -16.8, z2: -10.6, cat: 'study', desc: '大学案内・赤本などが揃う進路室。' },
      { id: 's2-bioprep', bldg: 'special', floor: 2, name: '生物準備室', shortName: '生物準備', x1: -8.2, x2: -4.4, z1: -16.8, z2: -10.6, cat: 'science', desc: '生物標本・顕微鏡等を備える生物準備室。' },
      { id: 's2-bio', bldg: 'special', floor: 2, name: '生物教室', x1: -4.4, x2: 5.8, z1: -16.8, z2: -10.6, cat: 'science', desc: '特別教室棟2階中央の生物教室。' },
      { id: 's2-wcf', bldg: 'special', floor: 2, name: '女子トイレ(特2F)', x1: 5.8, x2: 9.8, z1: -16.8, z2: -13.4, cat: 'service', minor: true, desc: '特別教室棟2階の女子トイレ。' },
      { id: 's2-callig', bldg: 'special', floor: 2, name: '書道教室', x1: 9.8, x2: 14.2, z1: -16.8, z2: -10.6, cat: 'arts', desc: '特別教室棟2階東側の書道教室。' },
      { id: 's2-socprep', bldg: 'special', floor: 2, name: '社会科/書道準備室', shortName: '社会/書道', x1: 14.2, x2: 16.8, z1: -16.8, z2: -10.6, cat: 'arts', desc: '社会科資料室・書道準備室。' },
      { id: 's2-civics', bldg: 'special', floor: 2, name: '公民科準備室', shortName: '公民準備', x1: 16.8, x2: 19.8, z1: -16.8, z2: -10.6, cat: 'admin', desc: '特別教室棟2階東端の公民科準備室。' },

      // ==================== 特別教室棟 3F ====================
      { id: 's3-earthprep', bldg: 'special', floor: 3, name: '地学準備室', shortName: '地学準備', x1: -23.8, x2: -19.2, z1: -16.8, z2: -13.4, cat: 'science', desc: '屋上天文台直下の地学準備室。' },
      { id: 's3-earth', bldg: 'special', floor: 3, name: '地学教室', x1: -19.2, x2: -8.2, z1: -16.8, z2: -10.6, cat: 'science', desc: '特別教室棟3階西側の地学教室。' },
      { id: 's3-physprep', bldg: 'special', floor: 3, name: '物理準備室', shortName: '物理準備', x1: -8.2, x2: -4.4, z1: -16.8, z2: -10.6, cat: 'science', desc: '物理実験機器を備える物理準備室。' },
      { id: 's3-physlab', bldg: 'special', floor: 3, name: '物理実験室', x1: -4.4, x2: 2.2, z1: -16.8, z2: -10.6, cat: 'science', desc: '実験台を備えた物理実験室。' },
      { id: 's3-physlec', bldg: 'special', floor: 3, name: '物理講義室', x1: 2.2, x2: 5.8, z1: -16.8, z2: -10.6, cat: 'science', desc: '物理実験室に隣接する物理講義室。' },
      { id: 's3-wcm', bldg: 'special', floor: 3, name: '男子トイレ(特3F)', x1: 5.8, x2: 9.8, z1: -16.8, z2: -13.4, cat: 'service', minor: true, desc: '特別教室棟3階の男子トイレ。' },
      { id: 's3-music', bldg: 'special', floor: 3, name: '音楽教室', x1: 9.8, x2: 16.6, z1: -16.8, z2: -10.6, cat: 'arts', desc: '特別教室棟3階東側の音楽教室。' },
      { id: 's3-musicprep', bldg: 'special', floor: 3, name: '音楽準備室', shortName: '音楽準備', x1: 16.6, x2: 19.8, z1: -16.8, z2: -10.6, cat: 'arts', desc: '特別教室棟3階東端の音楽準備室。' },

      // ==================== メディアセンター 1F（平面図準拠） ====================
      { id: 'mc1-storage', bldg: 'media', floor: 1, name: '倉庫(MC)', x1: 23.3, x2: 25.0, z1: 1.8, z2: 4.4, cat: 'service', minor: true, desc: 'メディアセンター西側の倉庫。' },
      { id: 'mc1-exhibit', bldg: 'media', floor: 1, name: '展示ホール', x1: 25.2, x2: 30.3, z1: 1.7, z2: 13.4, cat: 'media', desc: '生徒作品や資料を展示する展示ホール。' },
      { id: 'mc1-tea', bldg: 'media', floor: 1, name: '湯茶室', x1: 23.3, x2: 25.0, z1: 13.7, z2: 16.7, cat: 'service', minor: true, desc: '展示ホール南西側の湯茶室。' },
      { id: 'mc1-court', bldg: 'media', floor: 1, name: '中庭(MC)', x1: 30.6, x2: 35.4, z1: 4.7, z2: 13.3, cat: 'common', isOpen: true, desc: '吹き抜け底部にあたる光あふれる中庭。' },
      { id: 'mc1-hall', bldg: 'media', floor: 1, name: '多目的ホール', x1: 30.6, x2: 43.8, z1: -3.8, z2: 4.4, cat: 'media', desc: '講演会・発表会などに使われる大型多目的ホール。出入口は南側（中庭の東隣）です。' },
      { id: 'mc1-speaker', bldg: 'media', floor: 1, name: '講師控室', x1: 38.6, x2: 43.8, z1: 4.6, z2: 8.2, cat: 'admin', desc: '多目的ホール南東側の講師控室。' },
      { id: 'mc1-elec', bldg: 'media', floor: 1, name: '電気室', x1: 38.6, x2: 43.8, z1: 8.2, z2: 13.2, cat: 'service', desc: 'メディアセンター1階東側の電気室。' },
      { id: 'mc1-ev', bldg: 'media', floor: 1, name: 'EV(1F)', x1: 38.6, x2: 40.6, z1: 13.5, z2: 16.5, cat: 'service', minor: true, desc: 'メディアセンターのエレベーター（1F・通常来校者利用不可）。' },
      { id: 'mc1-wcf', bldg: 'media', floor: 1, name: '女子トイレ(MC1F)', x1: 40.6, x2: 43.8, z1: 13.5, z2: 16.5, cat: 'service', minor: true, desc: 'メディアセンター1階の女子トイレ。' },
      { id: 'mc1-ent', bldg: 'media', floor: 1, name: '玄関(MC)', x1: 30.6, x2: 34.7, z1: 18.6, z2: 22.0, cat: 'common', desc: 'メディアセンター南側の玄関。東隣に2F・3Fへの南階段があります。' },
      { id: 'mc1-wcm', bldg: 'media', floor: 1, name: '男子トイレ(MC1F)', x1: 38.3, x2: 40.7, z1: 18.6, z2: 21.9, cat: 'service', minor: true, desc: 'メディアセンター1階の男子トイレ。' },
      { id: 'mc1-wcbf', bldg: 'media', floor: 1, name: 'バリアフリートイレ', x1: 40.7, x2: 43.1, z1: 18.6, z2: 21.9, cat: 'service', minor: true, desc: '多目的バリアフリートイレ。' },

      // ==================== メディアセンター 2F（平面図準拠） ====================
      { id: 'mc2-terrace', bldg: 'media', floor: 2, name: 'テラス(2F)', x1: 30.6, x2: 43.8, z1: -3.8, z2: -1.1, cat: 'common', isOpen: true, desc: '図書室北側（1F多目的ホール屋上）の開放的な屋外テラス。' },
      { id: 'mc2-library', bldg: 'media', floor: 2, name: '授業研究室（図書室）', shortName: '図書室', x1: 25.2, x2: 43.8, z1: -0.9, z2: 4.4, cat: 'media', desc: '豊富な蔵書と学習スペースを備えた図書室・授業研究室。' },
      { id: 'mc2-stacks', bldg: 'media', floor: 2, name: '書庫', x1: 25.2, x2: 30.3, z1: 4.6, z2: 13.4, cat: 'media', desc: '図書室南西側の書庫スペース（図書室側から入室）。' },
      { id: 'mc2-atrium', bldg: 'media', floor: 2, name: '吹き抜け(2F)', x1: 30.6, x2: 35.4, z1: 4.7, z2: 13.3, cat: 'common', isVoid: true, desc: '1階中庭から屋上まで貫く開放的な吹き抜け。' },
      { id: 'mc2-research', bldg: 'media', floor: 2, name: '研究部', x1: 39.6, x2: 43.8, z1: 4.6, z2: 11.0, cat: 'admin', desc: '教育研究を行う研究部。' },
      { id: 'mc2-edit', bldg: 'media', floor: 2, name: '教材編集室', x1: 40.6, x2: 43.8, z1: 11.2, z2: 18.2, cat: 'admin', desc: '教材制作・編集を行う教材編集室。' },
      { id: 'mc2-ev', bldg: 'media', floor: 2, name: 'EV(2F)', x1: 38.6, x2: 40.6, z1: 12.6, z2: 17.4, cat: 'service', minor: true, desc: 'エレベーター（2F）。' },
      { id: 'mc2-wc', bldg: 'media', floor: 2, name: 'トイレ(MC2F)', x1: 38.3, x2: 43.1, z1: 18.6, z2: 21.9, cat: 'service', minor: true, desc: 'メディアセンター2階の男女トイレ。' },

      // ==================== メディアセンター 3F（平面図準拠） ====================
      { id: 'mc3-pc', bldg: 'media', floor: 3, name: 'コンピュータ教室', shortName: 'PC教室', x1: 25.2, x2: 30.3, z1: -0.8, z2: 9.8, cat: 'science', desc: '情報授業や探究活動に使うコンピュータ教室。3Fホールから入室。' },
      { id: 'mc3-ll', bldg: 'media', floor: 3, name: 'LL視聴覚/情報科準備室', shortName: 'LL/情報準備', x1: 25.2, x2: 30.3, z1: 10.0, z2: 13.6, cat: 'science', desc: 'LL視聴覚・情報科の準備室（コンピュータ教室の南隣）。' },
      { id: 'mc3-roof', bldg: 'media', floor: 3, name: '屋上テラス', x1: 30.6, x2: 37.0, z1: -0.8, z2: 4.4, cat: 'common', isOpen: true, desc: '吹き抜け北側〜東側に広がる開放的な3階屋上テラス。' },
      { id: 'mc3-atrium', bldg: 'media', floor: 3, name: '吹き抜け(3F)', x1: 30.6, x2: 35.4, z1: 4.7, z2: 13.3, cat: 'common', isVoid: true, desc: '最上階まで光を取り込む吹き抜け空間。' },
      { id: 'mc3-hall', bldg: 'media', floor: 3, name: 'ホール(3F)', x1: 29.8, x2: 38.4, z1: 14.0, z2: 18.2, cat: 'common', desc: '南階段・本館3階連絡通路・PC教室・MPルームを結ぶ3階ホール。' },
      { id: 'mc3-mp', bldg: 'media', floor: 3, name: 'MPルーム', x1: 37.4, x2: 43.8, z1: -0.8, z2: 10.8, cat: 'media', desc: 'マルチパーパス（MP）ルーム。3Fホール東側から入室。' },
      { id: 'mc3-math', bldg: 'media', floor: 3, name: '数学科準備室', shortName: '数学準備', x1: 40.6, x2: 43.8, z1: 11.0, z2: 18.2, cat: 'admin', desc: 'メディアセンター3階南東の数学科準備室。' },
      { id: 'mc3-ev', bldg: 'media', floor: 3, name: 'EV(3F)', x1: 38.6, x2: 40.6, z1: 12.6, z2: 17.4, cat: 'service', minor: true, desc: 'エレベーター（3F）。' },
      { id: 'mc3-wc', bldg: 'media', floor: 3, name: 'トイレ(MC3F)', x1: 38.3, x2: 43.1, z1: 18.6, z2: 21.9, cat: 'service', minor: true, desc: 'メディアセンター3階の男女トイレ。' },

      // ==================== 体育施設・屋外エリア（実寸1:1・Googleマップ20m縮尺基準） ====================
      { id: 'ext-gym', bldg: 'campus', floor: 'all', name: '体育館', x1: -0.8, x2: 26.8, z1: -108.4, z2: -73.4, yFocus: 7, cat: 'campus', desc: '青いアーチ屋根（かまぼこ型）が特徴の体育館（約27.6m × 35.0m）。' },
      { id: 'ext-volley', bldg: 'campus', floor: 'all', name: 'バレーコート', x1: -3.0, x2: 34.0, z1: -71.0, z2: -36.0, yFocus: 1, cat: 'campus', desc: '特別教室棟の北側に並ぶ3面の屋外バレーボールコート（約37m × 35m）。' },
      { id: 'ext-tennis', bldg: 'campus', floor: 'all', name: 'テニスコート', x1: 31.5, x2: 60.0, z1: -108.0, z2: -75.0, yFocus: 1, cat: 'campus', desc: '体育館東側の2面のテニスコート（約28.5m × 33.0m）。' },
      { id: 'ext-training', bldg: 'campus', floor: 'all', name: 'トレーニングルーム', x1: 38.0, x2: 54.5, z1: -67.5, z2: -58.0, yFocus: 2.5, cat: 'campus', desc: 'テニスコート南側のトレーニングルーム。' },
      { id: 'ext-dojo', bldg: 'campus', floor: 'all', name: '格技室', x1: 38.0, x2: 54.5, z1: -54.5, z2: -39.0, yFocus: 3, cat: 'campus', desc: '柔道・剣道などを行う寄棟屋根の格技室。' },
      { id: 'ext-ground', bldg: 'campus', floor: 'all', name: '運動場（グラウンド）', x1: -201.0, x2: -67.0, z1: -26.0, z2: 81.0, yFocus: 1, cat: 'campus', desc: '校舎西側に広がる広大な運動場（約134m × 107m：人工芝78m×107m・サッカー場69m×98m／土56m×107m）。' },
      { id: 'ext-dome', bldg: 'campus', floor: 'all', name: '天体観測ドーム（天文台）', x1: -25.8, x2: -18.6, z1: -24.0, z2: -17.0, yFocus: 12.5, cat: 'science', desc: '特別教室棟の屋上（西側ペントハウス東隣）にある天体観測ドーム。' },
      { id: 'ext-courtyard', bldg: 'campus', floor: 'all', name: '中庭（ロの字中庭）', x1: -33.6, x2: 12.0, z1: -15.0, z2: 14.5, yFocus: 1, cat: 'campus', desc: '本館・特別教室棟・連絡棟に囲まれた全面青いコートの中庭（約45.6m × 29.5m）。' },
      { id: 'ext-garden', bldg: 'campus', floor: 'all', name: '庭園・常香庵', shortName: '常香庵', x1: -10.0, x2: 28.0, z1: 28.0, z2: 45.0, yFocus: 1.5, cat: 'campus', desc: '本館南東側の池と木々のある庭園、および茶庭・数寄屋門「常香庵（じょうこうあん）」。' },
      { id: 'ext-rotary', bldg: 'campus', floor: 'all', name: '正門・ロータリー', x1: -44.0, x2: -17.0, z1: 29.0, z2: 78.0, yFocus: 1, cat: 'campus', desc: '本館正面の車寄せロータリーと正門。' }
    ];

    // Exact 1:1 true-meter coordinate mappers calibrated to Google Maps 20m scale bar (64.0 px = 20.0 m)
    const MX = (x) => -46.5 + (x + 26.0) * (74.0 / 46.0);  // 本館: 4F 74.0m (X: -46.5..27.5; 1-2F west -56.2..-46.5)
    const MZ = (z) =>  14.5 + (z - 10.0) * (11.0 / 9.0);   // 本館: 奥行 11.0m (Z: 14.5..25.5)
    const SX = (x) => -38.0 + (x + 24.0) * (72.5 / 44.0);  // 特別教室棟: 72.5m (X: -38.0..34.5)
    const SZ = (z) => -26.0 + (z + 17.0) * (11.0 / 9.0);   // 特別教室棟: 奥行 11.0m (Z: -26.0..-15.0)
    const CX = (x) =>  12.0 + (x - 10.8) * (8.0 / 4.8);    // 連絡棟: 幅 8.0m (X: 12.0..20.0)
    const CZ = (z) => -15.0 + (z + 8.0)  * (29.5 / 18.0);  // 中庭・連絡棟・西渡り廊下: 南北 29.5m (Z: -15.0..14.5)
    const WX = (x) => -37.2 + (x + 24.0) * (3.6 / 2.6);    // 西側渡り廊下: 幅 3.6m (X: -37.2..-33.6)
    const MCX = (x) => 36.0 + (x - 25.0) * (27.5 / 19.0);  // メディアC: 27.5m (X: 36.0..63.5)
    const MCZ = (z) => -4.5 + (z + 4.0)  * (26.5 / 26.4);  // メディアC: 26.5m (Z: -4.5..22.0)

    // Convert indoor ROOM_DATA coordinates into true 1:1 meters
    ROOM_DATA.forEach((r) => {
      if (r.bldg === 'main') {
        r.x1 = MX(r.x1); r.x2 = MX(r.x2); r.z1 = MZ(r.z1); r.z2 = MZ(r.z2);
      } else if (r.bldg === 'special') {
        r.x1 = SX(r.x1); r.x2 = SX(r.x2); r.z1 = SZ(r.z1); r.z2 = SZ(r.z2);
      } else if (r.bldg === 'connector') {
        const fx = r.id === 'w2-walkway' ? WX : CX;
        r.x1 = fx(r.x1); r.x2 = fx(r.x2); r.z1 = CZ(r.z1); r.z2 = CZ(r.z2);
      } else if (r.bldg === 'media') {
        r.x1 = MCX(r.x1); r.x2 = MCX(r.x2); r.z1 = MCZ(r.z1); r.z2 = MCZ(r.z2);
      }
    });

    // Building-level labels shown in "全体表示" mode (true 1:1 meter coordinates)
    const BUILDING_LABELS = [
      { id: 'bldg-main', name: '本館 (4F)', pos: new THREE.Vector3(-10, 17.5, 22.0), color: '#d99573', focusFloor: 'all', target: [-10, 6, 20], cam: [-55, 48, 92] },
      { id: 'bldg-special', name: '特別教室棟 (3F)', pos: new THREE.Vector3(-2, 14.5, -18.5), color: '#d7c9ab', focusFloor: 'all', target: [-2, 5, -20], cam: [-46, 46, 46] },
      { id: 'bldg-media', name: 'メディアセンター (3F)', pos: new THREE.Vector3(49.5, 15.0, 9.0), color: '#d9757e', focusFloor: 'all', target: [49, 5, 9], cam: [96, 44, 62] },
      { id: 'bldg-connector', name: '連絡棟 (生徒昇降口)', pos: new THREE.Vector3(16.0, 9.6, 0.0), color: '#c8a982', focusFloor: 1, target: [16, 3, 0], cam: [42, 34, 40] },
      { id: 'bldg-gym', name: '体育館', pos: new THREE.Vector3(13.0, 15.5, -91.0), color: '#5683c4', focusFloor: 'all', target: [13, 4, -91], cam: [-36, 48, -32] },
      { id: 'bldg-volley', name: 'バレーコート', pos: new THREE.Vector3(15.5, 2.5, -53.5), color: '#d6b582', focusFloor: 'all', target: [15, 1, -53], cam: [-24, 42, -6] },
      { id: 'bldg-tennis', name: 'テニスコート', pos: new THREE.Vector3(45.8, 3.0, -91.5), color: '#6ea86d', focusFloor: 'all', target: [46, 1, -91], cam: [88, 42, -40] },
      { id: 'bldg-dojo', name: '格技室・トレ室', pos: new THREE.Vector3(46.2, 7.6, -50.0), color: '#c5a888', focusFloor: 'all', target: [46, 2, -52], cam: [86, 36, -12] },
      { id: 'bldg-ground', name: '運動場 (134×107m)', pos: new THREE.Vector3(-134, 3.0, 27.5), color: '#33765f', focusFloor: 'all', target: [-134, 0, 27.5], cam: [-168, 118, 148] },
      { id: 'bldg-dome', name: '天文台', pos: new THREE.Vector3(-22.2, 16.0, -20.5), color: '#64748b', focusFloor: 'all', target: [-22.2, 11, -20.5], cam: [-46, 32, 12] }
    ];



    const scene = new THREE.Scene();
    scene.background = new THREE.Color(LIGHTING.skyBg);
    scene.fog = new THREE.Fog(LIGHTING.skyBg, 380, 960);

    const initW = Math.max(1, container.clientWidth || window.innerWidth);
    const initH = Math.max(1, container.clientHeight || window.innerHeight);
    const camera = new THREE.PerspectiveCamera(42, initW / initH, 1.0, 1500);
    // Offset slightly right (+X) in target so the true-scale campus sits centered left of the search panel
    const DEFAULT_BIRD_TARGET = [-46, 4, 8];
    const DEFAULT_BIRD_CAM = [-176, 142, 206];
    camera.position.set(...DEFAULT_BIRD_CAM);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(initW, initH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = LIGHTING.exposure;
    container.appendChild(renderer.domElement);

    const markShadowDirty = () => { renderer.shadowMap.needsUpdate = true; };

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.15;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 1.15;
    controls.panSpeed = 0.78;
    controls.screenSpacePanning = false;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 8.0;
    controls.maxDistance = 680;
    controls.target.set(...DEFAULT_BIRD_TARGET);
    controls.update();

    // Strictly 2 lights total in scene: 1 HemisphereLight + 1 Solar DirectionalLight (zero PointLight/SpotLight/fillLight)
    const hemiLight = new THREE.HemisphereLight(
      LIGHTING.hemiSky,
      LIGHTING.hemiGround,
      LIGHTING.hemiInt + LIGHTING.ambientInt * 0.72 + LIGHTING.fillInt * 0.35
    );
    hemiLight.position.set(0, 180, 0);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(LIGHTING.sunColor, LIGHTING.sunInt);
    sunLight.target.position.set(-58, 0, -10);
    scene.add(sunLight.target);
    sunLight.position.set(...LIGHTING.sunPos).add(sunLight.target.position);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 40;
    sunLight.shadow.camera.far = 480;
    const d = 175;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0003;
    sunLight.shadow.normalBias = 0.03;
    scene.add(sunLight);

    // Optional high-resolution shadow map for Staff Mode shade simulation (zero per-frame cost since autoUpdate=false)
    function setHighResShadows(enabled) {
      const nextSize = enabled ? 2048 : 1024;
      if (sunLight.shadow.mapSize.width === nextSize) return;
      sunLight.shadow.mapSize.width = nextSize;
      sunLight.shadow.mapSize.height = nextSize;
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
      }
      markShadowDirty();
    }

    const toHexStr = (n) => '#' + n.toString(16).padStart(6, '0');

    // =========================================================================
    // 4. PROCEDURAL CANVAS TEXTURES (NO EXTERNAL ASSETS)
    // =========================================================================
    function createWindowTexture(wallHex, frameHex = '#6c7a89', cols = 8, isLight = false) {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = wallHex;
      ctx.fillRect(0, 0, 512, 128);

      // Subtle architectural concrete slab horizontal lines
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      ctx.fillRect(0, 0, 512, 8);
      ctx.fillRect(0, 118, 512, 10);

      const cellW = 512 / cols;
      for (let i = 0; i < cols; i++) {
        const x = i * cellW + 8;
        const w = cellW - 16;
        // Window recess frame
        ctx.fillStyle = frameHex;
        ctx.fillRect(x - 2, 22, w + 4, 68);
        // Sky-reflected glass gradient
        const grad = ctx.createLinearGradient(x, 24, x, 88);
        grad.addColorStop(0, isLight ? '#9ebfd9' : '#7ea5c6');
        grad.addColorStop(0.55, isLight ? '#c2dbf0' : '#a7c8e4');
        grad.addColorStop(1, '#6d93b5');
        ctx.fillStyle = grad;
        ctx.fillRect(x, 24, w, 64);
        // Window mullion
        ctx.fillStyle = '#dfe4e8';
        ctx.fillRect(x + w / 2 - 1.5, 24, 3, 64);
        ctx.fillRect(x, 54, w, 2.5);
        // Window sill
        ctx.fillStyle = 'rgba(255,255,255,0.48)';
        ctx.fillRect(x - 3, 90, w + 6, 4);
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 1;
      tex.userData.cols = cols;
      return tex;
    }

    function createCourtTexture(type) {
      const canvas = document.createElement('canvas');
      canvas.width = type === 'ground' || type === 'courtyard' ? 1024 : 512;
      canvas.height = type === 'courtyard' ? 512 : (type === 'ground' ? 1024 : 512);
      const ctx = canvas.getContext('2d');

      if (type === 'volley') {
        ctx.fillStyle = toHexStr(COLORS.courtTan);
        ctx.fillRect(0, 0, 512, 512);
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 4;
        const marginX = 28, gap = 26;
        const cw = (512 - marginX * 2 - gap * 2) / 3;
        const cy = 48, ch = 416;
        for (let i = 0; i < 3; i++) {
          const cx = marginX + i * (cw + gap);
          ctx.fillStyle = '#c8b27d';
          ctx.fillRect(cx, cy, cw, ch);
          ctx.strokeRect(cx, cy, cw, ch);
          ctx.beginPath();
          ctx.moveTo(cx, cy + ch / 2); ctx.lineTo(cx + cw, cy + ch / 2);
          ctx.moveTo(cx, cy + ch / 3); ctx.lineTo(cx + cw, cy + ch / 3);
          ctx.moveTo(cx, cy + (ch * 2) / 3); ctx.lineTo(cx + cw, cy + (ch * 2) / 3);
          ctx.stroke();
        }
      } else if (type === 'tennis') {
        ctx.fillStyle = toHexStr(COLORS.courtTan);
        ctx.fillRect(0, 0, 512, 512);
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 4;
        const marginX = 34, gap = 36;
        const cw = (512 - marginX * 2 - gap) / 2;
        const cy = 46, ch = 420;
        for (let i = 0; i < 2; i++) {
          const cx = marginX + i * (cw + gap);
          ctx.fillStyle = '#c4ae7a';
          ctx.fillRect(cx, cy, cw, ch);
          ctx.strokeRect(cx, cy, cw, ch);
          const inset = 22;
          ctx.beginPath();
          ctx.moveTo(cx + inset, cy); ctx.lineTo(cx + inset, cy + ch);
          ctx.moveTo(cx + cw - inset, cy); ctx.lineTo(cx + cw - inset, cy + ch);
          ctx.moveTo(cx, cy + ch / 2); ctx.lineTo(cx + cw, cy + ch / 2);
          ctx.moveTo(cx + inset, cy + ch * 0.25); ctx.lineTo(cx + cw - inset, cy + ch * 0.25);
          ctx.moveTo(cx + inset, cy + ch * 0.75); ctx.lineTo(cx + cw - inset, cy + ch * 0.75);
          ctx.moveTo(cx + cw / 2, cy + ch * 0.25); ctx.lineTo(cx + cw / 2, cy + ch * 0.75);
          ctx.stroke();
        }
      } else if (type === 'ground') {
        // Exact 1:1 true-meter proportions matching Google Maps (134m W x 107m L):
        // West 78.0m: Artificial turf (with 69.0m x 98.0m soccer pitch), East 56.0m: Dirt ground + oval track
        const W_M = 134.0, H_M = 107.0;
        const mx = (m) => (m / W_M) * 1024;
        const mz = (m) => (m / H_M) * 1024;
        const splitX = mx(78.0);

        // East dirt ground (56.0m x 107.0m) using neutral sunlit dirt color
        ctx.fillStyle = toHexStr(COLORS.groundDirt);
        ctx.fillRect(splitX, 0, 1024 - splitX, 1024);
        for (let i = 0; i < 2400; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,248,225,0.08)' : 'rgba(130,98,55,0.06)';
          ctx.fillRect(splitX + Math.random() * (1024 - splitX), Math.random() * 1024, 5, 5);
        }
        // Dirt running track oval (~44m W x 90m L centered on dirt half)
        const trX = mx(84.0), trW = mx(44.0), trY = mz(8.5), trH = mz(90.0);
        ctx.strokeStyle = 'rgba(255,255,255,0.46)';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.roundRect(trX, trY, trW, trH, trW / 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(trX + mx(4.5), trY + mz(4.5), trW - mx(9.0), trH - mz(9.0), (trW - mx(9.0)) / 2);
        ctx.stroke();

        // West artificial turf (78.0m x 107.0m) with crisp sunlit emerald mowing stripes
        const stripes = 12, sw = splitX / stripes;
        const turfA = toHexStr(COLORS.groundTurf);
        const turfB = toHexStr(COLORS.groundTurfAlt);
        for (let i = 0; i < stripes; i++) {
          ctx.fillStyle = i % 2 === 0 ? turfA : turfB;
          ctx.fillRect(i * sw, 0, sw + 0.5, 1024);
        }
        // Regulation soccer pitch lines (69.0m W x 98.0m L: x=7..76m, z=3.5..101.5m)
        const px = mx(7.0), py = mz(3.5), pw = mx(69.0), ph = mz(98.0);
        const pcx = px + pw / 2, pcy = py + ph / 2;
        ctx.strokeStyle = 'rgba(244, 250, 252, 0.94)';
        ctx.lineWidth = 5;
        ctx.strokeRect(px, py, pw, ph);
        ctx.beginPath(); ctx.moveTo(px, pcy); ctx.lineTo(px + pw, pcy); ctx.stroke();
        // Center circle (radius = 9.15m)
        ctx.save();
        ctx.translate(pcx, pcy);
        ctx.scale(mx(9.15), mz(9.15));
        ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2);
        ctx.restore();
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.arc(pcx, pcy, 6, 0, Math.PI * 2); ctx.fill();

        // Penalty boxes (40.3m x 16.5m) & goal boxes (18.3m x 5.5m)
        const penW = mx(40.3), penH = mz(16.5), goalW = mx(18.3), goalH = mz(5.5);
        ctx.strokeRect(pcx - penW / 2, py, penW, penH);
        ctx.strokeRect(pcx - goalW / 2, py, goalW, goalH);
        ctx.strokeRect(pcx - penW / 2, py + ph - penH, penW, penH);
        ctx.strokeRect(pcx - goalW / 2, py + ph - goalH, goalW, goalH);
        // Penalty arcs
        ctx.beginPath(); ctx.ellipse(pcx, py + mz(11.0), mx(9.15), mz(9.15), 0, 0.21 * Math.PI, 0.79 * Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(pcx, py + ph - mz(11.0), mx(9.15), mz(9.15), 0, 1.21 * Math.PI, 1.79 * Math.PI); ctx.stroke();

        // Seam between artificial turf (78m) and dirt (56m)
        ctx.fillStyle = 'rgba(220, 230, 226, 0.65)';
        ctx.fillRect(splitX - 2.5, 0, 5, 1024);
      } else if (type === 'courtyard') {
        // Full-courtyard neutral sunlit blue court (45.6m x 29.5m); crest is rendered as an elevated overlay mesh
        ctx.fillStyle = toHexStr(COLORS.courtyardBlue);
        ctx.fillRect(0, 0, 1024, 512);

        // Simple aerial-photo court markings: horizontal crossing line + lower court left/right boundary lines (no outer perimeter frame)
        ctx.strokeStyle = 'rgba(232, 239, 246, 0.84)';
        ctx.lineWidth = 5;
        ctx.lineCap = 'square';
        ctx.beginPath();
        // Horizontal line across middle-north of the court (y = 204 => Z ≈ -3.25m)
        ctx.moveTo(46, 204);
        ctx.lineTo(978, 204);
        // Simple left/right court boundary edges below the horizontal line
        ctx.moveTo(46, 204);
        ctx.lineTo(46, 486);
        ctx.moveTo(978, 204);
        ctx.lineTo(978, 486);
        ctx.stroke();
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 1;
      return tex;
    }

    // High-res vector renderer for Kyoto Univ. of Education Senior High School crest
    // Real-courtyard weathered off-white paint style: 6-petal sakura outline + 4 hollow calyxes + bold vertical 「附高」 (transparent interior)
    function drawKueSchoolCrest(ctx, cx, cy, r) {
      ctx.save();
      ctx.translate(cx, cy);

      const paintColor = 'rgba(218, 228, 238, 0.68)';
      const textPaintColor = 'rgba(224, 233, 242, 0.74)';
      const toXY = (rad, deg) => {
        const a = (deg * Math.PI) / 180;
        return [rad * Math.cos(a), rad * Math.sin(a)];
      };

      // Continuous 6-petal sakura outer silhouette (petal centers: -120, -60, 0, 60, 120, 180 deg)
      const petalAngles = [-120, -60, 0, 60, 120, 180];
      const valleyRadius = (deg) => {
        const norm = ((deg % 360) + 360) % 360;
        return (norm === 90 || norm === 270) ? 0.71 * r : 0.76 * r;
      };

      ctx.beginPath();
      petalAngles.forEach((ang, idx) => {
        const vStart = ang - 30;
        const vEnd = ang + 30;
        const [sx, sy] = toXY(valleyRadius(vStart), vStart);
        if (idx === 0) ctx.moveTo(sx, sy);

        const [c1x, c1y] = toXY(0.95 * r, ang - 28);
        const [c2x, c2y] = toXY(1.06 * r, ang - 14);
        const [n1x, n1y] = toXY(0.99 * r, ang - 3.6);
        const [n0x, n0y] = toXY(0.88 * r, ang);
        const [n2x, n2y] = toXY(0.99 * r, ang + 3.6);
        const [c3x, c3y] = toXY(1.06 * r, ang + 14);
        const [c4x, c4y] = toXY(0.95 * r, ang + 28);
        const [ex, ey] = toXY(valleyRadius(vEnd), vEnd);

        ctx.bezierCurveTo(c1x, c1y, c2x, c2y, n1x, n1y);
        ctx.lineTo(n0x, n0y);
        ctx.lineTo(n2x, n2y);
        ctx.bezierCurveTo(c3x, c3y, c4x, c4y, ex, ey);
      });
      ctx.closePath();

      // Off-white painted outer contour (no fill so blue court shows directly through)
      ctx.strokeStyle = paintColor;
      ctx.lineWidth = Math.max(2.2, r * 0.052);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();

      // Subtle inner decorative accent lines inside each petal tip notch
      petalAngles.forEach((ang) => {
        const [ox, oy] = toXY(0.88 * r, ang);
        const [ix, iy] = toXY(0.76 * r, ang);
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ix, iy);
        ctx.lineWidth = Math.max(1.6, r * 0.036);
        ctx.stroke();
      });

      // Top (12h) and bottom (6h) inner cleft curls
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(0, dir * 0.71 * r);
        ctx.quadraticCurveTo(-0.025 * r, dir * 0.63 * r, -0.075 * r, dir * 0.59 * r);
        ctx.moveTo(0, dir * 0.71 * r);
        ctx.quadraticCurveTo(0.025 * r, dir * 0.63 * r, 0.075 * r, dir * 0.59 * r);
        ctx.lineWidth = Math.max(1.8, r * 0.040);
        ctx.stroke();
      });

      // 4 inward-pointing hollow triangular calyx outlines (がく片) at side valleys (-150, -30, +30, +150 deg)
      [-150, -30, 30, 150].forEach((deg) => {
        ctx.save();
        ctx.rotate((deg * Math.PI) / 180);
        ctx.beginPath();
        ctx.moveTo(0.76 * r, -0.145 * r);
        ctx.quadraticCurveTo(0.62 * r, -0.045 * r, 0.50 * r, 0);
        ctx.quadraticCurveTo(0.62 * r, 0.045 * r, 0.76 * r, 0.145 * r);
        ctx.closePath();
        ctx.strokeStyle = paintColor;
        ctx.lineWidth = Math.max(1.8, r * 0.040);
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();
      });

      // Bold, square-Gothic vertical 「附」「高」 lettering in off-white paint
      ctx.save();
      ctx.scale(0.92, 1.05);
      const fontSize = Math.round(r * 0.58);
      ctx.font = `900 ${fontSize}px "Noto Sans CJK JP", "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = textPaintColor;
      ctx.strokeStyle = textPaintColor;
      ctx.lineWidth = Math.max(1.2, r * 0.022);
      ctx.lineJoin = 'miter';
      ctx.miterLimit = 3;
      ctx.strokeText('附', 0, -r * 0.25);
      ctx.fillText('附', 0, -r * 0.25);
      ctx.strokeText('高', 0, r * 0.29);
      ctx.fillText('高', 0, r * 0.29);
      ctx.restore();

      ctx.restore();
    }

    function createSchoolCrestTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 512, 512);
      drawKueSchoolCrest(ctx, 256, 256, 224);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 1;
      return tex;
    }

    const mainWinTex = createWindowTexture(toHexStr(COLORS.mainWall), '#635952', 8, false);
    const specialWinTex = createWindowTexture(toHexStr(COLORS.specialWall), '#6c737a', 8, true);
    const corridorWinTex = createWindowTexture(toHexStr(COLORS.corridorWall), '#5a493c', 8, false);
    const mediaWinTex = createWindowTexture(toHexStr(COLORS.mediaWall), '#59463e', 6, false);

    // Lightweight alpha-cutout vertical-picket white railing texture (~0.22m realistic pitch, zero moire)
    let cachedRailingCanvas = null;
    function getBaseRailingCanvas() {
      if (cachedRailingCanvas) return cachedRailingCanvas;
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 256, 128);

      const railCol = toHexStr(COLORS.corridorRail);
      ctx.fillStyle = railCol;
      // Top handrail & bottom rail
      ctx.fillRect(0, 0, 256, 15);
      ctx.fillRect(0, 114, 256, 14);
      // Mid-lower subtle tie bar
      ctx.fillRect(0, 102, 256, 5);

      // Vertical pickets (10 bars per 2.2m tile => ~0.22m realistic pitch, crisp at distance)
      const bars = 10;
      const step = 256 / bars;
      for (let i = 0; i < bars; i++) {
        const isPost = i % 5 === 0;
        const bw = isPost ? 7 : 4;
        ctx.fillStyle = isPost ? '#e3e8ee' : railCol;
        ctx.fillRect(Math.round(i * step + (step - bw) * 0.5), 10, bw, 110);
      }
      cachedRailingCanvas = canvas;
      return canvas;
    }

    function createRailingTexture(repeatX = 12) {
      const tex = new THREE.CanvasTexture(getBaseRailingCanvas());
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.repeat.set(repeatX, 1);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    // Photo-accurate 4-bay 連絡棟（生徒昇降口） facade textures (West = Courtyard side, East = Main Entrance side)
    function createConnectorFacadeTexture(side, floorNum) {
      const W = 1024, H = 256;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      const emCanvas = document.createElement('canvas');
      emCanvas.width = 512;
      emCanvas.height = 128;
      const ectx = emCanvas.getContext('2d');
      ectx.fillStyle = '#000000';
      ectx.fillRect(0, 0, 512, 128);

      // Warm ochre-tan concrete wall base
      const wallCol = toHexStr(COLORS.connectorWall);
      ctx.fillStyle = wallCol;
      ctx.fillRect(0, 0, W, H);
      // Top beam shadow strip & bottom plinth trim
      ctx.fillStyle = 'rgba(70,48,28,0.16)';
      ctx.fillRect(0, 0, W, 16);
      ctx.fillStyle = 'rgba(60,42,24,0.12)';
      ctx.fillRect(0, H - 14, W, 14);

      const drawHorizontalWindow = (x, y, w, h, panes = 4, isEntrance = false, lit = true) => {
        // Outer aluminum recess frame
        ctx.fillStyle = '#5c636a';
        ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
        const grad = ctx.createLinearGradient(x, y, x, y + h);
        if (isEntrance) {
          grad.addColorStop(0, '#4f5d6b');
          grad.addColorStop(0.5, '#2b3947');
          grad.addColorStop(1, '#394c5e');
        } else {
          grad.addColorStop(0, '#728ca4');
          grad.addColorStop(0.52, '#9ebbd4');
          grad.addColorStop(1, '#5d7790');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, w, h);

        // If main pass-through entrance, show subtle interior reflection & floor band
        if (isEntrance) {
          ctx.fillStyle = 'rgba(130, 175, 220, 0.25)';
          ctx.fillRect(x + 8, y + h * 0.62, w - 16, h * 0.26);
        }

        // Crisp silver aluminum mullions & transom bar
        ctx.fillStyle = '#cfd6dc';
        const step = w / panes;
        for (let i = 1; i < panes; i++) {
          ctx.fillRect(x + i * step - 2, y, 4, h);
        }
        ctx.fillRect(x, y + (isEntrance ? h * 0.22 : h * 0.24), w, 3.5);
        // Sill
        ctx.fillStyle = '#9ea6ae';
        ctx.fillRect(x - 4, y + h + 2, w + 8, 5);

        if (lit) {
          ectx.fillStyle = isEntrance ? '#ffe8aa' : '#ffd884';
          ectx.fillRect(x * 0.5 + 1, y * 0.5 + 1, w * 0.5 - 2, h * 0.5 - 2);
        }
      };

      const bayW = W / 4; // 256 px per bay
      if (side === 'west') {
        // Courtyard-facing West facade (Left=North/Special Bldg, Right=South/Main Bldg)
        if (floorNum === 2) {
          drawHorizontalWindow(bayW * 0 + 18, 42, bayW - 36, 124, 4, false, true);  // Bay 1: wide 2F window
          drawHorizontalWindow(bayW * 1 + 18, 42, bayW - 36, 124, 4, false, true);  // Bay 2: wide 2F window above entrance
          drawHorizontalWindow(bayW * 2 + 96, 66, 64, 96, 2, false, false);         // Bay 3: single small square window
          drawHorizontalWindow(bayW * 3 + 18, 42, bayW - 36, 124, 4, false, true);  // Bay 4: wide 2F window
        } else {
          // Bay 1: small window on right side (left half sits behind galvanized enclosure)
          drawHorizontalWindow(bayW * 0 + 150, 62, 54, 102, 2, false, false);
          // Bay 2: wide glass double-door student entrance (生徒昇降口 中庭側)
          drawHorizontalWindow(bayW * 1 + 16, 46, bayW - 32, 206, 4, true, true);
          // Bay 3: single small square window centered
          drawHorizontalWindow(bayW * 2 + 96, 72, 64, 96, 2, false, false);
          // Bay 4: wide 4-pane horizontal window
          drawHorizontalWindow(bayW * 3 + 18, 48, bayW - 36, 126, 4, false, true);
        }
      } else {
        // East facade facing Media Center (Left=South/Main Bldg, Right=North/Special Bldg)
        if (floorNum === 2) {
          for (let b = 0; b < 4; b++) {
            drawHorizontalWindow(bayW * b + 16, 40, bayW - 32, 128, 4, false, true);
          }
        } else {
          // Bay A (Far Left / South): wide glass entrance + shoe locker window
          drawHorizontalWindow(bayW * 0 + 16, 52, bayW - 32, 198, 4, true, true);
          // Bay B (Center-Left): wide shoe-locker window + open doorway with white lockers inside
          drawHorizontalWindow(bayW * 1 + 16, 52, bayW - 32, 198, 4, true, true);
          ctx.fillStyle = 'rgba(232, 236, 240, 0.72)';
          ctx.fillRect(bayW * 1 + 98, 120, 48, 124);
          // Bay C (Center-Right, directly opposite Courtyard entrance): full-height glass double-door pass-through
          drawHorizontalWindow(bayW * 2 + 14, 44, bayW - 28, 208, 4, true, true);
          // Subtle blue courtyard reflection visible through pass-through doors
          ctx.fillStyle = 'rgba(56, 118, 205, 0.55)';
          ctx.fillRect(bayW * 2 + 34, 184, bayW - 68, 56);
          // Bay D (Far Right / North): horizontal window + terracotta-orange service door & gray end door
          drawHorizontalWindow(bayW * 3 + 16, 56, 152, 118, 4, false, true);
          ctx.fillStyle = '#c86f54'; // Terracotta-orange vertical door
          ctx.fillRect(bayW * 3 + 184, 78, 30, 174);
          ctx.strokeStyle = '#6b4738';
          ctx.lineWidth = 2;
          ctx.strokeRect(bayW * 3 + 184, 78, 30, 174);
          // Far-right gray aluminum service door
          ctx.fillStyle = '#8b939c';
          ctx.fillRect(bayW * 3 + 220, 82, 30, 170);
          ctx.fillStyle = '#5c7288';
          ctx.fillRect(bayW * 3 + 224, 90, 22, 62);
        }
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 1;

      const emTex = new THREE.CanvasTexture(emCanvas);
      emTex.wrapS = THREE.ClampToEdgeWrapping;
      emTex.wrapT = THREE.ClampToEdgeWrapping;
      emTex.colorSpace = THREE.SRGBColorSpace;
      tex.userData.emissiveMap = emTex;
      return tex;
    }

    // Media Center 1F South Glass Entrance Facade (matches photo: dark-bronze double glass doors + bright atrium view)
    function createMediaEntranceTexture() {
      const W = 512, H = 256;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      const emCanvas = document.createElement('canvas');
      emCanvas.width = 256;
      emCanvas.height = 128;
      const ectx = emCanvas.getContext('2d');
      ectx.fillStyle = '#000000';
      ectx.fillRect(0, 0, 256, 128);

      // Bright stone-tiled lobby & sunlit courtyard atrium backdrop seen through the glass wall
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#c6d3dc');
      bgGrad.addColorStop(0.45, '#9fb3c2');
      bgGrad.addColorStop(0.62, '#c8c4b8');
      bgGrad.addColorStop(1, '#9c9b94');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle interior courtyard colonnade & warm wood kiosk on right side
      ctx.fillStyle = '#d6d4cc';
      ctx.fillRect(108, 72, 260, 76);
      ctx.fillStyle = 'rgba(130, 108, 92, 0.35)';
      ctx.fillRect(128, 92, 220, 52);
      ctx.fillStyle = '#9c7848'; // Warm wood accent panel on right
      ctx.fillRect(422, 62, 82, 190);
      ctx.fillStyle = 'rgba(55, 58, 62, 0.45)'; // Lobby dark floor mat
      ctx.fillRect(160, 198, 192, 26);

      // Soft diagonal glass reflection sheen
      ctx.fillStyle = 'rgba(235, 245, 255, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(190, 0);
      ctx.lineTo(95, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Dark bronze architectural aluminum curtain-wall frames & tall double entrance doors
      ctx.fillStyle = '#362c29';
      ctx.fillRect(0, 0, W, 10);            // Top header
      ctx.fillRect(0, H - 10, W, 10);       // Bottom sill
      ctx.fillRect(0, 0, 10, H);            // Left jamb
      ctx.fillRect(W - 10, 0, 10, H);       // Right jamb
      ctx.fillRect(0, 56, W, 10);           // High transom bar
      // Vertical mullions framing side lights & centered double glass doors
      [88, 148, 252, 364, 420].forEach((mx) => {
        ctx.fillRect(mx - 4, 0, 8, H);
      });
      // Vertical steel pull handles on double doors
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(236, 136, 5, 52);
      ctx.fillRect(263, 136, 5, 52);

      // Warm twilight lobby glow through glass curtain wall
      ectx.fillStyle = '#ffe2a4';
      ectx.fillRect(8, 32, 200, 90);

      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 1;

      const emTex = new THREE.CanvasTexture(emCanvas);
      emTex.wrapS = THREE.ClampToEdgeWrapping;
      emTex.wrapT = THREE.ClampToEdgeWrapping;
      emTex.colorSpace = THREE.SRGBColorSpace;
      tex.userData.emissiveMap = emTex;
      return tex;
    }

    // Corrugated light-gray galvanized steel texture for storage sheds & utility enclosures
    function createCorrugatedShedTexture(baseHex = '#cfd6de', repeatX = 4) {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, 128, 128);
      for (let x = 0; x < 128; x += 8) {
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(x, 0, 2, 128);
        ctx.fillStyle = 'rgba(40,52,66,0.14)';
        ctx.fillRect(x + 4, 0, 2, 128);
      }
      // Top & bottom metal trim
      ctx.fillStyle = 'rgba(55,65,78,0.22)';
      ctx.fillRect(0, 0, 128, 7);
      ctx.fillRect(0, 122, 128, 6);
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.repeat.set(repeatX, 1);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    // Exterior horizontal warm gray-beige ceramic tile texture for the 本館–メディアセンター skybridge (photo 3)
    function createBridgeTileTexture(repeatX = 4.0, repeatY = 1.1) {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#b4a599';
      ctx.fillRect(0, 0, 256, 128);
      // Distinct wide horizontal ceramic tile courses (matching photo 3)
      const rows = 10, cols = 4;
      const rh = 128 / rows, cw = 256 / cols;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const shade = ((r * 7 + c * 3) % 5) - 2;
          ctx.fillStyle = `rgb(${180 + shade * 4}, ${166 + shade * 4}, ${155 + shade * 3})`;
          ctx.fillRect(c * cw + 1, r * rh + 1.5, cw - 2, rh - 2.5);
        }
      }
      // Crisp horizontal mortar grooves & lighter vertical joints
      ctx.fillStyle = 'rgba(65, 56, 50, 0.34)';
      for (let r = 0; r < rows; r++) ctx.fillRect(0, r * rh, 256, 1.8);
      ctx.fillStyle = 'rgba(65, 56, 50, 0.22)';
      for (let c = 0; c < cols; c++) ctx.fillRect(c * cw, 0, 1.0, 128);
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    // Interior raw exposed architectural concrete texture with formwork tie-hole dots (photo 2)
    function createRawConcreteTexture(repeatX = 4) {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      const grad = ctx.createLinearGradient(0, 0, 0, 128);
      grad.addColorStop(0, '#9fa5aa');
      grad.addColorStop(0.25, '#b6bbc0');
      grad.addColorStop(0.85, '#adb2b7');
      grad.addColorStop(1, '#8f959a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 128);
      // Subtle vertical panel seam & round formwork tie-holes
      ctx.fillStyle = 'rgba(65, 70, 76, 0.22)';
      ctx.fillRect(127, 0, 2, 128);
      ctx.fillStyle = 'rgba(55, 60, 66, 0.52)';
      [[64, 38], [192, 38], [64, 92], [192, 92]].forEach(([hx, hy]) => {
        ctx.beginPath();
        ctx.arc(hx, hy, 4.2, 0, Math.PI * 2);
        ctx.fill();
      });
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.repeat.set(repeatX, 1);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    // =========================================================================
    // 5. GROUND, CAMPUS TERRAIN, COURTS, TREES & EXTERIOR LANDSCAPE
    // =========================================================================
    const staticGroup = new THREE.Group();
    staticGroup.name = 'CampusStaticGround';
    scene.add(staticGroup);

    function addBox(parent, w, h, d, x, y, z, mat, cast = true, receive = true) {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
      parent.add(mesh);
      return mesh;
    }

    // Helper for Z-fighting-free ground/court materials with explicit polygonOffset tiers
    function makeGroundMat(opts, tier = 0) {
      return new THREE.MeshLambertMaterial({
        ...opts,
        polygonOffset: tier !== 0,
        polygonOffsetFactor: -tier,
        polygonOffsetUnits: -tier * 2
      });
    }

    // Surrounding base terrain (Layer 0: y = -0.22, excluded from tight AR GLB export)
    const baseTerrain = new THREE.Mesh(
      new THREE.PlaneGeometry(1100, 1100),
      makeGroundMat({ color: 0xc5d8b8 }, 0)
    );
    baseTerrain.rotation.x = -Math.PI / 2;
    baseTerrain.position.set(-40, -0.22, 40);
    baseTerrain.receiveShadow = true;
    baseTerrain.userData.excludeFromExport = true;
    staticGroup.add(baseTerrain);

    // Main campus site pad (Layer 1: top Y = 0.00 — two strictly non-overlapping pads)
    const campusPadMat = makeGroundMat({ color: 0xbac4be }, 0);
    addBox(staticGroup, 138, 0.20, 110, 4.0, -0.10, 25.0, campusPadMat, false, true);   // X:-65..73, Z:-30..80
    addBox(staticGroup, 76, 0.20, 82, 27.0, -0.10, -71.0, campusPadMat, false, true);   // X:-11..65, Z:-112..-30 (no Z overlap!)

    // West Sports Ground (Layer 2: top Y = +0.04, X:-201..-67, Z:-26..81)
    // West 78.0m = Artificial turf (soccer pitch 69.0m x 98.0m), East 56.0m = Dirt ground + oval track
    const groundTex = createCourtTexture('ground');
    const sportsGround = new THREE.Mesh(
      new THREE.BoxGeometry(134.0, 0.22, 107.0),
      makeGroundMat({ map: groundTex }, 1)
    );
    sportsGround.position.set(-134.0, -0.07, 27.5);
    sportsGround.receiveShadow = true;
    staticGroup.add(sportsGround);

    // Green embankment bordering the sports ground (Layer 4: top Y = +0.12, split cleanly outside west yard Z:-26..14.5)
    const grassMat = makeGroundMat({ color: COLORS.grass }, 2);
    const grassLightMat = makeGroundMat({ color: COLORS.grassLight }, 2);
    addBox(staticGroup, 3.4, 0.24, 66.5, -65.3, 0.00, 47.75, grassMat, false, true);    // South of red court (Z:14.5..81)
    addBox(staticGroup, 138.0, 0.24, 3.2, -134.0, 0.00, -27.6, grassMat, false, true);  // North edge of sports ground

    // Regulation soccer goals (7.32m wide x 2.44m high) on West artificial turf pitch (center X=-159.5, Z=-22.5 & 75.5)
    function addSoccerGoal(x, z, rotY = 0) {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.44, 6), mat);
      postL.position.set(-3.66, 1.22, 0);
      const postR = postL.clone();
      postR.position.set(3.66, 1.22, 0);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 7.42, 6), mat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 2.44, 0);
      const net = new THREE.Mesh(
        new THREE.BoxGeometry(7.32, 2.4, 2.0),
        new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.35 })
      );
      net.position.set(0, 1.2, -1.0);
      g.add(postL, postR, bar, net);
      g.position.set(x, 0.05, z);
      g.rotation.y = rotY;
      staticGroup.add(g);
    }
    addSoccerGoal(-159.5, -22.5, 0);
    addSoccerGoal(-159.5, 75.5, Math.PI);

    // 10m x 10m Sports Ground Measurement Grid (shown during Distance Measurement mode, cleanly above ground at Y=+0.11)
    const groundGridGroup = new THREE.Group();
    groundGridGroup.name = 'GroundGrid10m';
    groundGridGroup.visible = false;
    {
      const pts = [];
      const gy = 0.11;
      const xs = [-201, -193, -183, -173, -163, -153, -143, -133, -123, -113, -103, -93, -83, -73, -67];
      xs.forEach((x) => { pts.push(x, gy, -26, x, gy, 81); });
      const zs = [-26, -16, -6, 4, 14, 24, 34, 44, 54, 64, 74, 81];
      zs.forEach((z) => { pts.push(-201, gy, z, -67, gy, z); });
      const gGeo = new THREE.BufferGeometry();
      gGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const gLines = new THREE.LineSegments(
        gGeo,
        new THREE.LineBasicMaterial({ color: 0xfffbeb, transparent: true, opacity: 0.72 })
      );
      groundGridGroup.add(gLines);
    }
    scene.add(groundGridGroup);

    // Central Courtyard (Layer 4: top Y = +0.12, X:-33.6..12.0, Z:-15.0..14.5)
    const courtyardTex = createCourtTexture('courtyard');
    const courtyardMesh = new THREE.Mesh(
      new THREE.BoxGeometry(45.6, 0.16, 29.5),
      makeGroundMat({ map: courtyardTex }, 2)
    );
    courtyardMesh.position.set(-10.8, 0.04, -0.25);
    courtyardMesh.receiveShadow = true;
    staticGroup.add(courtyardMesh);

    // Central Courtyard School Crest (~75% size, weathered off-white paint, placed right beneath the y=204 horizontal white line at Z=+0.04, elevated +0.04m with polygonOffset)
    const courtyardCrestTex = createSchoolCrestTexture();
    const courtyardCrestMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(7.0, 7.0),
      new THREE.MeshStandardMaterial({
        map: courtyardCrestTex,
        transparent: true,
        depthWrite: false,
        roughness: 0.80,
        metalness: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -8
      })
    );
    courtyardCrestMesh.name = 'CourtyardSchoolCrest';
    courtyardCrestMesh.rotation.x = -Math.PI / 2;
    courtyardCrestMesh.position.set(-10.8, 0.16, 0.04);
    courtyardCrestMesh.renderOrder = 2;
    courtyardCrestMesh.receiveShadow = true;
    staticGroup.add(courtyardCrestMesh);

    // West Courtyard Rear Area & Storage Yard (matches photo: dark charcoal asphalt, 6 left corrugated sheds, right double-row lockers, north fence & tall net poles)
    const darkAsphaltMat = makeGroundMat({ color: COLORS.westApron }, 1);
    addBox(staticGroup, 29.7, 0.12, 26.6, -52.05, -0.01, -13.2, darkAsphaltMat, false, true);           // X:-66.9..-37.2, Z:-26.5..0.1 (top=+0.05)
    addBox(staticGroup, 29.7, 0.14, 14.3, -52.05, 0.02, 7.30, makeGroundMat({ color: COLORS.westRedCourt }, 2), false, true); // X:-66.9..-37.2, Z:0.15..14.45 (top=+0.09)
    // Dark charcoal asphalt plaza on East side of 連絡棟（生徒昇降口正面）
    addBox(staticGroup, 13.4, 0.14, 29.5, 26.7, -0.01, -0.25, darkAsphaltMat, false, true);             // X:20.0..33.4, Z:-15.0..14.5 (top=+0.06)

    {
      const shedTex = createCorrugatedShedTexture('#d5dce3', 3);
      const shedMat = new THREE.MeshStandardMaterial({ map: shedTex, roughness: 0.62, metalness: 0.18 });
      const shedRoofMat = new THREE.MeshStandardMaterial({ color: 0xe3e8ee, roughness: 0.55, metalness: 0.22 });
      const shedBaseMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.85 });
      const tarpMat = new THREE.MeshStandardMaterial({ color: 0x2e7d5b, roughness: 0.82 });

      // Left (West) row: 6 individual corrugated steel storage sheds lined north-to-south along west edge
      const leftShedZs = [-23.4, -19.8, -16.2, -12.6, -9.0, -5.4];
      leftShedZs.forEach((sz) => {
        addBox(staticGroup, 3.05, 0.18, 2.75, -61.8, 0.14, sz, shedBaseMat, false, true);
        addBox(staticGroup, 3.10, 2.25, 2.82, -61.8, 1.34, sz, shedMat);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.16, 3.04), shedRoofMat);
        roof.position.set(-61.8, 2.54, sz);
        roof.rotation.z = -0.04;
        roof.castShadow = true;
        roof.receiveShadow = true;
        staticGroup.add(roof);
      });
      // Two green-tarped sports equipment stacks at front-left corner
      addBox(staticGroup, 1.8, 0.95, 1.4, -65.2, 0.52, -2.0, tarpMat);
      addBox(staticGroup, 1.5, 0.85, 1.3, -63.4, 0.47, -2.5, tarpMat);

      // Right (East) double row: two tight back-to-back north-south rows of slim metal lockers (leaving open center yard & east aisle)
      const doubleRowLen = 23.6;
      const doubleRowZ = -12.8; // Z: -24.6 .. -1.0
      [-44.2, -42.45].forEach((rx, idx) => {
        addBox(staticGroup, 1.58, 0.16, doubleRowLen, rx, 0.13, doubleRowZ, shedBaseMat, false, true);
        addBox(staticGroup, 1.60, 2.22, doubleRowLen, rx, 1.30, doubleRowZ, shedMat);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.14, doubleRowLen + 0.18), shedRoofMat);
        cap.position.set(rx, 2.48, doubleRowZ);
        cap.rotation.z = idx === 0 ? 0.06 : -0.06;
        cap.castShadow = true;
        cap.receiveShadow = true;
        staticGroup.add(cap);
      });
      // Crisp locker bay divider ribs along the paired double row
      const ribMat = new THREE.MeshStandardMaterial({ color: 0x9aa4b0, roughness: 0.6 });
      for (let rz = -24.0; rz <= -1.2; rz += 2.2) {
        addBox(staticGroup, 3.42, 2.26, 0.08, -43.32, 1.32, rz, ribMat, false, false);
      }

      // North concrete panel perimeter fence & 5 tall galvanized ball-stop net poles (Z = -26.5)
      const fenceWallMat = new THREE.MeshStandardMaterial({ color: 0xc2c8ce, roughness: 0.85 });
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x8b95a1, roughness: 0.45, metalness: 0.45 });
      addBox(staticGroup, 29.0, 2.05, 0.22, -52.4, 1.06, -26.5, fenceWallMat);
      const netPoleXs = [-65.6, -58.6, -51.6, -44.6, -38.8];
      netPoleXs.forEach((px) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 11.8, 6), poleMat);
        pole.position.set(px, 5.95, -26.15);
        pole.castShadow = true;
        staticGroup.add(pole);
      });
      // Top horizontal steel tension bar & subtle netting plane
      addBox(staticGroup, 26.8, 0.10, 0.10, -52.2, 11.75, -26.15, poleMat, false, false);
      const netMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(26.8, 9.6, 16, 6),
        new THREE.MeshBasicMaterial({ color: 0x475569, wireframe: true, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
      );
      netMesh.position.set(-52.2, 6.95, -26.15);
      staticGroup.add(netMesh);
    }

    // Paved Asphalt Roads, Asymmetric Rotary, Parking & Shaped Gardens (unified non-overlapping polygons & strict Y tiers)
    const asphaltMat = makeGroundMat({ color: COLORS.asphalt }, 1);
    const asphaltLightMat = makeGroundMat({ color: COLORS.asphaltLight }, 1);

    function makePolyShapeXZ(pts) {
      const shape = new THREE.Shape();
      pts.forEach(([x, z], i) => {
        if (i === 0) shape.moveTo(x, -z);
        else shape.lineTo(x, -z);
      });
      shape.closePath();
      return shape;
    }
    function makeHolePathXZ(pts) {
      const path = new THREE.Path();
      pts.forEach(([x, z], i) => {
        if (i === 0) path.moveTo(x, -z);
        else path.lineTo(x, -z);
      });
      path.closePath();
      return path;
    }
    function addExtrudedPolyXZ(parent, pts, yMin, yMax, mat, holes = []) {
      const shape = makePolyShapeXZ(pts);
      holes.forEach((hPts) => shape.holes.push(makeHolePathXZ(hPts)));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: yMax - yMin, bevelEnabled: false, curveSegments: 8 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = yMin;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }

    // Unified south asphalt road network (Layer 3: top Y = +0.09)
    // Includes west approach, asymmetric D-shaped rotary in front of 本館正面玄関, flared main gate approach,
    // east-west driveway, vertical road east of 本館, diagonal SE road + Media Center south spur, and SE south branch
    const southRoadOuterPts = [
      // West approach branch top -> rotary NW shoulder -> flat top in front of 正面玄関 -> sweeping NE arc
      [-63.0, 35.0], [-44.5, 35.0], [-42.0, 34.4], [-39.8, 31.8], [-36.8, 30.0],
      [-33.5, 29.6], [-25.0, 29.6], [-20.4, 30.6], [-16.4, 33.4], [-13.4, 37.6],
      [-11.6, 42.6], [-9.8, 46.2], [-7.2, 47.6],
      // East-west driveway north edge -> left fillet of vertical road -> vertical road west edge
      [25.5, 47.6], [28.2, 46.4], [29.2, 43.8], [29.2, 21.6],
      // Top of vertical road -> diagonal SE road NE edge + Media Center south entrance spur -> East Gate
      [36.5, 21.6], [45.0, 26.8], [45.0, 22.0], [49.2, 22.0], [49.2, 29.4],
      [63.5, 38.6], [68.6, 46.6], [70.2, 47.6], [72.0, 47.6], [72.0, 54.4],
      // East-west driveway south edge + SE south branch (X:60.0..64.8)
      [67.4, 54.4], [65.4, 55.4], [64.8, 57.4], [64.8, 79.0], [60.0, 79.0],
      [60.0, 57.4], [59.4, 55.4], [57.4, 54.4],
      // Main driveway south edge -> flared SE corner of Main Gate approach -> Main Gate road
      [-14.0, 54.4], [-20.8, 54.8], [-26.6, 59.5], [-26.6, 79.0], [-34.2, 79.0], [-34.2, 54.4],
      // Rotary SW curved outer edge -> west approach branch bottom
      [-35.2, 52.6], [-39.0, 50.6], [-41.8, 47.8], [-43.2, 44.0], [-43.6, 40.6],
      [-44.5, 40.0], [-63.0, 40.0]
    ];
    const rotaryIslandPts = [
      [-36.5, 35.0], [-25.5, 35.0], [-22.2, 36.2], [-19.2, 39.2],
      [-17.4, 43.2], [-17.5, 45.8], [-19.5, 47.2], [-29.8, 47.2],
      [-34.8, 45.4], [-37.8, 43.2], [-38.6, 40.0], [-38.2, 36.8]
    ];
    const triLawnPts = [
      [34.8, 28.0], [35.8, 26.6], [37.6, 27.2], [50.6, 35.2], [50.6, 37.4],
      [53.8, 37.4], [56.4, 39.2], [57.2, 42.2], [56.0, 45.4], [53.0, 47.2],
      [41.0, 47.2], [37.6, 46.0], [35.6, 43.4], [34.8, 40.0]
    ];
    addExtrudedPolyXZ(staticGroup, southRoadOuterPts, -0.02, 0.09, asphaltMat, [rotaryIslandPts, triLawnPts]);

    // Rotary green center island (Layer 8: top Y = +0.28, matching asymmetric rounded D-shape)
    addExtrudedPolyXZ(staticGroup, rotaryIslandPts, 0.00, 0.28, grassLightMat);

    // Parking lot west of rotary (preserved, Layer 2: top Y = +0.04, X:-63..-44, Z:46..80)
    addBox(staticGroup, 19.0, 0.10, 34.0, -53.5, -0.01, 63.0, asphaltLightMat, false, true);

    // Front East Garden contoured cleanly between rotary east arc and vertical road (Layer 5: top Y = +0.16)
    const frontEastGardenPts = [
      [-18.0, 28.0], [27.8, 28.0], [27.8, 43.2], [25.6, 46.2],
      [-7.0, 46.2], [-9.4, 44.2], [-11.2, 39.0], [-13.4, 34.0], [-16.2, 30.2]
    ];
    addExtrudedPolyXZ(staticGroup, frontEastGardenPts, 0.00, 0.16, grassMat);

    // Small garden pond inside Front East Garden (Layer 6 rim: +0.20, Layer 7 water: +0.25)
    addBox(staticGroup, 7.6, 0.14, 4.0, 6.0, 0.13, 36.5, makeGroundMat({ color: 0x9fa8ad }, 3), false, true);
    addBox(staticGroup, 6.8, 0.14, 3.2, 6.0, 0.18, 36.5, new THREE.MeshStandardMaterial({ color: COLORS.water, roughness: 0.15, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), false, true);

    // Triangular Media Center South Lawn (Layer 5: top Y = +0.16) & compact NE green pocket above diagonal road
    addExtrudedPolyXZ(staticGroup, triLawnPts, 0.00, 0.16, grassLightMat);
    const mcNePocketPts = [
      [50.6, 23.0], [64.5, 23.0], [64.5, 34.0], [63.0, 36.2], [60.6, 35.6], [50.6, 29.0]
    ];
    addExtrudedPolyXZ(staticGroup, mcNePocketPts, 0.00, 0.16, grassLightMat);

    // South lawn strips contoured around Main Gate flare & SE south branch (Layer 5: top Y = +0.16)
    const southMainLawnPts = [
      [-20.2, 56.2], [57.0, 56.2], [58.4, 57.8], [58.4, 76.5], [-24.8, 76.5], [-24.8, 60.4]
    ];
    addExtrudedPolyXZ(staticGroup, southMainLawnPts, 0.00, 0.16, grassMat);
    addBox(staticGroup, 5.4, 0.16, 20.3, 69.3, 0.08, 66.35, grassMat, false, true);

    // Gate pillars (正門 & 東門)
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x9e8c7a, roughness: 0.8 });
    addBox(staticGroup, 1.0, 2.5, 1.0, -34.8, 1.25, 78.0, pillarMat);
    addBox(staticGroup, 1.0, 2.5, 1.0, -26.0, 1.25, 78.0, pillarMat);
    // East Gate pillars (東門)
    addBox(staticGroup, 0.9, 2.2, 0.9, 72.0, 1.1, 47.5, pillarMat);
    addBox(staticGroup, 0.9, 2.2, 0.9, 72.0, 1.1, 54.5, pillarMat);

    // Volleyball Courts (Layer 3: top Y = +0.08, X:-3..34, Z:-71..-36)
    const volleyTex = createCourtTexture('volley');
    const volleyMesh = new THREE.Mesh(
      new THREE.BoxGeometry(37.0, 0.16, 35.0),
      makeGroundMat({ map: volleyTex }, 1)
    );
    volleyMesh.position.set(15.5, 0.00, -53.5);
    volleyMesh.receiveShadow = true;
    staticGroup.add(volleyMesh);

    // Volleyball nets (3 regulation 9m nets)
    const netMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x475569 });
    [3.8, 15.5, 27.2].forEach((cx) => {
      addBox(staticGroup, 9.0, 1.1, 0.08, cx, 1.75, -53.5, netMat, false, false);
      addBox(staticGroup, 0.14, 2.43, 0.14, cx - 4.7, 1.22, -53.5, postMat);
      addBox(staticGroup, 0.14, 2.43, 0.14, cx + 4.7, 1.22, -53.5, postMat);
    });

    // Tennis Courts (Layer 3: top Y = +0.08, X:31.5..60.0, Z:-108..-75)
    const tennisTex = createCourtTexture('tennis');
    const tennisMesh = new THREE.Mesh(
      new THREE.BoxGeometry(28.5, 0.16, 33.0),
      makeGroundMat({ map: tennisTex }, 1)
    );
    tennisMesh.position.set(45.75, 0.00, -91.5);
    tennisMesh.receiveShadow = true;
    staticGroup.add(tennisMesh);

    // Tennis nets (10.97m doubles width)
    [39.0, 52.5].forEach((cx) => {
      addBox(staticGroup, 11.0, 0.95, 0.08, cx, 0.65, -91.5, netMat, false, false);
      addBox(staticGroup, 0.14, 1.15, 0.14, cx - 5.7, 0.58, -91.5, postMat);
      addBox(staticGroup, 0.14, 1.15, 0.14, cx + 5.7, 0.58, -91.5, postMat);
    });

    // Tennis court perimeter mesh fence
    const fenceMat = new THREE.MeshBasicMaterial({ color: 0x4a7856, wireframe: true, transparent: true, opacity: 0.35 });
    const fenceWallN = new THREE.Mesh(new THREE.PlaneGeometry(29.5, 4.0), fenceMat);
    fenceWallN.position.set(45.75, 2.0, -108.4);
    const fenceWallE = new THREE.Mesh(new THREE.PlaneGeometry(34.0, 4.0), fenceMat);
    fenceWallE.rotation.y = Math.PI / 2;
    fenceWallE.position.set(60.4, 2.0, -91.5);
    staticGroup.add(fenceWallN, fenceWallE);

    // =========================================================================
    // 6. ATHLETIC BUILDINGS (体育館・トレーニングルーム・格技室 — 1:1 true meters)
    // =========================================================================
    const athletic1FGroup = new THREE.Group();
    const athleticRoofGroup = new THREE.Group();
    athleticRoofGroup.name = 'CampusAthleticRoofs';
    scene.add(athletic1FGroup);
    scene.add(athleticRoofGroup);

    function buildGymnasium() {
      const gymBody = new THREE.Group();
      const gymRoof = new THREE.Group();
      const wallMat = new THREE.MeshStandardMaterial({ color: COLORS.gymWall, roughness: 0.72 });
      const winBandMat = new THREE.MeshStandardMaterial({ color: 0x90b5d6, roughness: 0.35 });
      const blueRoofMat = new THREE.MeshStandardMaterial({ color: COLORS.gymBlue, roughness: 0.48 });
      const blueRibMat = new THREE.MeshStandardMaterial({ color: COLORS.gymBlueDark, roughness: 0.52 });

      // Main hall walls (27.6m W x 35.0m L, X:-0.8..26.8, Z:-108.4..-73.4)
      const cx = 13.0, cz = -90.9, w = 27.6, l = 35.0, h = 8.2;
      addBox(gymBody, w, h, l, cx, h / 2, cz, wallMat);

      // Side windows bands
      addBox(gymBody, w + 0.16, 2.0, l - 4, cx, 5.8, cz, winBandMat, false, false);
      addBox(gymBody, w - 4, 2.0, l + 0.16, cx, 5.8, cz, winBandMat, false, false);

      // Vertical pilasters along East & West walls
      for (let z = -106; z <= -75; z += 5.1) {
        addBox(gymBody, 0.6, h + 0.1, 0.7, cx - w / 2 - 0.1, h / 2, z, wallMat);
        // 東面南端（体育館入口ポーチ・引き戸・AEDボックス位置）は付柱を省略して入口をすっきり見せる
        if (z < -77.5) addBox(gymBody, 0.6, h + 0.1, 0.7, cx + w / 2 + 0.1, h / 2, z, wallMat);
      }

      // Iconic arched barrel-vault blue roof (かまぼこ型)
      const archShape = new THREE.Shape();
      const halfW = w / 2 + 0.6;
      const archH = 5.2;
      archShape.moveTo(-halfW, 0);
      archShape.quadraticCurveTo(0, archH * 2, halfW, 0);
      archShape.lineTo(-halfW, 0);

      const archGeo = new THREE.ExtrudeGeometry(archShape, {
        depth: l + 1.2,
        bevelEnabled: false,
        curveSegments: 24
      });
      const archMesh = new THREE.Mesh(archGeo, blueRoofMat);
      archMesh.position.set(cx, h - 0.05, cz - (l + 1.2) / 2);
      archMesh.castShadow = true;
      archMesh.receiveShadow = true;
      gymRoof.add(archMesh);

      for (let z = -106; z <= -75; z += 5.1) {
        const ribGeo = new THREE.ExtrudeGeometry(archShape, { depth: 0.4, bevelEnabled: false, curveSegments: 20 });
        const rib = new THREE.Mesh(ribGeo, blueRibMat);
        rib.scale.set(1.015, 1.02, 1);
        rib.position.set(cx, h - 0.05, z - 0.2);
        gymRoof.add(rib);
      }

      const gableFaceMat = new THREE.MeshStandardMaterial({ color: 0xe6ecf2, roughness: 0.7 });
      const gableGeo = new THREE.ShapeGeometry(archShape, 20);
      const gableS = new THREE.Mesh(gableGeo, gableFaceMat);
      gableS.scale.set(0.95, 0.92, 1);
      gableS.position.set(cx, h - 0.02, cz + l / 2 + 0.62);
      const gableN = gableS.clone();
      gableN.rotation.y = Math.PI;
      gableN.position.z = cz - l / 2 - 0.62;
      gymRoof.add(gableS, gableN);

      // East annex
      addBox(gymBody, 3.4, 4.4, 26, 28.5, 2.2, -90.9, wallMat);
      addBox(gymRoof, 3.7, 0.32, 26.4, 28.5, 4.55, -90.9, new THREE.MeshStandardMaterial({ color: COLORS.roofGray }));

      athletic1FGroup.add(gymBody);
      athleticRoofGroup.add(gymRoof);
    }
    buildGymnasium();

    // -------------------------------------------------------------------------
    // 6B. 体育館入口（実写準拠）：かまぼこ型アーチ屋根付きスロープ＋一段高い入口ポーチ
    //     ＋外置き下駄箱・引き戸サッシ＋入口左外壁の白い壁掛け AED ボックス
    //     すべて軽量基本ジオメトリ＋MeshLambertMaterial、castShadow=false（Walk Mode 側は解析高さで接地）
    //     ※ AED ボックス中心座標は js/aed-data.js の 'aed-gym-entrance' と完全一致（GYM_AED_BOX_POS）
    // -------------------------------------------------------------------------
    const GYM_AED_BOX_POS = { x: 26.96, y: 1.8, z: -74.0 };
    function buildGymEntrance() {
      const grp = new THREE.Group();
      grp.name = 'GymEntranceApproach';
      const GX = 26.8;                       // 体育館東面
      const PORCH_Y = 0.5;                   // 入口ポーチ上面（地上 +0.5m）
      const PX2 = 29.0, PZ1 = -77.85, PZ2 = -73.0;
      const RX1 = 29.0, RX2 = 34.6, RZ1 = -74.9, RZ2 = -73.1; // スロープ（西＝高 / 東＝低）
      const rampY = (x) => PORCH_Y * Math.max(0, Math.min(1, (RX2 - x) / (RX2 - RX1)));

      const concMat = new THREE.MeshLambertMaterial({ color: 0xc4c6c2 });
      const curbMat = new THREE.MeshLambertMaterial({ color: 0xaeb1ad });
      const silverMat = new THREE.MeshLambertMaterial({ color: 0xd6dbe0, emissive: 0x2a2d30 });
      const steelMat = new THREE.MeshLambertMaterial({ color: 0x8b9298 });
      const archRoofMat = new THREE.MeshLambertMaterial({ color: 0x747c83, side: THREE.DoubleSide });
      const beigeMat = new THREE.MeshLambertMaterial({ color: 0xc6b08a });
      const sashMat = new THREE.MeshLambertMaterial({ color: 0xa9afb5 });
      const glassMat = new THREE.MeshLambertMaterial({ color: 0x5a6c7c });
      const whiteMat = new THREE.MeshLambertMaterial({ color: 0xf2f3f1 });
      const blackMat = new THREE.MeshLambertMaterial({ color: 0x1b1d20 });

      const box = (x1, x2, y1, y2, z1, z2, mat) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, y2 - y1, z2 - z1), mat);
        m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
        m.castShadow = false;
        m.receiveShadow = true;
        grp.add(m);
        return m;
      };
      // 側面プロファイル（XY）を Z 方向へ押し出す傾斜ソリッド
      const sideExtrude = (pts, z1, z2, mat) => {
        const shape = new THREE.Shape();
        shape.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
        shape.lineTo(pts[0][0], pts[0][1]);
        const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: z2 - z1, bevelEnabled: false }), mat);
        m.position.z = z1;
        m.castShadow = false;
        m.receiveShadow = true;
        grp.add(m);
        return m;
      };
      const pipeGeo = new THREE.CylinderGeometry(0.022, 0.022, 1, 6);
      const upV = new THREE.Vector3(0, 1, 0);
      const pipe = (x1, y1, z1, x2, y2, z2, mat = silverMat) => {
        const a = new THREE.Vector3(x1, y1, z1);
        const d = new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1);
        const len = d.length();
        const m = new THREE.Mesh(pipeGeo, mat);
        m.scale.set(1, len, 1);
        m.quaternion.setFromUnitVectors(upV, d.normalize());
        m.position.copy(a).addScaledVector(d, len * 0.5);
        m.castShadow = false;
        grp.add(m);
        return m;
      };

      // 1) 一段高い入口ポーチ（踊り場スラブ）＋緩やかに登るコンクリートスロープ
      box(GX, PX2, 0, PORCH_Y, PZ1, PZ2, concMat);
      sideExtrude([[RX1, 0], [RX2, 0], [RX2, 0.012], [RX1, PORCH_Y]], RZ1, RZ2, concMat);
      // 両側のコンクリート縁石（立ち上がり 0.15m、スロープ勾配に追従）
      [[RZ1 - 0.15, RZ1], [RZ2, RZ2 + 0.15]].forEach(([z1, z2]) => {
        sideExtrude([[RX1, 0], [RX2, 0], [RX2, 0.15], [RX1, PORCH_Y + 0.15]], z1, z2, curbMat);
      });

      // 2) シルバー金属パイプ手すり（スロープ両側＋ポーチ南縁）
      const RAIL_H = 0.9;
      [RZ1 - 0.075, RZ2 + 0.075].forEach((rz) => {
        pipe(RX1, PORCH_Y + RAIL_H, rz, RX2, RAIL_H, rz);
        pipe(RX1, PORCH_Y + RAIL_H - 0.45, rz, RX2, RAIL_H - 0.45, rz);
        for (let x = RX1 + 0.25; x <= RX2 - 0.1; x += 1.35) {
          pipe(x, rampY(x) + 0.15, rz, x, rampY(x) + RAIL_H, rz);
        }
      });
      const porchRailZ = PZ2 - 0.05;
      pipe(GX + 0.3, PORCH_Y + RAIL_H, porchRailZ, RX1, PORCH_Y + RAIL_H, porchRailZ);
      [GX + 0.3, 27.95].forEach((x) => pipe(x, PORCH_Y, porchRailZ, x, PORCH_Y + RAIL_H, porchRailZ));

      // 3) 支柱で支えた緩やかなかまぼこ型（アーチ）通路屋根（明るいグレー〜オフホワイト系、東端は 45°マイターで南北通路と完全連結）
      const W_CX = 35.8, AZC = -74.0, A_HALF_W = 1.25, A_RISE = 0.4, A_CROWN = 3.35;
      const AR = (A_HALF_W * A_HALF_W + A_RISE * A_RISE) / (2 * A_RISE);
      const AHA = Math.asin(A_HALF_W / AR);
      const A_SPRING = A_CROWN - A_RISE;
      const archY = (u) => A_CROWN - AR + Math.sqrt(Math.max(0, AR * AR - u * u));
      archRoofMat.color.setHex(0xd4d8dc);
      steelMat.color.setHex(0x9098a0);

      // E-W スロープ屋根（X=26.8 体育館外壁 〜 45°マイター X=35.8-v）
      {
        const segs = 12;
        const pos = [];
        const idx = [];
        for (let i = 0; i <= segs; i++) {
          const v = -A_HALF_W + (2 * A_HALF_W * i) / segs;
          const y = archY(v);
          pos.push(GX, y, AZC + v, W_CX - v, y, AZC + v);
        }
        for (let i = 0; i < segs; i++) {
          const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
          idx.push(a, b, d, a, d, c);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        const archRoof = new THREE.Mesh(geo, archRoofMat);
        archRoof.castShadow = false;
        archRoof.receiveShadow = true;
        archRoof.name = 'GymApproachArchRoof';
        grp.add(archRoof);
      }
      const ribGeo = new THREE.TorusGeometry(AR, 0.032, 4, 12, AHA * 2);
      ribGeo.rotateZ(Math.PI / 2 - AHA);
      ribGeo.rotateY(Math.PI / 2);
      for (let x = GX + 0.5; x <= W_CX - A_HALF_W - 0.3; x += 1.65) {
        const rib = new THREE.Mesh(ribGeo, steelMat);
        rib.position.set(x, A_CROWN - AR - 0.025, AZC);
        rib.castShadow = false;
        grp.add(rib);
      }
      // 縁桁（南縁は内角 X=34.55 まで、北縁は外角 X=37.05 まで）
      box(GX, W_CX - A_HALF_W, A_SPRING - 0.12, A_SPRING + 0.02, AZC + A_HALF_W - 0.05, AZC + A_HALF_W + 0.05, steelMat);
      box(GX, W_CX + A_HALF_W, A_SPRING - 0.12, A_SPRING + 0.02, AZC - A_HALF_W - 0.05, AZC - A_HALF_W + 0.05, steelMat);
      // 細い支柱（通路外縁のみ）
      [28.95, 31.5, 34.55].forEach((x) => {
        box(x - 0.045, x + 0.045, 0, A_SPRING - 0.1, AZC + A_HALF_W - 0.045, AZC + A_HALF_W + 0.045, steelMat);
      });
      [28.95, 31.5, 34.1].forEach((x) => {
        box(x - 0.045, x + 0.045, 0, A_SPRING - 0.1, AZC - A_HALF_W - 0.045, AZC - A_HALF_W + 0.045, steelMat);
      });
      // ポーチ折れ曲がり部（入口ドア・下駄箱上）の連続屋根：スロープアーチ北縁〜付属棟壁まで隙間ゼロ
      box(GX, PX2 + 0.08, 3.00, 3.12, PZ1 - 0.05, AZC - A_HALF_W + 0.06, archRoofMat);
      box(PX2 - 0.02, PX2 + 0.08, 2.86, 3.12, PZ1 - 0.05, AZC - A_HALF_W + 0.05, steelMat);
      box(PX2 - 0.045, PX2 + 0.045, PORCH_Y, 2.88, PZ1 + 0.05, PZ1 + 0.14, steelMat);

      // 4) 入口まわりのベージュ外壁・引き戸サッシ
      box(GX, GX + 0.06, PORCH_Y, 2.98, PZ1, -73.45, beigeMat);
      box(GX + 0.06, GX + 0.12, PORCH_Y, PORCH_Y + 2.25, -76.7, -74.6, sashMat);
      box(GX + 0.12, GX + 0.14, PORCH_Y + 0.08, PORCH_Y + 2.17, -76.62, -75.68, glassMat);
      box(GX + 0.12, GX + 0.14, PORCH_Y + 0.08, PORCH_Y + 2.17, -75.62, -74.68, glassMat);

      // 5) 外置き下駄箱（木目〜ベージュ、正面＝南向きにローポリ区画テクスチャ）
      const rackCanvas = document.createElement('canvas');
      rackCanvas.width = 128;
      rackCanvas.height = 96;
      const rc = rackCanvas.getContext('2d');
      rc.fillStyle = '#b58a57';
      rc.fillRect(0, 0, 128, 96);
      const shoeCols = ['#f1f1ef', '#2b2f36', '#d64545', '#3f6fb5', '#e8e3d6'];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 6; c++) {
          const x = 4 + c * 20.5, y = 4 + r * 23;
          rc.fillStyle = '#4a3624';
          rc.fillRect(x, y, 17.5, 19);
          if ((r * 7 + c * 3) % 4 !== 0) {
            rc.fillStyle = shoeCols[(r * 5 + c) % shoeCols.length];
            rc.fillRect(x + 2, y + 12, 13.5, 6);
          }
        }
      }
      const rackTex = new THREE.CanvasTexture(rackCanvas);
      rackTex.colorSpace = THREE.SRGBColorSpace;
      const woodMat = new THREE.MeshLambertMaterial({ color: 0xb58a57 });
      const rackFrontMat = new THREE.MeshLambertMaterial({ map: rackTex });
      const rack = box(27.2, 28.85, PORCH_Y, PORCH_Y + 1.25, PZ1, PZ1 + 0.4, woodMat);
      rack.material = [woodMat, woodMat, woodMat, woodMat, rackFrontMat, woodMat];

      // 6) 入口ドアすぐ左の白い壁掛け AED 収納ボックス（初回1回生成の CanvasTexture）
      const aedCanvas = document.createElement('canvas');
      aedCanvas.width = 200;
      aedCanvas.height = 240;
      const ac = aedCanvas.getContext('2d');
      ac.fillStyle = '#f3f4f2';
      ac.fillRect(0, 0, 200, 240);
      ac.fillStyle = '#ffffff';
      ac.fillRect(28, 26, 150, 54);
      ac.strokeStyle = '#d7d9dc';
      ac.lineWidth = 2;
      ac.strokeRect(28, 26, 150, 54);
      // 赤いハート＋黄色の稲妻矢印
      ac.fillStyle = '#e0262f';
      ac.beginPath();
      ac.moveTo(56, 70);
      ac.bezierCurveTo(30, 54, 34, 32, 47, 33);
      ac.bezierCurveTo(52, 33, 55, 37, 56, 41);
      ac.bezierCurveTo(57, 37, 60, 33, 65, 33);
      ac.bezierCurveTo(78, 32, 82, 54, 56, 70);
      ac.fill();
      ac.strokeStyle = '#f5b700';
      ac.lineWidth = 3;
      ac.beginPath();
      ac.moveTo(42, 56);
      ac.lineTo(56, 50);
      ac.lineTo(54, 57);
      ac.lineTo(70, 49);
      ac.stroke();
      ac.fillStyle = '#e0262f';
      ac.font = 'bold 34px sans-serif';
      ac.textBaseline = 'middle';
      ac.fillText('AED', 84, 52);
      ac.fillStyle = '#222';
      ac.font = 'bold 9px sans-serif';
      ac.fillText('扉を開けると警報が鳴ります', 46, 74);
      // 中央の小窓
      ac.fillStyle = '#2e3a44';
      ac.fillRect(70, 104, 80, 38);
      ac.fillStyle = '#c9a85a';
      ac.beginPath();
      ac.arc(100, 128, 13, 0, Math.PI * 2);
      ac.fill();
      ac.strokeStyle = '#9aa0a6';
      ac.lineWidth = 3;
      ac.strokeRect(70, 104, 80, 38);
      const aedTex = new THREE.CanvasTexture(aedCanvas);
      aedTex.colorSpace = THREE.SRGBColorSpace;
      const aedFrontMat = new THREE.MeshLambertMaterial({ map: aedTex });
      const AB = GYM_AED_BOX_POS;
      const aedGroup = new THREE.Group();
      aedGroup.name = 'GymEntranceAEDBox';
      const aedBody = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.6, 0.5),
        [aedFrontMat, whiteMat, whiteMat, whiteMat, whiteMat, whiteMat]);
      aedBody.position.set(AB.x, AB.y, AB.z);
      aedGroup.add(aedBody);
      const aedLid = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.58), whiteMat);
      aedLid.position.set(AB.x + 0.03, AB.y + 0.33, AB.z);
      aedGroup.add(aedLid);
      const aedLidGap = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.035, 0.48), blackMat);
      aedLidGap.position.set(AB.x + 0.005, AB.y + 0.305, AB.z);
      aedGroup.add(aedLidGap);
      const aedHandle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.035), blackMat);
      aedHandle.position.set(AB.x + 0.115, AB.y - 0.04, AB.z + 0.2);
      aedGroup.add(aedHandle);
      aedGroup.traverse((o) => { if (o.isMesh) o.castShadow = false; });
      grp.add(aedGroup);

      // 影は常に OFF（建物透過モードの solid 復帰時にも castShadow を再有効化させない）
      grp.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.userData.origCastShadow = false; } });
      athletic1FGroup.add(grp);
    }
    buildGymEntrance();


    // Training Room (トレーニングルーム), Martial Arts Hall (格技室) & Continuous Arched Walkway
    function buildSubAthleticBuildings() {
      const wallMat = new THREE.MeshStandardMaterial({ color: COLORS.specialWall, roughness: 0.78 });
      const trainingRoofMat = new THREE.MeshStandardMaterial({ color: COLORS.trainingRoof, roughness: 0.72 });

      // Training Room (16.5m x 9.5m, X:38.0..54.5, Z:-67.5..-58.0) with dark slate roof
      addBox(athletic1FGroup, 16.5, 4.0, 9.5, 46.25, 2.0, -62.75, wallMat);
      addBox(athleticRoofGroup, 17.0, 0.38, 10.0, 46.25, 4.18, -62.75, trainingRoofMat);

      // Martial Arts Hall / Dojo (格技室, 16.5m x 15.5m, X:38.0..54.5, Z:-54.5..-39.0) with light gray hipped roof
      addBox(athletic1FGroup, 16.5, 5.0, 15.5, 46.25, 2.5, -46.75, wallMat);
      const hipRoof = new THREE.Mesh(
        new THREE.ConeGeometry(12.2, 3.8, 4),
        new THREE.MeshStandardMaterial({ color: COLORS.dojoRoof, roughness: 0.75 })
      );
      hipRoof.position.set(46.25, 6.9, -46.75);
      hipRoof.rotation.y = Math.PI / 4;
      hipRoof.scale.set(1.04, 1, 0.98);
      hipRoof.castShadow = true;
      hipRoof.receiveShadow = true;
      athleticRoofGroup.add(hipRoof);

      // -----------------------------------------------------------------------
      // 特別教室棟 1F 東側面庇 〜 南北かまぼこ型アーチ通路屋根 〜 格技室玄関アーチ庇
      // （軽量基本ジオメトリ + MeshLambertMaterial、castShadow=false、体育館スロープ屋根と一体連続）
      // -----------------------------------------------------------------------
      const walkGrp = new THREE.Group();
      walkGrp.name = 'NorthArchedWalkway';
      const archRoofMat = new THREE.MeshLambertMaterial({ color: 0xd4d8dc, side: THREE.DoubleSide });
      const steelMat = new THREE.MeshLambertMaterial({ color: 0x9098a0 });
      const wBox = (x1, x2, y1, y2, z1, z2, mat) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, y2 - y1, z2 - z1), mat);
        m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
        m.castShadow = false;
        m.receiveShadow = true;
        walkGrp.add(m);
        return m;
      };

      const W_CX = 35.8, W_CZ = -74.0, Z_SOUTH = -26.0;
      const A_HALF_W = 1.25, A_RISE = 0.4, A_CROWN = 3.35, A_SPRING = A_CROWN - A_RISE;
      const AR = (A_HALF_W * A_HALF_W + A_RISE * A_RISE) / (2 * A_RISE);
      const AHA = Math.asin(A_HALF_W / AR);
      const archY = (u) => A_CROWN - AR + Math.sqrt(Math.max(0, AR * AR - u * u));

      // 1) 南北かまぼこ型アーチ屋根（Z=-26.0 〜 L字45°マイター Z=-74.0-u）
      {
        const segs = 12;
        const pos = [];
        const idx = [];
        for (let i = 0; i <= segs; i++) {
          const u = -A_HALF_W + (2 * A_HALF_W * i) / segs;
          const y = archY(u);
          pos.push(W_CX + u, y, Z_SOUTH, W_CX + u, y, W_CZ - u);
        }
        for (let i = 0; i < segs; i++) {
          const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
          idx.push(a, c, d, a, d, b);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        const nsArch = new THREE.Mesh(geo, archRoofMat);
        nsArch.castShadow = false;
        nsArch.receiveShadow = true;
        nsArch.name = 'NorthWalkwayArchRoof';
        walkGrp.add(nsArch);
      }
      // 等間隔のアーチリブ（Z=-26.2 〜 -71.8）
      const nsRibGeo = new THREE.TorusGeometry(AR, 0.032, 4, 12, AHA * 2);
      nsRibGeo.rotateZ(Math.PI / 2 - AHA);
      for (let z = Z_SOUTH - 0.3; z >= W_CZ + A_HALF_W + 0.4; z -= 2.4) {
        const rib = new THREE.Mesh(nsRibGeo, steelMat);
        rib.position.set(W_CX, A_CROWN - AR - 0.025, z);
        rib.castShadow = false;
        walkGrp.add(rib);
      }
      // 東西の縁桁（西は内角 Z=-72.75 まで、東は外角 Z=-75.25 まで）
      wBox(W_CX - A_HALF_W - 0.05, W_CX - A_HALF_W + 0.05, A_SPRING - 0.12, A_SPRING + 0.02, W_CZ + A_HALF_W, Z_SOUTH, steelMat);
      wBox(W_CX + A_HALF_W - 0.05, W_CX + A_HALF_W + 0.05, A_SPRING - 0.12, A_SPRING + 0.02, W_CZ - A_HALF_W, Z_SOUTH, steelMat);
      // 細い支柱（通路両外縁のみ・格技室入口前は開放）
      [-26.5, -33.5, -40.5, -47.5, -54.5, -61.5, -68.5].forEach((z) => {
        wBox(W_CX - A_HALF_W - 0.045, W_CX - A_HALF_W + 0.045, 0, A_SPRING - 0.1, z - 0.045, z + 0.045, steelMat);
      });
      [-26.5, -33.5, -40.5, -53.5, -60.5, -67.5, W_CZ - A_HALF_W].forEach((z) => {
        wBox(W_CX + A_HALF_W - 0.045, W_CX + A_HALF_W + 0.045, 0, A_SPRING - 0.1, z - 0.045, z + 0.045, steelMat);
      });

      // 2) 特別教室棟 1F 東側面 外壁沿いの連続庇屋根（X=34.50..37.05, Z=-26.05..-13.10）
      //    南端は 特別教室棟2F外廊下端(-13.1)、北端は南北アーチ通路(-26.0)へ隙間なく連結
      wBox(34.50, W_CX + A_HALF_W, A_SPRING, A_SPRING + 0.13, Z_SOUTH - 0.05, -13.10, archRoofMat);
      wBox(W_CX + A_HALF_W - 0.06, W_CX + A_HALF_W + 0.05, A_SPRING - 0.12, A_SPRING + 0.13, Z_SOUTH - 0.05, -13.10, steelMat);
      wBox(34.50, 34.62, A_SPRING - 0.12, A_SPRING + 0.02, Z_SOUTH - 0.05, -13.10, steelMat);
      [-14.2, -18.1, -22.0].forEach((z) => {
        wBox(W_CX + A_HALF_W - 0.045, W_CX + A_HALF_W + 0.045, 0, A_SPRING - 0.1, z - 0.045, z + 0.045, steelMat);
      });

      // 3) 格技室 玄関前の一回り大きめのかまぼこ型アーチキャノピー庇（X=36.85..38.15, Z=-49.35..-44.15）
      {
        const DZ = -46.75, DHW = 2.6, DRISE = 0.68, DCROWN = 4.06, DSPRING = DCROWN - DRISE;
        const DR = (DHW * DHW + DRISE * DRISE) / (2 * DRISE);
        const DHA = Math.asin(DHW / DR);
        const dRoof = new THREE.Mesh(
          new THREE.CylinderGeometry(DR, DR, 1.35, 14, 1, true, Math.PI / 2 - DHA, DHA * 2),
          archRoofMat
        );
        dRoof.rotation.z = Math.PI / 2;
        dRoof.position.set(37.5, DCROWN - DR, DZ);
        dRoof.castShadow = false;
        dRoof.receiveShadow = true;
        dRoof.name = 'DojoEntranceArchCanopy';
        walkGrp.add(dRoof);
        const dRibGeo = new THREE.TorusGeometry(DR, 0.04, 4, 14, DHA * 2);
        dRibGeo.rotateZ(Math.PI / 2 - DHA);
        dRibGeo.rotateY(Math.PI / 2);
        [36.86, 37.5, 38.05].forEach((rx) => {
          const r = new THREE.Mesh(dRibGeo, steelMat);
          r.position.set(rx, DCROWN - DR - 0.02, DZ);
          r.castShadow = false;
          walkGrp.add(r);
        });
        [DZ - DHW, DZ + DHW].forEach((ez) => {
          wBox(36.82, 38.15, DSPRING - 0.12, DSPRING + 0.03, ez - 0.06, ez + 0.06, steelMat);
          wBox(36.90, 37.02, 0, DSPRING - 0.1, ez - 0.06, ez + 0.06, steelMat);
        });
      }

      walkGrp.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.userData.origCastShadow = false; } });
      athletic1FGroup.add(walkGrp);
    }
    buildSubAthleticBuildings();

    // =========================================================================
    // 7. STYLIZED ILLUSTRATIVE TREES (shared geometries/materials + seasonal foliage types + gentle breeze sway)
    //    Tree types: 'sakura' (桜) | 'deciduous' (ケヤキ・イチョウ・モミジ等) | 'evergreen' (松・常緑樹)
    // =========================================================================
    const swayingFoliage = [];
    const deciduousCrownNodes = [];
    const winterBranchNodes = [];
    const sharedTreeTrunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 2.2, 6);
    const sharedTreeBranchGeo = new THREE.CylinderGeometry(0.05, 0.11, 1.55, 5);
    const sharedTreeCrown1Geo = new THREE.DodecahedronGeometry(1.75, 1);
    const sharedTreeCrown2Geo = new THREE.DodecahedronGeometry(1.25, 1);
    const sharedTreeTrunkMat = new THREE.MeshLambertMaterial({ color: COLORS.trunk });

    // Dedicated shared material pools per tree category (3 tone variants each; zero mesh cloning on season switch)
    const treeLeafPools = {
      sakura:    [COLORS.leaf2, COLORS.leaf1, COLORS.leaf2].map((c) => new THREE.MeshLambertMaterial({ color: c })),
      deciduous: [COLORS.leaf1, COLORS.leaf2, COLORS.leaf3].map((c) => new THREE.MeshLambertMaterial({ color: c })),
      evergreen: [COLORS.leaf3, COLORS.leaf1, COLORS.leaf3].map((c) => new THREE.MeshLambertMaterial({ color: c }))
    };
    const jokoanSeasonalMats = {
      mapleGreen: null,
      mapleOlive: null,
      mapleAutumn: null,
      camelliaDark: null,
      camelliaMid: null
    };

    function addTree(x, z, scale = 1.0, tone = 0, parent = staticGroup, treeType = 'deciduous') {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(sharedTreeTrunkGeo, sharedTreeTrunkMat);
      trunk.scale.setScalar(scale);
      trunk.position.y = 1.1 * scale;
      trunk.castShadow = true;
      tree.add(trunk);

      const pool = treeLeafPools[treeType] || treeLeafPools.deciduous;
      const leafMat = pool[tone % pool.length];
      const crown = new THREE.Group();
      crown.position.set(0, 2.2 * scale, 0);
      tree.add(crown);

      const c1 = new THREE.Mesh(sharedTreeCrown1Geo, leafMat);
      c1.scale.setScalar(scale);
      c1.position.set(0, 0.8 * scale, 0);
      c1.castShadow = true;
      c1.receiveShadow = true;
      crown.add(c1);

      const c2 = new THREE.Mesh(sharedTreeCrown2Geo, leafMat);
      c2.scale.setScalar(scale);
      c2.position.set(0.8 * scale, 0.35 * scale, 0.5 * scale);
      c2.castShadow = false;
      crown.add(c2);

      swayingFoliage.push({ node: crown, phase: x * 0.23 + z * 0.17, amp: 0.026 });

      // Bare winter silhouette twigs for sakura & deciduous trees (hidden except in Walk Mode winter)
      if (treeType !== 'evergreen') {
        deciduousCrownNodes.push(crown);
        const winterGrp = new THREE.Group();
        winterGrp.position.set(0, 2.05 * scale, 0);
        winterGrp.visible = false;
        const b1 = new THREE.Mesh(sharedTreeBranchGeo, sharedTreeTrunkMat);
        b1.scale.setScalar(scale);
        b1.position.set(0.42 * scale, 0.52 * scale, 0.18 * scale);
        b1.rotation.set(0.24, 0, -0.58);
        const b2 = new THREE.Mesh(sharedTreeBranchGeo, sharedTreeTrunkMat);
        b2.scale.setScalar(scale * 0.88);
        b2.position.set(-0.38 * scale, 0.60 * scale, -0.22 * scale);
        b2.rotation.set(-0.32, 0, 0.54);
        const b3 = new THREE.Mesh(sharedTreeBranchGeo, sharedTreeTrunkMat);
        b3.scale.setScalar(scale * 0.76);
        b3.position.set(0.08 * scale, 0.82 * scale, -0.34 * scale);
        b3.rotation.set(-0.48, 0, -0.18);
        winterGrp.add(b1, b2, b3);
        tree.add(winterGrp);
        winterBranchNodes.push(winterGrp);
      }

      tree.position.set(x, 0, z);
      parent.add(tree);
    }

    // Trees placed in 1:1 true meters: [x, z, scale, tone, treeType ('sakura' | 'deciduous' | 'evergreen')]
    const treeCoords = [
      // Rotary island & south-west entrance canopy (cherry & maple mix framing the front gate!)
      [-32.5, 40.2, 1.25, 0, 'sakura'],    [-27.5, 42.0, 1.15, 1, 'deciduous'], [-25.0, 39.2, 1.05, 2, 'evergreen'],
      [-43.5, 29.8, 1.3, 2, 'deciduous'],  [-49.0, 30.8, 1.2, 0, 'sakura'],     [-54.0, 29.5, 1.15, 1, 'evergreen'],
      // South front promenade & east garden (east corner cleared for 常香庵 Japanese tea garden)
      [-10.5, 31.2, 1.2, 1, 'sakura'],     [-4.0, 32.5, 1.15, 0, 'deciduous'],  [1.5, 31.0, 1.1, 2, 'evergreen'],
      [-3.0, 41.8, 1.05, 0, 'sakura'],
      // Media Center south triangular lawn, NE pocket & east lush border
      [39.0, 33.0, 1.2, 0, 'deciduous'],   [41.0, 41.5, 1.15, 2, 'sakura'],     [49.5, 42.0, 1.2, 1, 'evergreen'],
      [56.5, 27.5, 1.1, 0, 'deciduous'],   [61.2, 30.5, 1.15, 2, 'evergreen'],
      [66.5, 15.0, 1.35, 2, 'deciduous'],  [67.0, 6.0, 1.25, 0, 'sakura'],      [66.5, -2.5, 1.3, 1, 'evergreen'],
      // South perimeter hedge row (split cleanly around SE south road branch)
      [-18, 61.5, 1.2, 2, 'sakura'],       [-8, 61.5, 1.15, 0, 'deciduous'],    [2, 61.5, 1.25, 1, 'sakura'],
      [12, 61.5, 1.1, 2, 'evergreen'],     [22, 61.5, 1.2, 0, 'deciduous'],     [32, 61.5, 1.15, 1, 'sakura'],
      [42, 61.5, 1.25, 2, 'deciduous'],    [52, 61.5, 1.15, 0, 'evergreen'],    [69.5, 61.5, 1.1, 2, 'evergreen'],
      // East perimeter trees
      [69.5, 36, 1.15, 0, 'deciduous'],    [69.5, 22, 1.1, 1, 'evergreen'],     [69.5, -14, 1.15, 0, 'deciduous'],
      [69.5, -26, 1.15, 1, 'sakura'],      [69.5, -42, 1.2, 2, 'evergreen'],    [63.5, -82, 1.25, 0, 'deciduous'],
      [63.5, -98, 1.2, 2, 'evergreen'],
      // North-west special building rear trees & sports ground border
      [-40.5, -28.2, 1.35, 2, 'deciduous'], [-49.5, -28.2, 1.25, 0, 'sakura'],  [-55.5, -28.2, 1.20, 1, 'evergreen'],
      [-10, -78, 1.15, 0, 'deciduous'],     [-10, -96, 1.25, 2, 'evergreen'],   [-64.5, 28, 1.05, 2, 'sakura'],
      [-64.5, 62, 1.1, 1, 'deciduous']
    ];
    treeCoords.forEach(([x, z, s, t, type]) => addTree(x, z, s, t, staticGroup, type));

    // =========================================================================
    // 7A. JAPANESE TEA GARDEN & SUKIYA GATE "常香庵 (Joko-an)" (Front-East Garden)
    //     Lives inside staticGroup so Bousai building ghost mode never affects it
    // =========================================================================
    (function buildJokoanTeaGarden() {
      const gardenGroup = new THREE.Group();
      gardenGroup.name = 'JokoanTeaGarden';
      staticGroup.add(gardenGroup);

      const gY = 0.16; // Exact top surface of frontEastGardenPts lawn
      const gateX = 17.2;
      const gateZ = 34.6;
      const gateRotY = 0.24; // Gently angled SE facing the stepping-stone approach

      // --- 1) Organic Moss-Green & Fallen-Leaf Earth Patches (mild polygonOffset only against base lawn) ---
      const mossPatchMat = new THREE.MeshLambertMaterial({
        color: 0x597047,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1
      });
      const leafSoilMat = new THREE.MeshLambertMaterial({
        color: 0x7b6347,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -2
      });
      const addOrganicPatch = (x, z, rx, rz, rotY, yOff, mat) => {
        const m = new THREE.Mesh(new THREE.CircleGeometry(1, 14), mat);
        m.rotation.x = -Math.PI / 2;
        m.rotation.z = rotY;
        m.scale.set(rx, rz, 1);
        m.position.set(x, gY + yOff, z);
        m.receiveShadow = true;
        gardenGroup.add(m);
      };
      addOrganicPatch(18.6, 36.2, 6.8, 7.6, 0.25, 0.012, mossPatchMat);
      addOrganicPatch(19.4, 31.2, 6.2, 4.0, -0.15, 0.012, mossPatchMat);
      addOrganicPatch(20.5, 38.4, 4.4, 5.2, 0.35, 0.018, leafSoilMat);
      addOrganicPatch(16.0, 32.8, 3.6, 3.2, -0.22, 0.018, leafSoilMat);
      addOrganicPatch(22.2, 34.4, 3.2, 2.8, 0.18, 0.018, leafSoilMat);

      // --- 2) Natural Granite Stepping Stones (飛び石: S-curve approach -> Gate -> 本館右端小庇前) ---
      const stoneMats = [
        new THREE.MeshStandardMaterial({ color: 0x787d82, roughness: 0.88 }),
        new THREE.MeshStandardMaterial({ color: 0x6c7176, roughness: 0.90 }),
        new THREE.MeshStandardMaterial({ color: 0x83888b, roughness: 0.86 })
      ];
      const stoneGeo = new THREE.BoxGeometry(1, 1, 1);
      const addSteppingStone = (x, z, w, d, rotY, toneIdx = 0) => {
        const s = new THREE.Mesh(stoneGeo, stoneMats[toneIdx % stoneMats.length]);
        s.scale.set(w, 0.075, d);
        s.position.set(x, gY + 0.056, z);
        s.rotation.y = rotY;
        s.castShadow = true;
        s.receiveShadow = true;
        gardenGroup.add(s);
      };

      // Front S-curve stepping stones from SE garden border (X:23.6, Z:44.8) to Gate front (X:17.8, Z:36.2)
      const frontStones = [
        [23.3, 44.7, 0.74, 0.44, 0.56],
        [22.4, 43.6, 0.72, 0.44, 0.48],
        [21.4, 42.5, 0.74, 0.43, 0.36],
        [20.4, 41.4, 0.72, 0.44, 0.28],
        [19.5, 40.3, 0.74, 0.44, 0.22],
        [18.8, 39.1, 0.72, 0.44, 0.16],
        [18.2, 37.9, 0.76, 0.46, 0.20],
        [17.7, 36.7, 0.74, 0.44, 0.24]
      ];
      frontStones.forEach(([sx, sz, sw, sd, sr], idx) => addSteppingStone(sx, sz, sw, sd, sr, idx));

      // Inner Roji stepping stones from Gate rear (Z:32.8) curving smoothly to 本館 right-end 1F canopy/和室 (X:19.0, Z:27.1)
      const innerStones = [
        [17.1, 32.8, 0.78, 0.44, 0.20],
        [17.2, 31.9, 0.76, 0.42, 0.10],
        [17.4, 31.0, 0.76, 0.42, -0.02],
        [17.7, 30.1, 0.78, 0.42, -0.14],
        [18.1, 29.2, 0.76, 0.42, -0.22],
        [18.5, 28.3, 0.78, 0.44, -0.20],
        [18.9, 27.4, 0.84, 0.46, -0.10]
      ];
      innerStones.forEach(([sx, sz, sw, sd, sr], idx) => addSteppingStone(sx, sz, sw, sd, sr, idx + 1));

      // --- 3) Wooden Sukiya Tea-Garden Gate "常香庵" (腕木門スタイル + 緑青銅板切妻屋根 + 扁額 + 透かし袖垣) ---
      const gateGrp = new THREE.Group();
      gateGrp.position.set(gateX, gY, gateZ);
      gateGrp.rotation.y = gateRotY;
      gardenGroup.add(gateGrp);

      // Aged cedar wood, dark wing-fence posts, stone plinth, verdigris copper roof & pale rafter end-grain
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x625042, roughness: 0.86 });
      const woodDarkMat = new THREE.MeshStandardMaterial({ color: 0x4c3d32, roughness: 0.88 });
      const fencePlankMat = new THREE.MeshStandardMaterial({ color: 0x6e5a4b, roughness: 0.86 });
      const blackPostMat = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.58, metalness: 0.22 });
      const rafterTipMat = new THREE.MeshStandardMaterial({ color: 0xd0c9ba, roughness: 0.82 });
      const plinthMat = new THREE.MeshStandardMaterial({ color: 0x9fa59c, roughness: 0.90 });

      // Procedural verdigris copper standing-seam roof texture (#4f6d66)
      function createPatinaRoofMat() {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 128;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#506c65';
        ctx.fillRect(0, 0, 256, 128);
        for (let i = 0; i < 16; i++) {
          const x = i * 16;
          ctx.fillStyle = i % 2 === 0 ? '#4a6660' : '#57736c';
          ctx.fillRect(x, 0, 16, 128);
          ctx.fillStyle = '#3c534e';
          ctx.fillRect(x, 0, 2, 128);
        }
        // Subtle weathered patina blotches
        ctx.fillStyle = 'rgba(130, 164, 152, 0.18)';
        ctx.fillRect(20, 18, 90, 44);
        ctx.fillRect(140, 56, 85, 38);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, metalness: 0.18 });
      }
      const copperRoofMat = createPatinaRoofMat();

      // Procedural calligraphic wooden nameplate plaque: "庵 香 常" (right-to-left traditional brush style)
      function createJokoanPlaqueMat() {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 96;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#6c5745';
        ctx.fillRect(0, 0, 256, 96);
        // Subtle horizontal cedar wood grain lines
        ctx.fillStyle = 'rgba(42, 30, 20, 0.18)';
        for (let y = 6; y < 96; y += 7) {
          ctx.fillRect(0, y, 256, 2);
        }
        ctx.strokeStyle = '#3d2f24';
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, 250, 90);
        // Traditional brushed sumi-ink characters right-to-left: 庵 香 常
        ctx.fillStyle = '#151210';
        ctx.font = '700 50px "Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('庵', 56, 52);
        ctx.fillText('香', 128, 52);
        ctx.fillText('常', 200, 52);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.84 });
      }
      const plaqueMat = createJokoanPlaqueMat();

      // Gate base stone tataki plinth + front step + central flagstone + 2 diamond (四半敷き) accent stones
      addBox(gateGrp, 2.38, 0.07, 1.98, 0, 0.035, 0, plinthMat, false, true);
      addBox(gateGrp, 1.80, 0.04, 0.30, 0, 0.078, 0.80, stoneMats[0], false, true); // Front threshold bar
      addBox(gateGrp, 1.06, 0.035, 0.54, 0, 0.078, 0.0, stoneMats[2], false, true); // Center flat stone
      [-0.50, 0.48].forEach((dz) => {
        const dia = new THREE.Mesh(stoneGeo, stoneMats[1]);
        dia.scale.set(0.36, 0.035, 0.36);
        dia.position.set(0, 0.080, dz);
        dia.rotation.y = Math.PI / 4; // 45° 四半敷き diamond flagstone
        dia.receiveShadow = true;
        gateGrp.add(dia);
      });

      // 2 Main round cedar posts (spacing 1.44m, height 2.24m) + stone column shoes + angled back support struts (控え柱)
      const colHalfX = 0.72;
      const colH = 2.24;
      const postGeo = new THREE.CylinderGeometry(0.082, 0.092, colH, 10);
      const shoeGeo = new THREE.CylinderGeometry(0.115, 0.135, 0.12, 10);
      const braceGeo = new THREE.CylinderGeometry(0.052, 0.062, 1.65, 8);
      [-1, 1].forEach((sx) => {
        const px = sx * colHalfX;
        const post = new THREE.Mesh(postGeo, woodMat);
        post.position.set(px, 0.07 + colH * 0.5, 0);
        post.castShadow = true;
        post.receiveShadow = true;
        gateGrp.add(post);

        const shoe = new THREE.Mesh(shoeGeo, stoneMats[1]);
        shoe.position.set(px, 0.11, 0);
        shoe.castShadow = true;
        gateGrp.add(shoe);

        // Rear angled support post (控え柱) + horizontal tie
        const rearBrace = new THREE.Mesh(braceGeo, woodDarkMat);
        rearBrace.position.set(px + sx * 0.12, 0.88, -0.34);
        rearBrace.rotation.x = 0.18;
        rearBrace.rotation.z = sx * 0.08;
        rearBrace.castShadow = true;
        gateGrp.add(rearBrace);
        addBox(gateGrp, 0.10, 0.09, 0.42, px + sx * 0.06, 0.56, -0.20, woodDarkMat, true, true);
      });

      // Cross lintel beam (頭貫), upper header, cantilevered roof bracket arms (腕木) & subtle transom lattice
      addBox(gateGrp, 1.88, 0.14, 0.16, 0, 1.96, 0, woodMat, true, true);
      addBox(gateGrp, 2.20, 0.13, 0.16, 0, 2.34, 0, woodDarkMat, true, true);
      [-1, 1].forEach((sx) => {
        addBox(gateGrp, 0.13, 0.14, 1.18, sx * colHalfX, 2.28, 0, woodMat, true, true);
      });
      // Transom grid struts flanking the nameplate
      [-0.58, 0.58].forEach((tx) => {
        addBox(gateGrp, 0.06, 0.34, 0.06, tx, 2.15, 0, woodDarkMat, false, false);
      });

      // Wooden horizontal plaque "庵 香 常" mounted under front roof lintel
      const plaqueMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.94, 0.34, 0.045),
        [woodDarkMat, woodDarkMat, woodDarkMat, woodDarkMat, plaqueMat, woodDarkMat]
      );
      plaqueMesh.position.set(0, 2.15, 0.085);
      plaqueMesh.castShadow = true;
      gateGrp.add(plaqueMesh);

      // Gentle pitched gable roof (切妻造り・緑青銅板葺き) + ridge cap + round wooden rafter tips (丸垂木木口)
      const roofW = 2.66;
      const slopeHalfD = 0.76;
      const roofSlope = 0.28; // ~16° gentle Sukiya pitch
      const roofPeakY = 2.62;
      const frontRoof = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.075, slopeHalfD), copperRoofMat);
      frontRoof.position.set(0, roofPeakY - Math.sin(roofSlope) * slopeHalfD * 0.46, Math.cos(roofSlope) * slopeHalfD * 0.46);
      frontRoof.rotation.x = roofSlope;
      frontRoof.castShadow = true;
      frontRoof.receiveShadow = true;
      gateGrp.add(frontRoof);

      const backRoof = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.075, slopeHalfD), copperRoofMat);
      backRoof.position.set(0, roofPeakY - Math.sin(roofSlope) * slopeHalfD * 0.46, -Math.cos(roofSlope) * slopeHalfD * 0.46);
      backRoof.rotation.x = -roofSlope;
      backRoof.castShadow = true;
      backRoof.receiveShadow = true;
      gateGrp.add(backRoof);

      // Ridge cap beam & front/back cylindrical eave purlins
      addBox(gateGrp, roofW + 0.06, 0.11, 0.14, 0, roofPeakY + 0.03, 0, woodDarkMat, true, true);
      const purlinGeo = new THREE.CylinderGeometry(0.055, 0.055, roofW - 0.12, 8);
      purlinGeo.rotateZ(Math.PI / 2);
      [0.44, -0.44].forEach((pz) => {
        const p = new THREE.Mesh(purlinGeo, woodMat);
        p.position.set(0, 2.34, pz);
        p.castShadow = true;
        gateGrp.add(p);
      });

      // Row of 9 pale round wooden rafter tips (丸垂木木口) along front & back eaves (iconic detail from photo 3)
      const rafterGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.16, 8);
      rafterGeo.rotateX(Math.PI / 2);
      for (let i = -4; i <= 4; i++) {
        const rx = i * 0.28;
        const rf = new THREE.Mesh(rafterGeo, rafterTipMat);
        rf.position.set(rx, 2.41, 0.62);
        rf.rotation.x = roofSlope;
        gateGrp.add(rf);
        const rb = new THREE.Mesh(rafterGeo, rafterTipMat);
        rb.position.set(rx, 2.41, -0.62);
        rb.rotation.x = -roofSlope;
        gateGrp.add(rb);
      }

      // Left & Right open-slatted cedar wing fences (透かし袖垣) held by slim black vertical end posts
      const fenceW = 0.74;
      const blackEndGeo = new THREE.CylinderGeometry(0.042, 0.045, 1.38, 8);
      [-1, 1].forEach((sx) => {
        const outerX = sx * (colHalfX + fenceW);
        const midX = sx * (colHalfX + fenceW * 0.5);
        const endPost = new THREE.Mesh(blackEndGeo, blackPostMat);
        endPost.position.set(outerX, 0.69, 0);
        endPost.castShadow = true;
        endPost.receiveShadow = true;
        gateGrp.add(endPost);
        // 2 horizontal weathered cedar planks with airy open gap between them
        addBox(gateGrp, fenceW, 0.18, 0.05, midX, 0.62, 0, fencePlankMat, true, true);
        addBox(gateGrp, fenceW, 0.18, 0.05, midX, 1.14, 0, fencePlankMat, true, true);
      });

      // --- 4) Tea-Garden Trees (雑木・モミジ風 & 常緑椿低木風) & Natural Boulders (景石) ---
      const barkSlimMat = new THREE.MeshLambertMaterial({ color: 0x5c4b3c });
      const mapleGreenMat = new THREE.MeshLambertMaterial({ color: 0x566c40 });
      const mapleOliveMat = new THREE.MeshLambertMaterial({ color: 0x73633e });
      const mapleAutumnMat = new THREE.MeshLambertMaterial({ color: 0x9f4c39 });
      const camelliaDarkMat = new THREE.MeshLambertMaterial({ color: 0x2c4b32 });
      const camelliaMidMat = new THREE.MeshLambertMaterial({ color: 0x3b5e3d });
      jokoanSeasonalMats.mapleGreen = mapleGreenMat;
      jokoanSeasonalMats.mapleOlive = mapleOliveMat;
      jokoanSeasonalMats.mapleAutumn = mapleAutumnMat;
      jokoanSeasonalMats.camelliaDark = camelliaDarkMat;
      jokoanSeasonalMats.camelliaMid = camelliaMidMat;
      const boulderMatA = new THREE.MeshStandardMaterial({ color: 0x6c7270, roughness: 0.92 });
      const boulderMatB = new THREE.MeshStandardMaterial({ color: 0x5c6360, roughness: 0.94 });

      // Slender branching deciduous Japanese maple / woodland tree (モミジ・雑木風)
      function addTeaMapleTree(x, z, scale = 1.0, rotY = 0, autumnMix = true) {
        const tg = new THREE.Group();
        tg.position.set(x, gY, z);
        tg.rotation.y = rotY;

        // Multi-stem slender trunks with gentle lean
        const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.13 * scale, 2.5 * scale, 6), barkSlimMat);
        t1.position.set(0, 1.2 * scale, 0);
        t1.rotation.z = 0.10;
        t1.castShadow = true;
        tg.add(t1);

        const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.095 * scale, 2.1 * scale, 6), barkSlimMat);
        t2.position.set(-0.28 * scale, 1.0 * scale, 0.15 * scale);
        t2.rotation.z = -0.22;
        t2.rotation.x = 0.10;
        t2.castShadow = true;
        tg.add(t2);

        const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * scale, 0.065 * scale, 1.45 * scale, 5), barkSlimMat);
        limb.position.set(0.55 * scale, 2.25 * scale, -0.1 * scale);
        limb.rotation.z = -0.62;
        limb.castShadow = true;
        tg.add(limb);

        // Airy flattened foliage pads (layered woodland canopy + subtle autumn crimson accents)
        const canopy = new THREE.Group();
        canopy.position.set(0, 2.0 * scale, 0);
        tg.add(canopy);
        const pads = [
          [0.15, 0.95, 0.05, 1.45, 0.62, 1.32, mapleGreenMat],
          [-0.78, 0.38, 0.25, 1.15, 0.54, 1.05, mapleOliveMat],
          [0.95, 0.62, -0.18, 1.10, 0.50, 0.98, autumnMix ? mapleAutumnMat : mapleGreenMat],
          [-0.15, 1.32, -0.25, 0.95, 0.44, 0.90, autumnMix ? mapleOliveMat : mapleGreenMat]
        ];
        pads.forEach(([px, py, pz, sx, sy, sz, mat]) => {
          const pad = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), mat);
          pad.scale.set(sx * scale, sy * scale, sz * scale);
          pad.position.set(px * scale, py * scale, pz * scale);
          pad.castShadow = true;
          pad.receiveShadow = true;
          canopy.add(pad);
        });
        swayingFoliage.push({ node: canopy, phase: x * 0.31 + z * 0.21, amp: 0.032 });
        deciduousCrownNodes.push(canopy);
        gardenGroup.add(tg);
      }

      // Dense low-to-medium evergreen camellia / tea-garden shrub (椿・常緑低木風)
      function addCamelliaShrub(x, z, scale = 1.0, rotY = 0) {
        const sg = new THREE.Group();
        sg.position.set(x, gY, z);
        sg.rotation.y = rotY;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * scale, 0.08 * scale, 0.95 * scale, 6), barkSlimMat);
        stem.position.set(0, 0.45 * scale, 0);
        stem.castShadow = true;
        sg.add(stem);

        [
          [0, 1.15, 0, 0.95, 0.82, 0.92, camelliaDarkMat],
          [0.52, 0.88, 0.24, 0.72, 0.64, 0.70, camelliaMidMat],
          [-0.44, 0.76, -0.22, 0.66, 0.58, 0.64, camelliaDarkMat]
        ].forEach(([px, py, pz, sx, sy, sz, mat]) => {
          const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), mat);
          m.scale.set(sx * scale, sy * scale, sz * scale);
          m.position.set(px * scale, py * scale, pz * scale);
          m.castShadow = true;
          m.receiveShadow = true;
          sg.add(m);
        });
        gardenGroup.add(sg);
      }

      // Natural garden boulders (景石)
      function addGardenBoulder(x, z, sx, sy, sz, rotY, alt = false) {
        const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), alt ? boulderMatB : boulderMatA);
        b.scale.set(sx, sy, sz);
        b.position.set(x, gY + sy * 0.24, z);
        b.rotation.set(0.18, rotY, -0.12);
        b.castShadow = true;
        b.receiveShadow = true;
        gardenGroup.add(b);
      }

      // 6 Balanced tea-garden trees/shrubs framing the gate & stepping stones without blocking front views
      addTeaMapleTree(13.6, 35.8, 1.08, 0.5, true);    // Left-flank slender maple beside the gate
      addTeaMapleTree(23.8, 36.6, 1.05, -0.8, true);   // Right-side autumn-tinged maple arching near approach
      addTeaMapleTree(14.2, 29.8, 0.96, 1.9, false);   // Rear-left woodland tree framing dark-brown tile wall #2
      addCamelliaShrub(20.1, 34.8, 1.08, 0.3);         // Rich evergreen camellia right beside the gate (photo 2)
      addCamelliaShrub(24.6, 30.8, 1.12, 1.4);         // East corner evergreen shrub beside 本館 right block
      addCamelliaShrub(13.8, 42.2, 0.92, -0.5);        // Low evergreen shrub bordering pond & lawn edge

      // 4 Sculpted natural boulders (景石) beside the gate threshold & stepping-stone curves
      addGardenBoulder(19.0, 35.6, 1.15, 0.72, 0.95, 0.4, false); // Right-front corner boulder by gate (photo 2)
      addGardenBoulder(15.2, 36.2, 0.95, 0.58, 0.85, 1.2, true);  // Left-front accent rock
      addGardenBoulder(21.4, 39.2, 1.05, 0.52, 0.80, -0.6, false);// Outer curve garden stone
      addGardenBoulder(18.6, 30.2, 0.88, 0.62, 0.78, 2.1, true);  // Inner Roji boulder near 本館 right canopy
    })();

    // =========================================================================
    // 7B. KYOKYO ROAD (京教ロード: Toggleable South Tree-Lined Approach Road, 1:1 meters)
    // =========================================================================
    const kyokyoRoadGroup = new THREE.Group();
    kyokyoRoadGroup.name = 'KyokyoRoad';
    kyokyoRoadGroup.visible = false; // Default OFF in aerial PR/Staff/Bousai; auto-ON in Campus Walk
    scene.add(kyokyoRoadGroup);

    // Kyokyo Road ultra-lightweight 2-draw-call InstancedMesh woodland (1 trunk InstancedMesh + 1 multi-cluster foliage/bush InstancedMesh)
    const kyokyoTrunkMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const kyokyoFoliageMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    let kyokyoTrunksInst = null;
    let kyokyoFoliageInst = null;
    const kyokyoFoliageMeta = []; // [{ type: 'evergreen'|'deciduous'|'sakura'|'shrub', tone: number, origMatrix: THREE.Matrix4 }]
    const kyokyoZeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
    let kyokyoFoliageWinterHidden = false;

    const KYOKYO_SEASON_PALETTES = {
      default: {
        evergreen: [0x2f5a36, 0x3b6c42, 0x284e2f, 0x457a4a],
        deciduous: [0x588c48, 0x6ba052, 0x4c7c3e, 0x7ab05d],
        sakura:    [0x6ea656, 0x7cb462, 0x62994c],
        shrub:     [0x3a6c3e, 0x487c4a, 0x2f5b34, 0x578c52],
        hideDeciduous: false
      },
      spring: {
        evergreen: [0x2d5c36, 0x376d41, 0x244c2c, 0x427b49],
        deciduous: [0x6bb449, 0x80c757, 0x5aa33c, 0x92d467],
        sakura:    [0xf6bdd2, 0xf2a6c2, 0xfbe0ea, 0xefb0c8],
        shrub:     [0x3b7441, 0x4b874e, 0x2e5f36, 0x5d9a55],
        hideDeciduous: false
      },
      summer: {
        evergreen: [0x1f4627, 0x295631, 0x1a3b22, 0x33653b],
        deciduous: [0x367035, 0x478640, 0x2c602c, 0x579a4b],
        sakura:    [0x3c7539, 0x4b8745, 0x31632f],
        shrub:     [0x2e6334, 0x3d773f, 0x25512b, 0x4c8947],
        hideDeciduous: false
      },
      autumn: {
        evergreen: [0x274d2f, 0x325d3a, 0x204127, 0x3b6841],
        deciduous: [0xe0a228, 0xd45b28, 0xbd3426, 0xebbc3a, 0xc87424],
        sakura:    [0xc95a32, 0xd97838, 0xb54428],
        shrub:     [0x345b36, 0x486a3b, 0x696b38, 0x2b4e2f, 0x8a5932],
        hideDeciduous: false
      },
      winter: {
        evergreen: [0x224329, 0x2d5235, 0x1d3823, 0x355d3c],
        deciduous: [0x5c4e41],
        sakura:    [0x5c4e41],
        shrub:     [0x2b4a30, 0x37583a, 0x243f28, 0x475a3c],
        hideDeciduous: true
      }
    };

    const _kyokyoTmpCol = new THREE.Color();
    function updateKyokyoFoliageSeason(seasonKey) {
      if (!kyokyoFoliageInst || !kyokyoFoliageMeta.length) return;
      const pal = KYOKYO_SEASON_PALETTES[seasonKey] || KYOKYO_SEASON_PALETTES.default;
      const hideDecid = !!pal.hideDeciduous;
      const matrixChanged = hideDecid !== kyokyoFoliageWinterHidden;
      kyokyoFoliageWinterHidden = hideDecid;

      for (let i = 0; i < kyokyoFoliageMeta.length; i++) {
        const meta = kyokyoFoliageMeta[i];
        const list = pal[meta.type] || pal.evergreen;
        _kyokyoTmpCol.setHex(list[meta.tone % list.length]);
        kyokyoFoliageInst.setColorAt(i, _kyokyoTmpCol);
        if (matrixChanged && (meta.type === 'deciduous' || meta.type === 'sakura')) {
          kyokyoFoliageInst.setMatrixAt(i, hideDecid ? kyokyoZeroMatrix : meta.origMatrix);
        }
      }
      if (kyokyoFoliageInst.instanceColor) kyokyoFoliageInst.instanceColor.needsUpdate = true;
      if (matrixChanged) kyokyoFoliageInst.instanceMatrix.needsUpdate = true;
    }

    function buildKyokyoRoad() {
      const roadLen = 170.0;      // Z: 78.5 -> 248.5 (south from main gate)
      const zStart = 78.5;
      const zEnd = zStart + roadLen;
      const zMid = (zStart + zEnd) / 2;
      const cx = -30.4;

      const sidewalkMat = new THREE.MeshLambertMaterial({ color: 0xcfd5dc });
      const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
      const woodlandMat = new THREE.MeshLambertMaterial({ color: 0x679458 });
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 });
      const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
      const annexWallMat = new THREE.MeshStandardMaterial({ color: 0xd8d5ce, roughness: 0.82 });
      const annexRoofMat = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.85 });

      // Lush widened woodland ground verges bordering both sides of Kyokyo Road
      addBox(kyokyoRoadGroup, 18.0, 0.16, roadLen, cx - 14.6, -0.02, zMid, woodlandMat, false, true);
      addBox(kyokyoRoadGroup, 19.0, 0.16, roadLen, cx + 15.1, -0.02, zMid, woodlandMat, false, true);

      // Main asphalt roadbed (top Y = +0.07)
      addBox(kyokyoRoadGroup, 7.2, 0.12, roadLen + 2.0, cx, 0.01, zMid, asphaltMat, false, true);
      // Raised sidewalks / curbs on West and East edges (top Y = +0.13)
      addBox(kyokyoRoadGroup, 2.0, 0.18, roadLen, cx - 4.6, 0.04, zMid, sidewalkMat, false, true);
      addBox(kyokyoRoadGroup, 2.0, 0.18, roadLen, cx + 4.6, 0.04, zMid, sidewalkMat, false, true);

      // Dashed centerline & south crosswalk
      for (let z = zStart + 7; z <= zEnd - 9; z += 11.0) {
        addBox(kyokyoRoadGroup, 0.2, 0.02, 4.5, cx, 0.08, z, stripeMat, false, false);
      }
      for (let dx = -2.8; dx <= 2.81; dx += 1.12) {
        addBox(kyokyoRoadGroup, 0.56, 0.02, 3.2, cx + dx, 0.08, zEnd - 3.5, stripeMat, false, false);
      }

      // South connecting road & South Entrance Gate Pillars (京教ロード南口)
      addBox(kyokyoRoadGroup, 76, 0.11, 9.0, cx + 3.0, 0.005, zEnd + 4.5, asphaltLightMat, false, true);
      addBox(kyokyoRoadGroup, 1.0, 2.4, 1.0, cx - 4.8, 1.2, zEnd - 0.8, pillarMat);
      addBox(kyokyoRoadGroup, 1.0, 2.4, 1.0, cx + 4.8, 1.2, zEnd - 0.8, pillarMat);

      // Small west-side building visible along the upper half of Kyokyo Road
      addBox(kyokyoRoadGroup, 12.0, 4.6, 18.0, cx - 14.5, 2.3, 114.0, annexWallMat);
      addBox(kyokyoRoadGroup, 12.5, 0.34, 18.5, cx - 14.5, 4.75, 114.0, annexRoofMat);

      // Multi-layered lush Kyokyo Road woodland & continuous roadside bushes (2 InstancedMesh draw calls total!)
      let kSeed = 202704;
      const kRand = () => {
        kSeed = (kSeed * 16807) % 2147483647;
        return (kSeed - 1) / 2147483646;
      };
      const inWestAnnex = (x, z) => (x < cx - 7.6 && z > 102.5 && z < 125.5);

      const trunkEntries = [];
      const foliageEntries = [];

      const pushTree = (x, z, sideSign, { hMin, hMax, rMin, rMax, type, overhang = 0 }) => {
        if (sideSign < 0 && inWestAnnex(x, z)) return;
        const trunkH = hMin + kRand() * (hMax - hMin);
        const rad = rMin + kRand() * (rMax - rMin);
        const leanX = (kRand() - 0.5) * 0.10 - sideSign * overhang * 0.04;
        const leanZ = (kRand() - 0.5) * 0.10;
        const barkTone = Math.floor(kRand() * 4);

        // Main trunk (Cylinder height=1.0 scaled to trunkH)
        trunkEntries.push({
          x, y: trunkH * 0.5, z,
          sx: rad * 0.55, sy: trunkH, sz: rad * 0.55,
          rx: leanZ, ry: kRand() * Math.PI, rz: leanX,
          tone: barkTone
        });

        // Two natural upper forked boughs rooted inside the trunk top (clean V-fork in winter)
        if (type !== 'evergreen') {
          const bLen = trunkH * 0.46;
          const bScale = Math.max(0.24, rad * 0.18);
          const rootY = trunkH * 0.78;
          const tilt1 = -0.42;
          const tilt2 = 0.40;
          trunkEntries.push({
            x: x - Math.sin(tilt1) * (bLen * 0.46),
            y: rootY + Math.cos(tilt1) * (bLen * 0.46),
            z: z + 0.08,
            sx: bScale, sy: bLen, sz: bScale,
            rx: 0.14, ry: 0, rz: tilt1,
            tone: barkTone
          });
          trunkEntries.push({
            x: x - Math.sin(tilt2) * (bLen * 0.42),
            y: rootY + Math.cos(tilt2) * (bLen * 0.42),
            z: z - 0.08,
            sx: bScale * 0.92, sy: bLen * 0.90, sz: bScale * 0.92,
            rx: -0.14, ry: 0, rz: tilt2,
            tone: barkTone
          });
        }

        // Organic 2-3 cluster low-poly canopy (IcosahedronGeometry(1, 1) — eliminates round balloon monotony)
        const crownBaseY = trunkH + rad * 0.48;
        const baseTone = Math.floor(kRand() * 12);
        const mainRx = rad * (1.02 + kRand() * 0.24);
        const mainRy = rad * (0.76 + kRand() * 0.24);
        const mainRz = rad * (1.02 + kRand() * 0.24);
        foliageEntries.push({
          x: x - sideSign * overhang * 0.22,
          y: crownBaseY,
          z,
          sx: mainRx, sy: mainRy, sz: mainRz,
          rx: (kRand() - 0.5) * 0.4, ry: kRand() * Math.PI * 2, rz: (kRand() - 0.5) * 0.4,
          type,
          tone: baseTone
        });

        // Secondary offset crown lobe (gently arches toward sidewalk verge at high clearance y >= 4.2m)
        const lobeCount = rad > 2.2 ? 3 : 2;
        for (let c = 1; c < lobeCount; c++) {
          const ang = (c === 1 && overhang > 0)
            ? (sideSign > 0 ? Math.PI : 0) + (kRand() - 0.5) * 0.85
            : kRand() * Math.PI * 2;
          const dist = rad * (0.48 + kRand() * 0.28);
          let lx = x + Math.cos(ang) * dist;
          // Preserve wide central road & TPS camera corridor (|lx - cx| >= 4.4m even high overhead)
          if (Math.abs(lx - cx) < 4.5) {
            lx = cx + sideSign * 4.5;
          }
          const lz = z + Math.sin(ang) * dist;
          const ly = crownBaseY + (c === 1 ? -0.18 : 0.34) * rad + (kRand() - 0.5) * 0.4;
          const sScale = 0.64 + kRand() * 0.22;
          foliageEntries.push({
            x: lx, y: Math.max(3.6, ly), z: lz,
            sx: mainRx * sScale, sy: mainRy * (sScale * 0.92), sz: mainRz * sScale,
            rx: (kRand() - 0.5) * 0.5, ry: kRand() * Math.PI * 2, rz: (kRand() - 0.5) * 0.5,
            type,
            tone: baseTone + c
          });
        }
      };

      // Build BOTH West (sideSign = -1) and East (sideSign = +1) multi-layer woodland flanks (tall tree rows only; no ground bushes)
      [-1, 1].forEach((sideSign) => {
        // Layer B: Front boulevard row (natural green base ~80% + graceful sakura accents ~20%)
        let rowIdx = 0;
        for (let z = zStart + 5.5 + (sideSign > 0 ? 3.2 : 0); z <= zEnd - 5.5; z += 6.8 + kRand() * 2.4) {
          const tx = cx + sideSign * (7.4 + kRand() * 1.45);
          const pick = kRand();
          const type = (rowIdx % 5 === 1 || pick < 0.18) ? 'sakura' : (pick < 0.60 ? 'evergreen' : 'deciduous');
          pushTree(tx, z, sideSign, {
            hMin: 3.1, hMax: 4.6, rMin: 1.85, rMax: 2.65,
            type, overhang: 1.0
          });
          rowIdx++;
        }

        // Layer C: Middle woodland layer (taller staggered canopy screening sky & buildings)
        for (let z = zStart + 7.5 + (sideSign < 0 ? 3.8 : 0); z <= zEnd - 5.0; z += 7.8 + kRand() * 2.6) {
          const tx = cx + sideSign * (11.2 + kRand() * 2.8);
          const pick = kRand();
          const type = pick < 0.50 ? 'evergreen' : (pick < 0.88 ? 'deciduous' : 'sakura');
          pushTree(tx, z, sideSign, {
            hMin: 4.2, hMax: 6.2, rMin: 2.35, rMax: 3.35,
            type, overhang: 0.3
          });
        }

        // Layer D: Outer forest backdrop row (deep dense green canopy silhouette)
        for (let z = zStart + 6.0; z <= zEnd - 5.0; z += 9.2 + kRand() * 3.2) {
          const tx = cx + sideSign * (15.6 + kRand() * 3.8);
          const type = kRand() < 0.62 ? 'evergreen' : 'deciduous';
          pushTree(tx, z, sideSign, {
            hMin: 4.8, hMax: 7.0, rMin: 2.75, rMax: 3.9,
            type, overhang: 0.0
          });
        }
      });

      // Emit ONLY 1 InstancedMesh for ALL trunks/boughs + 1 InstancedMesh for ALL foliage/shrubs (zero shadow cost!)
      const dummyObj = new THREE.Object3D();
      const barkPalette = [0x5c4433, 0x694f3c, 0x4e3b2e, 0x735945];
      if (trunkEntries.length > 0) {
        const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 1.0, 6);
        kyokyoTrunksInst = new THREE.InstancedMesh(trunkGeo, kyokyoTrunkMat, trunkEntries.length);
        kyokyoTrunksInst.castShadow = false;
        kyokyoTrunksInst.receiveShadow = false;
        for (let i = 0; i < trunkEntries.length; i++) {
          const t = trunkEntries[i];
          dummyObj.position.set(t.x, t.y, t.z);
          dummyObj.rotation.set(t.rx, t.ry, t.rz);
          dummyObj.scale.set(t.sx, t.sy, t.sz);
          dummyObj.updateMatrix();
          kyokyoTrunksInst.setMatrixAt(i, dummyObj.matrix);
          _kyokyoTmpCol.setHex(barkPalette[t.tone % barkPalette.length]);
          kyokyoTrunksInst.setColorAt(i, _kyokyoTmpCol);
        }
        kyokyoTrunksInst.instanceMatrix.needsUpdate = true;
        if (kyokyoTrunksInst.instanceColor) kyokyoTrunksInst.instanceColor.needsUpdate = true;
        kyokyoRoadGroup.add(kyokyoTrunksInst);
      }

      if (foliageEntries.length > 0) {
        const foliageGeo = new THREE.IcosahedronGeometry(1, 1);
        kyokyoFoliageInst = new THREE.InstancedMesh(foliageGeo, kyokyoFoliageMat, foliageEntries.length);
        kyokyoFoliageInst.castShadow = false;
        kyokyoFoliageInst.receiveShadow = false;
        kyokyoFoliageMeta.length = 0;
        for (let i = 0; i < foliageEntries.length; i++) {
          const f = foliageEntries[i];
          dummyObj.position.set(f.x, f.y, f.z);
          dummyObj.rotation.set(f.rx, f.ry, f.rz);
          dummyObj.scale.set(f.sx, f.sy, f.sz);
          dummyObj.updateMatrix();
          kyokyoFoliageInst.setMatrixAt(i, dummyObj.matrix);
          kyokyoFoliageMeta.push({
            type: f.type,
            tone: f.tone,
            origMatrix: dummyObj.matrix.clone()
          });
        }
        kyokyoFoliageInst.instanceMatrix.needsUpdate = true;
        kyokyoRoadGroup.add(kyokyoFoliageInst);
        updateKyokyoFoliageSeason('default');
      }

      // Streetlights along both sidewalks (batched into 2 single InstancedMeshes)
      const poleBoxes = [];
      const lampBoxes = [];
      for (let z = zStart + 16; z <= zEnd - 14; z += 30) {
        [-5.0, 5.0].forEach((ox) => {
          poleBoxes.push({ x: cx + ox, y: 2.25, z, w: 0.16, h: 4.5, d: 0.16 });
          lampBoxes.push({ x: cx + ox, y: 4.65, z, w: 0.48, h: 0.48, d: 0.48 });
        });
      }
      const streetlightBoxGeo = new THREE.BoxGeometry(1, 1, 1);
      [
        { mat: poleMat, list: poleBoxes },
        { mat: lampMat, list: lampBoxes }
      ].forEach(({ mat, list }) => {
        if (!list.length) return;
        const im = new THREE.InstancedMesh(streetlightBoxGeo, mat, list.length);
        im.castShadow = false;
        im.receiveShadow = false;
        for (let i = 0; i < list.length; i++) {
          const b = list[i];
          dummyObj.position.set(b.x, b.y, b.z);
          dummyObj.rotation.set(0, 0, 0);
          dummyObj.scale.set(b.w, b.h, b.d);
          dummyObj.updateMatrix();
          im.setMatrixAt(i, dummyObj.matrix);
        }
        im.instanceMatrix.needsUpdate = true;
        kyokyoRoadGroup.add(im);
      });
    }
    buildKyokyoRoad();

    // =========================================================================
    // 8. FLOOR-LAYERED CAMPUS BUILDINGS (本館・特別教室棟・連絡棟・メディアセンター)
    // =========================================================================
    // Each floor `1..4` has:
    //   - `shellGroup`: full-height exterior walls, windows, architectural accents
    //   - `interiorGroup`: floor slab, corridor, cutaway half-walls, room blocks
    // Plus `roofGroup` per building (rooftops, parapets, observatory dome)
    const floorLayers = {
      1: { shell: new THREE.Group(), interior: new THREE.Group() },
      2: { shell: new THREE.Group(), interior: new THREE.Group() },
      3: { shell: new THREE.Group(), interior: new THREE.Group() },
      4: { shell: new THREE.Group(), interior: new THREE.Group() }
    };

    const roofLayers = {
      1: new THREE.Group(), // 1F roofs (west covered walkway, entrance canopy)
      2: new THREE.Group(), // 2F roof (connecting wing)
      3: new THREE.Group(), // 3F roofs (special classroom bldg + dome, media center)
      4: new THREE.Group()  // 4F roof (main building)
    };

    [1, 2, 3, 4].forEach((f) => {
      floorLayers[f].shell.name = `CampusFloorShell_${f}`;
      floorLayers[f].interior.name = `CampusFloorInterior_${f}`;
      roofLayers[f].name = `CampusRoofLayer_${f}`;
      scene.add(floorLayers[f].shell);
      scene.add(floorLayers[f].interior);
      scene.add(roofLayers[f]);
    });

    // Single-batch MeshBasicMaterial classroom window glow (replaces ~30 heavy emissive MeshStandardMaterials)
    const campusWinGlowQuads = [];
    const campusWinGlowRecords = [];
    const campusWinGlowDimCol = new THREE.Color(0x6e5932);
    const campusWinGlowBrightCol = new THREE.Color(0xffffff);
    const campusWinGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      fog: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    let campusWinGlowInst = null;

    function registerCampusWinGlow(floor, x, y, z, w, h, ry, warmTint = 0) {
      campusWinGlowQuads.push({ floor, x, y, z, w, h, ry, warmTint });
    }

    function addShellBlock(floor, x1, x2, z1, z2, colorHex, winTex, winAxis = 'z', opts = {}) {
      const w = x2 - x1;
      const d = z2 - z1;
      const cx = (x1 + x2) / 2;
      const cz = (z1 + z2) / 2;
      const y = (floor - 1) * FLOOR_H + FLOOR_H / 2;

      const solidMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.72 });
      let mats;
      if (winTex) {
        const repX = Math.max(1, Math.round((winAxis === 'z' ? w : d) / 14));
        const texClone = winTex.clone();
        texClone.needsUpdate = true;
        texClone.repeat.set(repX, 1);
        const winMat = new THREE.MeshLambertMaterial({ map: texClone });
        if (winAxis === 'z') {
          mats = [solidMat, solidMat, solidMat, solidMat, opts.skipSouthWin ? solidMat : winMat, winMat];
        } else {
          mats = [winMat, winMat, solidMat, solidMat, solidMat, solidMat];
        }

        // Register evening MeshBasicMaterial window glow quads aligned with createWindowTexture cells
        const cols = (winTex.userData && winTex.userData.cols) ? winTex.userData.cols : 8;
        const totalCols = repX * cols;
        const span = winAxis === 'z' ? w : d;
        const cellW = span / totalCols;
        const glassW = cellW * 0.70;
        const glassH = FLOOR_H * 0.48;
        const glassY = (floor - 1) * FLOOR_H + FLOOR_H * 0.5625;
        for (let i = 0; i < totalCols; i++) {
          if (((i % cols) * 7 + cols + floor) % 4 === 0) continue;
          const off = -span * 0.5 + (i + 0.5) * cellW;
          const tint = (i % 3 === 0) ? 1 : 0;
          if (winAxis === 'z') {
            if (!opts.skipSouthWin) {
              registerCampusWinGlow(floor, cx + off, glassY, z2 + 0.035, glassW, glassH, 0, tint);
            }
            registerCampusWinGlow(floor, cx + off, glassY, z1 - 0.035, glassW, glassH, Math.PI, tint);
          } else {
            registerCampusWinGlow(floor, x2 + 0.035, glassY, cz + off, glassW, glassH, Math.PI * 0.5, tint);
            registerCampusWinGlow(floor, x1 - 0.035, glassY, cz + off, glassW, glassH, -Math.PI * 0.5, tint);
          }
        }
      } else {
        mats = solidMat;
      }

      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, FLOOR_H, d), mats);
      mesh.position.set(cx, y, cz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      floorLayers[floor].shell.add(mesh);

      // Thin white-gray horizontal floor slab trim band (skipped when custom facade beams are rendered)
      if (!opts.skipLedge) {
        const ledge = new THREE.Mesh(
          new THREE.BoxGeometry(w + 0.24, 0.20, d + 0.24),
          new THREE.MeshStandardMaterial({ color: 0xdfe4e8, roughness: 0.8 })
        );
        ledge.position.set(cx, (floor - 1) * FLOOR_H + FLOOR_H - 0.14, cz);
        floorLayers[floor].shell.add(ledge);
      }
      return mesh;
    }

    // Helper: add perimeter cutaway walls for interior floor mode
    function addFloorSlabAndRim(floor, x1, x2, z1, z2, wallColor, floorColor = COLORS.corridorFloor) {
      const w = x2 - x1;
      const d = z2 - z1;
      const cx = (x1 + x2) / 2;
      const cz = (z1 + z2) / 2;
      const yBase = (floor - 1) * FLOOR_H;

      // Floor slab
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(w, SLAB_H, d),
        new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.85 })
      );
      slab.position.set(cx, yBase + SLAB_H / 2, cz);
      slab.receiveShadow = true;
      floorLayers[floor].interior.add(slab);

      // Low exterior perimeter rim (cutaway wall height = 1.05m) so layout is ultra clear
      const rimH = 1.05;
      const rimT = 0.28;
      const rimMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.72 });
      const ry = yBase + SLAB_H + rimH / 2;
      addBox(floorLayers[floor].interior, w, rimH, rimT, cx, ry, z1 + rimT / 2, rimMat, false, true);
      addBox(floorLayers[floor].interior, w, rimH, rimT, cx, ry, z2 - rimT / 2, rimMat, false, true);
      addBox(floorLayers[floor].interior, rimT, rimH, d, x1 + rimT / 2, ry, cz, rimMat, false, true);
      addBox(floorLayers[floor].interior, rimT, rimH, d, x2 - rimT / 2, ry, cz, rimMat, false, true);
    }

    // ---- BUILD EXTERIOR SHELLS & SLABS FOR ALL 4 BUILDINGS (1:1 TRUE METERS) ----
    function addMappedBox(parent, fx, fz, x1, x2, y1, y2, z1, z2, mat, cast = true, receive = true) {
      const mx1 = fx(x1), mx2 = fx(x2), mz1 = fz(z1), mz2 = fz(z2);
      return addBox(parent, mx2 - mx1, y2 - y1, mz2 - mz1, (mx1 + mx2) / 2, (y1 + y2) / 2, (mz1 + mz2) / 2, mat, cast, receive);
    }
    function addShellM(f, fx, fz, x1, x2, z1, z2, col, winTex, axis = 'z', opts = {}) {
      addShellBlock(f, fx(x1), fx(x2), fz(z1), fz(z2), col, winTex, axis, opts);
    }
    function addSlabM(f, fx, fz, x1, x2, z1, z2, col) {
      addFloorSlabAndRim(f, fx(x1), fx(x2), fz(z1), fz(z2), col);
    }

    // Shared unit primitives & reusable scratch objects for zero-overhead InstancedMesh batching
    const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
    const unitPlaneGeo = new THREE.PlaneGeometry(1, 1);
    const instMat4 = new THREE.Matrix4();
    const instPos = new THREE.Vector3();
    const instQuat = new THREE.Quaternion();
    const instEuler = new THREE.Euler();
    const instScale = new THREE.Vector3();

    function addInstancedBoxes(parent, mat, transforms, cast = true, receive = true) {
      if (transforms.length === 0) return null;
      const im = new THREE.InstancedMesh(unitBoxGeo, mat, transforms.length);
      im.castShadow = cast;
      im.receiveShadow = receive;
      for (let i = 0; i < transforms.length; i++) {
        const t = transforms[i];
        instPos.set(t.x, t.y, t.z);
        instEuler.set(t.rx || 0, t.ry || 0, t.rz || 0);
        instQuat.setFromEuler(instEuler);
        instScale.set(t.w, t.h, t.d);
        instMat4.compose(instPos, instQuat, instScale);
        im.setMatrixAt(i, instMat4);
      }
      im.instanceMatrix.needsUpdate = true;
      parent.add(im);
      return im;
    }

    function addInstancedPlanes(parent, mat, transforms, cast = false, receive = true) {
      if (transforms.length === 0) return null;
      const im = new THREE.InstancedMesh(unitPlaneGeo, mat, transforms.length);
      im.castShadow = cast;
      im.receiveShadow = receive;
      for (let i = 0; i < transforms.length; i++) {
        const t = transforms[i];
        instPos.set(t.x, t.y, t.z);
        instEuler.set(t.rx || 0, t.ry || 0, t.rz || 0);
        instQuat.setFromEuler(instEuler);
        instScale.set(t.w, t.h, 1);
        instMat4.compose(instPos, instQuat, instScale);
        im.setMatrixAt(i, instMat4);
      }
      im.instanceMatrix.needsUpdate = true;
      parent.add(im);
      return im;
    }

    // ---- EXTERIOR OPEN CORRIDOR (外廊下・開放廊下) BUILDER — LINKED TO EACH FLOOR GROUP ----
    const CORRIDOR_DEPTH = 1.85;
    const corridorSlabMat = new THREE.MeshStandardMaterial({ color: COLORS.corridorSlab, roughness: 0.78 });
    const corridorRailBarMat = new THREE.MeshStandardMaterial({ color: COLORS.corridorRail, roughness: 0.42, metalness: 0.15 });
    const corridorPillarMat = new THREE.MeshStandardMaterial({ color: COLORS.corridorWall, roughness: 0.74 });
    const corridorRecessMat = new THREE.MeshStandardMaterial({ map: corridorWinTex, roughness: 0.76 });

    // Lightweight exterior corridor soffit fluorescent lights (batched into 2 single InstancedMesh draw calls in openWorldEnvGroup; zero PointLights)
    const corridorLampDayCol = new THREE.Color(0xdbe2eb);
    const corridorLampLitCol = new THREE.Color(0xffffff);
    const corridorLampMat = new THREE.MeshBasicMaterial({
      color: 0xdbe2eb
    });
    function createCorridorGlowTexture() {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(32, 32, 2, 32, 32, 31);
      grad.addColorStop(0.0, 'rgba(255, 250, 232, 0.96)');
      grad.addColorStop(0.34, 'rgba(255, 236, 196, 0.54)');
      grad.addColorStop(0.72, 'rgba(248, 218, 168, 0.14)');
      grad.addColorStop(1.0, 'rgba(248, 218, 168, 0.0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }
    const corridorGlowWashMat = new THREE.MeshBasicMaterial({
      map: createCorridorGlowTexture(),
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const corridorGlowPlaneGeo = new THREE.PlaneGeometry(1, 1);
    const corridorLampAllBoxes = [];
    const corridorGlowAllEntries = [];
    let corridorLampsInst = null;
    let corridorGlowWashInst = null;
    const _lampDummy = new THREE.Object3D();
    const _lampSoffitCol = new THREE.Color(0xffecc8);
    const _lampFloorCol = new THREE.Color(0x524c42);

    function addCorridorCeilingLamps(floorNum, x1, x2, wallZ, dirZ) {
      const len = x2 - x1;
      if (len < 2.2) return;
      if (!floorLayers[floorNum] || !floorLayers[floorNum].shell) return;

      const y0 = (floorNum - 1) * FLOOR_H;
      const yCeil = floorNum * FLOOR_H;
      const lampZ = wallZ + dirZ * 0.62;
      const colStep = 6.6;
      const nBays = Math.max(1, Math.round(len / colStep));

      for (let i = 0; i < nBays; i++) {
        const lx = x1 + ((i + 0.5) / nBays) * len;
        // Crisp white rectangular fluorescent fixture mounted flush against ceiling soffit
        corridorLampAllBoxes.push({ x: lx, y: yCeil - 0.042, z: lampZ, w: 1.28, h: 0.075, d: 0.17 });
        // Soft warm-white radial glow pool on ceiling soffit (faces downward -Y)
        corridorGlowAllEntries.push({
          x: lx, y: yCeil - 0.012, z: lampZ + dirZ * 0.08,
          sx: Math.min(3.6, (len / nBays) * 0.82), sy: 1.72,
          rx: Math.PI / 2, color: _lampSoffitCol
        });
        // Subtle bounce light pool on corridor floor below (faces upward +Y)
        const floorY = floorNum === 1 ? 0.22 : (y0 + 0.456);
        corridorGlowAllEntries.push({
          x: lx, y: floorY, z: lampZ + dirZ * 0.22,
          sx: Math.min(3.8, (len / nBays) * 0.85), sy: 1.76,
          rx: -Math.PI / 2, color: _lampFloorCol
        });
      }
    }

    function addOpenCorridor(floorNum, x1, x2, wallZ, dirZ, { showOuterPosts = false, closeWest = false, closeEast = false } = {}) {
      const len = x2 - x1;
      if (len < 1.0) return;
      const cx = (x1 + x2) * 0.5;
      const y0 = (floorNum - 1) * FLOOR_H;
      const slabH = 0.44;
      const midZ = wallZ + dirZ * (CORRIDOR_DEPTH * 0.5);
      const outerZ = wallZ + dirZ * (CORRIDOR_DEPTH - 0.08);
      const grp = floorLayers[floorNum].shell;

      // 1) Projecting cantilevered corridor floor slab
      const corridorSlabMesh = addBox(grp, len, slabH, CORRIDOR_DEPTH, cx, y0 + slabH * 0.5, midZ, corridorSlabMat, true, true);
      corridorSlabMesh.userData.walkableSurface = true;

      // 2) Warm ochre-beige recessed classroom wall strip behind the corridor (lightweight MeshLambertMaterial)
      const repBack = Math.max(1, Math.round(len / 9.0));
      const backTex = corridorWinTex.clone();
      backTex.needsUpdate = true;
      backTex.repeat.set(repBack, 1);
      const backMat = new THREE.MeshLambertMaterial({ map: backTex });
      const backH = FLOOR_H - 0.16;
      const backPlane = new THREE.Mesh(new THREE.PlaneGeometry(len, backH), backMat);
      backPlane.position.set(cx, y0 + FLOOR_H * 0.5, wallZ + dirZ * 0.06);
      if (dirZ < 0) backPlane.rotation.y = Math.PI;
      backPlane.receiveShadow = true;
      grp.add(backPlane);

      // Register evening corridor classroom window glow quads aligned to corridorWinTex cells
      {
        const cols = (corridorWinTex.userData && corridorWinTex.userData.cols) ? corridorWinTex.userData.cols : 8;
        const totalCols = repBack * cols;
        const cellW = len / totalCols;
        const glassW = cellW * 0.70;
        const glassH = backH * 0.48;
        const glassY = y0 + FLOOR_H * 0.5 + backH * 0.0625;
        const gz = wallZ + dirZ * 0.088;
        const ry = dirZ < 0 ? Math.PI : 0;
        for (let i = 0; i < totalCols; i++) {
          if (((i % cols) * 7 + cols + floorNum) % 4 === 0) continue;
          const gx = x1 + (i + 0.5) * cellW;
          registerCampusWinGlow(floorNum, gx, glassY, gz, glassW, glassH, ry, (i % 3 === 0) ? 1 : 0);
        }
      }

      // Batched arrays for repetitive railing bars, piers & cantilever fascia tips
      const railBarBoxes = [];
      const slabDetailBoxes = [];
      const pierBoxes = [];

      // 3) White vertical-picket railing (1 lightweight alpha-cutout quad + batched handrail bar; shadows off on thin railings)
      const railH = 1.12;
      const railTex = createRailingTexture(Math.max(2, Math.round(len / 2.2)));
      const railMat = new THREE.MeshStandardMaterial({
        map: railTex,
        alphaTest: 0.45,
        side: THREE.DoubleSide,
        roughness: 0.45
      });
      const railPlane = new THREE.Mesh(new THREE.PlaneGeometry(len, railH), railMat);
      railPlane.position.set(cx, y0 + slabH + railH * 0.5, outerZ);
      railPlane.castShadow = false;
      railPlane.receiveShadow = false;
      grp.add(railPlane);
      railBarBoxes.push({ x: cx, y: y0 + slabH + railH, z: outerZ, w: len, h: 0.08, d: 0.11 });

      // 3B) Dead-end short-side L-return safety railings (flush from outer railing back to exterior wall)
      const addEndRailing = (endX) => {
        const endSpan = CORRIDOR_DEPTH - 0.08; // wallZ -> outerZ
        const endMidZ = wallZ + dirZ * (endSpan * 0.5);
        const endTex = createRailingTexture(2);
        const endMat = new THREE.MeshStandardMaterial({
          map: endTex,
          alphaTest: 0.45,
          side: THREE.DoubleSide,
          roughness: 0.45
        });
        const endPlane = new THREE.Mesh(new THREE.PlaneGeometry(endSpan, railH), endMat);
        endPlane.rotation.y = Math.PI / 2;
        endPlane.position.set(endX, y0 + slabH + railH * 0.5, endMidZ);
        endPlane.castShadow = false;
        endPlane.receiveShadow = false;
        grp.add(endPlane);
        // Subtle base curb lip + lower rail bar + L-mitered top handrail + corner & wall posts
        slabDetailBoxes.push({ x: endX, y: y0 + slabH + 0.045, z: endMidZ, w: 0.12, h: 0.09, d: endSpan + 0.06 });
        railBarBoxes.push({ x: endX, y: y0 + slabH + 0.11, z: endMidZ, w: 0.09, h: 0.06, d: endSpan + 0.04 });
        railBarBoxes.push({ x: endX, y: y0 + slabH + railH, z: endMidZ + dirZ * 0.015, w: 0.11, h: 0.08, d: endSpan + 0.11 });
        railBarBoxes.push({ x: endX, y: y0 + slabH + railH * 0.5, z: outerZ, w: 0.10, h: railH, d: 0.10 });
        railBarBoxes.push({ x: endX, y: y0 + slabH + railH * 0.5, z: wallZ + dirZ * 0.05, w: 0.10, h: railH, d: 0.10 });
      };
      if (closeWest) addEndRailing(x1 + 0.055);
      if (closeEast) addEndRailing(x2 - 0.055);

      // 4) Recessed classroom piers & rhythmic projecting concrete beam tips (cantilevered fascia brackets)
      const colStep = 6.6;
      const nCols = Math.max(2, Math.round(len / colStep));
      for (let i = 0; i <= nCols; i++) {
        const px = x1 + 0.35 + (i / nCols) * (len - 0.7);
        pierBoxes.push({ x: px, y: y0 + slabH + (FLOOR_H - slabH) * 0.5, z: wallZ + dirZ * 0.25, w: 0.46, h: FLOOR_H - slabH, d: 0.46 });
        if (showOuterPosts) {
          railBarBoxes.push({ x: px, y: y0 + slabH + (FLOOR_H - slabH) * 0.5, z: outerZ - dirZ * 0.06, w: 0.14, h: FLOOR_H - slabH, d: 0.14 });
        }
        slabDetailBoxes.push({ x: px, y: y0 + slabH * 0.5, z: wallZ + dirZ * (CORRIDOR_DEPTH + 0.10), w: 0.40, h: 0.42, d: 0.34 });
      }
      addInstancedBoxes(grp, corridorPillarMat, pierBoxes, true, true);
      addInstancedBoxes(grp, corridorSlabMat, slabDetailBoxes, false, true);
      addInstancedBoxes(grp, corridorRailBarMat, railBarBoxes, false, false);

      // 5) Ceiling soffit fluorescent lamps (emissive white tubes + soft soffit/floor glow washes at dusk)
      addCorridorCeilingLamps(floorNum, x1, x2, wallZ, dirZ);
    }

    function addOpenCorridorEave(roofFloorNum, x1, x2, wallZ, dirZ, roofRailRange = null, extraDepth = 0.0) {
      const len = x2 - x1;
      const cx = (x1 + x2) * 0.5;
      const yTop = roofFloorNum * FLOOR_H;
      const eaveH = 0.48;
      const depth = CORRIDOR_DEPTH + 0.14 + extraDepth;
      const midZ = wallZ + dirZ * (depth * 0.5);
      const outerZ = wallZ + dirZ * (depth - 0.10);
      const grp = roofLayers[roofFloorNum];

      // Top-floor overhanging eave slab matching corridor width
      addBox(grp, len + 0.8, eaveH, depth, cx, yTop + eaveH * 0.5, midZ, corridorSlabMat, true, true);
      const eaveBracketBoxes = [];
      const nBrackets = Math.max(3, Math.round(len / 6.6));
      for (let i = 0; i <= nBrackets; i++) {
        const px = x1 + 0.35 + (i / nBrackets) * (len - 0.7);
        eaveBracketBoxes.push({ x: px, y: yTop + eaveH * 0.5, z: wallZ + dirZ * (depth + 0.08), w: 0.40, h: 0.44, d: 0.36 });
      }
      addInstancedBoxes(grp, corridorSlabMat, eaveBracketBoxes, false, false);

      // Optional white rooftop safety railing with L-return end closures back to roof parapet (shadows off on thin railings)
      if (roofRailRange) {
        const [rx1, rx2] = roofRailRange;
        const rLen = rx2 - rx1;
        const rCx = (rx1 + rx2) * 0.5;
        const railH = 1.1;
        const roofRailBarBoxes = [];
        const railTex = createRailingTexture(Math.max(2, Math.round(rLen / 2.2)));
        const railMat = new THREE.MeshStandardMaterial({ map: railTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.45 });
        const railPlane = new THREE.Mesh(new THREE.PlaneGeometry(rLen, railH), railMat);
        railPlane.position.set(rCx, yTop + eaveH + railH * 0.5, outerZ);
        railPlane.castShadow = false;
        railPlane.receiveShadow = false;
        grp.add(railPlane);
        roofRailBarBoxes.push({ x: rCx, y: yTop + eaveH + railH, z: outerZ, w: rLen, h: 0.08, d: 0.11 });

        // L-return end railings back to roof parapet wall so rooftop railing never floats in mid-air
        const retSpan = depth - 0.10;
        const retMidZ = wallZ + dirZ * (retSpan * 0.5);
        [rx1 + 0.045, rx2 - 0.045].forEach((endX) => {
          const retTex = createRailingTexture(2);
          const retMat = new THREE.MeshStandardMaterial({ map: retTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.45 });
          const retPlane = new THREE.Mesh(new THREE.PlaneGeometry(retSpan, railH), retMat);
          retPlane.rotation.y = Math.PI / 2;
          retPlane.position.set(endX, yTop + eaveH + railH * 0.5, retMidZ);
          retPlane.castShadow = false;
          retPlane.receiveShadow = false;
          grp.add(retPlane);
          roofRailBarBoxes.push({ x: endX, y: yTop + eaveH + railH, z: retMidZ + dirZ * 0.015, w: 0.11, h: 0.08, d: retSpan + 0.11 });
          roofRailBarBoxes.push({ x: endX, y: yTop + eaveH + 0.05, z: retMidZ, w: 0.10, h: 0.07, d: retSpan + 0.04 });
          roofRailBarBoxes.push({ x: endX, y: yTop + eaveH + railH * 0.5, z: outerZ, w: 0.10, h: railH, d: 0.10 });
          roofRailBarBoxes.push({ x: endX, y: yTop + eaveH + railH * 0.5, z: wallZ + dirZ * 0.06, w: 0.10, h: railH, d: 0.10 });
        });
        addInstancedBoxes(grp, corridorRailBarMat, roofRailBarBoxes, false, false);
      }
    }

    // 1) 本館 (Main Building: 4F 74.0m x 11.0m, X:-46.5..27.5, Z:14.5..25.5; 1F-only west wing to -56.2 with 2F rooftop terrace)
    // South-East Front Facade (Z = 25.5) rebuilt to match real photograph in 7 exact sections (West -46.5 -> East +27.5):
    //   Sec 1 (-46.5..-31.5, 4 bays, ochre + 1F flat-canopy entrance)
    //   Sec 2 (-31.5..-26.3, 1 bay, protruding +1.05m vertical stairwell block + stepped roof eave)
    //   Sec 3 (-26.3..-18.3, 2 bays, ochre, no braces + 1F gray utility enclosure)
    //   Sec 4 (-18.3..-12.3, 1 wide bay, dark-brown ceramic tile #3b3330 + horizontal white-sash windows)
    //   Sec 5 (-12.3..+6.9,  4 bays, ochre + 12 instanced 3D V-shaped seismic braces on 1F-3F, none on 4F)
    //   Sec 6 (+6.9..+13.7,  1 wide bay, dark-brown ceramic tile #3b3330 + horizontal white-sash windows)
    //   Sec 7 (+13.7..+27.5, 2 wide bays, ochre + wide 4-pane windows + 1F/2F dark horizontal canopy)
    const mainOuterColXs = [-33.2, -5.5]; // Two prominent full-height structural columns on outer corridor edge (photos 2 & 3)
    const mainOuterColZ = MZ(10) - CORRIDOR_DEPTH - 0.14;
    const mainFrontZ = MZ(19); // +25.5

    // Procedural dark-brown ceramic brick-tile texture (#3b3330) for Sections 4 & 6
    function createMainDarkTileMat() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#292220';
      ctx.fillRect(0, 0, 256, 256);
      const rows = 16, cols = 6;
      const rw = 256 / cols, rh = 256 / rows;
      const shades = ['#3b3330', '#362e2b', '#413834', '#39312e', '#463c38'];
      for (let r = 0; r < rows; r++) {
        const xOff = (r % 2) * (rw * 0.5);
        for (let k = -1; k <= cols; k++) {
          const shade = shades[(r * 7 + k * 5 + 11) % shades.length];
          ctx.fillStyle = shade;
          ctx.fillRect(k * rw + xOff + 1.5, r * rh + 1.5, rw - 3, rh - 3);
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1.6, 1.0);
      return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.60, metalness: 0.10 });
    }

    // Crisp sky-reflecting blue-gray glass + white aluminum multi-pane sliding sash texture (with evening emissive map)
    function createMainFrontWindowMat(panes = 3, withCenterDoor = false) {
      const cw = 256, ch = 128;
      const c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      const ctx = c.getContext('2d');

      const ec = document.createElement('canvas');
      ec.width = cw;
      ec.height = ch;
      const ectx = ec.getContext('2d');
      ectx.fillStyle = '#000000';
      ectx.fillRect(0, 0, cw, ch);

      // Outer white aluminum frame border
      ctx.fillStyle = '#eef2f6';
      ctx.fillRect(0, 0, cw, ch);

      const pad = 7;
      const gx = pad, gy = pad, gw = cw - pad * 2, gh = ch - pad * 2;

      // Reflective blue-gray glass gradient with subtle sky sheen & interior curtain suggestion
      const grad = ctx.createLinearGradient(0, gy, 0, gy + gh);
      grad.addColorStop(0.0, '#5a7691');
      grad.addColorStop(0.45, '#86a2b8');
      grad.addColorStop(0.75, '#72899d');
      grad.addColorStop(1.0, '#4d6173');
      ctx.fillStyle = grad;
      ctx.fillRect(gx, gy, gw, gh);

      // Subtle diagonal sky reflection + pale interior curtain tone on lower half
      ctx.fillStyle = 'rgba(225, 238, 250, 0.18)';
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + gw * 0.42, gy);
      ctx.lineTo(gx + gw * 0.18, gy + gh);
      ctx.lineTo(gx, gy + gh);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(210, 206, 194, 0.24)';
      ctx.fillRect(gx, gy + gh * 0.44, gw, gh * 0.56);

      // Evening warm interior glow map (matches glass interior)
      ectx.fillStyle = '#ffcf78';
      ectx.fillRect(gx + 2, gy + 2, gw - 4, gh - 4);

      // Optional recessed light-gray center service door panel (Sec 6 1F per photo)
      if (withCenterDoor) {
        const dw = gw * 0.24;
        const dx = gx + (gw - dw) * 0.5;
        ctx.fillStyle = '#b7ada8';
        ctx.fillRect(dx, gy, dw, gh);
        ctx.strokeStyle = '#eceff3';
        ctx.lineWidth = 4;
        ctx.strokeRect(dx, gy, dw, gh);
        ectx.fillStyle = '#000000';
        ectx.fillRect(dx, gy, dw, gh);
      }

      // Crisp white horizontal transom bar (top ~33%) + vertical sliding mullions
      const transomY = Math.round(gy + gh * 0.34);
      ctx.fillStyle = '#e7edf3';
      ctx.fillRect(gx, transomY - 3, gw, 6);
      ectx.fillStyle = '#000000';
      ectx.fillRect(gx, transomY - 3, gw, 6);

      for (let i = 1; i < panes; i++) {
        const mx = Math.round(gx + (gw * i) / panes);
        ctx.fillStyle = '#e7edf3';
        ctx.fillRect(mx - 2.5, gy, 5, gh);
        ectx.fillStyle = '#000000';
        ectx.fillRect(mx - 2.5, gy, 5, gh);
      }

      // Subtle inner sash shadow line for crisp recessed depth
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.38)';
      ctx.lineWidth = 3;
      ctx.strokeRect(gx + 1.5, gy + 1.5, gw - 3, gh - 3);

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 1;

      return new THREE.MeshLambertMaterial({ map: tex });
    }

    const mainOchreMat = new THREE.MeshStandardMaterial({ color: COLORS.mainWall, roughness: 0.76 });
    const mainFrameMat = new THREE.MeshStandardMaterial({ color: COLORS.mainWallShade, roughness: 0.72 });
    const mainBraceMat = new THREE.MeshStandardMaterial({ color: 0xc99c68, roughness: 0.66, metalness: 0.08 });
    const mainDarkTileMat = createMainDarkTileMat();
    const mainRoofEaveMat = new THREE.MeshStandardMaterial({ color: COLORS.mainRoofEave, roughness: 0.82 });
    const mainRoofSoffitMat = new THREE.MeshStandardMaterial({ color: 0x7e7972, roughness: 0.88 });
    const mainCanopyDarkMat = new THREE.MeshStandardMaterial({ color: COLORS.mainCanopyDark, roughness: 0.50, metalness: 0.25 });
    const mainPorchCanopyMat = new THREE.MeshStandardMaterial({ color: 0xc5a888, roughness: 0.78 });
    const mainUtilGrayMat = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.68, metalness: 0.15 });
    const mainUtilDarkMat = new THREE.MeshStandardMaterial({ color: 0x56606b, roughness: 0.72 });
    const mainPipeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xe6eaef, roughness: 0.5 });

    const mainWin2Mat = createMainFrontWindowMat(2, false);
    const mainWin3Mat = createMainFrontWindowMat(3, false);
    const mainWin4Mat = createMainFrontWindowMat(4, false);
    const mainWin3DoorMat = createMainFrontWindowMat(3, true);
    const mainEntryGlassMat = new THREE.MeshStandardMaterial({ color: 0x455a6e, roughness: 0.22, metalness: 0.25 });
    const mainEntryFrameMat = new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.45, metalness: 0.35 });

    // Per-floor window batch accumulator (emitted as InstancedMesh at end of each floor loop)
    let activeWinBatches = null;
    let activeWinFloor = 1;
    let mainFrontWinIdx = 0;
    function addMainFrontWin(parent, cx, cy, z, w, h, mat) {
      if ((mainFrontWinIdx++ * 5 + activeWinFloor) % 4 !== 0) {
        registerCampusWinGlow(activeWinFloor, cx, cy, z + 0.025, w * 0.86, h * 0.78, 0, (mainFrontWinIdx % 3 === 0) ? 1 : 0);
      }
      if (activeWinBatches) {
        let list = activeWinBatches.get(mat);
        if (!list) {
          list = [];
          activeWinBatches.set(mat, list);
        }
        list.push({ x: cx, y: cy, z, w, h });
        return null;
      }
      const m = new THREE.Mesh(unitPlaneGeo, mat);
      m.scale.set(w, h, 1);
      m.position.set(cx, cy, z);
      m.castShadow = false;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    // 7-Section X boundaries across Main Building South Facade (-46.5 .. +27.5, exact 74.0m)
    const SEC = {
      leftX1: -46.5, leftX2: -31.5,     // Sec 1: 4 bays (15.0m) + 1F entrance canopy
      stairX1: -31.5, stairX2: -26.3,   // Sec 2: 1 protruding vertical block (5.2m, +1.05m forward)
      midLX1: -26.3, midLX2: -18.3,     // Sec 3: 2 bays (8.0m, no braces)
      tile1X1: -18.3, tile1X2: -12.3,   // Sec 4: Dark brown tile #1 (6.0m)
      braceX1: -12.3, braceX2: 6.9,     // Sec 5: 4 bays (19.2m) + 1F-3F V-shaped seismic braces
      tile2X1: 6.9, tile2X2: 13.7,      // Sec 6: Dark brown tile #2 (6.8m)
      rightX1: 13.7, rightX2: 27.5      // Sec 7: 2 wide bays (13.8m) + 1F dark horizontal canopy
    };

    for (let f = 1; f <= 4; f++) {
      activeWinFloor = f;
      // Only 1F extends west to -32 (X=-56.2); 2F-4F align cleanly at -26 (X=-46.5) per photo 3
      const x1 = f === 1 ? -32 : -26;
      const x2 = 20;
      addShellM(f, MX, MZ, x1, x2, 10, 19, COLORS.mainWall, mainWinTex, 'z', { skipSouthWin: true, skipLedge: true });
      addSlabM(f, MX, MZ, x1, x2, 10, 19, COLORS.mainWall);

      const shellGrp = floorLayers[f].shell;
      const yBase = (f - 1) * FLOOR_H;
      const yMid = yBase + FLOOR_H * 0.5;
      const winY = yBase + 1.98;
      const winH = 1.92;
      const frameBoxes = [];
      const braceBoxes = [];
      activeWinBatches = new Map();

      // --- 1F West Wing South Windows (-56.2 .. -46.5) ---
      if (f === 1) {
        addMainFrontWin(shellGrp, -53.2, winY, mainFrontZ + 0.04, 3.2, 1.85, mainWin2Mat);
        addMainFrontWin(shellGrp, -48.9, winY, mainFrontZ + 0.04, 3.2, 1.85, mainWin2Mat);
        frameBoxes.push({ x: -51.35, y: yBase + FLOOR_H - 0.24, z: mainFrontZ + 0.14, w: 9.7, h: 0.44, d: 0.28 });
      }

      // --- SECTION 1: Left End Block (4 bays, -46.5..-31.5, ochre + 1F flat-canopy entrance) ---
      {
        const nBays = 4;
        const bayW = (SEC.leftX2 - SEC.leftX1) / nBays; // 3.75m
        for (let i = 0; i <= nBays; i++) {
          const px = SEC.leftX1 + i * bayW;
          frameBoxes.push({ x: px, y: yMid, z: mainFrontZ + 0.16, w: 0.48, h: FLOOR_H, d: 0.32 });
        }
        // Horizontal spandrel beam & sill band
        frameBoxes.push({ x: (SEC.leftX1 + SEC.leftX2) * 0.5, y: yBase + FLOOR_H - 0.24, z: mainFrontZ + 0.14, w: SEC.leftX2 - SEC.leftX1, h: 0.46, d: 0.28 });
        if (f > 1) {
          frameBoxes.push({ x: (SEC.leftX1 + SEC.leftX2) * 0.5, y: yBase + 0.44, z: mainFrontZ + 0.10, w: SEC.leftX2 - SEC.leftX1, h: 0.88, d: 0.20 });
        }
        for (let b = 0; b < nBays; b++) {
          const cx = SEC.leftX1 + (b + 0.5) * bayW;
          if (f === 1 && (b === 0 || b === 1)) continue; // Occupied by 1F flat-canopy entrance porch
          addMainFrontWin(shellGrp, cx, winY, mainFrontZ + 0.06, bayW - 0.72, winH, mainWin2Mat);
        }
        // 1F Flat-Canopy Entrance Porch relocated cleanly to Left End Block (bays 0-1: -45.8..-38.4)
        if (f === 1) {
          const ex1 = -45.7, ex2 = -38.3, eW = ex2 - ex1, eCx = (ex1 + ex2) * 0.5;
          const canD = 2.45;
          const canY = 3.16;
          // Recessed dark glass sliding entry doors
          addBox(shellGrp, eW - 0.6, 2.55, 0.24, eCx, 1.28, mainFrontZ + 0.06, mainEntryFrameMat, false, true);
          addBox(shellGrp, eW - 1.1, 2.25, 0.28, eCx, 1.22, mainFrontZ + 0.08, mainEntryGlassMat, false, false);
          // Flat projecting entrance canopy slab + front fascia
          addBox(shellGrp, eW + 0.9, 0.34, canD, eCx, canY, mainFrontZ + canD * 0.5, mainPorchCanopyMat, true, true);
          addBox(shellGrp, eW + 0.96, 0.12, canD + 0.06, eCx, canY + 0.14, mainFrontZ + canD * 0.5, mainRoofEaveMat, true, true);
          // Slim front corner columns & low concrete entrance landing step
          const postZ = mainFrontZ + canD - 0.28;
          addBox(shellGrp, 0.26, canY, 0.26, ex1 + 0.1, canY * 0.5, postZ, mainPorchCanopyMat, true, true);
          addBox(shellGrp, 0.26, canY, 0.26, ex2 - 0.1, canY * 0.5, postZ, mainPorchCanopyMat, true, true);
          addBox(shellGrp, eW + 0.6, 0.14, canD + 0.2, eCx, 0.07, mainFrontZ + canD * 0.5, mainRoofEaveMat, false, true);
        }
      }

      // --- SECTION 2: Protruding Vertical Stairwell Block (1 bay, -31.5..-26.3, +1.05m forward) ---
      {
        const sW = SEC.stairX2 - SEC.stairX1; // 5.2m
        const sCx = (SEC.stairX1 + SEC.stairX2) * 0.5;
        const projD = 1.05;
        const sFrontZ = mainFrontZ + projD;
        // Solid protruding vertical volume (castShadow + receiveShadow for crisp side-reveal shadow)
        addBox(shellGrp, sW, FLOOR_H, projD + 0.10, sCx, yMid, mainFrontZ + projD * 0.5 - 0.05, mainOchreMat, true, true);
        // Corner pilaster ribs & subtle floor shadow score line
        frameBoxes.push({ x: SEC.stairX1 + 0.26, y: yMid, z: sFrontZ + 0.08, w: 0.52, h: FLOOR_H, d: 0.18 });
        frameBoxes.push({ x: SEC.stairX2 - 0.26, y: yMid, z: sFrontZ + 0.08, w: 0.52, h: FLOOR_H, d: 0.18 });
        frameBoxes.push({ x: sCx, y: yBase + FLOOR_H - 0.22, z: sFrontZ + 0.06, w: sW, h: 0.36, d: 0.14 });
        // Centered vertical column of smaller white-sash windows (1 per floor)
        addMainFrontWin(shellGrp, sCx, yBase + (f === 1 ? 1.85 : 2.02), sFrontZ + 0.06, 2.25, f === 1 ? 1.72 : 1.78, mainWin2Mat);
      }

      // --- SECTION 3: Mid-Left Block (2 bays, -26.3..-18.3, ochre, NO V-braces + 1F gray equipment enclosure) ---
      {
        const nBays = 2;
        const bayW = (SEC.midLX2 - SEC.midLX1) / nBays; // 4.0m
        for (let i = 0; i <= nBays; i++) {
          const px = SEC.midLX1 + i * bayW;
          frameBoxes.push({ x: px, y: yMid, z: mainFrontZ + 0.16, w: 0.48, h: FLOOR_H, d: 0.32 });
        }
        frameBoxes.push({ x: (SEC.midLX1 + SEC.midLX2) * 0.5, y: yBase + FLOOR_H - 0.24, z: mainFrontZ + 0.14, w: SEC.midLX2 - SEC.midLX1, h: 0.46, d: 0.28 });
        frameBoxes.push({ x: (SEC.midLX1 + SEC.midLX2) * 0.5, y: yBase + 0.46, z: mainFrontZ + 0.10, w: SEC.midLX2 - SEC.midLX1, h: 0.90, d: 0.20 });
        for (let b = 0; b < nBays; b++) {
          const cx = SEC.midLX1 + (b + 0.5) * bayW;
          addMainFrontWin(shellGrp, cx, winY, mainFrontZ + 0.06, bayW - 0.72, winH, mainWin2Mat);
        }
        // Subtle 1F gray outdoor equipment/cubicle louver enclosure in front of Sec 3-4 boundary (per photo)
        if (f === 1) {
          addBox(shellGrp, 4.4, 1.52, 1.25, -19.2, 0.76, mainFrontZ + 1.45, mainUtilGrayMat, true, true);
          addBox(shellGrp, 4.52, 0.09, 1.34, -19.2, 1.56, mainFrontZ + 1.45, mainUtilDarkMat, false, true);
        }
      }

      // --- SECTION 4: Dark Brown Ceramic Tile Wall #1 (-18.3..-12.3, #3b3330, 1 horizontal window/floor) ---
      {
        const tW = SEC.tile1X2 - SEC.tile1X1; // 6.0m
        const tCx = (SEC.tile1X1 + SEC.tile1X2) * 0.5;
        const tD = 0.24;
        addBox(shellGrp, tW, FLOOR_H + 0.02, tD, tCx, yMid, mainFrontZ + tD * 0.5, mainDarkTileMat, true, true);
        addMainFrontWin(shellGrp, tCx, yBase + (f === 1 ? 1.65 : 2.02), mainFrontZ + tD + 0.03, 3.85, 1.38, mainWin3Mat);
      }

      // --- SECTION 5: Center Block (4 bays, -12.3..+6.9, ochre + 12 Instanced 3D V-Shaped Seismic Braces on 1F-3F) ---
      {
        const nBays = 4;
        const bayW = (SEC.braceX2 - SEC.braceX1) / nBays; // 4.8m
        for (let i = 0; i <= nBays; i++) {
          const px = SEC.braceX1 + i * bayW;
          frameBoxes.push({ x: px, y: yMid, z: mainFrontZ + 0.19, w: 0.54, h: FLOOR_H, d: 0.38 });
        }
        // Proud horizontal spandrel beams & window sills
        frameBoxes.push({ x: (SEC.braceX1 + SEC.braceX2) * 0.5, y: yBase + FLOOR_H - 0.26, z: mainFrontZ + 0.16, w: SEC.braceX2 - SEC.braceX1, h: 0.52, d: 0.32 });
        frameBoxes.push({ x: (SEC.braceX1 + SEC.braceX2) * 0.5, y: yBase + 0.44, z: mainFrontZ + 0.12, w: SEC.braceX2 - SEC.braceX1, h: 0.88, d: 0.24 });

        for (let b = 0; b < nBays; b++) {
          const cx = SEC.braceX1 + (b + 0.5) * bayW;
          addMainFrontWin(shellGrp, cx, winY, mainFrontZ + 0.06, bayW - 0.72, winH, mainWin3Mat);

          // 3D V-Shaped Seismic Brace ONLY on 1F, 2F, 3F (4 cols × 3 floors = 12 braces; NO braces on 4F!)
          if (f <= 3) {
            const innerW = bayW - 0.64; // ~4.16m clear inside columns
            const topY = yBase + FLOOR_H - 0.56;
            const botY = yBase + 0.86;
            const braceH = topY - botY; // ~2.18m
            const halfW = innerW * 0.5 - 0.12;
            const bz = mainFrontZ + 0.25;
            const barT = 0.16;
            const barD = 0.20;

            // Outer steel collar frame hugging the bay perimeter
            braceBoxes.push({ x: cx, y: topY, z: bz, w: innerW, h: barT, d: barD });
            braceBoxes.push({ x: cx, y: botY, z: bz, w: innerW, h: barT, d: barD });
            braceBoxes.push({ x: cx - innerW * 0.5 + barT * 0.5, y: (topY + botY) * 0.5, z: bz, w: barT, h: braceH, d: barD });
            braceBoxes.push({ x: cx + innerW * 0.5 - barT * 0.5, y: (topY + botY) * 0.5, z: bz, w: barT, h: braceH, d: barD });

            // Left & Right diagonal V-struts: top-left & top-right -> converging cleanly to bottom-center
            const diagLen = Math.hypot(halfW, braceH - 0.10);
            const angle = Math.atan2(braceH - 0.10, halfW);
            const midY = (topY + botY) * 0.5;
            braceBoxes.push({ x: cx - halfW * 0.5, y: midY, z: bz + 0.02, w: diagLen, h: 0.21, d: 0.22, rz: -angle });
            braceBoxes.push({ x: cx + halfW * 0.5, y: midY, z: bz + 0.02, w: diagLen, h: 0.21, d: 0.22, rz: angle });

            // Bottom-center steel gusset node joining the V-tip
            braceBoxes.push({ x: cx, y: botY + 0.11, z: bz + 0.03, w: 0.44, h: 0.26, d: 0.24 });
          }
        }
        // 2 small ground-level outdoor AC units beneath 1F bays 1-2 (per photo)
        if (f === 1) {
          addBox(shellGrp, 0.95, 0.78, 0.44, -9.4, 0.39, mainFrontZ + 0.48, mainPipeWhiteMat, true, true);
          addBox(shellGrp, 0.95, 0.78, 0.44, -4.6, 0.39, mainFrontZ + 0.48, mainPipeWhiteMat, true, true);
        }
      }

      // --- SECTION 6: Dark Brown Ceramic Tile Wall #2 (+6.9..+13.7, #3b3330, 1 horizontal window/floor) ---
      {
        const tW = SEC.tile2X2 - SEC.tile2X1; // 6.8m
        const tCx = (SEC.tile2X1 + SEC.tile2X2) * 0.5;
        const tD = 0.24;
        addBox(shellGrp, tW, FLOOR_H + 0.02, tD, tCx, yMid, mainFrontZ + tD * 0.5, mainDarkTileMat, true, true);
        addMainFrontWin(
          shellGrp,
          tCx,
          yBase + (f === 1 ? 1.56 : 2.02),
          mainFrontZ + tD + 0.03,
          4.55,
          f === 1 ? 1.48 : 1.38,
          f === 1 ? mainWin3DoorMat : mainWin3Mat
        );
        // Slim vertical white rainwater downspout on left side of Tile Wall #2 (per photo)
        addBox(shellGrp, 0.14, FLOOR_H, 0.14, SEC.tile2X1 + 0.48, yMid, mainFrontZ + tD + 0.08, mainPipeWhiteMat, false, false);
      }

      // --- SECTION 7: Right End Block (2 wide bays, +13.7..+27.5, ochre + 4-pane wide windows + 1F dark horizontal canopy) ---
      {
        const nBays = 2;
        const bayW = (SEC.rightX2 - SEC.rightX1) / nBays; // 6.9m
        for (let i = 0; i <= nBays; i++) {
          const px = SEC.rightX1 + i * bayW - (i === nBays ? 0.28 : 0);
          frameBoxes.push({ x: px, y: yMid, z: mainFrontZ + 0.19, w: 0.62, h: FLOOR_H, d: 0.38 });
        }
        frameBoxes.push({ x: (SEC.rightX1 + SEC.rightX2) * 0.5, y: yBase + FLOOR_H - 0.24, z: mainFrontZ + 0.15, w: SEC.rightX2 - SEC.rightX1, h: 0.48, d: 0.30 });
        frameBoxes.push({ x: (SEC.rightX1 + SEC.rightX2) * 0.5, y: yBase + 0.44, z: mainFrontZ + 0.10, w: SEC.rightX2 - SEC.rightX1, h: 0.88, d: 0.20 });

        for (let b = 0; b < nBays; b++) {
          const cx = SEC.rightX1 + (b + 0.5) * bayW;
          addMainFrontWin(
            shellGrp,
            cx,
            f === 1 ? yBase + 1.52 : winY,
            mainFrontZ + 0.06,
            bayW - 1.15,
            f === 1 ? 2.55 : 2.04,
            mainWin4Mat
          );
        }

        // 1F/2F Thin Dark Charcoal-Gray Horizontal Small Canopy (小庇) spanning both right-end bays
        if (f === 1) {
          const cW = SEC.rightX2 - SEC.rightX1 + 0.25;
          const cCx = (SEC.rightX1 + SEC.rightX2) * 0.5 + 0.1;
          const cD = 1.42;
          addBox(shellGrp, cW, 0.16, cD, cCx, 3.16, mainFrontZ + cD * 0.5, mainCanopyDarkMat, true, true);
          addBox(shellGrp, cW + 0.06, 0.07, 0.12, cCx, 3.10, mainFrontZ + cD, mainCanopyDarkMat, true, true);
        }
      }

      // Emit batched InstancedMeshes for this floor (ultra-lightweight & automatically linked to floor cutaway + Bousai ghost mode)
      addInstancedBoxes(shellGrp, mainFrameMat, frameBoxes, true, true);
      if (braceBoxes.length > 0) {
        addInstancedBoxes(shellGrp, mainBraceMat, braceBoxes, true, true);
      }
      activeWinBatches.forEach((list, mat) => {
        addInstancedPlanes(shellGrp, mat, list, false, true);
      });
      activeWinBatches = null;

      // 本館 East Gable Wall (X = 27.5, Z: 14.5..25.5, visible right beside the skybridge in photo 2):
      // Warm ochre concrete corner columns & floor spandrel beams framing reddish-dark-brown brick-tile infill
      {
        const eastX = MX(20.0); // +27.5
        const gableZ1 = MZ(10.0); // +14.5
        const gableZ2 = MZ(19.0); // +25.5
        const gableD = gableZ2 - gableZ1;
        const gableCz = (gableZ1 + gableZ2) * 0.5;
        if (!window._mainEastBrickMatCache) {
          const bc = document.createElement('canvas');
          bc.width = 256;
          bc.height = 128;
          const bctx = bc.getContext('2d');
          bctx.fillStyle = '#332422';
          bctx.fillRect(0, 0, 256, 128);
          const rows = 10, cols = 8;
          const rw = 256 / cols, rh = 128 / rows;
          const tones = ['#5a3933', '#4e312d', '#644038', '#492e2a', '#553530'];
          for (let r = 0; r < rows; r++) {
            const xo = (r % 2) * (rw * 0.5);
            for (let k = -1; k <= cols; k++) {
              bctx.fillStyle = tones[(r * 5 + k * 7 + 13) % tones.length];
              bctx.fillRect(k * rw + xo + 1.5, r * rh + 1.5, rw - 3, rh - 3);
            }
          }
          const bTex = new THREE.CanvasTexture(bc);
          bTex.colorSpace = THREE.SRGBColorSpace;
          bTex.wrapS = THREE.RepeatWrapping;
          bTex.wrapT = THREE.RepeatWrapping;
          bTex.repeat.set(2.2, 1.0);
          window._mainEastBrickMatCache = new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.74 });
        }
        const eastBrickMat = window._mainEastBrickMatCache;
        // Brick-tile infill panel slightly proud of the gable face inside the ochre structural frame
        addBox(shellGrp, 0.14, FLOOR_H - 0.54, gableD - 1.24, eastX + 0.05, yMid - 0.06, gableCz, eastBrickMat, true, true);
        // Framing ochre corner columns (North & South corners) and horizontal floor spandrel beam
        addBox(shellGrp, 0.24, FLOOR_H, 0.68, eastX + 0.09, yMid, gableZ1 + 0.34, mainFrameMat, true, true);
        addBox(shellGrp, 0.24, FLOOR_H, 0.68, eastX + 0.09, yMid, gableZ2 - 0.34, mainFrameMat, true, true);
        addBox(shellGrp, 0.22, 0.52, gableD, eastX + 0.08, yBase + FLOOR_H - 0.26, gableCz, mainFrameMat, true, true);
      }

      // Two full-height vertical concrete columns along the outer corridor front edge (linked to each floor group)
      mainOuterColXs.forEach((colX) => {
        addBox(floorLayers[f].shell, 0.56, FLOOR_H + 0.04, 0.56, colX, yMid, mainOuterColZ, corridorSlabMat);
      });

      // 1F Courtyard-side recessed warm wall, piers, base walkway apron & low shoe/utility racks (photos 2 & 3)
      if (f === 1) {
        const add1FCourtyardWall = (segX1, segX2) => {
          const segLen = segX2 - segX1;
          const segCx = (segX1 + segX2) * 0.5;
          const rep = Math.max(1, Math.round(segLen / 9.0));
          const bTex = corridorWinTex.clone();
          bTex.needsUpdate = true;
          bTex.repeat.set(rep, 1);
          const bOpts = { map: bTex, roughness: 0.76 };
          if (corridorWinTex.userData && corridorWinTex.userData.emissiveMap) {
            const emB = corridorWinTex.userData.emissiveMap.clone();
            emB.needsUpdate = true;
            emB.repeat.set(rep, 1);
            bOpts.emissive = 0xffffff;
            bOpts.emissiveMap = emB;
            bOpts.emissiveIntensity = 0.0;
          }
          const bMat = new THREE.MeshStandardMaterial(bOpts);
          const bp = new THREE.Mesh(new THREE.PlaneGeometry(segLen, FLOOR_H - 0.16), bMat);
          bp.position.set(segCx, FLOOR_H * 0.5, MZ(10) - 0.06);
          bp.rotation.y = Math.PI;
          bp.receiveShadow = true;
          floorLayers[1].shell.add(bp);

          // Recessed 1F ochre piers & narrow concrete walkway apron under the 2F corridor overhang
          addBox(floorLayers[1].shell, segLen, 0.16, CORRIDOR_DEPTH - 0.15, segCx, 0.12, MZ(10) - (CORRIDOR_DEPTH - 0.15) * 0.5, corridorSlabMat, false, true);
          const nPiers = Math.max(2, Math.round(segLen / 6.6));
          for (let i = 0; i <= nPiers; i++) {
            const px = segX1 + 0.35 + (i / nPiers) * (segLen - 0.7);
            addBox(floorLayers[1].shell, 0.46, FLOOR_H, 0.46, px, FLOOR_H * 0.5, MZ(10) - 0.25, corridorPillarMat);
          }
        };
        add1FCourtyardWall(-56.0, -37.3);
        add1FCourtyardWall(-33.5, 11.9);
        add1FCourtyardWall(20.1, 27.5);

        // Compact low light-gray shoe/umbrella racks along 1F wall east of center column + entry mats (photo 2)
        const rackMat = new THREE.MeshStandardMaterial({ color: COLORS.hvacUnit, roughness: 0.72 });
        const matGreen = new THREE.MeshStandardMaterial({ color: COLORS.groundTurf, roughness: 0.9 });
        [1.4, 4.3, 7.2, 9.9].forEach((rx) => {
          addBox(floorLayers[1].shell, 2.0, 0.96, 0.68, rx, 0.66, MZ(10) - 0.46, rackMat);
        });
        addBox(floorLayers[1].shell, 2.2, 0.04, 1.0, -8.4, 0.21, MZ(10) - 0.95, matGreen, false, true);
        addBox(floorLayers[1].shell, 2.0, 0.04, 1.0, -35.2, 0.21, MZ(10) - 0.95, matGreen, false, true);
      }

      // Cantilevered Exterior Open Corridors on North (Courtyard-facing) side of 本館 (2F〜4F)
      // - 2F West end stays completely OPEN at X=-46.4 so the 2F open corridor connects seamlessly onto the 2F West Terrace!
      // - 3F & 4F West (Ground-side) dead-ends are CLOSED with L-return safety railings.
      // - 2F & 3F East ends stay completely OPEN at X=27.5 to join flush into the 2F & 3F Media Center skybridges!
      // - 4F East end has no skybridge and is CLOSED with an L-return safety railing.
      if (f === 1) {
        // 1F courtyard-side recessed walkway ceiling fluorescent lights under 2F corridor slab & west terrace
        addCorridorCeilingLamps(1, -55.4, -46.8, MZ(10), -1);
        addCorridorCeilingLamps(1, -46.4, -37.3, MZ(10), -1);
        addCorridorCeilingLamps(1, -33.5, 11.9, MZ(10), -1);
        addCorridorCeilingLamps(1, 20.1, 27.5, MZ(10), -1);
      } else if (f === 2) {
        addOpenCorridor(2, -46.4, -37.3, MZ(10), -1);
        addOpenCorridor(2, -33.5, 11.9, MZ(10), -1);
        addOpenCorridor(2, 20.1, 27.5, MZ(10), -1);
      } else if (f === 3) {
        addOpenCorridor(3, -46.4, 11.9, MZ(10), -1, { closeWest: true });
        addOpenCorridor(3, 20.1, 27.5, MZ(10), -1);
      } else if (f === 4) {
        addOpenCorridor(4, -46.4, 27.5, MZ(10), -1, { closeWest: true, closeEast: true });
      }
    }

    // 本館 1F West Wing Flat Roof Terrace (2F level) with white vertical-picket safety railings (photo 3 far right)
    const roofMat = new THREE.MeshStandardMaterial({ color: COLORS.roofGray, roughness: 0.85 });
    const parapetMat = new THREE.MeshStandardMaterial({ color: COLORS.roofEdge, roughness: 0.8 });
    const hvacMat = new THREE.MeshStandardMaterial({ color: COLORS.hvacUnit, roughness: 0.55 });
    const solarMat = new THREE.MeshStandardMaterial({ color: COLORS.solarPanel, roughness: 0.28, metalness: 0.35 });
    const solarFrameMat = new THREE.MeshStandardMaterial({ color: COLORS.solarFrame, roughness: 0.5, metalness: 0.25 });
    {
      const wx1 = MX(-32), wx2 = MX(-26), wLen = wx2 - wx1, wCx = (wx1 + wx2) * 0.5;
      const wzNorth = MZ(10) - CORRIDOR_DEPTH;
      const wzSouth = MZ(19) + 0.2;
      const wDepth = wzSouth - wzNorth, wCz = (wzNorth + wzSouth) * 0.5;
      const ry = FLOOR_H;
      // Flat roof terrace slab overhanging north to align seamlessly with the 2F open corridor
      const terraceSlab = addBox(roofLayers[1], wLen + 0.5, 0.44, wDepth, wCx - 0.15, ry + 0.22, wCz, corridorSlabMat, true, true);
      terraceSlab.name = 'MainBuilding2FWestTerraceSlab';
      // White vertical-picket safety railings around North, West, and South outer perimeter (joined cleanly at corners & 2F corridor)
      const rH = 1.12;
      const railNorthZ = wzNorth + 0.08;
      const railSouthZ = wzSouth - 0.10;
      const railWestX = wx1 - 0.18;
      const mkRail = (len, x, z, rotY = 0) => {
        const rTex = createRailingTexture(Math.max(2, Math.round(len / 2.2)));
        const rMat = new THREE.MeshStandardMaterial({ map: rTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.45 });
        const rp = new THREE.Mesh(new THREE.PlaneGeometry(len, rH), rMat);
        rp.position.set(x, ry + 0.44 + rH * 0.5, z);
        rp.rotation.y = rotY;
        roofLayers[1].add(rp);
        addBox(roofLayers[1], rotY === 0 ? len : 0.10, 0.08, rotY === 0 ? 0.10 : len, x, ry + 0.44 + rH, z, corridorRailBarMat, false, false);
      };
      const northRailEndX = -46.40; // Flush with 2F open corridor outer railing start
      const northRailLen = northRailEndX - railWestX;
      mkRail(northRailLen, (railWestX + northRailEndX) * 0.5, railNorthZ, 0);
      const westRailLen = railSouthZ - railNorthZ;
      mkRail(westRailLen, railWestX, (railNorthZ + railSouthZ) * 0.5, Math.PI / 2);
      const southRailLen = wx2 - railWestX;
      mkRail(southRailLen, (railWestX + wx2) * 0.5, railSouthZ, 0);
      // Crisp NW & SW outer corner posts closing the miter joints cleanly
      addBox(roofLayers[1], 0.10, rH, 0.10, railWestX, ry + 0.44 + rH * 0.5, railNorthZ, corridorRailBarMat, false, false);
      addBox(roofLayers[1], 0.10, rH, 0.10, railWestX, ry + 0.44 + rH * 0.5, railSouthZ, corridorRailBarMat, false, false);
    }

    // 本館 4F Main Roof + Sharp Overhanging Concrete South/Side Eaves + Stepped Eave over Protruding Stairwell + Solar Panel Racks
    const mW4 = MX(20) - MX(-26), mCx4 = (MX(-26) + MX(20)) / 2, mD = MZ(19) - MZ(10), mCz = (MZ(10) + MZ(19)) / 2;
    const eaveOverS = 1.25;
    const eaveOverSide = 1.15;
    // Main roof waterproofing deck
    const mainRoofDeck = addBox(roofLayers[4], mW4 + 0.4, 0.42, mD + 0.4, mCx4, 4 * FLOOR_H + 0.21, mCz, roofMat);
    mainRoofDeck.name = 'MainBuilding4FRoofDeck';
    // Sharp overhanging concrete slab eave (#9a958e) projecting cleanly across South front & East/West ends
    addBox(roofLayers[4], mW4 + eaveOverSide * 2, 0.34, eaveOverS + 0.5, mCx4, 4 * FLOOR_H + 0.22, mainFrontZ + eaveOverS * 0.5 - 0.1, mainRoofEaveMat, true, true);
    addBox(roofLayers[4], mW4 + eaveOverSide * 2 - 0.1, 0.06, eaveOverS + 0.2, mCx4, 4 * FLOOR_H + 0.03, mainFrontZ + eaveOverS * 0.5 - 0.05, mainRoofSoffitMat, false, true);
    // Side concrete roof eave extensions on East & West ends
    addBox(roofLayers[4], eaveOverSide + 0.3, 0.34, mD + 0.6, MX(-26) - eaveOverSide * 0.5, 4 * FLOOR_H + 0.22, mCz, mainRoofEaveMat, true, true);
    addBox(roofLayers[4], eaveOverSide + 0.3, 0.34, mD + 0.6, MX(20) + eaveOverSide * 0.5, 4 * FLOOR_H + 0.22, mCz, mainRoofEaveMat, true, true);
    // Stepped forward concrete roof eave directly over protruding Section 2 stairwell block (-31.5..-26.3)
    const stairEaveW = (SEC.stairX2 - SEC.stairX1) + 0.95;
    const stairEaveCx = (SEC.stairX1 + SEC.stairX2) * 0.5;
    addBox(roofLayers[4], stairEaveW, 0.36, 1.15, stairEaveCx, 4 * FLOOR_H + 0.22, mainFrontZ + eaveOverS + 0.52, mainRoofEaveMat, true, true);
    addBox(roofLayers[4], stairEaveW - 0.1, 0.06, 1.05, stairEaveCx, 4 * FLOOR_H + 0.03, mainFrontZ + eaveOverS + 0.52, mainRoofSoffitMat, false, true);

    addOpenCorridorEave(4, -46.8, 27.5, MZ(10), -1, [-46.75, -35.8], 0.02);
    addBox(roofLayers[4], mW4 + 1.0, 0.58, 0.45, mCx4, 4 * FLOOR_H + 0.54, MZ(10) - 0.1, parapetMat);
    addBox(roofLayers[4], mW4 + eaveOverSide * 2, 0.40, 0.38, mCx4, 4 * FLOOR_H + 0.46, mainFrontZ + eaveOverS - 0.06, mainRoofEaveMat);
    // Rooftop crown extensions of the two full-height outer corridor structural columns (photos 2 & 3)
    mainOuterColXs.forEach((colX) => {
      addBox(roofLayers[4], 0.58, 1.15, 0.58, colX, 4 * FLOOR_H + 0.58, mainOuterColZ, corridorSlabMat);
    });
    const mRoofY = 4 * FLOOR_H + 0.44;
    // West rooftop stairwell penthouse (塔屋: stepped silhouette + dark slate mechanical inset + slender rooftop antenna per photo 3)
    {
      const phX = MX(-17.2); // X ≈ -32.3, aligned cleanly above the West vertical column
      const phWarmMat = new THREE.MeshStandardMaterial({ color: COLORS.corridorWall, roughness: 0.76 });
      const phDarkMat = new THREE.MeshStandardMaterial({ color: COLORS.trainingRoof, roughness: 0.68 });
      const antMat = new THREE.MeshStandardMaterial({ color: COLORS.solarFrame, roughness: 0.4, metalness: 0.5 });
      // Main stairwell tower block & taller flanking wing
      addBox(roofLayers[4], 7.4, 2.8, 5.2, phX, mRoofY + 1.40, mCz - 0.2, phWarmMat);
      addBox(roofLayers[4], 1.8, 3.4, 5.4, phX + 2.8, mRoofY + 1.70, mCz - 0.2, phWarmMat);
      addBox(roofLayers[4], 5.0, 2.5, 1.6, phX - 0.5, mRoofY + 1.25, mCz - 2.3, phDarkMat);
      const mainPentRoof = addBox(roofLayers[4], 7.6, 0.26, 5.6, phX, mRoofY + 2.90, mCz - 0.2, roofMat);
      mainPentRoof.name = 'MainBuildingPenthouseRoof';
      // Compact rooftop HVAC service box beside penthouse (natural step-up toward penthouse roof)
      addBox(roofLayers[4], 2.0, 1.36, 1.8, phX + 4.8, mRoofY + 0.68, mCz - 0.2, hvacMat);
      // Slender rooftop antenna mast with crossbars
      const antX = phX + 1.4, antZ = mCz - 1.6;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 3.6, 6), antMat);
      mast.position.set(antX, mRoofY + 4.6, antZ);
      roofLayers[4].add(mast);
      addBox(roofLayers[4], 1.4, 0.06, 0.06, antX, mRoofY + 5.7, antZ, antMat, false, false);
      addBox(roofLayers[4], 0.9, 0.06, 0.06, antX, mRoofY + 6.1, antZ, antMat, false, false);
    }
    // 2 elevated south-facing solar panel banks (太陽光パネル 2列: clearly raised on metal rack frames per photos 2 & 3)
    {
      const solarRackBoxes = [];
      [[-17.2, 18.2], [9.2, 18.2]].forEach(([sx, sz], bankIdx) => {
        const bankLen = 18.0, bankD = 4.2;
        // Raised steel rack trusses (higher at north edge so south-facing panels tilt prominently above parapet)
        for (let dx = -8.0; dx <= 8.1; dx += 4.0) {
          solarRackBoxes.push({ x: sx + dx, y: mRoofY + 1.07, z: sz - 1.55, w: 0.16, h: 2.15, d: 0.16 });
          solarRackBoxes.push({ x: sx + dx, y: mRoofY + 0.41, z: sz + 1.55, w: 0.16, h: 0.82, d: 0.16 });
        }
        solarRackBoxes.push({ x: sx, y: mRoofY + 2.10, z: sz - 1.55, w: bankLen - 0.6, h: 0.16, d: 0.18 });
        solarRackBoxes.push({ x: sx, y: mRoofY + 0.78, z: sz + 1.55, w: bankLen - 0.6, h: 0.16, d: 0.18 });

        const panel = new THREE.Mesh(new THREE.BoxGeometry(bankLen, 0.12, bankD), solarMat);
        panel.name = `MainRoofSolarPanel_${bankIdx}`;
        panel.position.set(sx, mRoofY + 1.52, sz);
        panel.rotation.x = 0.38;
        panel.castShadow = true;
        panel.receiveShadow = true;
        roofLayers[4].add(panel);
        // Crisp aluminum rib dividers on solar bank
        for (let dx = -7.2; dx <= 7.3; dx += 2.4) {
          solarRackBoxes.push({ x: sx + dx, y: mRoofY + 1.53, z: sz, w: 0.12, h: 0.15, d: bankD + 0.04, rx: 0.38 });
        }
      });
      addInstancedBoxes(roofLayers[4], solarFrameMat, solarRackBoxes, false, false);
    }

    // 2) 特別教室棟 (Special Classroom Building: 1F-3F, 72.5m x 11.0m, X:-38.0..34.5, Z:-26.0..-15.0)
    for (let f = 1; f <= 3; f++) {
      addShellM(f, SX, SZ, -24, 20, -17, -8, COLORS.specialWall, specialWinTex, 'z');
      addSlabM(f, SX, SZ, -24, 20, -17, -8, COLORS.specialWall);

      // Exterior Open Corridors on South (Courtyard-facing) side of 特別教室棟 (2F〜3F, as seen in DSC01655)
      // - Dead-end gable edges (2F East, 3F West, 3F East) are CLOSED with L-return safety railings.
      // - Passages joining 2F West Walkway & 3F Rooftop Walkway stay OPEN.
      if (f === 1) {
        addCorridorCeilingLamps(1, -33.5, 11.9, SZ(-8), +1);
        addCorridorCeilingLamps(1, 20.1, 34.4, SZ(-8), +1);
      } else if (f === 2) {
        addOpenCorridor(2, -33.5, 11.9, SZ(-8), +1);
        addOpenCorridor(2, 20.1, 34.4, SZ(-8), +1, { closeEast: true });
      } else if (f === 3) {
        addOpenCorridor(3, -37.9, 11.9, SZ(-8), +1, { closeWest: true });
        addOpenCorridor(3, 20.1, 34.4, SZ(-8), +1, { closeEast: true });
      }
    }

    // 特別教室棟 3F Roof + Top Open-Corridor Eave (ひさし) + Observatory Dome + Water Tank + HVAC
    const sW = SX(20) - SX(-24), sCx = (SX(-24) + SX(20)) / 2, sD = SZ(-8) - SZ(-17), sCz = (SZ(-17) + SZ(-8)) / 2;
    const specRoofDeck = addBox(roofLayers[3], sW + 0.8, 0.44, sD + 0.7, sCx, 3 * FLOOR_H + 0.22, sCz, roofMat);
    specRoofDeck.name = 'SpecialBuilding3FRoofDeck';
    addOpenCorridorEave(3, -38.0, 34.5, SZ(-8), +1, [-38.30, -13.0]);
    addBox(roofLayers[3], sW + 1.0, 0.52, 0.45, sCx, 3 * FLOOR_H + 0.52, SZ(-17) - 0.1, parapetMat);
    addBox(roofLayers[3], sW + 1.0, 0.52, 0.45, sCx, 3 * FLOOR_H + 0.52, SZ(-8) + 0.1, parapetMat);

    const domeBaseY = 3 * FLOOR_H + 0.42;
    const domeZ = sCz;
    // West rooftop stairwell/penthouse box near west end (X: -35.8..-26.2)
    addBox(roofLayers[3], 9.6, 2.2, 5.8, -31.0, domeBaseY + 1.1, domeZ - 0.3, new THREE.MeshStandardMaterial({ color: COLORS.specialWall, roughness: 0.72 }));
    const specPentRoof = addBox(roofLayers[3], 10.0, 0.26, 6.2, -31.0, domeBaseY + 2.33, domeZ - 0.3, roofMat);
    specPentRoof.name = 'SpecialBuildingPenthouseRoof';
    // Astronomical Observatory Dome tucked inward immediately east of the penthouse (X = -22.2)
    const domeX = -22.2;
    const obsBase = addBox(roofLayers[3], 6.4, 1.2, 6.2, domeX, domeBaseY + 0.6, domeZ, new THREE.MeshStandardMaterial({ color: COLORS.domeDrum, roughness: 0.75 }));
    obsBase.name = 'ObservatoryBase';
    const domeDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.55, 1.25, 20),
      new THREE.MeshStandardMaterial({ color: COLORS.domeDrum, roughness: 0.62 })
    );
    domeDrum.name = 'ObservatoryDomeDrum';
    domeDrum.position.set(domeX, domeBaseY + 1.82, domeZ);
    domeDrum.castShadow = true;
    roofLayers[3].add(domeDrum);

    const domeCap = new THREE.Mesh(
      new THREE.SphereGeometry(2.48, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: COLORS.domeCap, emissive: 0xffc864, emissiveIntensity: 0.0, roughness: 0.35, metalness: 0.12 })
    );
    domeCap.name = 'ObservatoryDomeCap';
    domeCap.position.set(domeX, domeBaseY + 2.4, domeZ);
    domeCap.castShadow = true;
    roofLayers[3].add(domeCap);

    const slit = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 1.85, 2.5),
      new THREE.MeshStandardMaterial({ color: 0x64748b })
    );
    slit.name = 'ObservatoryDomeSlit';
    slit.position.set(domeX, domeBaseY + 3.52, domeZ + 0.45);
    roofLayers[3].add(slit);

    // East Elevated Water Tank & Open Frame Tower (高架水槽・架台フレーム at X=14.2)
    {
      const wtX = SX(7.6), wtW = 7.4, wtD = 6.2, wtH = 4.2;
      const wtFrameMat = new THREE.MeshStandardMaterial({ color: COLORS.waterTankFrame, roughness: 0.74 });
      const wtBodyMat = new THREE.MeshStandardMaterial({ color: COLORS.waterTankBody, roughness: 0.45 });
      // Base curb
      addBox(roofLayers[3], wtW, 0.7, wtD, wtX, domeBaseY + 0.35, domeZ, wtFrameMat);
      // 4 corner concrete frame columns
      [wtX - wtW / 2 + 0.35, wtX + wtW / 2 - 0.35].forEach((px) => {
        [domeZ - wtD / 2 + 0.35, domeZ + wtD / 2 - 0.35].forEach((pz) => {
          addBox(roofLayers[3], 0.62, wtH, 0.62, px, domeBaseY + wtH / 2, pz, wtFrameMat);
        });
      });
      // Top frame perimeter beams (open cage look)
      addBox(roofLayers[3], wtW, 0.52, 0.52, wtX, domeBaseY + wtH, domeZ - wtD / 2 + 0.35, wtFrameMat);
      addBox(roofLayers[3], wtW, 0.52, 0.52, wtX, domeBaseY + wtH, domeZ + wtD / 2 - 0.35, wtFrameMat);
      addBox(roofLayers[3], 0.52, 0.52, wtD, wtX - wtW / 2 + 0.35, domeBaseY + wtH, domeZ, wtFrameMat);
      addBox(roofLayers[3], 0.52, 0.52, wtD, wtX + wtW / 2 - 0.35, domeBaseY + wtH, domeZ, wtFrameMat);
      // Elevated water tank inside cage
      addBox(roofLayers[3], 4.2, 2.3, 3.2, wtX, domeBaseY + 2.25, domeZ, wtBodyMat);
    }

    // East rooftop HVAC outdoor unit clusters on 特別教室棟 (X: 21..31)
    [[22.0, domeZ - 1.6], [25.0, domeZ - 1.6], [28.2, domeZ - 1.6], [22.8, domeZ + 1.8], [26.8, domeZ + 1.8]].forEach(([hx, hz]) => {
      addBox(roofLayers[3], 2.1, 1.15, 1.6, hx, domeBaseY + 0.58, hz, hvacMat);
    });

    // 3) 連絡棟 / 生徒昇降口棟 (East Connecting Wing, 1F-2F: 8.0m x 29.5m, X:12.0..20.0, Z:-15.0..14.5)
    // Photo-accurate flat warm ochre-tan facades (NO 1F courtyard bulge), 4-bay pilasters, clocks, entrances, canopy & benches
    {
      const cx1 = CX(10.8), cx2 = CX(15.6), cCx = (cx1 + cx2) / 2, cW = cx2 - cx1;
      const cz1 = CZ(-8), cz2 = CZ(10), cCz = (cz1 + cz2) / 2, cL = cz2 - cz1;
      const connSolidMat = new THREE.MeshStandardMaterial({ color: COLORS.connectorWall, roughness: 0.74 });
      const connPilasterMat = new THREE.MeshStandardMaterial({ color: 0xb68d62, roughness: 0.72 });
      const connBeltMat = new THREE.MeshStandardMaterial({ color: 0xcaa378, roughness: 0.74 });
      const stepTileMat = new THREE.MeshStandardMaterial({ color: 0xa48978, roughness: 0.84 });
      const canopyMetalMat = new THREE.MeshStandardMaterial({ color: 0xb5bcc4, roughness: 0.42, metalness: 0.35 });
      const canopyRodMat = new THREE.MeshStandardMaterial({ color: 0xd0d6dc, roughness: 0.38, metalness: 0.45 });
      const clockRimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 });
      const clockFaceMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
      const galvMat = new THREE.MeshStandardMaterial({ map: createCorrugatedShedTexture('#b2bac2', 3), roughness: 0.58, metalness: 0.25 });
      const benchWoodMat = new THREE.MeshStandardMaterial({ color: 0x6e4e35, roughness: 0.78 });
      const benchLegMat = new THREE.MeshStandardMaterial({ color: 0x2f4f3e, roughness: 0.65 });

      const makeConnFaceMat = (tex) => {
        const opts = { map: tex, roughness: 0.62 };
        if (tex.userData && tex.userData.emissiveMap) {
          opts.emissive = 0xffffff;
          opts.emissiveMap = tex.userData.emissiveMap;
          opts.emissiveIntensity = 0.0;
        }
        return new THREE.MeshStandardMaterial(opts);
      };

      const pilasterZs = [cz1 + 0.35, cz1 + cL * 0.25, cz1 + cL * 0.50, cz1 + cL * 0.75, cz2 - 0.35];

      for (let f = 1; f <= 2; f++) {
        const y0 = (f - 1) * FLOOR_H;
        const yMid = y0 + FLOOR_H / 2;
        const eastMat = makeConnFaceMat(createConnectorFacadeTexture('east', f));
        const westMat = makeConnFaceMat(createConnectorFacadeTexture('west', f));
        if (f === 1) {
          // Carve an open walk-through 1F Student Entrance Piloti breezeway (Z: -6.4..-1.4) aligned with the entrance steps!
          const openZ1 = -6.4;
          const openZ2 = -1.4;
          const northLen = openZ1 - cz1; // 8.6m
          const southLen = cz2 - openZ2; // 15.9m
          const pilotiLen = openZ2 - openZ1; // 5.0m
          const pilotiCz = (openZ1 + openZ2) * 0.5; // -3.9
          const pilotiCeilingMat = new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.84 });
          const pilotiFloorMat = new THREE.MeshStandardMaterial({ color: 0xbab4ad, roughness: 0.86 });

          // North 1F solid block (Z: -15.0 .. -6.4)
          const northMesh = new THREE.Mesh(
            new THREE.BoxGeometry(cW, FLOOR_H, northLen),
            [eastMat, westMat, connSolidMat, connSolidMat, connSolidMat, connSolidMat]
          );
          northMesh.position.set(cCx, yMid, cz1 + northLen * 0.5);
          northMesh.castShadow = true;
          northMesh.receiveShadow = true;
          floorLayers[1].shell.add(northMesh);

          // South 1F solid block (Z: -1.4 .. +14.5)
          const southMesh = new THREE.Mesh(
            new THREE.BoxGeometry(cW, FLOOR_H, southLen),
            [eastMat, westMat, connSolidMat, connSolidMat, connSolidMat, connSolidMat]
          );
          southMesh.position.set(cCx, yMid, openZ2 + southLen * 0.5);
          southMesh.castShadow = true;
          southMesh.receiveShadow = true;
          floorLayers[1].shell.add(southMesh);

          // Piloti overhead lintel soffit (Y: 3.12..3.60) + smooth walk-through tiled floor flush with East/West terrace (top Y = 0.36, exact span cW to avoid threshold z-fighting)
          addBox(floorLayers[1].shell, cW, 0.48, pilotiLen + 0.1, cCx, FLOOR_H - 0.24, pilotiCz, pilotiCeilingMat, true, true);
          addBox(floorLayers[1].shell, cW - 0.01, 0.36, pilotiLen + 0.2, cCx, 0.18, pilotiCz, pilotiFloorMat, false, true);
        } else {
          // BoxGeometry material order: [+X (East), -X (West), +Y, -Y, +Z, -Z]
          const shellMesh = new THREE.Mesh(
            new THREE.BoxGeometry(cW, FLOOR_H, cL),
            [eastMat, westMat, connSolidMat, connSolidMat, connSolidMat, connSolidMat]
          );
          shellMesh.position.set(cCx, yMid, cCz);
          shellMesh.castShadow = true;
          shellMesh.receiveShadow = true;
          floorLayers[f].shell.add(shellMesh);
        }
        addSlabM(f, CX, CZ, 10.8, 15.6, -8, 10, COLORS.connectorWall);

        // 3D projecting vertical pilasters on both West (courtyard) & East (main entrance) facades
        pilasterZs.forEach((pz) => {
          addBox(floorLayers[f].shell, 0.34, FLOOR_H, 0.42, cx1 - 0.14, yMid, pz, connPilasterMat);
          addBox(floorLayers[f].shell, 0.38, FLOOR_H, 0.46, cx2 + 0.16, yMid, pz, connPilasterMat);
        });
        // Horizontal concrete belt course between 1F & 2F on West courtyard facade
        if (f === 1) {
          addBox(floorLayers[1].shell, 0.24, 0.42, cL + 0.1, cx1 - 0.10, FLOOR_H - 0.12, cCz, connBeltMat);
        }
      }

      // West (Courtyard-side) 1F architectural details (matches photo 2):
      // 1) 3-step terracotta brick entrance steps at Bay 2 (Z: -7.1..-0.75, rising smoothly 0.12 -> 0.20 -> 0.28 -> 0.36 flush with piloti)
      const entZ = cz1 + cL * 0.375;
      addBox(floorLayers[1].shell, 1.18, 0.16, 6.4, cx1 - 0.59, 0.12, entZ, stepTileMat, false, true);
      addBox(floorLayers[1].shell, 0.82, 0.16, 5.8, cx1 - 0.41, 0.20, entZ, stepTileMat, false, true);
      addBox(floorLayers[1].shell, 0.48, 0.16, 5.2, cx1 - 0.24, 0.28, entZ, stepTileMat, false, true);
      // 2) Two low galvanized steel utility enclosures at north & south corners
      addBox(floorLayers[1].shell, 1.25, 1.52, 4.6, cx1 - 0.66, 0.82, cz1 + 2.8, galvMat);
      addBox(floorLayers[1].shell, 1.25, 1.52, 4.4, cx1 - 0.66, 0.82, cz2 - 2.6, galvMat);
      // 3) Round white wall clock mounted right below Bay 2 2F window
      const clockW = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.10, 16), clockFaceMat);
      clockW.rotation.z = Math.PI / 2;
      clockW.position.set(cx1 - 0.24, FLOOR_H + 0.08, entZ);
      floorLayers[2].shell.add(clockW);
      const clockWRim = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.06, 16), clockRimMat);
      clockWRim.rotation.z = Math.PI / 2;
      clockWRim.position.set(cx1 - 0.21, FLOOR_H + 0.08, entZ);
      floorLayers[2].shell.add(clockWRim);

      // East (Main Student Entrance-side) 1F architectural details (matches photo 4):
      // 1) Full-length 2-step brownish-terracotta tiled entrance terrace
      addBox(floorLayers[1].shell, 1.75, 0.16, cL, cx2 + 0.875, 0.12, cCz, stepTileMat, false, true);
      addBox(floorLayers[1].shell, 1.20, 0.16, cL, cx2 + 0.60, 0.28, cCz, stepTileMat, false, true);
      // 2) Full-length slim projecting metallic rain canopy (ひさし) with diagonal tie-rods
      const canopyY = FLOOR_H - 0.14;
      addBox(floorLayers[1].shell, 1.62, 0.14, cL + 0.4, cx2 + 0.81, canopyY, cCz, canopyMetalMat);
      // Diagonal tie-rods anchored from outer canopy edge up to 2F pilasters
      pilasterZs.slice(1, 4).forEach((pz) => {
        [-0.36, 0.36].forEach((dz) => {
          const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 6), canopyRodMat);
          rod.position.set(cx2 + 0.72, canopyY + 0.46, pz + dz);
          rod.rotation.z = 0.84;
          floorLayers[2].shell.add(rod);
        });
      });
      // 3) Round white wall clock mounted on center pilaster next to pass-through entrance
      const clockE = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.08, 16), clockFaceMat);
      clockE.rotation.z = Math.PI / 2;
      clockE.position.set(cx2 + 0.38, 3.10, cz1 + cL * 0.50);
      floorLayers[1].shell.add(clockE);
      // 4) Two outdoor benches + pale-gray utility box on the North-East terrace (Bay D)
      [cz1 + 3.8, cz1 + 6.0].forEach((bz) => {
        addBox(floorLayers[1].shell, 0.48, 0.10, 1.75, cx2 + 0.62, 0.74, bz, benchWoodMat);
        addBox(floorLayers[1].shell, 0.40, 0.38, 0.08, cx2 + 0.62, 0.52, bz - 0.66, benchLegMat, false, false);
        addBox(floorLayers[1].shell, 0.40, 0.38, 0.08, cx2 + 0.62, 0.52, bz + 0.66, benchLegMat, false, false);
      });
      addBox(floorLayers[1].shell, 0.42, 0.85, 0.52, cx2 + 0.48, 0.78, cz1 + 2.3, galvMat);
      // 5) Compact outdoor AC service unit on South-East terrace (natural stepping ledge up to the 3.53m rain canopy)
      addBox(floorLayers[1].shell, 0.90, 1.22, 1.55, cx2 + 0.56, 0.36 + 0.61, 4.6, hvacMat);
    }

    // 2F Roof = 3F 屋上の渡り廊下（本館3F ↔ 特別教室棟3F を結ぶ屋外屋上渡り廊下）
    // Upgraded with overhanging gray concrete fascia slab & crisp silver vertical-picket guardrails (photos 2 & 4)
    {
      const wy = 2 * FLOOR_H;
      const fasciaMat = new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.78 });
      const walkMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.88 });
      const centerMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.88 });
      const wx1 = CX(10.8), wx2 = CX(15.6), wCx = (wx1 + wx2) / 2, wW = wx2 - wx1;
      const wz1 = CZ(-8), wz2 = CZ(10), wCz = (wz1 + wz2) / 2, wL = wz2 - wz1;
      // Overhanging gray concrete roof fascia slab
      addBox(roofLayers[2], wW + 0.92, 0.48, wL + 0.2, wCx, wy + 0.24, wCz, fasciaMat);
      addBox(roofLayers[2], wW - 0.8, 0.02, wL, wCx, wy + 0.49, wCz, walkMat, false, true);
      addBox(roofLayers[2], wW - 2.8, 0.01, wL, wCx, wy + 0.505, wCz, centerMat, false, true);

      // Lightweight vertical-picket silver/off-white metal railings along both West & East edges
      // Trimmed by CORRIDOR_DEPTH at North & South ends so 本館 3F & 特別教室棟 3F open corridors connect seamlessly
      const railH = 1.18;
      const railSpanL = Math.max(4.0, wL - CORRIDOR_DEPTH * 2);
      const roofRailTex = createRailingTexture(Math.max(4, Math.round(railSpanL / 2.2)));
      const roofRailMat = new THREE.MeshStandardMaterial({
        map: roofRailTex,
        alphaTest: 0.45,
        side: THREE.DoubleSide,
        roughness: 0.42,
        metalness: 0.22
      });
      const roofRailBarMat = new THREE.MeshStandardMaterial({ color: 0xdce2e8, roughness: 0.38, metalness: 0.32 });
      [wx1 - 0.28, wx2 + 0.28].forEach((rx) => {
        const railPlane = new THREE.Mesh(new THREE.PlaneGeometry(railSpanL, railH), roofRailMat);
        railPlane.rotation.y = Math.PI / 2;
        railPlane.position.set(rx, wy + 0.48 + railH * 0.5, wCz);
        railPlane.castShadow = false;
        railPlane.receiveShadow = false;
        roofLayers[2].add(railPlane);
        addBox(roofLayers[2], 0.11, 0.09, railSpanL, rx, wy + 0.48 + railH, wCz, roofRailBarMat, false, false);
      });
      addBox(roofLayers[2], wW - 0.8, 0.32, 0.40, wCx, wy + 2.50, wz1 + 0.2, parapetMat);
      addBox(roofLayers[2], wW - 0.8, 0.32, 0.40, wCx, wy + 2.50, wz2 - 0.2, parapetMat);
      addBox(roofLayers[2], 0.34, 2.11, 0.40, wx1 + 0.65, wy + 1.295, wz1 + 0.2, parapetMat);
      addBox(roofLayers[2], 0.34, 2.11, 0.40, wx2 - 0.65, wy + 1.295, wz1 + 0.2, parapetMat);
      addBox(roofLayers[2], 0.34, 2.11, 0.40, wx1 + 0.65, wy + 1.295, wz2 - 0.2, parapetMat);
      addBox(roofLayers[2], 0.34, 2.11, 0.40, wx2 - 0.65, wy + 1.295, wz2 - 0.2, parapetMat);
    }

    // West Connector (1F: Open Piloti Columns / 2F: Open Walkway with White Vertical-Picket Guardrails)
    {
      const by = FLOOR_H;
      const plinthMat = new THREE.MeshStandardMaterial({ color: 0xb8bec6, roughness: 0.88 });
      const colMat = new THREE.MeshStandardMaterial({ color: 0x9ea5ae, roughness: 0.82 });
      const girderMat = new THREE.MeshStandardMaterial({ color: 0x6b6863, roughness: 0.85 });
      const walkMat = new THREE.MeshStandardMaterial({ color: 0xd4d9df, roughness: 0.88 });
      const centerMat = new THREE.MeshStandardMaterial({ color: 0xe5e9ee, roughness: 0.88 });
      const picketMat = new THREE.MeshStandardMaterial({ color: 0xeef2f6, roughness: 0.45, metalness: 0.2 });
      const postMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.5, metalness: 0.25 });

      const wx1 = WX(-24.0), wx2 = WX(-21.4), wCx = (wx1 + wx2) / 2, wW = wx2 - wx1;
      const wz1 = CZ(-8.0), wz2 = CZ(10.0), wCz = (wz1 + wz2) / 2, wL = wz2 - wz1;

      addBox(floorLayers[1].shell, wW, 0.24, wL, wCx, 0.12, wCz, plinthMat, false, true);
      addBox(floorLayers[1].interior, wW, 0.24, wL, wCx, 0.12, wCz, plinthMat, false, true);
      const colZs = [];
      for (let i = 0; i < 8; i++) colZs.push(wz1 + 1.6 + i * ((wL - 3.2) / 7));
      const pilotiShellCols = [];
      const pilotiIntCols = [];
      [wx1 + 0.35, wx2 - 0.35].forEach((cx) => {
        colZs.forEach((cz) => {
          pilotiShellCols.push({ x: cx, y: 0.24 + (by - 0.72) / 2, z: cz, w: 0.38, h: by - 0.72, d: 0.38 });
          pilotiIntCols.push({ x: cx, y: 0.845, z: cz, w: 0.38, h: 1.21, d: 0.38 });
        });
      });
      addInstancedBoxes(floorLayers[1].shell, colMat, pilotiShellCols, true, true);
      addInstancedBoxes(floorLayers[1].interior, colMat, pilotiIntCols, true, true);
      addBox(floorLayers[1].shell, wW + 0.12, 0.48, wL, wCx, by - 0.24, wCz, girderMat);

      addBox(roofLayers[1], wW + 0.12, 0.20, wL, wCx, by + 0.10, wCz, girderMat);
      addBox(roofLayers[1], wW - 0.36, 0.03, wL, wCx, by + 0.215, wCz, walkMat, false, true);
      addBox(roofLayers[1], wW - 1.4, 0.01, wL, wCx, by + 0.235, wCz, centerMat, false, true);

      // Side white vertical-picket guardrails on 2F West Open Walkway (batched into 2 InstancedMeshes, castShadow=false):
      // - West edge (idx 0): keep closed all the way North to 特別教室棟 portal frame (wz1) so there is zero fall gap beside the frame,
      //   while trimming South end by CORRIDOR_DEPTH so 本館 2F West open corridor joins seamlessly.
      // - East edge (idx 1): trim BOTH ends by CORRIDOR_DEPTH so both 本館 2F & 特別教室棟 2F corridors open seamlessly onto the bridge.
      const walkwayPickets = [];
      const walkwayPosts = [];
      [wx1 + 0.14, wx2 - 0.14].forEach((rx, sideIdx) => {
        const zStart = sideIdx === 0 ? wz1 + 0.12 : wz1 + CORRIDOR_DEPTH;
        const zEnd = wz2 - CORRIDOR_DEPTH;
        const spanL = Math.max(4.0, zEnd - zStart);
        const spanCz = (zStart + zEnd) * 0.5;
        walkwayPickets.push({ x: rx, y: by + 1.29, z: spanCz, w: 0.11, h: 0.10, d: spanL });
        walkwayPickets.push({ x: rx, y: by + 0.34, z: spanCz, w: 0.09, h: 0.08, d: spanL });
        for (let rz = zStart + 0.35; rz <= zEnd - 0.3; rz += 0.75) {
          walkwayPickets.push({ x: rx, y: by + 0.81, z: rz, w: 0.07, h: 0.90, d: 0.07 });
        }
        colZs.forEach((cz) => {
          if (cz >= zStart && cz <= zEnd) {
            walkwayPosts.push({ x: rx, y: by + 0.77, z: cz, w: 0.12, h: 1.14, d: 0.12 });
          }
        });
      });
      addInstancedBoxes(roofLayers[1], picketMat, walkwayPickets, false, false);
      addInstancedBoxes(roofLayers[1], postMat, walkwayPosts, false, false);

      addBox(roofLayers[1], wW - 0.2, 0.28, 0.36, wCx, by + 2.44, wz1 + 0.18, parapetMat);
      addBox(roofLayers[1], wW - 0.2, 0.28, 0.36, wCx, by + 2.44, wz2 - 0.18, parapetMat);
      addBox(roofLayers[1], 0.28, 2.06, 0.36, wx1 + 0.28, by + 1.27, wz1 + 0.18, parapetMat);
      addBox(roofLayers[1], 0.28, 2.06, 0.36, wx2 - 0.28, by + 1.27, wz1 + 0.18, parapetMat);
      addBox(roofLayers[1], 0.28, 2.06, 0.36, wx1 + 0.28, by + 1.27, wz2 - 0.18, parapetMat);
      addBox(roofLayers[1], 0.28, 2.06, 0.36, wx2 - 0.28, by + 1.27, wz2 - 0.18, parapetMat);
    }

    // 4) メディアセンター (1F-3F 平面図準拠・1:1 true meters: 27.5m x 26.5m, X:36.0..63.5, Z:-4.5..22.0)
    // ---- 北面（実写準拠）共通：茶褐色タイル（1UV=1m で世界スケール貼り）＋軽量 MeshLambertMaterial ----
    function createMcTileTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#6f594d';
      ctx.fillRect(0, 0, 128, 128);
      const rows = 10, cols = 4; // 1m 四方に 0.25m x 0.10m の横長タイル
      const rh = 128 / rows, cw = 128 / cols;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const shade = ((r * 7 + c * 3) % 5) - 2;
          ctx.fillStyle = `rgb(${156 + shade * 4}, ${127 + shade * 3}, ${110 + shade * 3})`;
          ctx.fillRect(c * cw + 0.8, r * rh + 0.8, cw - 1.6, rh - 1.6);
        }
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }
    const mcTileMat = new THREE.MeshLambertMaterial({ map: createMcTileTexture() });
    const mcConcMat = new THREE.MeshLambertMaterial({ color: 0xa3a6a8 });   // 打放し／テラス内側壁
    const mcCopingMat = new THREE.MeshLambertMaterial({ color: 0x74777a });  // 笠木（ダークグレー）
    const mcStairMat = new THREE.MeshLambertMaterial({ color: 0xaeb1b3 });   // 階段・踊り場
    const mcSashMat = new THREE.MeshLambertMaterial({ color: 0x1b1e22 });    // 黒サッシ
    const mcGlassMat = new THREE.MeshLambertMaterial({ color: 0x3b4955 });   // ガラス
    const mcPipeMat = new THREE.MeshLambertMaterial({ color: 0xefebe3 });    // 白い縦樋
    const mcRailMat = new THREE.MeshLambertMaterial({ color: 0xc5cbd1 });    // シルバー手すり
    const mcTurfMat = new THREE.MeshLambertMaterial({ color: 0x1f3324 });    // 2Fテラス 深緑マット
    const mcPaveMat = new THREE.MeshLambertMaterial({ color: 0x9b9d9f });    // グレータイル舗装

    // BoxGeometry UV を実寸(m)倍してタイル目地を全面同スケールに（面順 +X,-X,+Y,-Y,+Z,-Z）
    function scaleMcBoxUVs(geo, w, h, d) {
      const uv = geo.attributes.uv;
      const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      for (let f = 0; f < 6; f++) {
        for (let k = 0; k < 4; k++) {
          const i = f * 4 + k;
          uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]);
        }
      }
      uv.needsUpdate = true;
    }
    // World-coordinate box (castShadow=false). opts.walkable tags it for the Walk Mode one-time floor scanner.
    function mcBox(parent, x1, x2, y1, y2, z1, z2, mat, opts = {}) {
      const w = x2 - x1, h = y2 - y1, d = z2 - z1;
      const geo = new THREE.BoxGeometry(w, h, d);
      scaleMcBoxUVs(geo, w, h, d);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
      mesh.castShadow = false;
      mesh.userData.origCastShadow = false;
      mesh.receiveShadow = opts.receive !== false;
      if (opts.walkable) mesh.userData.walkableSurface = true;
      if (opts.name) mesh.name = opts.name;
      parent.add(mesh);
      return mesh;
    }
    // Shape (world X,Y) extruded along +Z from z1..z2 — caps use world-meter UVs so tiles line up
    function mcExtrude(parent, pts, z1, z2, mat) {
      const shape = new THREE.Shape();
      shape.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: z2 - z1, bevelEnabled: false });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.z = z1;
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }

    // World anchors of the north facade (MCX/MCZ mapped)
    const MC_W0 = MCX(25.0);   // 36.00 west face
    const MC_TWR = 38.90;      // 北西タワー東端 = 外階段西端
    const MC_SE = MCX(30.5);   // 43.96 外階段東端 = 1F張り出しブロック西端
    const MC_E0 = MCX(44.0);   // 63.50 east face
    const MC_ZN = MCZ(-4.0);   // -4.50 north face
    const MC_ZB = MCZ(-1.0);   // -1.49 本体北壁（外階段の背面）
    const MC_ZS1 = MCZ(4.5);   // 4.03 1F張り出しブロック南端（吹き抜け中庭側）

    // 1F 北東張り出しブロック（茶系タイル壁・北面は黒サッシ横長2連窓1か所のみ・東側面に明かり取り窓）
    {
      const g1 = floorLayers[1].shell;
      const courtWinTex = mediaWinTex.clone();
      courtWinTex.needsUpdate = true;
      courtWinTex.repeat.set(Math.max(1, Math.round((MC_E0 - MC_SE) / 14)), 1);
      const courtWinMat = new THREE.MeshLambertMaterial({ map: courtWinTex });
      mcBox(g1, MC_SE, MC_E0, 0, FLOOR_H, MC_ZN, MC_ZS1,
        [mcTileMat, mcTileMat, mcTileMat, mcTileMat, courtWinMat, mcTileMat]);
      // 北面：中央やや右（西）寄りの黒サッシ横長2連窓
      mcBox(g1, 49.2, 52.4, 1.15, 2.30, MC_ZN - 0.07, MC_ZN, mcSashMat);
      mcBox(g1, 49.3, 52.3, 1.23, 2.22, MC_ZN - 0.09, MC_ZN - 0.05, mcGlassMat);
      mcBox(g1, 50.77, 50.83, 1.23, 2.22, MC_ZN - 0.10, MC_ZN - 0.05, mcSashMat);
      // 東側面：縦長の明かり取り窓 2 か所
      mcBox(g1, MC_E0, MC_E0 + 0.07, 0.55, 2.85, -3.75, -3.05, mcSashMat);
      mcBox(g1, MC_E0, MC_E0 + 0.07, 0.55, 2.85, -2.25, -1.55, mcSashMat);
      mcBox(g1, MC_E0 + 0.03, MC_E0 + 0.09, 0.63, 2.77, -3.67, -3.13, mcGlassMat);
      mcBox(g1, MC_E0 + 0.03, MC_E0 + 0.09, 0.63, 2.77, -2.17, -1.63, mcGlassMat);
      // 北西角の白い縦樋
      const pipe1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.8, 8), mcPipeMat);
      pipe1.position.set(MC_SE + 0.22, 2.4, MC_ZN - 0.10);
      pipe1.castShadow = false;
      g1.add(pipe1);
      // 手前のグレータイル舗装 ＋ 低い円柱の車止めポール（InstancedMesh 1 draw call）
      mcBox(g1, MC_SE + 0.05, MC_E0, 0.0, 0.03, MC_ZN - 2.7, MC_ZN, mcPaveMat);
      const bollardPts = [47.2, 50.4, 53.6, 56.8];
      const bollards = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.075, 0.075, 0.72, 8), mcConcMat, bollardPts.length);
      bollardPts.forEach((bx, i) => {
        instMat4.makeTranslation(bx, 0.39, MC_ZN - 2.2);
        bollards.setMatrixAt(i, instMat4);
      });
      bollards.instanceMatrix.needsUpdate = true;
      bollards.castShadow = false;
      bollards.receiveShadow = false;
      g1.add(bollards);
    }
    addSlabM(1, MCX, MCZ, 30.5, 44.0, -4.0, 4.5, COLORS.mediaWall);
    addShellM(1, MCX, MCZ, 25.0, 30.5, 1.5, 13.5, COLORS.mediaWall, mediaWinTex, 'x');
    addSlabM(1, MCX, MCZ, 25.0, 30.5, 1.5, 13.5, COLORS.mediaWall);
    addShellM(1, MCX, MCZ, 23.2, 25.0, 1.7, 4.5, COLORS.mediaWall, null);
    addSlabM(1, MCX, MCZ, 23.2, 25.0, 1.7, 4.5, COLORS.mediaWall);
    addShellM(1, MCX, MCZ, 35.5, 44.0, 4.5, 13.5, COLORS.mediaWall, mediaWinTex, 'x');
    addSlabM(1, MCX, MCZ, 35.5, 44.0, 4.5, 13.5, COLORS.mediaWall);
    addShellM(1, MCX, MCZ, 25.0, 44.0, 13.5, 18.5, COLORS.mediaWall, mediaWinTex, 'z');
    addSlabM(1, MCX, MCZ, 25.0, 44.0, 13.5, 18.5, COLORS.mediaWall);
    // メディアセンター 1F 南玄関 (matches photo 6: pale exposed concrete left column & lintel, tall dark-bronze glass double doors, projecting dark canopy + 2 slim posts)
    {
      const ex1 = MCX(30.5), ex2 = MCX(34.8), eW = ex2 - ex1;
      const ez1 = MCZ(18.5), ez2 = MCZ(22.2);
      const concreteColMat = new THREE.MeshStandardMaterial({ color: 0xcfd4d8, roughness: 0.72 });
      const concreteLintelMat = new THREE.MeshStandardMaterial({ color: 0xc1c6cb, roughness: 0.76 });
      const bronzeCanopyMat = new THREE.MeshStandardMaterial({ color: 0x2c2624, roughness: 0.42, metalness: 0.38 });
      const porchTileMat = new THREE.MeshStandardMaterial({ color: 0xc8cdd2, roughness: 0.85 });
      const matDarkMat = new THREE.MeshStandardMaterial({ color: 0x3a4046, roughness: 0.92 });
      const lobbyWallMat = new THREE.MeshStandardMaterial({ color: 0x565c64, roughness: 0.82 });

      // Interior slab preserved for 1F cutaway mode
      addSlabM(1, MCX, MCZ, 30.5, 34.8, 18.5, 22.2, COLORS.mediaWall);

      // Left pale exposed architectural concrete column (打ち放しコンクリート柱)
      const colW = 0.88;
      addBox(floorLayers[1].shell, colW, FLOOR_H, 1.15, ex1 + colW * 0.5, FLOOR_H / 2, ez2 - 0.58, concreteColMat);

      // Recessed glass entrance vestibule backing & full-height dark-bronze glass curtain wall + double doors
      const glassW = eW - colW - 0.04;
      const glassCx = ex1 + colW + glassW * 0.5;
      const glassZ = ez2 - 1.32; // Recessed behind the concrete column & under the lintel
      addBox(floorLayers[1].shell, eW - 0.06, FLOOR_H - 0.04, glassZ - ez1, (ex1 + ex2) * 0.5, FLOOR_H / 2, (ez1 + glassZ) * 0.5, lobbyWallMat);

      const mcEntTex = createMediaEntranceTexture();
      const mcEntMat = new THREE.MeshStandardMaterial({
        map: mcEntTex,
        emissive: 0xffffff,
        emissiveMap: mcEntTex.userData.emissiveMap,
        emissiveIntensity: 0.0,
        roughness: 0.28,
        metalness: 0.15
      });
      const glassPlane = new THREE.Mesh(new THREE.PlaneGeometry(glassW, FLOOR_H - 0.08), mcEntMat);
      glassPlane.position.set(glassCx, FLOOR_H * 0.5, glassZ + 0.03);
      glassPlane.receiveShadow = true;
      floorLayers[1].shell.add(glassPlane);

      // Projecting flat dark-bronze/charcoal steel entrance canopy (黒い庇) & 2 slim front support columns
      const canopyW = glassW * 0.84;
      const canopyH = 0.24;
      const canopyD = 2.35;
      const canopyY = 3.04;
      const canopyZ = glassZ + canopyD * 0.5 - 0.04;
      addBox(floorLayers[1].shell, canopyW, canopyH, canopyD, glassCx, canopyY, canopyZ, bronzeCanopyMat);
      addBox(floorLayers[1].shell, canopyW + 0.14, 0.10, canopyD + 0.12, glassCx, canopyY + 0.09, canopyZ, bronzeCanopyMat);
      const postHalfX = canopyW * 0.42;
      const postZ = glassZ + canopyD - 0.34;
      addBox(floorLayers[1].shell, 0.16, canopyY, 0.16, glassCx - postHalfX, canopyY * 0.5, postZ, bronzeCanopyMat);
      addBox(floorLayers[1].shell, 0.16, canopyY, 0.16, glassCx + postHalfX, canopyY * 0.5, postZ, bronzeCanopyMat);

      // Light-gray stone-tiled entrance porch & dark entrance mat
      addBox(floorLayers[1].shell, eW + 0.2, 0.10, 2.95, (ex1 + ex2) * 0.5, 0.05, glassZ + 1.42, porchTileMat, false, true);
      addBox(floorLayers[1].shell, 2.35, 0.03, 1.05, glassCx, 0.11, postZ - 0.05, matDarkMat, false, true);

      // Exposed pale concrete top lintel overhang (replaces plain brown roof over entrance)
      addBox(roofLayers[1], eW + 0.26, 0.40, ez2 - ez1 + 0.35, (ex1 + ex2) * 0.5, FLOOR_H + 0.20, (ez1 + ez2) * 0.5 + 0.08, concreteLintelMat);
    }
    addShellM(1, MCX, MCZ, 34.8, 38.2, 18.5, 22.4, COLORS.mediaAccent, null);
    addSlabM(1, MCX, MCZ, 34.8, 38.2, 18.5, 22.4, COLORS.mediaAccent);
    addShellM(1, MCX, MCZ, 38.2, 43.2, 18.5, 22.0, COLORS.mediaAccent, null);
    addSlabM(1, MCX, MCZ, 38.2, 43.2, 18.5, 22.0, COLORS.mediaAccent);
    addMappedBox(floorLayers[1].interior, MCX, MCZ, 30.5, 35.5, 0, 0.18, 4.5, 13.5, new THREE.MeshLambertMaterial({ color: 0xcbe0be }), false, true);
    // 旧：右端の柱で2Fが浮いていた北西ピロティ → 1Fから立ち上がるタイル壁ボリュームで充填（柱は撤去）
    mcBox(floorLayers[1].shell, MC_W0, MC_SE, 0, FLOOR_H, MC_ZB, MCZ(1.5), mcTileMat);

    // 1F Roofs (北西倉庫)
    addMappedBox(roofLayers[1], MCX, MCZ, 23.0, 25.1, FLOOR_H, FLOOR_H + 0.26, 1.5, 4.7, roofMat);
    const terraceMat = new THREE.MeshStandardMaterial({ color: 0xdbe2e8, roughness: 0.85 });

    // 2F 屋上テラス（1F張り出し部の屋上）：深緑マット床 ＋ 外側茶タイル／内側グレーコンクリートの腰高パラペット
    const MC_T2 = FLOOR_H + 0.18;      // 3.78 テラス床上面（Walk Mode が Box3.max.y を自動スキャン）
    const MC_PAR_TOP = MC_T2 + 1.0;     // 4.78 パラペット天端（ジャンプで乗れる）
    {
      const r1 = roofLayers[1];
      mcBox(r1, MC_SE, MC_E0 - 0.04, FLOOR_H, MC_T2, MC_ZN + 0.04, MC_ZB, mcTurfMat, { name: 'MediaCenter2FTerraceSlab' });
      // BoxGeometry 面順 [+X, -X, +Y(笠木), -Y, +Z(南), -Z(北)]
      mcBox(r1, MC_SE, MC_E0, FLOOR_H, MC_PAR_TOP, MC_ZN, MC_ZN + 0.25,
        [mcTileMat, mcTileMat, mcCopingMat, mcTileMat, mcConcMat, mcTileMat]);
      mcBox(r1, MC_E0 - 0.25, MC_E0, FLOOR_H, MC_PAR_TOP, MC_ZN + 0.25, MC_ZB,
        [mcTileMat, mcConcMat, mcCopingMat, mcTileMat, mcTileMat, mcTileMat]);
      // 西パラペット：南側 1.5m は外階段 2F 踊り場への出入口として開放
      mcBox(r1, MC_SE, MC_SE + 0.25, FLOOR_H, MC_PAR_TOP, MC_ZN + 0.25, -3.0,
        [mcConcMat, mcTileMat, mcCopingMat, mcTileMat, mcTileMat, mcTileMat]);
    }

    // 北西端：1F〜屋上まで窓なしソリッドの茶タイル妻壁タワー ＋ 白い縦樋
    [1, 2, 3].forEach((f) => {
      mcBox(floorLayers[f].shell, MC_W0, MC_TWR, (f - 1) * FLOOR_H, f * FLOOR_H, MC_ZN, MC_ZB, mcTileMat);
    });
    {
      const pipe2 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 3 * FLOOR_H + 0.6, 8), mcPipeMat);
      pipe2.position.set(MC_TWR - 0.28, (3 * FLOOR_H + 0.6) / 2, MC_ZN - 0.10);
      pipe2.castShadow = false;
      floorLayers[1].shell.add(pipe2);
    }

    // 北面の凹み：屋外折り返し階段（1F → 2F → 3F）
    //  北レーン Z:-4.30..-3.00（西へ上る）／南レーン Z:-3.00..-1.55（東へ上る）、各フライト 9 段
    {
      const STEPS = 9;
      const LANE_N1 = -4.30, LANE_MID = -3.00, LANE_S2 = MC_ZB - 0.06;
      const FX_E = 43.0, FX_W = 40.0;            // フライト東端／西端
      const Y_M1 = MC_T2 / 2, Y_U2 = MC_T2;      // 1.89 / 3.78
      const Y_M2 = MC_T2 + 1.8, Y_U3 = 2 * FLOOR_H + 0.18; // 5.58 / 7.38
      const flightPts = (xLow, xHigh, yLow, yHigh, toGround) => {
        const run = (xHigh - xLow) / STEPS;
        const rise = (yHigh - yLow) / STEPS;
        const pts = [[xLow, toGround ? 0 : yLow + rise - 0.45]];
        for (let i = 1; i <= STEPS; i++) {
          pts.push([xLow + (i - 1) * run, yLow + i * rise]);
          pts.push([xLow + i * run, yLow + i * rise]);
        }
        pts.push([xHigh, toGround ? 0 : yHigh - 0.45]);
        return pts;
      };
      const g1 = floorLayers[1].shell, g2 = floorLayers[2].shell, g3 = floorLayers[3].shell;

      // 背面：グレーの打ちっぱなしコンクリート壁
      mcBox(g1, MC_TWR, MC_SE, 0, FLOOR_H, LANE_S2, MC_ZB, mcConcMat);
      mcBox(g2, MC_TWR, MC_SE, FLOOR_H, 2 * FLOOR_H, LANE_S2, MC_ZB, mcConcMat);

      // フライト A（1F→中間踊り場, 北レーン, 地面から立ち上がる）／B（→2F 踊り場, 南レーン）
      mcExtrude(g1, flightPts(FX_E, FX_W, 0, Y_M1, true), LANE_N1, LANE_MID, mcStairMat);
      mcExtrude(g1, flightPts(FX_W, FX_E, Y_M1, Y_U2, false), LANE_MID, LANE_S2, mcStairMat);
      // フライト C（2F→中間踊り場, 北レーン）／D（→3F 踊り場, 南レーン）
      mcExtrude(g2, flightPts(FX_E, FX_W, Y_U2, Y_M2, false), LANE_N1, LANE_MID, mcStairMat);
      mcExtrude(g2, flightPts(FX_W, FX_E, Y_M2, Y_U3, false), LANE_MID, LANE_S2, mcStairMat);

      // 踊り場：M1（1F〜2F中間・下部は塊）／U2（2F・テラス出入口）／M2（2F〜3F中間）／U3（3F・テラス上に張り出すバルコニー）
      mcBox(g1, MC_TWR, FX_W, 0, Y_M1, MC_ZN, LANE_S2, mcStairMat);
      mcBox(g2, FX_E, MC_SE, Y_U2 - 0.40, Y_U2, MC_ZN, LANE_S2, mcStairMat);
      mcBox(g2, MC_TWR, FX_W, Y_M2 - 0.40, Y_M2, MC_ZN, LANE_S2, mcStairMat);
      mcBox(g3, FX_E, 45.2, Y_U3 - 0.40, Y_U3, LANE_MID, MC_ZB, mcStairMat);

      // 北側面：勾配に合わせて斜めに立ち上がる茶系タイル手すり壁（フライト A・C）
      mcExtrude(g1, [[FX_E, 0], [FX_E, 1.05], [FX_W, Y_M1 + 1.05], [FX_W, 0]], MC_ZN, LANE_N1, mcTileMat);
      mcExtrude(g2, [[FX_E, Y_U2 - 0.60], [FX_E, Y_U2 + 1.05], [FX_W, Y_M2 + 1.05], [FX_W, Y_M2 - 0.60]], MC_ZN, LANE_N1, mcTileMat);
      // U2 北側のタイル腰壁（テラスパラペットと連続）
      mcBox(g2, FX_E, MC_SE, Y_U2, MC_PAR_TOP, MC_ZN, LANE_N1,
        [mcTileMat, mcTileMat, mcCopingMat, mcTileMat, mcConcMat, mcTileMat]);
      // U3 バルコニーのタイル腰壁（北・東）＋ シルバーのパイプ手すり
      mcBox(g3, FX_E, 45.2, Y_U3, Y_U3 + 1.0, LANE_MID - 0.15, LANE_MID,
        [mcTileMat, mcTileMat, mcCopingMat, mcTileMat, mcConcMat, mcTileMat]);
      mcBox(g3, 45.05, 45.2, Y_U3, Y_U3 + 1.0, LANE_MID, MC_ZB,
        [mcTileMat, mcConcMat, mcCopingMat, mcTileMat, mcTileMat, mcTileMat]);
      mcBox(g3, 45.08, 45.17, Y_U3 + 1.0, Y_U3 + 1.22, LANE_MID, MC_ZB, mcRailMat);

      // 踊り場端（M1・M2 北側）のシンプルなシルバー手すり（パイプ笠木 ＋ メッシュ調パネル）
      [[g1, Y_M1], [g2, Y_M2]].forEach(([grp, ly]) => {
        mcBox(grp, MC_TWR, FX_W, ly + 0.08, ly + 1.0, MC_ZN, MC_ZN + 0.04, mcRailMat);
        mcBox(grp, MC_TWR, FX_W, ly + 1.0, ly + 1.08, MC_ZN - 0.02, MC_ZN + 0.06, mcRailMat);
      });

      // 1F 地上部手前の茶系タイル低い目隠し腰壁（東端は階段入口として開放）
      mcBox(g1, MC_TWR, 42.4, 0, 1.10, MC_ZN - 0.45, MC_ZN - 0.20,
        [mcTileMat, mcTileMat, mcCopingMat, mcTileMat, mcTileMat, mcTileMat]);
    }

    // 2F
    addShellM(2, MCX, MCZ, 25.0, 44.0, -1.0, 4.5, COLORS.mediaWall, mediaWinTex, 'z', { skipLedge: true });
    addSlabM(2, MCX, MCZ, 25.0, 44.0, -1.0, 4.5, COLORS.mediaWall);
    // テラスへの出入口（2F 北面の黒サッシ扉）
    mcBox(floorLayers[2].shell, 55.0, 56.7, MC_T2, MC_T2 + 2.25, MC_ZB - 0.06, MC_ZB, mcSashMat);
    mcBox(floorLayers[2].shell, 55.1, 56.6, MC_T2, MC_T2 + 2.15, MC_ZB - 0.08, MC_ZB - 0.06, mcGlassMat);
    addMappedBox(floorLayers[2].interior, MCX, MCZ, 30.5, 44.0, FLOOR_H, FLOOR_H + SLAB_H, -4.0, -1.0, mcTurfMat, false, true);
    addShellM(2, MCX, MCZ, 25.0, 30.5, 4.5, 13.5, COLORS.mediaWall, mediaWinTex, 'x');
    addSlabM(2, MCX, MCZ, 25.0, 30.5, 4.5, 13.5, COLORS.mediaWall);
    addShellM(2, MCX, MCZ, 35.5, 44.0, 4.5, 13.5, COLORS.mediaWall, mediaWinTex, 'x');
    addSlabM(2, MCX, MCZ, 35.5, 44.0, 4.5, 13.5, COLORS.mediaWall);
    addShellM(2, MCX, MCZ, 25.0, 44.0, 13.5, 18.5, COLORS.mediaWall, mediaWinTex, 'z');
    addSlabM(2, MCX, MCZ, 25.0, 44.0, 13.5, 18.5, COLORS.mediaWall);
    addShellM(2, MCX, MCZ, 34.8, 38.2, 18.5, 22.4, COLORS.mediaAccent, null);
    addSlabM(2, MCX, MCZ, 34.8, 38.2, 18.5, 22.4, COLORS.mediaAccent);
    addShellM(2, MCX, MCZ, 38.2, 43.2, 18.5, 22.0, COLORS.mediaAccent, null);
    addSlabM(2, MCX, MCZ, 38.2, 43.2, 18.5, 22.0, COLORS.mediaAccent);

    // 3F
    addShellM(3, MCX, MCZ, 25.0, 30.5, -1.0, 13.5, COLORS.mediaWall, mediaWinTex, 'x', { skipLedge: true });
    addSlabM(3, MCX, MCZ, 25.0, 30.5, -1.0, 13.5, COLORS.mediaWall);
    addShellM(3, MCX, MCZ, 37.2, 44.0, -1.0, 13.5, COLORS.mediaWall, mediaWinTex, 'x', { skipLedge: true });
    addSlabM(3, MCX, MCZ, 37.2, 44.0, -1.0, 13.5, COLORS.mediaWall);
    addShellM(3, MCX, MCZ, 25.0, 44.0, 13.5, 18.5, COLORS.mediaWall, mediaWinTex, 'z');
    addSlabM(3, MCX, MCZ, 25.0, 44.0, 13.5, 18.5, COLORS.mediaWall);
    addShellM(3, MCX, MCZ, 34.8, 38.2, 18.5, 22.4, COLORS.mediaAccent, null);
    addSlabM(3, MCX, MCZ, 34.8, 38.2, 18.5, 22.4, COLORS.mediaAccent);
    addShellM(3, MCX, MCZ, 38.2, 43.2, 18.5, 22.0, COLORS.mediaAccent, null);
    addSlabM(3, MCX, MCZ, 38.2, 43.2, 18.5, 22.0, COLORS.mediaAccent);

    // Open-Air 2F & 3F Skybridges connecting 本館 North Open Corridors (X=27.5, Z:12.65..14.50)
    // straight into メディアセンター West 2F & 3F glass doorways (X=36.0) — exact 2F/3F elevations & 0.0m flush deck!
    {
      const bx1 = MX(20.0); // +27.5 (flush with 本館 East end & open corridor end)
      const bx2 = MCX(25.0); // +36.0 (flush with メディアセンター West facade)
      const bW = bx2 - bx1; // 8.5m span
      const bCx = (bx1 + bx2) * 0.5;

      // Exact Z-alignment: inner walkway deck (Z: 12.65..14.50) aligns 100% collinearly with 本館 North Open Corridor!
      const wallT = 0.26;
      const innerZ1 = MZ(10.0) - CORRIDOR_DEPTH; // 12.65 (outer North edge of 本館 open corridor)
      const innerZ2 = MZ(10.0);                  // 14.50 (North wall corner of 本館)
      const bz1 = innerZ1 - wallT;               // 12.39 (North parapet outer face)
      const bz2 = innerZ2 + wallT;               // 14.76 (South parapet outer face)
      const bD = bz2 - bz1;                      // 2.37m total bridge width
      const bCz = (innerZ1 + innerZ2) * 0.5;     // 13.575 center line

      const slabH = 0.44;    // Exact match to addOpenCorridor slabH (0.00m step!)
      const parapetH = 1.12; // Exact match to addOpenCorridor railH (flush top coping height!)

      const bridgeTileTex = createBridgeTileTexture(4.0, 1.1);
      const bridgeTileMat = new THREE.MeshStandardMaterial({ map: bridgeTileTex, roughness: 0.72 });
      const pierTileTex = createBridgeTileTexture(0.85, 2.2);
      const pierTileMat = new THREE.MeshStandardMaterial({ map: pierTileTex, roughness: 0.72 });
      const rawConcMat = new THREE.MeshStandardMaterial({ map: createRawConcreteTexture(3.5), roughness: 0.80 });
      const soffitConcMat = new THREE.MeshStandardMaterial({ color: 0x8f969d, roughness: 0.85 });
      const deckMat = new THREE.MeshStandardMaterial({ color: 0x6f777f, roughness: 0.84 });
      const deckSeamMat = new THREE.MeshStandardMaterial({ color: 0x454c54, roughness: 0.90 });
      const copingMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.78 });
      const steelMat = new THREE.MeshStandardMaterial({ color: 0xd6dde4, roughness: 0.28, metalness: 0.68 });
      const doorFrameMat = new THREE.MeshStandardMaterial({ color: 0x262a30, roughness: 0.45, metalness: 0.35 });
      const doorGlassMat = new THREE.MeshStandardMaterial({ color: 0x7da4c0, roughness: 0.22, metalness: 0.22 });
      const doorRecessMat = new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.85 });

      // 1F Underneath: Open walk-through passage! Only a slim tile-clad vertical support pier under the North parapet
      // corner on the 本館 side (matches photo 1), plus Media Center's 1F recessed west glass doorway & tiled step
      const pierW = 0.82;
      const pier1F = new THREE.Mesh(
        new THREE.BoxGeometry(pierW, FLOOR_H, wallT + 0.10),
        [rawConcMat, pierTileMat, soffitConcMat, soffitConcMat, rawConcMat, pierTileMat]
      );
      pier1F.position.set(bx1 + pierW * 0.5, FLOOR_H * 0.5, bz1 + (wallT + 0.10) * 0.5);
      pier1F.castShadow = true;
      pier1F.receiveShadow = true;
      floorLayers[1].shell.add(pier1F);

      // Media Center 1F West recessed glass doorway & white concrete pillar north of the bridge (bottom-left of photo 1)
      {
        const entZ = 9.4;
        const entW = 3.2;
        addBox(floorLayers[1].shell, 0.22, 2.55, entW, bx2 - 0.04, 1.28, entZ, doorRecessMat, false, true);
        addBox(floorLayers[1].shell, 0.14, 2.42, entW - 0.24, bx2 - 0.06, 1.24, entZ, doorFrameMat, false, false);
        addBox(floorLayers[1].shell, 0.18, 2.22, entW - 0.52, bx2 - 0.07, 1.22, entZ, doorGlassMat, false, false);
        addBox(floorLayers[1].shell, 0.18, 2.24, 0.08, bx2 - 0.08, 1.22, entZ, doorFrameMat, false, false);
        // Slim pale concrete pillar & light-gray tiled entry step in front of Media Center 1F west door
        addBox(floorLayers[1].shell, 0.52, FLOOR_H, 0.52, bx2 - 0.36, FLOOR_H * 0.5, entZ - entW * 0.5 - 0.26, corridorSlabMat, true, true);
        addBox(floorLayers[1].shell, 1.35, 0.14, entW + 1.2, bx2 - 0.65, 0.07, entZ, copingMat, false, true);
      }

      // Build 2F (covered by 3F slab) and 3F (roofless open-air) U-channel skybridges at exact 2F & 3F corridor heights
      [2, 3].forEach((f) => {
        const y0 = (f - 1) * FLOOR_H; // 2F: 3.60m, 3F: 7.20m
        const yDeck = y0 + slabH;     // 2F: 4.04m, 3F: 7.64m — 0.00m flush with 本館 North Open Corridor!
        const shellGrp = floorLayers[f].shell;

        // Concrete structural slab (flush with 本館 corridor slab; 3F slab forms the ceiling of 2F bridge)
        addBox(shellGrp, bW + 0.06, slabH, bD, bCx, y0 + slabH * 0.5, bCz, soffitConcMat, true, true);
        // Smooth gray mortar/waterproof walkway deck flush with corridor surface + center expansion seam line
        const bridgeDeckMesh = addBox(shellGrp, bW + 0.08, 0.03, innerZ2 - innerZ1, bCx, yDeck + 0.015, bCz, deckMat, false, true);
        bridgeDeckMesh.userData.walkableSurface = true;
        addBox(shellGrp, bW + 0.04, 0.012, 0.035, bCx, yDeck + 0.032, bCz, deckSeamMat, false, false);

        // South (bz2) & North (bz1) solid parapet waist walls: brown-gray tile exterior, raw concrete interior, concrete coping
        // BoxGeometry material order: [+X, -X, +Y, -Y, +Z (South), -Z (North)]
        const southWall = new THREE.Mesh(
          new THREE.BoxGeometry(bW, parapetH, wallT),
          [bridgeTileMat, bridgeTileMat, copingMat, soffitConcMat, bridgeTileMat, rawConcMat]
        );
        southWall.position.set(bCx, yDeck + parapetH * 0.5, bz2 - wallT * 0.5);
        southWall.castShadow = true;
        southWall.receiveShadow = true;
        shellGrp.add(southWall);

        const northWall = new THREE.Mesh(
          new THREE.BoxGeometry(bW, parapetH, wallT),
          [bridgeTileMat, bridgeTileMat, copingMat, soffitConcMat, rawConcMat, bridgeTileMat]
        );
        northWall.position.set(bCx, yDeck + parapetH * 0.5, bz1 + wallT * 0.5);
        northWall.castShadow = true;
        northWall.receiveShadow = true;
        shellGrp.add(northWall);

        // Media Center side recessed glass doorway at East end of walkway (exact 2F / 3F deck elevation, matches photo 1)
        const doorH = 2.34;
        const doorW = 1.62;
        addBox(shellGrp, 0.16, doorH + 0.08, doorW + 0.16, bx2 - 0.04, yDeck + (doorH + 0.08) * 0.5, bCz, doorRecessMat, false, true);
        addBox(shellGrp, 0.18, doorH, doorW, bx2 - 0.06, yDeck + doorH * 0.5, bCz, doorFrameMat, false, false);
        addBox(shellGrp, 0.21, doorH - 0.18, doorW - 0.22, bx2 - 0.07, yDeck + doorH * 0.5, bCz, doorGlassMat, false, false);
        addBox(shellGrp, 0.22, doorH - 0.12, 0.06, bx2 - 0.08, yDeck + doorH * 0.5, bCz, doorFrameMat, false, false);

        // Interior cutaway floor slab preserved for floor-selection mode
        addFloorSlabAndRim(f, bx1, bx2, innerZ1, innerZ2, 0xb4a599);

        // On 3F (open-air upper bridge), mount full-length brushed silver pipe handrail + vertical posts on BOTH parapets (photo 2)
        if (f === 3) {
          const railX1 = bx1 + 0.22;
          const railX2 = bx2 - 0.18;
          const railLen = railX2 - railX1;
          const railCx = (railX1 + railX2) * 0.5;
          const railH = 0.30;
          const railTopY = yDeck + parapetH + railH;
          const postGeo = new THREE.CylinderGeometry(0.020, 0.020, railH, 6);
          const nPosts = 6;
          const postInst = new THREE.InstancedMesh(postGeo, steelMat, nPosts * 2);
          postInst.castShadow = false;
          postInst.receiveShadow = false;
          let pIdx = 0;
          [bz1 + wallT * 0.5, bz2 - wallT * 0.5].forEach((rz) => {
            const topPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, railLen, 8), steelMat);
            topPipe.rotation.z = Math.PI / 2;
            topPipe.position.set(railCx, railTopY, rz);
            topPipe.castShadow = false;
            topPipe.receiveShadow = false;
            shellGrp.add(topPipe);
            for (let i = 0; i < nPosts; i++) {
              const px = railX1 + 0.18 + (i / (nPosts - 1)) * (railLen - 0.36);
              instMat4.makeTranslation(px, railTopY - railH * 0.5, rz);
              postInst.setMatrixAt(pIdx++, instMat4);
            }
          });
          postInst.instanceMatrix.needsUpdate = true;
          shellGrp.add(postInst);
        }
      });
    }

    // Atrium glass guardrail on 2F & 3F
    [2, 3].forEach((f) => {
      const y1 = (f - 1) * FLOOR_H + SLAB_H + 0.1, y2 = y1 + 0.9;
      const railMatG = new THREE.MeshStandardMaterial({ color: 0xc2d8e8, transparent: true, opacity: 0.65, roughness: 0.2 });
      addMappedBox(floorLayers[f].interior, MCX, MCZ, 30.5, 35.5, y1, y2, 4.5, 4.65, railMatG, false, false);
      addMappedBox(floorLayers[f].interior, MCX, MCZ, 30.5, 35.5, y1, y2, 13.35, 13.5, railMatG, false, false);
      addMappedBox(floorLayers[f].interior, MCX, MCZ, 30.5, 30.65, y1, y2, 4.5, 13.5, railMatG, false, false);
      addMappedBox(floorLayers[f].interior, MCX, MCZ, 35.35, 35.5, y1, y2, 4.5, 13.5, railMatG, false, false);
    });

    // 3F 開放屋上テラス床面（L字型・重なりゼロ）
    addMappedBox(roofLayers[2], MCX, MCZ, 30.5, 37.2, 2 * FLOOR_H + 0.02, 2 * FLOOR_H + 0.18, -1.0, 4.5, terraceMat);
    addMappedBox(roofLayers[2], MCX, MCZ, 35.5, 37.2, 2 * FLOOR_H + 0.02, 2 * FLOOR_H + 0.18, 4.5, 13.5, terraceMat);
    // 3F 北面を左右分裂させず一体の茶タイル壁に：テラス北縁のスクリーン壁（3F高窓）＋外階段3F踊り場への出入口
    {
      const r2 = roofLayers[2];
      const y3 = 2 * FLOOR_H + 0.18;          // 7.38
      const yTop = 3 * FLOOR_H + 0.42;        // 11.22（屋上スラブ天端と同一）
      const sx1 = MC_SE, sDoor = 45.2, sx2 = MCX(37.2);
      const sz1 = MC_ZB, sz2 = MC_ZB + 0.25;
      mcBox(r2, sDoor, sx2, y3, yTop, sz1, sz2, [mcTileMat, mcTileMat, mcTileMat, mcTileMat, mcConcMat, mcTileMat]);
      mcBox(r2, sx1, sDoor, y3 + 2.24, yTop, sz1, sz2, [mcTileMat, mcTileMat, mcTileMat, mcTileMat, mcConcMat, mcTileMat]);
      mcBox(floorLayers[3].shell, 46.4, 52.6, y3 + 2.35, y3 + 2.95, sz1 - 0.05, sz1, mcGlassMat);
      // 外階段上部の 3F 北壁も茶タイル（本体〜西側を 1F〜屋上まで一体の重厚なタイル壁に）
      mcBox(floorLayers[3].shell, MC_TWR, MC_SE, 2 * FLOOR_H, 3 * FLOOR_H, sz1 - 0.04, sz1, mcTileMat);
      // 屋上北縁のダークグレー笠木（北西タワー東端〜東端まで連続）
      const mcRoofTop = 3 * FLOOR_H + 0.42;
      mcBox(roofLayers[3], MC_TWR, MC_E0, mcRoofTop, mcRoofTop + 0.46, MCZ(-1.2), sz2, mcCopingMat);
      // 北西タワー屋上（スラブ＋笠木パラペット）
      mcBox(roofLayers[3], MC_W0, MC_TWR, 3 * FLOOR_H, mcRoofTop, MC_ZN, MCZ(-1.2), roofMat);
      mcBox(roofLayers[3], MC_W0, MC_TWR, mcRoofTop, mcRoofTop + 0.46, MC_ZN, MC_ZN + 0.25, mcCopingMat);
      mcBox(roofLayers[3], MC_W0, MC_W0 + 0.25, mcRoofTop, mcRoofTop + 0.46, MC_ZN + 0.25, MCZ(-1.2), mcCopingMat);
      mcBox(roofLayers[3], MC_TWR - 0.25, MC_TWR, mcRoofTop, mcRoofTop + 0.46, MC_ZN + 0.25, MCZ(-1.2), mcCopingMat);
    }

    // Media Center 3F Roof (strictly non-overlapping segments matching 3F blueprint + atrium trim & HVAC rows)
    const mcRoofY = 3 * FLOOR_H;
    // 笠木は控えめなダークグレー／コンクリート色（実写準拠）
    const mcParapetMat = new THREE.MeshLambertMaterial({ color: 0x86898c });
    addMappedBox(roofLayers[3], MCX, MCZ, 24.7, 30.7, mcRoofY, mcRoofY + 0.42, -1.2, 18.5, roofMat);
    addMappedBox(roofLayers[3], MCX, MCZ, 37.0, 44.3, mcRoofY, mcRoofY + 0.42, -1.2, 18.5, roofMat);
    addMappedBox(roofLayers[3], MCX, MCZ, 30.7, 37.0, mcRoofY, mcRoofY + 0.42, 13.3, 18.5, roofMat);
    // Crisp off-white roof perimeter coping & central atrium surround
    addMappedBox(roofLayers[3], MCX, MCZ, 24.7, 44.3, mcRoofY + 0.42, mcRoofY + 0.88, 18.0, 18.5, mcParapetMat);
    addMappedBox(roofLayers[3], MCX, MCZ, 24.7, 25.2, mcRoofY + 0.42, mcRoofY + 0.88, -1.2, 18.5, mcParapetMat);
    addMappedBox(roofLayers[3], MCX, MCZ, 43.8, 44.3, mcRoofY + 0.42, mcRoofY + 0.88, -1.2, 18.5, mcParapetMat);
    addMappedBox(roofLayers[3], MCX, MCZ, 30.2, 30.7, mcRoofY + 0.42, mcRoofY + 0.88, -1.2, 13.6, mcParapetMat);
    addMappedBox(roofLayers[3], MCX, MCZ, 37.0, 37.5, mcRoofY + 0.42, mcRoofY + 0.88, -1.2, 13.6, mcParapetMat);
    addMappedBox(roofLayers[3], MCX, MCZ, 30.2, 37.5, mcRoofY + 0.42, mcRoofY + 0.88, 13.3, 13.8, mcParapetMat);
    // East roof deck HVAC outdoor unit rows (メディアセンター屋上室外機群)
    [2.0, 5.2, 8.4, 11.6].forEach((hz) => {
      addBox(roofLayers[3], 2.2, 1.45, 1.8, 56.8, mcRoofY + 1.15, hz, hvacMat);
      addBox(roofLayers[3], 1.8, 1.25, 1.5, 60.0, mcRoofY + 1.05, hz, hvacMat);
    });
    addMappedBox(roofLayers[3], MCX, MCZ, 34.7, 38.3, mcRoofY, mcRoofY + 2.2, 18.5, 22.6, new THREE.MeshStandardMaterial({ color: COLORS.mediaAccent, roughness: 0.68 }));
    addMappedBox(roofLayers[3], MCX, MCZ, 34.6, 38.4, mcRoofY + 2.2, mcRoofY + 2.5, 18.4, 22.7, roofMat);
    addMappedBox(roofLayers[3], MCX, MCZ, 38.3, 43.4, mcRoofY, mcRoofY + 0.42, 18.5, 22.2, roofMat);

    // =========================================================================
    // 9. CREATE INTERACTIVE ROOM BLOCKS
    // =========================================================================
    const roomMeshes = [];
    const roomMeshById = new Map();

    ROOM_DATA.forEach((r) => {
      if (r.floor === 'all') return; // Exterior facilities are in staticGroup

      const w = Math.max(0.8, (r.x2 - r.x1) - 0.16);
      const d = Math.max(0.8, (r.z2 - r.z1) - 0.16);
      const cx = (r.x1 + r.x2) / 2;
      const cz = (r.z1 + r.z2) / 2;
      const yBase = (r.floor - 1) * FLOOR_H + SLAB_H;

      let h = r.isVoid ? 0.16 : (r.isOpen ? 0.26 : 1.55);
      const baseColor = CATEGORY_COLORS[r.cat] || 0xdbeafe;

      const mat = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.62,
        metalness: 0.02,
        transparent: r.isVoid ? true : false,
        opacity: r.isVoid ? 0.42 : 0.96
      });

      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cx, yBase + h / 2, cz);
      mesh.castShadow = !r.isVoid && !r.isOpen;
      mesh.receiveShadow = true;
      mesh.userData = { roomId: r.id, baseColor };

      // Crisp room top border line for readability
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.32 })
      );
      mesh.add(edges);

      floorLayers[r.floor].interior.add(mesh);
      roomMeshes.push(mesh);
      roomMeshById.set(r.id, mesh);
    });

    // Animated highlight ring / box for selected room or exterior facility
    const highlightGroup = new THREE.Group();
    highlightGroup.visible = false;
    const highlightBoxMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.32,
      depthWrite: false
    });
    const highlightWireMat = new THREE.LineBasicMaterial({ color: 0xd97706 });
    const highlightMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), highlightBoxMat);
    const highlightEdges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), highlightWireMat);
    highlightGroup.add(highlightMesh, highlightEdges);
    scene.add(highlightGroup);

    // =========================================================================
    // 10. STATE MANAGEMENT (FLOOR CUTAWAY, GHOSTING, SELECTION, CAMERA TWEEN)
    // =========================================================================
    let currentFloor = 'all';       // 'all' | 1 | 2 | 3 | 4
    let upperMode = 'hide';         // 'hide' | 'ghost'
    let showLabels = true;
    let showKyokyoRoad = false;
    let selectedRoomId = null;
    let activeBldgFilter = 'all';
    let searchQuery = '';

    // Smooth camera animation state
    let camAnim = null;

    function animateCameraTo(targetPos, camPos, duration = 680) {
      camAnim = {
        startTime: performance.now(),
        duration,
        fromTarget: controls.target.clone(),
        toTarget: new THREE.Vector3(...targetPos),
        fromCam: camera.position.clone(),
        toCam: new THREE.Vector3(...camPos)
      };
    }

    // Isolate materials per layer group (deduplicated within each group so shared materials aren't over-cloned)
    function isolateLayerMaterials(group) {
      const cloneMap = new Map();
      const getCloned = (m) => {
        let c = cloneMap.get(m);
        if (!c) {
          c = m.clone();
          cloneMap.set(m, c);
        }
        return c;
      };
      group.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        obj.userData.origCastShadow = obj.castShadow;
        if (Array.isArray(obj.material)) {
          obj.material = obj.material.map(getCloned);
        } else {
          obj.material = getCloned(obj.material);
        }
      });
    }
    [1, 2, 3, 4].forEach((f) => {
      isolateLayerMaterials(floorLayers[f].shell);
      isolateLayerMaterials(roofLayers[f]);
    });
    isolateLayerMaterials(athletic1FGroup);
    isolateLayerMaterials(athleticRoofGroup);
    // Build ONE single MeshBasicMaterial InstancedMesh for all evening classroom window glows across the entire campus
    let campusWinGlowAllowed = true;
    let lastWinGlowActive = false;
    if (campusWinGlowQuads.length > 0) {
      campusWinGlowInst = new THREE.InstancedMesh(unitPlaneGeo, campusWinGlowMat, campusWinGlowQuads.length);
      campusWinGlowInst.castShadow = false;
      campusWinGlowInst.receiveShadow = false;
      campusWinGlowInst.visible = false;
      const winDummy = new THREE.Object3D();
      const warmColA = new THREE.Color(0xffd888);
      const warmColB = new THREE.Color(0xfff1c4);
      for (let i = 0; i < campusWinGlowQuads.length; i++) {
        const q = campusWinGlowQuads[i];
        winDummy.position.set(q.x, q.y, q.z);
        winDummy.rotation.set(0, q.ry, 0);
        winDummy.scale.set(q.w, q.h, 1);
        winDummy.updateMatrix();
        campusWinGlowInst.setMatrixAt(i, winDummy.matrix);
        campusWinGlowInst.setColorAt(i, q.warmTint ? warmColB : warmColA);
      }
      campusWinGlowInst.instanceMatrix.needsUpdate = true;
      if (campusWinGlowInst.instanceColor) campusWinGlowInst.instanceColor.needsUpdate = true;
      scene.add(campusWinGlowInst);
    }

    // Helper: set opacity/transparency on all meshes in a group
    function setGroupVisual(group, mode) {
      // mode: 'solid' | 'muted' | 'ghost' | 'bousaiGhost' | 'hidden'
      if (mode === 'hidden') {
        group.visible = false;
        return;
      }
      group.visible = true;
      const isGhostLike = mode === 'ghost' || mode === 'bousaiGhost';
      group.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.castShadow = isGhostLike ? false : (obj.userData.origCastShadow !== false);
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.userData.origOpacity === undefined) {
            m.userData.origOpacity = m.opacity;
            m.userData.origTransparent = m.transparent;
          }
          const prevTransparent = m.transparent;
          if (mode === 'solid') {
            m.opacity = m.userData.origOpacity;
            m.transparent = m.userData.origTransparent;
            m.depthWrite = !m.transparent || m.opacity > 0.8;
          } else if (mode === 'muted') {
            m.opacity = 0.88;
            m.transparent = false;
            m.depthWrite = true;
          } else if (mode === 'bousaiGhost') {
            m.opacity = Math.min(m.userData.origOpacity, 0.30);
            m.transparent = true;
            m.depthWrite = false;
          } else if (mode === 'ghost') {
            m.opacity = 0.16;
            m.transparent = true;
            m.depthWrite = false;
          }
          if (m.transparent !== prevTransparent) {
            m.needsUpdate = true;
          }
        });
      });
    }

    let activeRoute = null;
    let routeXray = false;
    let routePlayback = null;
    let bousaiGhostActive = false;

    function setBousaiGhostMode(on) {
      bousaiGhostActive = !!on;
      applyFloorState();
    }

    function applyFloorState() {
      const upperWrap = document.getElementById('upper-mode-wrap');
      if (upperWrap) {
        upperWrap.style.opacity = currentFloor === 'all' ? '0.45' : '1';
        upperWrap.style.pointerEvents = currentFloor === 'all' ? 'none' : 'auto';
      }

      if (bousaiGhostActive) {
        for (let f = 1; f <= 4; f++) {
          setGroupVisual(floorLayers[f].shell, 'bousaiGhost');
          setGroupVisual(floorLayers[f].interior, 'hidden');
          setGroupVisual(roofLayers[f], 'bousaiGhost');
        }
        setGroupVisual(athletic1FGroup, 'bousaiGhost');
        setGroupVisual(athleticRoofGroup, 'bousaiGhost');
      } else {
        setGroupVisual(athletic1FGroup, 'solid');
        setGroupVisual(athleticRoofGroup, 'solid');
        if (activeRoute && routeXray) {
          const tf = currentFloor === 'all' ? null : Number(currentFloor);
          for (let f = 1; f <= 4; f++) {
            if (tf === f) {
              setGroupVisual(floorLayers[f].shell, 'hidden');
              setGroupVisual(floorLayers[f].interior, 'solid');
              setGroupVisual(roofLayers[f], 'ghost');
            } else {
              setGroupVisual(floorLayers[f].interior, 'hidden');
              setGroupVisual(floorLayers[f].shell, 'ghost');
              setGroupVisual(roofLayers[f], 'ghost');
            }
          }
        } else if (currentFloor === 'all') {
          for (let f = 1; f <= 4; f++) {
            setGroupVisual(floorLayers[f].shell, 'solid');
            setGroupVisual(floorLayers[f].interior, 'hidden');
            setGroupVisual(roofLayers[f], 'solid');
          }
        } else {
          const targetF = Number(currentFloor);
          for (let f = 1; f <= 4; f++) {
            if (f < targetF) {
              // Floors below selected floor: keep solid exterior shells for structural grounding
              setGroupVisual(floorLayers[f].shell, 'muted');
              setGroupVisual(floorLayers[f].interior, 'hidden');
              // Keep roofs of shorter buildings (e.g. 2F connector roof when viewing 3F/4F)
              setGroupVisual(roofLayers[f], 'muted');
            } else if (f === targetF) {
              // Active floor: show interior room blocks & cutaway walls, hide full exterior shell & roof
              setGroupVisual(floorLayers[f].shell, 'hidden');
              setGroupVisual(floorLayers[f].interior, 'solid');
              setGroupVisual(roofLayers[f], upperMode === 'ghost' ? 'ghost' : 'hidden');
            } else {
              // Floors above selected floor
              setGroupVisual(floorLayers[f].interior, 'hidden');
              setGroupVisual(floorLayers[f].shell, upperMode === 'ghost' ? 'ghost' : 'hidden');
              setGroupVisual(roofLayers[f], upperMode === 'ghost' ? 'ghost' : 'hidden');
            }
          }
        }
      }

      campusWinGlowAllowed = !bousaiGhostActive && !(activeRoute && routeXray) && currentFloor === 'all';
      if (campusWinGlowInst) {
        campusWinGlowInst.visible = campusWinGlowAllowed && lastWinGlowActive;
      }

      markShadowDirty();
      rebuildLabels();
      if (typeof updateFloorButtonsHook === 'function') updateFloorButtonsHook(currentFloor);
    }

    function setFloor(floor, skipCameraMove = false) {
      currentFloor = floor === 'all' ? 'all' : Number(floor);
      applyFloorState();

      if (!skipCameraMove) {
        if (currentFloor === 'all') {
          animateCameraTo(DEFAULT_BIRD_TARGET, DEFAULT_BIRD_CAM);
        } else {
          const y = (currentFloor - 1) * FLOOR_H + 1.5;
          // Shift target slightly East so all 4 buildings (including Media Center) stay clear of the right search panel
          animateCameraTo([18, y, 3], [0, y + 60, 68]);
        }
      }
    }

    // =========================================================================
    // 11. SELECTION & HIGHLIGHTING
    // =========================================================================
    function getRoomCenter(r) {
      const cx = (r.x1 + r.x2) / 2;
      const cz = (r.z1 + r.z2) / 2;
      const cy = r.floor === 'all'
        ? (r.yFocus || 1.5)
        : (r.floor - 1) * FLOOR_H + SLAB_H + 1.2;
      return new THREE.Vector3(cx, cy, cz);
    }

    function selectRoom(roomId, shouldFocus = true) {
      // Reset previous room highlight tint
      if (selectedRoomId && roomMeshById.has(selectedRoomId)) {
        const prev = roomMeshById.get(selectedRoomId);
        prev.material.color.setHex(prev.userData.baseColor);
        prev.material.emissive.setHex(0x000000);
      }

      selectedRoomId = roomId;
      const r = ROOM_DATA.find((item) => item.id === roomId);

      if (!r) {
        highlightGroup.visible = false;
        const _ic = document.getElementById('info-card'); if (_ic) _ic.classList.remove('visible');
        if (typeof renderRoomListHook === 'function') renderRoomListHook();
        rebuildLabels();
        return;
      }

      // Switch to appropriate floor automatically
      if (r.floor === 'all') {
        if (currentFloor !== 'all') {
          currentFloor = 'all';
          applyFloorState();
        }
      } else {
        if (currentFloor !== r.floor) {
          currentFloor = r.floor;
          applyFloorState();
        }
      }

      // Tint room mesh if interior
      if (roomMeshById.has(roomId)) {
        const mesh = roomMeshById.get(roomId);
        mesh.material.color.setHex(0xfbbf24);
        mesh.material.emissive.setHex(0x663a00);
      }

      // Position animated highlight beacon
      const w = Math.max(1.2, r.x2 - r.x1);
      const d = Math.max(1.2, r.z2 - r.z1);
      const h = r.floor === 'all' ? Math.max(2.2, (r.yFocus || 2) * 1.4) : 2.3;
      const cx = (r.x1 + r.x2) / 2;
      const cz = (r.z1 + r.z2) / 2;
      const cy = r.floor === 'all'
        ? h / 2 + (r.id === 'ext-dome' ? 10.8 : 0.1)
        : (r.floor - 1) * FLOOR_H + SLAB_H + h / 2;

      highlightGroup.position.set(cx, cy, cz);
      highlightGroup.scale.set(w + 0.35, h, d + 0.35);
      highlightGroup.visible = true;

      // Update Info Card
      const badgeText = r.floor === 'all'
        ? BLDG_NAMES[r.bldg]
        : `${BLDG_NAMES[r.bldg]} ${r.floor}F`;
      const _ib = document.getElementById('info-badge'); if (_ib) _ib.textContent = badgeText;
      const _it = document.getElementById('info-title'); if (_it) _it.textContent = r.name;
      const _id = document.getElementById('info-desc'); if (_id) _id.textContent = r.desc || `${badgeText}のエリアです。`;
      const _ic2 = document.getElementById('info-card'); if (_ic2) _ic2.classList.add('visible');
      if (onSelectRoom) onSelectRoom(r);

      if (shouldFocus) {
        const center = getRoomCenter(r);
        const span = Math.max(w, d);
        const dist = Math.max(22, Math.min(62, span * 1.4 + 18));
        animateCameraTo(
          [center.x + 3, center.y, center.z],
          [center.x - dist * 0.38, center.y + dist * 0.95, center.z + dist * 0.92]
        );
      }

      if (typeof renderRoomListHook === 'function') renderRoomListHook();
      rebuildLabels();
    }


    // =========================================================================
    // 11B. PROCEDURAL SKY DOME, 3-PHASE TIME ENGINE & OBSERVATORY DOME GLOW
    // =========================================================================
    const skyUniforms = {
      uZenith: { value: new THREE.Color(0x5b9be0) },
      uMid: { value: new THREE.Color(0xaed0f2) },
      uHorizon: { value: new THREE.Color(0xdce8f4) },
      uSunDir: { value: new THREE.Vector3(0.45, 0.72, 0.45).normalize() },
      uSunXZ: { value: new THREE.Vector2(0.707, 0.707) },
      uSunGlowColor: { value: new THREE.Color(0xfff5dc) },
      uSunGlowStrength: { value: 0.25 },
      uBandGlowColor: { value: new THREE.Color(0xf07838) },
      uBandAccentColor: { value: new THREE.Color(0xf7a668) },
      uBandGlowStrength: { value: 0.0 },
      uTwilightMode: { value: 0.0 }
    };
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(860, 16, 12),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: skyUniforms,
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uZenith;
          uniform vec3 uMid;
          uniform vec3 uHorizon;
          uniform vec3 uSunDir;
          uniform vec2 uSunXZ;
          uniform vec3 uSunGlowColor;
          uniform float uSunGlowStrength;
          uniform vec3 uBandGlowColor;
          uniform vec3 uBandAccentColor;
          uniform float uBandGlowStrength;
          uniform float uTwilightMode;
          varying vec3 vWorldPos;
          void main() {
            vec3 dir = normalize(vWorldPos);
            float h = clamp(dir.y, 0.0, 1.0);

            // Ultra-light 3-tier vertical gradient (zero pow / zero exp):
            // Daytime: horizon -> mid -> zenith
            // Magic hour (uTwilightMode -> 1): cool steel-blue horizon -> translucent pale blue mid -> deep twilight navy zenith
            float midTop = mix(0.28, 0.19, uTwilightMode);
            float zenStart = mix(0.22, 0.15, uTwilightMode);
            float zenEnd = mix(0.85, 0.56, uTwilightMode);
            vec3 col = mix(uHorizon, uMid, smoothstep(0.0, midTop, h));
            col = mix(col, uZenith, smoothstep(zenStart, zenEnd, h));

            // Directional low horizon glow ribbon above the West ridge (pure smoothstep + multiply, zero pow/exp)
            if (uBandGlowStrength > 0.001) {
              vec2 dirXZ = dir.xz * inversesqrt(max(dot(dir.xz, dir.xz), 1e-6));
              float azAlign = dot(dirXZ, uSunXZ);
              float wf = clamp(azAlign * 0.5 + 0.5, 0.0, 1.0);
              float westFan = wf * wf;
              float wc = max(azAlign, 0.0);
              float westCore = wc * wc * wc;

              float lowBand = 1.0 - smoothstep(0.014, 0.145, h);
              float lowRibbon = lowBand * lowBand;
              float hiBand = 1.0 - smoothstep(0.024, 0.24, h);
              float upperApricot = hiBand * hiBand;
              float bandAmt = (lowRibbon * 0.90 * westFan + upperApricot * 0.28 * westCore) * uBandGlowStrength;

              vec3 ribbonCol = mix(uBandGlowColor, uBandAccentColor, smoothstep(0.015, 0.105, h));
              col = mix(col, ribbonCol, clamp(bandAmt * 0.92, 0.0, 0.94));
              col += uBandAccentColor * (lowRibbon * westCore * uBandGlowStrength * 0.24);
            }

            float sunDot = max(dot(dir, uSunDir), 0.0);
            float s2 = sunDot * sunDot;
            float s4 = s2 * s2;
            float s8 = s4 * s4;
            col += uSunGlowColor * (s8 * s4 * uSunGlowStrength);
            gl_FragColor = vec4(col, 1.0);
          }
        `
      })
    );
    skyDome.renderOrder = -10;
    scene.add(skyDome);

    // Lightweight Observatory Dome Evening Glow: emissive material + simple additive radial Sprite (zero extra PointLight / Bloom)
    function createGlowSpriteTexture() {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const gctx = c.getContext('2d');
      const grad = gctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0.0, 'rgba(255, 244, 196, 0.95)');
      grad.addColorStop(0.35, 'rgba(255, 210, 118, 0.55)');
      grad.addColorStop(0.75, 'rgba(251, 146, 60, 0.14)');
      grad.addColorStop(1.0, 'rgba(251, 146, 60, 0.0)');
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 64, 64);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    const observatoryHaloMat = new THREE.SpriteMaterial({
      map: createGlowSpriteTexture(),
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const observatoryHalo = new THREE.Sprite(observatoryHaloMat);
    observatoryHalo.scale.set(11.5, 11.5, 1);
    observatoryHalo.position.set(domeX, domeBaseY + 3.2, domeZ);
    observatoryHalo.visible = false;
    roofLayers[3].add(observatoryHalo);

    const observatoryRingMat = new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const observatoryRing = new THREE.Mesh(new THREE.RingGeometry(3.2, 4.1, 24), observatoryRingMat);
    observatoryRing.rotation.x = -Math.PI / 2;
    observatoryRing.position.set(domeX, domeBaseY + 0.55, domeZ);
    observatoryRing.visible = false;
    roofLayers[3].add(observatoryRing);

    // Altitude-driven atmospheric lighting curve (smoothly responds to real SunCalc solar elevation in any season)
    const ALTITUDE_PRESETS = [
      {
        altDeg: -8.0, // Deep night / indigo twilight (no direct sun shadow, windows & observatory glow clearly)
        zenith: new THREE.Color(0x0f1a3e),
        mid: new THREE.Color(0x1c2e64),
        horizon: new THREE.Color(0x34477d),
        fog: new THREE.Color(0x1c2a50),
        sunColor: new THREE.Color(0x88a0de),
        sunInt: 0.22,
        sunGlowColor: new THREE.Color(0x4f66a6),
        sunGlowStrength: 0.14,
        hemiSky: new THREE.Color(0x5e78bd),
        hemiGround: new THREE.Color(0x2a3350),
        hemiInt: 0.80,
        ambientColor: new THREE.Color(0x647bba),
        ambientInt: 0.58,
        fillColor: new THREE.Color(0x5d76bf),
        fillInt: 0.46,
        exposure: 1.04,
        domeGlow: 1.0,
        windowGlow: 1.65
      },
      {
        altDeg: -2.5, // Blue hour / post-sunset crimson-indigo twilight
        zenith: new THREE.Color(0x162454),
        mid: new THREE.Color(0x393d7a),
        horizon: new THREE.Color(0xc9624c),
        fog: new THREE.Color(0x34365f),
        sunColor: new THREE.Color(0xff7242),
        sunInt: 0.34,
        sunGlowColor: new THREE.Color(0xeb6e49),
        sunGlowStrength: 0.58,
        hemiSky: new THREE.Color(0x5e70ad),
        hemiGround: new THREE.Color(0x2f2c44),
        hemiInt: 0.72,
        ambientColor: new THREE.Color(0x6575b2),
        ambientInt: 0.50,
        fillColor: new THREE.Color(0x5c73ba),
        fillInt: 0.42,
        exposure: 1.02,
        domeGlow: 0.94,
        windowGlow: 1.20
      },
      {
        altDeg: 1.8, // Golden sunset / sunrise (~15-20 min inside daylight)
        zenith: new THREE.Color(0x263f7e),
        mid: new THREE.Color(0xae596a),
        horizon: new THREE.Color(0xf67c39),
        fog: new THREE.Color(0x985b5e),
        sunColor: new THREE.Color(0xff7e38),
        sunInt: 1.56,
        sunGlowColor: new THREE.Color(0xff8e42),
        sunGlowStrength: 0.92,
        hemiSky: new THREE.Color(0xc9836d),
        hemiGround: new THREE.Color(0x5e453e),
        hemiInt: 0.58,
        ambientColor: new THREE.Color(0xba8173),
        ambientInt: 0.44,
        fillColor: new THREE.Color(0x697cb8),
        fillInt: 0.36,
        exposure: 1.02,
        domeGlow: 0.68,
        windowGlow: 0.48
      },
      {
        altDeg: 9.0, // Late golden afternoon / early warm morning (~45 min inside daylight)
        zenith: new THREE.Color(0x3d78c4),
        mid: new THREE.Color(0x96b8dd),
        horizon: new THREE.Color(0xf6cfa4),
        fog: new THREE.Color(0xe6ceb2),
        sunColor: new THREE.Color(0xffcc88),
        sunInt: 1.66,
        sunGlowColor: new THREE.Color(0xffc980),
        sunGlowStrength: 0.48,
        hemiSky: new THREE.Color(0xf6e6d0),
        hemiGround: new THREE.Color(0x8e8677),
        hemiInt: 0.61,
        ambientColor: new THREE.Color(0xfff1de),
        ambientInt: 0.51,
        fillColor: new THREE.Color(0xadc7ea),
        fillInt: 0.35,
        exposure: 1.06,
        domeGlow: 0.10,
        windowGlow: 0.06
      },
      {
        altDeg: 22.0, // Bright afternoon / crisp morning
        zenith: new THREE.Color(0x4688d1),
        mid: new THREE.Color(0x9ec6eb),
        horizon: new THREE.Color(0xe9e7df),
        fog: new THREE.Color(0xe2e4e4),
        sunColor: new THREE.Color(0xfff2d6),
        sunInt: 1.84,
        sunGlowColor: new THREE.Color(0xffebc2),
        sunGlowStrength: 0.28,
        hemiSky: new THREE.Color(0xe8f1fa),
        hemiGround: new THREE.Color(0x9da797),
        hemiInt: 0.56,
        ambientColor: new THREE.Color(0xfffcf6),
        ambientInt: 0.42,
        fillColor: new THREE.Color(0xc4daf0),
        fillInt: 0.28,
        exposure: 1.07,
        domeGlow: 0.0,
        windowGlow: 0.0
      },
      {
        altDeg: 45.0, // High midday sun (Spring / Summer / Autumn bright blue sky)
        zenith: new THREE.Color(0x478fd9),
        mid: new THREE.Color(0x9ac6f2),
        horizon: new THREE.Color(0xd8e9f8),
        fog: new THREE.Color(0xdbe7f2),
        sunColor: new THREE.Color(0xfffdf5),
        sunInt: 1.80,
        sunGlowColor: new THREE.Color(0xfff9e6),
        sunGlowStrength: 0.18,
        hemiSky: new THREE.Color(0xe6f2ff),
        hemiGround: new THREE.Color(0xa3b39f),
        hemiInt: 0.58,
        ambientColor: new THREE.Color(0xffffff),
        ambientInt: 0.44,
        fillColor: new THREE.Color(0xd0e2f5),
        fillInt: 0.28,
        exposure: 1.08,
        domeGlow: 0.0,
        windowGlow: 0.0
      }
    ];

    // =========================================================================
    // 10B. CAMPUS WALK EXCLUSIVE OPEN-WORLD ANIME ENVIRONMENT
    //      (Vibrant sky gradients, luminous blue-violet shadows, 3D clouds, breeze motes)
    //      Completely hidden & reverted when in PR / Staff / Bousai modes!
    // =========================================================================
    let openWorldVisualMode = false;
    const origMatVisuals = new WeakMap();
    const tmpHsl = { h: 0, s: 0, l: 0 };

    const OPENWORLD_ALTITUDE_PRESETS = [
      {
        altDeg: -10.0, // Deep clear twilight night
        zenith: new THREE.Color(0x101c33),
        mid: new THREE.Color(0x203557),
        horizon: new THREE.Color(0x2e4568),
        bandGlowColor: new THREE.Color(0xb85830),
        bandAccentColor: new THREE.Color(0xd17e4f),
        bandGlowStrength: 0.14,
        twilightMode: 1.0,
        fog: new THREE.Color(0x1e2c44),
        sunColor: new THREE.Color(0x7ca2de),
        sunInt: 0.16,
        sunGlowColor: new THREE.Color(0x6b85bd),
        sunGlowStrength: 0.06,
        hemiSky: new THREE.Color(0x415b8c),
        hemiGround: new THREE.Color(0x212838),
        hemiInt: 0.66,
        ambientColor: new THREE.Color(0x4d648f),
        ambientInt: 0.50,
        fillColor: new THREE.Color(0x526fa3),
        fillInt: 0.30,
        exposure: 0.98,
        domeGlow: 1.0,
        windowGlow: 1.30,
        lampGlow: 1.0
      },
      {
        altDeg: -1.8, // October Post-Sunset Magic Hour (exact photo: deep navy zenith -> translucent pale steel blue -> West golden-orange ribbon)
        zenith: new THREE.Color(0x233b5e),
        mid: new THREE.Color(0x7d9ec2),
        horizon: new THREE.Color(0x6d8aa6),
        bandGlowColor: new THREE.Color(0xf4823c),
        bandAccentColor: new THREE.Color(0xf9b474),
        bandGlowStrength: 1.00,
        twilightMode: 1.0,
        fog: new THREE.Color(0x3f5470),
        sunColor: new THREE.Color(0xd98a5a),
        sunInt: 0.34,
        sunGlowColor: new THREE.Color(0xf49d62),
        sunGlowStrength: 0.14,
        hemiSky: new THREE.Color(0x5c7ca8),
        hemiGround: new THREE.Color(0x2f3646),
        hemiInt: 0.80,
        ambientColor: new THREE.Color(0x6079a0),
        ambientInt: 0.56,
        fillColor: new THREE.Color(0x6482b0),
        fillInt: 0.34,
        exposure: 1.04,
        domeGlow: 0.90,
        windowGlow: 1.18,
        lampGlow: 1.0
      },
      {
        altDeg: 2.2, // Sunset / Early Magic Hour (default 夕方 button target: clear 3-tier twilight blue + glowing apricot West horizon)
        zenith: new THREE.Color(0x2d4a75),
        mid: new THREE.Color(0x8ba8c4),
        horizon: new THREE.Color(0x8fa3b6),
        bandGlowColor: new THREE.Color(0xf4853e),
        bandAccentColor: new THREE.Color(0xf9b778),
        bandGlowStrength: 0.88,
        twilightMode: 0.90,
        fog: new THREE.Color(0x73869c),
        sunColor: new THREE.Color(0xeaa46c),
        sunInt: 1.08,
        sunGlowColor: new THREE.Color(0xf7ad6d),
        sunGlowStrength: 0.24,
        hemiSky: new THREE.Color(0x7295bf),
        hemiGround: new THREE.Color(0x54545e),
        hemiInt: 0.82,
        ambientColor: new THREE.Color(0x6e84ab),
        ambientInt: 0.54,
        fillColor: new THREE.Color(0x7c98c2),
        fillInt: 0.34,
        exposure: 1.06,
        domeGlow: 0.62,
        windowGlow: 0.90,
        lampGlow: 0.85
      },
      {
        altDeg: 7.5, // Late afternoon transition into twilight
        zenith: new THREE.Color(0x2d66b2),
        mid: new THREE.Color(0x7caee0),
        horizon: new THREE.Color(0xc2d5e6),
        bandGlowColor: new THREE.Color(0xf4a05c),
        bandAccentColor: new THREE.Color(0xf9c790),
        bandGlowStrength: 0.30,
        twilightMode: 0.30,
        fog: new THREE.Color(0xb8cde0),
        sunColor: new THREE.Color(0xffdfa8),
        sunInt: 1.65,
        sunGlowColor: new THREE.Color(0xffce8a),
        sunGlowStrength: 0.34,
        hemiSky: new THREE.Color(0x7db2eb),
        hemiGround: new THREE.Color(0xb89f86),
        hemiInt: 0.82,
        ambientColor: new THREE.Color(0x738ec4),
        ambientInt: 0.54,
        fillColor: new THREE.Color(0x8eb8eb),
        fillInt: 0.35,
        exposure: 1.10,
        domeGlow: 0.0,
        windowGlow: 0.0,
        lampGlow: 0.0
      },
      {
        altDeg: 14.0, // Vibrant warm afterschool afternoon sky
        zenith: new THREE.Color(0x236fd8),
        mid: new THREE.Color(0x6ebeff),
        horizon: new THREE.Color(0xffe9c8),
        bandGlowColor: new THREE.Color(0xffe1b0),
        bandAccentColor: new THREE.Color(0xfff0d4),
        bandGlowStrength: 0.0,
        twilightMode: 0.0,
        fog: new THREE.Color(0xdceeff),
        sunColor: new THREE.Color(0xfff1d4),
        sunInt: 2.02,
        sunGlowColor: new THREE.Color(0xffe1a6),
        sunGlowStrength: 0.42,
        hemiSky: new THREE.Color(0x80c6ff),
        hemiGround: new THREE.Color(0xe8cba8),
        hemiInt: 0.82,
        ambientColor: new THREE.Color(0x7490df), // Luminous airy periwinkle shadow fill
        ambientInt: 0.56,
        fillColor: new THREE.Color(0x9ac6ff),
        fillInt: 0.36,
        exposure: 1.13,
        domeGlow: 0.0,
        windowGlow: 0.0,
        lampGlow: 0.0
      },
      {
        altDeg: 40.0, // Luminous azure cerulean anime open-world midday sky
        zenith: new THREE.Color(0x1678e6),
        mid: new THREE.Color(0x58b8ff),
        horizon: new THREE.Color(0xd8f3ff),
        bandGlowColor: new THREE.Color(0xffffff),
        bandAccentColor: new THREE.Color(0xffffff),
        bandGlowStrength: 0.0,
        twilightMode: 0.0,
        fog: new THREE.Color(0xd4eeff),
        sunColor: new THREE.Color(0xfff8e8),
        sunInt: 2.12,
        sunGlowColor: new THREE.Color(0xfff5d6),
        sunGlowStrength: 0.24,
        hemiSky: new THREE.Color(0x74c2ff),
        hemiGround: new THREE.Color(0xebd8b8),
        hemiInt: 0.86,
        ambientColor: new THREE.Color(0x6e8ee4), // Transparent periwinkle-ultramarine bright shadow
        ambientInt: 0.58,
        fillColor: new THREE.Color(0x9ecaff),
        fillInt: 0.38,
        exposure: 1.15,
        domeGlow: 0.0,
        windowGlow: 0.0,
        lampGlow: 0.0
      }
    ];

    const openWorldEnvGroup = new THREE.Group();
    openWorldEnvGroup.name = 'OpenWorldAnimeEnv';
    openWorldEnvGroup.visible = false;
    scene.add(openWorldEnvGroup);

    // 1) Lightweight 1-Quad Additive Sun Halo Sprite (zero clouds, zero post-processing / zero Bloom overhead)
    const openWorldSunSpriteMat = new THREE.SpriteMaterial({
      map: createGlowSpriteTexture(),
      color: 0xfff5d6,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending
    });
    const openWorldSunSprite = new THREE.Sprite(openWorldSunSpriteMat);
    openWorldSunSprite.scale.set(165, 165, 1);
    openWorldSunSprite.renderOrder = -6;
    openWorldEnvGroup.add(openWorldSunSprite);

    // 2) Lightweight Seasonal Breeze Particles (90 Points covering Campus + Kyokyo Road; paused cleanly during Idle)
    const MOTE_COUNT = 90;
    const MOTE_KYOKYO_START = 48;
    const motePositions = new Float32Array(MOTE_COUNT * 3);
    const moteVelocities = new Float32Array(MOTE_COUNT * 3);
    const moteColors = new Float32Array(MOTE_COUNT * 3);
    const SEASON_MOTE_PALETTES = {
      spring: [0xffd2e2, 0xffebf3, 0xffffff, 0xffb7d1], // Cherry blossom petals (桜吹雪)
      summer: [0xfffbe0, 0xffffff, 0xc3f7d0, 0xd8f3ff], // Bright summer sunlit motes
      autumn: [0xf59e0b, 0xea580c, 0xdc2626, 0xfcd34d], // Golden ginkgo & crimson maple leaves
      winter: [0xe8f4ff, 0xffffff, 0xcbd5e1, 0xdbeafe]  // Crisp winter air sparkles / faint snow dust
    };
    const tmpMoteCol = new THREE.Color();
    for (let i = 0; i < MOTE_COUNT; i++) {
      // Distribute half across campus courtyard/buildings and half along Kyokyo Road avenue
      const alongKyokyo = i >= MOTE_KYOKYO_START;
      motePositions[i * 3] = alongKyokyo ? (-48 + Math.random() * 36) : (-54 + Math.random() * 114);
      motePositions[i * 3 + 1] = 1.0 + Math.random() * 14.2;
      motePositions[i * 3 + 2] = alongKyokyo ? (58 + Math.random() * 190) : (-84 + Math.random() * 144);
      moteVelocities[i * 3] = 0.42 + Math.random() * 0.55;
      moteVelocities[i * 3 + 1] = -0.26 + Math.random() * 0.16;
      moteVelocities[i * 3 + 2] = -0.22 + Math.random() * 0.44;
      tmpMoteCol.setHex(SEASON_MOTE_PALETTES.spring[i % 4]);
      moteColors[i * 3] = tmpMoteCol.r;
      moteColors[i * 3 + 1] = tmpMoteCol.g;
      moteColors[i * 3 + 2] = tmpMoteCol.b;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    moteGeo.setAttribute('color', new THREE.BufferAttribute(moteColors, 3));
    const moteSpriteCanvas = document.createElement('canvas');
    moteSpriteCanvas.width = 32;
    moteSpriteCanvas.height = 32;
    {
      const mctx = moteSpriteCanvas.getContext('2d');
      const g = mctx.createRadialGradient(16, 16, 1, 16, 16, 14);
      g.addColorStop(0, 'rgba(255,255,255,0.96)');
      g.addColorStop(0.55, 'rgba(255,255,255,0.62)');
      g.addColorStop(1, 'rgba(255,255,255,0.0)');
      mctx.fillStyle = g;
      mctx.fillRect(0, 0, 32, 32);
    }
    const moteTex = new THREE.CanvasTexture(moteSpriteCanvas);
    moteTex.colorSpace = THREE.SRGBColorSpace;
    const moteMat = new THREE.PointsMaterial({
      size: 0.48,
      map: moteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      sizeAttenuation: true
    });
    const breezeMotes = new THREE.Points(moteGeo, moteMat);
    breezeMotes.frustumCulled = false;
    openWorldEnvGroup.add(breezeMotes);

    // 3) Distant Kyoto Basin Horizon Silhouettes (strictly inside openWorldEnvGroup, castShadow/receiveShadow = false)
    //    - Far Range (R=720m): Gentle, authentic low Nishiyama/Tennozan ridge (240°–310°) + East Daigo/Higashiyama
    //    - Mid Foothills (R=545m): Subtle lower dark foothill profile
    //    - Midground West Apartments & Fushimi Low-Rise Townscape + 1-Draw-Call Opaque Evening Window/Street Lights
    const horizonUniforms = {
      uFarColor: { value: new THREE.Color(0x6e8cb8) },
      uMidColor: { value: new THREE.Color(0x56709a) },
      uHazeColor: { value: new THREE.Color(0xd8f3ff) },
      uHazeScale: { value: 1.0 },
      uSunXZ: skyUniforms.uSunXZ,
      uSunGlowColor: skyUniforms.uSunGlowColor,
      uBacklitStrength: { value: 0.25 }
    };

    function buildMountainRingMesh(radius, baseY, heightFn, colorUniformKey, hazeMix, renderOrderVal) {
      const segs = 96;
      const positions = [];
      const uvs = [];
      const indices = [];
      const vTmp = new THREE.Vector3();
      for (let i = 0; i <= segs; i++) {
        const bearingDeg = (i / segs) * 360;
        const rad = THREE.MathUtils.degToRad(bearingDeg);
        const east = Math.sin(rad);
        const south = -Math.cos(rad);
        cardinalToScenePos(east * radius, 0, south * radius, vTmp);
        const ridgeH = Math.max(4.0, heightFn(bearingDeg));
        // Bottom vertex (t = 0) & top ridge vertex (t = 1)
        positions.push(vTmp.x, baseY, vTmp.z + 20);
        positions.push(vTmp.x, baseY + ridgeH, vTmp.z + 20);
        uvs.push(i / segs, 0);
        uvs.push(i / segs, 1);
      }
      for (let i = 0; i < segs; i++) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        // Face inward toward campus origin
        indices.push(a, c, b, b, c, d);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      const mat = new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        depthWrite: true,
        fog: false,
        uniforms: {
          uBaseColor: horizonUniforms[colorUniformKey],
          uHazeColor: horizonUniforms.uHazeColor,
          uHazeScale: horizonUniforms.uHazeScale,
          uSunXZ: horizonUniforms.uSunXZ,
          uSunGlowColor: horizonUniforms.uSunGlowColor,
          uBacklitStrength: horizonUniforms.uBacklitStrength,
          uHazeMix: { value: hazeMix }
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vWorldPos;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uBaseColor;
          uniform vec3 uHazeColor;
          uniform float uHazeScale;
          uniform vec2 uSunXZ;
          uniform vec3 uSunGlowColor;
          uniform float uBacklitStrength;
          uniform float uHazeMix;
          varying vec2 vUv;
          varying vec3 vWorldPos;
          void main() {
            vec2 dirXZ = vWorldPos.xz * inversesqrt(max(dot(vWorldPos.xz, vWorldPos.xz), 1e-6));
            float azAlign = max(dot(dirXZ, uSunXZ), 0.0);
            float a2 = azAlign * azAlign;
            float a4 = a2 * a2;
            float backlit = a4 * uBacklitStrength;
            vec3 ridgeCol = mix(uBaseColor, uBaseColor * 0.72, clamp(backlit * 0.55, 0.0, 0.48));
            float hy = 1.0 - clamp(vUv.y, 0.0, 1.0);
            float hazeFactor = (hy * hy) * uHazeMix * uHazeScale;
            vec3 col = mix(ridgeCol, uHazeColor, hazeFactor);
            float rimBand = smoothstep(0.92, 1.0, vUv.y) * (a4 * azAlign) * uBacklitStrength * 0.22;
            col += uSunGlowColor * rimBand;
            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.frustumCulled = false;
      mesh.renderOrder = renderOrderVal;
      openWorldEnvGroup.add(mesh);
      return mesh;
    }

    // Gaussian bell helper for authentic Kyoto Nishiyama/Tennozan (West) & Higashiyama/Daigo (East) profiles
    const peakBell = (deg, center, width, amp) => {
      let diff = ((deg - center + 540) % 360) - 180;
      return amp * Math.exp(-(diff * diff) / (2 * width * width));
    };

    // Far Kyoto Mountain Range (R=720m): gentle, realistic low West Nishiyama/Tennozan skyline (~2.2°–3.6° elevation, matching dusk photo)
    buildMountainRingMesh(720, -14, (deg) => {
      const r = THREE.MathUtils.degToRad(deg);
      let h = 19
        // West: Tennozan (244°), Nishiyama/Nagaokakyo rolling ridge (262°–284°), gentle saddle & Arashiyama/Atago shoulder (304°)
        + peakBell(deg, 242, 14, 20)
        + peakBell(deg, 260, 13, 25)
        + peakBell(deg, 276, 15, 22)
        + peakBell(deg, 294, 12, 18)
        + peakBell(deg, 312, 14, 14)
        // North: Kitayama / Hiei-zan distant crest
        + peakBell(deg, 18, 22, 32)
        // East: Higashiyama / Daigo-san gentle range (55°–140°)
        + peakBell(deg, 66, 20, 34)
        + peakBell(deg, 108, 24, 38)
        + peakBell(deg, 144, 18, 22)
        // Fine natural rolling ridge harmonics (no artificial steep spikes)
        + Math.sin(r * 11.0) * 3.1 + Math.cos(r * 21.0 + 1.1) * 1.9 + Math.sin(r * 37.0) * 1.1;
      return h;
    }, 'uFarColor', 0.48, -4);

    // Mid Foothill Layer (R=545m): low subtle foothills tucked gently beneath the far Nishiyama skyline
    buildMountainRingMesh(545, -14, (deg) => {
      const r = THREE.MathUtils.degToRad(deg);
      let h = 13
        + peakBell(deg, 248, 16, 12)
        + peakBell(deg, 278, 16, 11)
        + peakBell(deg, 82, 22, 20)
        + peakBell(deg, 122, 20, 18)
        + peakBell(deg, 345, 22, 14)
        + Math.cos(r * 13.0 + 0.7) * 2.1 + Math.sin(r * 27.0) * 1.1;
      return h;
    }, 'uMidColor', 0.36, -3);

    // Midground West Apartments, Fushimi Low-Rise Townscape & Single-Batch Opaque Evening Window/Street Lights
    // (1 InstancedMesh for dark silhouettes + 1 single opaque MeshBasicMaterial InstancedMesh for all warm/cool window lights)
    const fushimiTownMat = new THREE.MeshLambertMaterial({ color: 0x98adc4, fog: true });
    const townLightsMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
    let townLightsInst = null;
    {
      const townTransforms = [];
      const lightBoxes = [];
      let seed = 1337;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      const addAptWindows = (cx, cz, bw, bh, bd, { stairwellZ = null, density = 0.24 } = {}) => {
        const eastFaceX = cx + bw * 0.5 + 0.16;
        const floors = Math.max(2, Math.floor((bh - 1.5) / 3.0));
        const cols = Math.max(3, Math.floor((bd - 2.4) / 3.6));
        for (let fl = 0; fl < floors; fl++) {
          const wy = 2.6 + fl * 3.0;
          if (wy > bh - 1.2) break;
          for (let cl = 0; cl < cols; cl++) {
            const wz = cz - bd * 0.5 + 2.0 + (cl + 0.5) * ((bd - 4.0) / cols);
            if (rand() < density) {
              lightBoxes.push({ x: eastFaceX, y: wy, z: wz, w: 0.28, h: 0.85, d: 1.45, warm: rand() < 0.52 });
            }
          }
          // Bright vertical illuminated apartment stairwell / hallway lights (matching center-west apartment in photo)
          if (stairwellZ !== null) {
            lightBoxes.push({ x: eastFaceX + 0.06, y: wy, z: stairwellZ, w: 0.34, h: 1.15, d: 2.0, warm: false });
          }
        }
      };

      // A) Hero West Midground Apartments right beyond the athletic field (X < -218, matching photo silhouette)
      // 1) Left-west iconic wide horizontal apartment block + rooftop elevator penthouse (left side of photo)
      townTransforms.push({ x: -244, y: 10.5, z: 54, w: 14.5, h: 21.5, d: 48.0, ry: 0.04 });
      townTransforms.push({ x: -242, y: 23.2, z: 31.5, w: 6.2, h: 4.4, d: 5.4, ry: 0.04 }); // Rooftop elevator penthouse
      addAptWindows(-244, 54, 14.5, 21.5, 48.0, { density: 0.22 });

      // 2) Center-west mid-rise apartment cluster (including vertical bright stairwell column matching center of photo)
      const westMidApts = [
        { x: -272, z: -6,  w: 13.5, h: 20.5, d: 28.0, stairZ: -4.5, dens: 0.26 },
        { x: -295, z: 22,  w: 15.0, h: 18.0, d: 34.0, stairZ: null, dens: 0.20 },
        { x: -264, z: -42, w: 12.5, h: 16.5, d: 24.0, stairZ: -40.0, dens: 0.22 },
        { x: -318, z: -26, w: 15.5, h: 19.0, d: 30.0, stairZ: null, dens: 0.18 },
        { x: -252, z: 98,  w: 13.5, h: 16.5, d: 26.0, stairZ: null, dens: 0.18 },
        { x: -308, z: 68,  w: 14.5, h: 17.5, d: 28.0, stairZ: null, dens: 0.16 }
      ];
      westMidApts.forEach((ap) => {
        townTransforms.push({ x: ap.x, y: ap.h * 0.5 - 0.2, z: ap.z, w: ap.w, h: ap.h, d: ap.d, ry: 0 });
        addAptWindows(ap.x, ap.z, ap.w, ap.h, ap.d, { stairwellZ: ap.stairZ, density: ap.dens });
      });

      // B) Dense low-rise residential blocks right beyond the West athletic field (X: -222..-375, Z: -115..+125)
      for (let i = 0; i < 95; i++) {
        const tx = -224 - rand() * 150;
        const tz = -115 + rand() * 240;
        const bw = 7.5 + rand() * 9.5;
        const bd = 7.5 + rand() * 10.5;
        const bh = 4.5 + rand() * 6.2;
        townTransforms.push({ x: tx, y: bh * 0.5 - 0.25, z: tz, w: bw, h: bh, d: bd, ry: (rand() - 0.5) * 0.25 });
        // Scattered house window / streetlamp pinpoints facing campus
        if (rand() < 0.62) {
          const ly = 1.6 + rand() * Math.max(1.8, bh - 2.2);
          lightBoxes.push({ x: tx + bw * 0.5 + 0.18, y: ly, z: tz + (rand() - 0.5) * (bd * 0.6), w: 0.35, h: 0.72, d: 1.05, warm: rand() < 0.62 });
        }
      }

      // C) Surrounding Fushimi basin low-rise townscape ring (strictly outside campus & Kyokyo Road)
      for (let i = 0; i < 165; i++) {
        const ang = (i / 165) * Math.PI * 2 + (rand() - 0.5) * 0.04;
        const dist = 265 + rand() * 155;
        const tx = Math.cos(ang) * dist - 20;
        const tz = Math.sin(ang) * dist + 25;
        if (tx > -225 && tx < 95 && tz > -135 && tz < 275) continue;
        const bw = 9 + rand() * 13;
        const bd = 9 + rand() * 13;
        const bh = 4.2 + rand() * 8.0;
        townTransforms.push({ x: tx, y: bh * 0.5 - 0.25, z: tz, w: bw, h: bh, d: bd, ry: rand() * Math.PI });
        if (rand() < 0.32) {
          lightBoxes.push({ x: tx, y: 2.0 + rand() * (bh - 2.4), z: tz, w: 0.9, h: 0.75, d: 0.9, warm: rand() < 0.65 });
        }
      }

      addInstancedBoxes(openWorldEnvGroup, fushimiTownMat, townTransforms, false, false);
      if (lightBoxes.length > 0) {
        townLightsInst = addInstancedBoxes(openWorldEnvGroup, townLightsMat, lightBoxes, false, false);
        const warmCol = new THREE.Color(0xffd78c);
        const coolCol = new THREE.Color(0xebf5ff);
        for (let i = 0; i < lightBoxes.length; i++) {
          townLightsInst.setColorAt(i, lightBoxes[i].warm ? warmCol : coolCol);
        }
        if (townLightsInst.instanceColor) townLightsInst.instanceColor.needsUpdate = true;
        townLightsInst.visible = false;
      }

      // Consolidated 2-draw-call exterior corridor fluorescent lamps & radial glow washes (down from 32 draw calls)
      if (corridorLampAllBoxes.length > 0) {
        corridorLampsInst = addInstancedBoxes(openWorldEnvGroup, corridorLampMat, corridorLampAllBoxes, false, false);
      }
      if (corridorGlowAllEntries.length > 0) {
        corridorGlowWashInst = new THREE.InstancedMesh(corridorGlowPlaneGeo, corridorGlowWashMat, corridorGlowAllEntries.length);
        corridorGlowWashInst.castShadow = false;
        corridorGlowWashInst.receiveShadow = false;
        corridorGlowWashInst.visible = false;
        for (let i = 0; i < corridorGlowAllEntries.length; i++) {
          const g = corridorGlowAllEntries[i];
          _lampDummy.position.set(g.x, g.y, g.z);
          _lampDummy.rotation.set(g.rx, 0, 0);
          _lampDummy.scale.set(g.sx, g.sy, 1);
          _lampDummy.updateMatrix();
          corridorGlowWashInst.setMatrixAt(i, _lampDummy.matrix);
          corridorGlowWashInst.setColorAt(i, g.color);
        }
        corridorGlowWashInst.instanceMatrix.needsUpdate = true;
        if (corridorGlowWashInst.instanceColor) corridorGlowWashInst.instanceColor.needsUpdate = true;
        openWorldEnvGroup.add(corridorGlowWashInst);
      }
    }

    // 4) Four-Season Foliage & Atmosphere Controller (zero mesh rebuilds; restores cleanly outside Walk Mode)
    const WALK_SEASON_STYLES = {
      spring: {
        sakura:      [0xf8bfd2, 0xf4a7c2, 0xfce0ea], // Luminous pale sakura blossoms
        deciduous:   [0x7ec05a, 0x92cf6a, 0x69ab49], // Fresh spring light green
        evergreen:   [0x2f5a36, 0x3b6c42, 0x294e30],
        jokoanMaple: [0x7eb856, 0x90c468, 0x6da84c],
        jokoanCam:   [0x2c4e32, 0x3a613e],
        hideDeciduous: false,
        moteSize: 0.52,
        moteOpacity: 0.84,
        skyBlueBoost: 0.0
      },
      summer: {
        sakura:      [0x3c7338, 0x498442, 0x31612e], // Deep lush summer green
        deciduous:   [0x366a32, 0x447d3d, 0x2b5928],
        evergreen:   [0x224829, 0x2d5834, 0x1e3f24],
        jokoanMaple: [0x3d6e35, 0x4c7e42, 0x34612d],
        jokoanCam:   [0x224628, 0x2f5834],
        hideDeciduous: false,
        moteSize: 0.42,
        moteOpacity: 0.68,
        skyBlueBoost: 0.14
      },
      autumn: {
        sakura:      [0xc95d34, 0xdb7a38, 0xb5462a], // Warm russet-amber cherry foliage
        deciduous:   [0xe3a82c, 0xd45b2a, 0xbd3328], // Golden ginkgo & crimson maple
        evergreen:   [0x2a5032, 0x355f3c, 0x24462c],
        jokoanMaple: [0xcf422c, 0xe08a2b, 0xb22824], // Vibrant Kyoto autumn momiji!
        jokoanCam:   [0x28492e, 0x355a39],
        hideDeciduous: false,
        moteSize: 0.54,
        moteOpacity: 0.82,
        skyBlueBoost: 0.0
      },
      winter: {
        sakura:      [0x6b5c4d, 0x6b5c4d, 0x6b5c4d], // Hidden (bare twigs shown)
        deciduous:   [0x6b5c4d, 0x6b5c4d, 0x6b5c4d],
        evergreen:   [0x24442b, 0x2f5337, 0x1e3b24], // Crisp winter evergreen pines/camellias
        jokoanMaple: [0x6b5c4d, 0x6b5c4d, 0x6b5c4d],
        jokoanCam:   [0x23442a, 0x2f5436],
        hideDeciduous: true,
        moteSize: 0.40,
        moteOpacity: 0.66,
        skyBlueBoost: 0.04
      }
    };
    const defaultTreeColors = {
      sakura:    treeLeafPools.sakura.map((m) => m.color.getHex()),
      deciduous: treeLeafPools.deciduous.map((m) => m.color.getHex()),
      evergreen: treeLeafPools.evergreen.map((m) => m.color.getHex()),
      jokoanMaple: [0x566c40, 0x73633e, 0x9f4c39],
      jokoanCam: [0x2c4b32, 0x3b5e3d]
    };
    let activeWalkSeason = 'spring';

    function applyWalkSeasonVisuals(seasonKey) {
      if (!openWorldVisualMode || !seasonKey || !WALK_SEASON_STYLES[seasonKey]) {
        // Restore neutral architectural foliage & crown visibility for PR/Staff/Bousai modes
        treeLeafPools.sakura.forEach((m, i) => m.color.setHex(defaultTreeColors.sakura[i]));
        treeLeafPools.deciduous.forEach((m, i) => m.color.setHex(defaultTreeColors.deciduous[i]));
        treeLeafPools.evergreen.forEach((m, i) => m.color.setHex(defaultTreeColors.evergreen[i]));
        if (jokoanSeasonalMats.mapleGreen) jokoanSeasonalMats.mapleGreen.color.setHex(defaultTreeColors.jokoanMaple[0]);
        if (jokoanSeasonalMats.mapleOlive) jokoanSeasonalMats.mapleOlive.color.setHex(defaultTreeColors.jokoanMaple[1]);
        if (jokoanSeasonalMats.mapleAutumn) jokoanSeasonalMats.mapleAutumn.color.setHex(defaultTreeColors.jokoanMaple[2]);
        if (jokoanSeasonalMats.camelliaDark) jokoanSeasonalMats.camelliaDark.color.setHex(defaultTreeColors.jokoanCam[0]);
        if (jokoanSeasonalMats.camelliaMid) jokoanSeasonalMats.camelliaMid.color.setHex(defaultTreeColors.jokoanCam[1]);
        for (let i = 0; i < deciduousCrownNodes.length; i++) deciduousCrownNodes[i].visible = true;
        for (let i = 0; i < winterBranchNodes.length; i++) winterBranchNodes[i].visible = false;
        updateKyokyoFoliageSeason('default');
        return;
      }

      const st = WALK_SEASON_STYLES[seasonKey];
      treeLeafPools.sakura.forEach((m, i) => m.color.setHex(st.sakura[i % st.sakura.length]));
      treeLeafPools.deciduous.forEach((m, i) => m.color.setHex(st.deciduous[i % st.deciduous.length]));
      treeLeafPools.evergreen.forEach((m, i) => m.color.setHex(st.evergreen[i % st.evergreen.length]));
      if (jokoanSeasonalMats.mapleGreen) jokoanSeasonalMats.mapleGreen.color.setHex(st.jokoanMaple[0]);
      if (jokoanSeasonalMats.mapleOlive) jokoanSeasonalMats.mapleOlive.color.setHex(st.jokoanMaple[1]);
      if (jokoanSeasonalMats.mapleAutumn) jokoanSeasonalMats.mapleAutumn.color.setHex(st.jokoanMaple[2]);
      if (jokoanSeasonalMats.camelliaDark) jokoanSeasonalMats.camelliaDark.color.setHex(st.jokoanCam[0]);
      if (jokoanSeasonalMats.camelliaMid) jokoanSeasonalMats.camelliaMid.color.setHex(st.jokoanCam[1]);

      const showCrowns = !st.hideDeciduous;
      for (let i = 0; i < deciduousCrownNodes.length; i++) deciduousCrownNodes[i].visible = showCrowns;
      for (let i = 0; i < winterBranchNodes.length; i++) winterBranchNodes[i].visible = st.hideDeciduous;
      updateKyokyoFoliageSeason(seasonKey);

      // Update breeze particle palette & size in-place (zero allocations)
      const pal = SEASON_MOTE_PALETTES[seasonKey] || SEASON_MOTE_PALETTES.spring;
      const colAttr = moteGeo.attributes.color;
      const carr = colAttr.array;
      for (let i = 0; i < MOTE_COUNT; i++) {
        tmpMoteCol.setHex(pal[i % pal.length]);
        carr[i * 3] = tmpMoteCol.r;
        carr[i * 3 + 1] = tmpMoteCol.g;
        carr[i * 3 + 2] = tmpMoteCol.b;
      }
      colAttr.needsUpdate = true;
      moteMat.size = st.moteSize;
      moteMat.opacity = st.moteOpacity;
    }

    function setWalkSeason(seasonKey) {
      if (!WALK_SEASON_STYLES[seasonKey]) return;
      activeWalkSeason = seasonKey;
      if (openWorldVisualMode) {
        applyWalkSeasonVisuals(activeWalkSeason);
        applyTimeLighting(currentTimeMin);
        wakeWalkRender();
      }
    }

    function applyOpenWorldMaterialBoost(active) {
      const targetRoots = [staticGroup, kyokyoRoadGroup];
      for (let f = 1; f <= 4; f++) {
        if (floorLayers[f]) {
          targetRoots.push(floorLayers[f].shell, floorLayers[f].interior);
        }
        if (roofLayers[f]) {
          targetRoots.push(roofLayers[f]);
        }
      }
      // Exclude seasonal & instanced-color foliage mats from generic boost so seasonal palettes stay exact
      const seasonalMatSet = new Set([
        ...treeLeafPools.sakura,
        ...treeLeafPools.deciduous,
        ...treeLeafPools.evergreen,
        jokoanSeasonalMats.mapleGreen,
        jokoanSeasonalMats.mapleOlive,
        jokoanSeasonalMats.mapleAutumn,
        jokoanSeasonalMats.camelliaDark,
        jokoanSeasonalMats.camelliaMid,
        kyokyoTrunkMat,
        kyokyoFoliageMat
      ].filter(Boolean));

      const processed = new Set();
      targetRoots.forEach((rootObj) => {
        if (!rootObj) return;
        rootObj.traverse((obj) => {
          if (!obj.isMesh || !obj.material) return;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((mat) => {
            if (!mat || !mat.color || processed.has(mat) || seasonalMatSet.has(mat)) return;
            processed.add(mat);
            if (!origMatVisuals.has(mat)) {
              origMatVisuals.set(mat, { colorHex: mat.color.getHex() });
            }
            const orig = origMatVisuals.get(mat);
            if (active) {
              mat.color.setHex(orig.colorHex);
              mat.color.getHSL(tmpHsl);
              // Gentle anime background palette lift: crisp fresh saturation & luminous daylight bounce
              const nextS = tmpHsl.s > 0.04 ? Math.min(0.90, tmpHsl.s + 0.13) : tmpHsl.s;
              const nextL = Math.min(0.94, tmpHsl.l + 0.025);
              mat.color.setHSL(tmpHsl.h, nextS, nextL);
            } else {
              mat.color.setHex(orig.colorHex);
            }
          });
        });
      });
    }

    function setOpenWorldVisualMode(active) {
      const next = !!active;
      if (openWorldVisualMode === next) return;
      openWorldVisualMode = next;
      openWorldEnvGroup.visible = next;
      // Auto-show Kyokyo Road in Campus Walk Mode, and restore user's aerial toggle state cleanly on exit
      kyokyoRoadGroup.visible = next ? true : showKyokyoRoad;
      applyOpenWorldMaterialBoost(next);
      applyWalkSeasonVisuals(next ? activeWalkSeason : null);
      if (!next) {
        // Reset swaying tree canopies & corridor fluorescent glow washes cleanly outside Walk Mode
        for (let i = 0; i < swayingFoliage.length; i++) {
          swayingFoliage[i].node.rotation.set(0, 0, 0);
        }
        corridorLampMat.color.copy(corridorLampDayCol);
        corridorGlowWashMat.opacity = 0.0;
        if (corridorGlowWashInst) corridorGlowWashInst.visible = false;
        if (townLightsInst) townLightsInst.visible = false;
        skyUniforms.uBandGlowStrength.value = 0.0;
        skyUniforms.uTwilightMode.value = 0.0;
      }
      applyTimeLighting(currentTimeMin);
      if (!externalCameraActive) markShadowDirty();
      else wakeWalkRender();
    }

    let currentDateParts = getTodayJstParts();
    let currentSunTimes = getCampusSunTimes(currentDateParts);
    let currentTimeMin = 660; // Default 11:00 JST
    let targetTimeMin = 660;
    let currentDomeGlow = 0.0;
    let lastShadowEnabled = true;
    const tmpColA = new THREE.Color();
    const tmpColB = new THREE.Color();
    const lastSunOffset = new THREE.Vector3();

    function applyTimeLighting(minVal) {
      const m = Math.max(SOLAR_MIN_START, Math.min(SOLAR_MIN_END, minVal));
      const sunPos = getCampusSunPosition(currentDateParts, m);
      const altDeg = sunPos.altitudeDeg;
      const isEveningHalf = m >= currentSunTimes.solarNoonMin;

      // Interpolate atmospheric palette by true solar altitude (vibrant anime palette in Campus Walk Mode)
      const activePresets = openWorldVisualMode ? OPENWORLD_ALTITUDE_PRESETS : ALTITUDE_PRESETS;
      let a = activePresets[0];
      let b = activePresets[activePresets.length - 1];
      let u = 0;
      for (let i = 0; i < activePresets.length - 1; i++) {
        if (altDeg <= activePresets[i + 1].altDeg || i === activePresets.length - 2) {
          a = activePresets[i];
          b = activePresets[i + 1];
          u = Math.max(0, Math.min(1, (altDeg - a.altDeg) / Math.max(0.001, b.altDeg - a.altDeg)));
          break;
        }
      }
      const s = u * u * (3 - 2 * u);

      skyUniforms.uZenith.value.lerpColors(a.zenith, b.zenith, s);
      skyUniforms.uMid.value.lerpColors(a.mid, b.mid, s);
      skyUniforms.uHorizon.value.lerpColors(a.horizon, b.horizon, s);
      skyUniforms.uSunGlowColor.value.lerpColors(a.sunGlowColor, b.sunGlowColor, s);
      skyUniforms.uSunGlowStrength.value = THREE.MathUtils.lerp(a.sunGlowStrength, b.sunGlowStrength, s);

      // 3-tier Magic Hour directional low-horizon glow band (Campus Walk only; 0 in PR/Staff/Bousai)
      if (openWorldVisualMode && a.bandGlowColor && b.bandGlowColor) {
        skyUniforms.uBandGlowColor.value.lerpColors(a.bandGlowColor, b.bandGlowColor, s);
        skyUniforms.uBandAccentColor.value.lerpColors(a.bandAccentColor, b.bandAccentColor, s);
        skyUniforms.uBandGlowStrength.value = THREE.MathUtils.lerp(a.bandGlowStrength || 0, b.bandGlowStrength || 0, s);
        skyUniforms.uTwilightMode.value = THREE.MathUtils.lerp(a.twilightMode || 0, b.twilightMode || 0, s);
      } else {
        skyUniforms.uBandGlowStrength.value = 0.0;
        skyUniforms.uTwilightMode.value = 0.0;
      }

      // Summer vibrant deep-azure sky boost in Campus Walk Mode when sun is high
      if (openWorldVisualMode && altDeg > 14 && activeWalkSeason === 'summer') {
        const summerF = Math.min(1, (altDeg - 14) / 26);
        skyUniforms.uZenith.value.lerp(tmpColA.setHex(0x0b5ed7), summerF * 0.38);
        skyUniforms.uMid.value.lerp(tmpColA.setHex(0x3ea2ff), summerF * 0.25);
      }

      tmpColA.lerpColors(a.fog, b.fog, s);
      scene.background.copy(tmpColA);
      scene.fog.color.copy(tmpColA);

      // Update DirectionalLight & Sky Sun direction from SunCalc with 15° True North alignment
      applySunCalcVector(sunPos, sunLight.position, skyUniforms.uSunDir.value, sunLight.target.position);
      const sxzLen = Math.hypot(skyUniforms.uSunDir.value.x, skyUniforms.uSunDir.value.z) || 1;
      skyUniforms.uSunXZ.value.set(skyUniforms.uSunDir.value.x / sxzLen, skyUniforms.uSunDir.value.z / sxzLen);
      lastSunOffset.subVectors(sunLight.position, sunLight.target.position);
      sunLight.color.lerpColors(a.sunColor, b.sunColor, s);
      sunLight.intensity = THREE.MathUtils.lerp(a.sunInt, b.sunInt, s);

      // Sync lightweight 1-quad Additive sun halo sprite, Kyoto distant silhouettes & single-mesh townscape window lights
      if (openWorldVisualMode) {
        const sunVis = altDeg > 0.6;
        openWorldSunSprite.visible = sunVis;
        if (sunVis) {
          openWorldSunSprite.position.copy(skyUniforms.uSunDir.value).multiplyScalar(430);
          openWorldSunSpriteMat.color.copy(skyUniforms.uSunGlowColor.value);
          const lowFade = Math.min(1, (altDeg - 0.6) / 6.0);
          const baseOp = altDeg < 14 ? 0.38 : 0.32;
          openWorldSunSpriteMat.opacity = baseOp * lowFade;
          const haloSz = altDeg < 14 ? 165 : 140;
          openWorldSunSprite.scale.set(haloSz, haloSz, 1);
        }

        // Sync Kyoto Nishiyama/Tennozan mountain silhouette colors & midground apartment darkness
        horizonUniforms.uHazeColor.value.copy(skyUniforms.uHorizon.value);
        if (altDeg < -3.5) {
          horizonUniforms.uFarColor.value.setHex(0x131a26);
          horizonUniforms.uMidColor.value.setHex(0x0f1520);
          horizonUniforms.uHazeScale.value = 0.16;
          horizonUniforms.uBacklitStrength.value = 0.12;
          fushimiTownMat.color.setHex(0x141b26);
        } else if (altDeg < 9.5) {
          // Photographic Magic Hour: dark charcoal-navy (#1a2230) West silhouette cleanly slicing the orange glow band
          const gT = Math.max(0, Math.min(1, (altDeg + 2.5) / 12.0));
          const easeT = gT * gT * (3 - 2 * gT);
          horizonUniforms.uFarColor.value.setHex(0x1a2230).lerp(tmpColA.setHex(0x637fa8), easeT);
          horizonUniforms.uMidColor.value.setHex(0x141b27).lerp(tmpColA.setHex(0x4b658e), easeT);
          horizonUniforms.uHazeScale.value = 0.14 + easeT * 0.86;
          horizonUniforms.uBacklitStrength.value = 0.24;
          fushimiTownMat.color.setHex(0x171e29).lerp(tmpColA.setHex(0x8a9eb5), easeT);
        } else {
          // Crisp daytime atmospheric blue-gray Kyoto mountain layers
          horizonUniforms.uFarColor.value.setHex(0x6f8fbf);
          horizonUniforms.uMidColor.value.setHex(0x5571a2);
          horizonUniforms.uHazeScale.value = 1.0;
          horizonUniforms.uBacklitStrength.value = 0.22;
          fushimiTownMat.color.setHex(0x98adc4);
        }

        // Single opaque MeshBasicMaterial InstancedMesh toggle for distant apartment & street lights (only updated on time change)
        const townLightAlpha = isEveningHalf
          ? Math.max(0, Math.min(1, (5.5 - altDeg) / 6.5))
          : Math.max(0, Math.min(0.65, (1.0 - altDeg) / 5.0));
        const showTownLights = townLightAlpha > 0.04;
        if (townLightsInst) {
          townLightsInst.visible = showTownLights;
          if (showTownLights) {
            townLightsMat.color.setScalar(0.35 + 0.65 * townLightAlpha);
          }
        }
      }

      // Shadows strictly OFF in Walk Mode; in PR/Staff/Bousai Mode disabled below horizon and updated ONLY on sun move
      const castSunShadow = !externalCameraActive && (altDeg > 0.2);
      if (castSunShadow !== lastShadowEnabled) {
        lastShadowEnabled = castSunShadow;
        sunLight.castShadow = castSunShadow;
      }
      if (!externalCameraActive && renderer.shadowMap.enabled) {
        markShadowDirty();
      }

      // Strictly 2 lights total: fold ambient & fill brightness cleanly into the single HemisphereLight
      const ambInt = THREE.MathUtils.lerp(a.ambientInt, b.ambientInt, s);
      const fillInt = THREE.MathUtils.lerp(a.fillInt, b.fillInt, s);
      const hemiInt = THREE.MathUtils.lerp(a.hemiInt, b.hemiInt, s);
      hemiLight.color.lerpColors(a.hemiSky, b.hemiSky, s);
      tmpColB.lerpColors(a.ambientColor, b.ambientColor, s);
      hemiLight.groundColor.lerpColors(a.hemiGround, b.hemiGround, s).lerp(tmpColB, 0.35);
      hemiLight.intensity = hemiInt + ambInt * 0.72 + fillInt * 0.35;
      renderer.toneMappingExposure = THREE.MathUtils.lerp(a.exposure, b.exposure, s);

      // Observatory Dome, single-mesh classroom windows & batched corridor fluorescent tubes (updated ONLY on time change)
      const rawDomeGlow = THREE.MathUtils.lerp(a.domeGlow, b.domeGlow, s);
      const rawWinGlow = THREE.MathUtils.lerp(a.windowGlow, b.windowGlow, s);
      const rawLampGlow = THREE.MathUtils.lerp(a.lampGlow || 0, b.lampGlow || 0, s);
      currentDomeGlow = isEveningHalf ? rawDomeGlow : (altDeg < -1.0 ? rawDomeGlow * 0.7 : 0.0);
      const winGlow = isEveningHalf ? rawWinGlow : (altDeg < 0.0 ? rawWinGlow * 0.45 : 0.0);
      const lampGlow = openWorldVisualMode
        ? (isEveningHalf ? rawLampGlow : (altDeg < -0.5 ? rawLampGlow * 0.55 : 0.0))
        : 0.0;

      const glowVisible = currentDomeGlow > 0.02;
      if (domeCap && domeCap.material) {
        domeCap.material.emissiveIntensity = currentDomeGlow * 1.85;
      }
      observatoryHalo.visible = glowVisible;
      observatoryRing.visible = glowVisible;
      observatoryHaloMat.opacity = currentDomeGlow * 0.96;
      observatoryRingMat.opacity = currentDomeGlow * 0.72;

      // Single-mesh MeshBasicMaterial campus classroom window glow (ZERO loops, updated ONLY on time change)
      lastWinGlowActive = winGlow > 0.04;
      if (campusWinGlowInst) {
        campusWinGlowInst.visible = campusWinGlowAllowed && lastWinGlowActive;
        if (lastWinGlowActive) {
          campusWinGlowMat.color.copy(campusWinGlowDimCol).lerp(campusWinGlowBrightCol, Math.min(1, winGlow));
        }
      }

      // Batched exterior corridor fluorescent tubes + soft soffit/floor glow washes (2 MeshBasicMaterial InstancedMeshes)
      corridorLampMat.color.copy(corridorLampDayCol).lerp(corridorLampLitCol, Math.min(1, lampGlow * 1.4));
      corridorGlowWashMat.opacity = lampGlow * 0.62;
      const showLampWash = lampGlow > 0.02;
      if (corridorGlowWashInst) corridorGlowWashInst.visible = showLampWash;

      if (onTimeChange) {
        onTimeChange({
          minutes: m,
          dateParts: currentDateParts,
          sunTimes: currentSunTimes,
          sunPos
        });
      }
    }

    function setTimeMinutes(minVal, immediate = false) {
      targetTimeMin = Math.max(SOLAR_MIN_START, Math.min(SOLAR_MIN_END, minVal));
      if (immediate) {
        currentTimeMin = targetTimeMin;
        applyTimeLighting(currentTimeMin);
      }
      if (externalCameraActive) wakeWalkRender();
    }

    function setDateParts(nextDateParts, immediate = true) {
      if (!nextDateParts) return;
      currentDateParts = {
        year: Number(nextDateParts.year),
        month: Number(nextDateParts.month),
        day: Number(nextDateParts.day)
      };
      currentSunTimes = getCampusSunTimes(currentDateParts);
      if (immediate) {
        applyTimeLighting(currentTimeMin);
      }
      if (externalCameraActive) wakeWalkRender();
    }

    // Fixed high-visibility daylight for ?mode=bousai (Vernal Equinox 12:00 JST — unaffected by season)
    function setBousaiFixedLighting() {
      currentDateParts = { year: currentDateParts.year, month: 3, day: 20 };
      currentSunTimes = getCampusSunTimes(currentDateParts);
      currentTimeMin = 720;
      targetTimeMin = 720;
      applyTimeLighting(720);
    }

    // Backwards-compatible helper (Staff Mode now uses real Today SunCalc lighting & date/time picker)
    function setStaffDaylightMode() {
      currentDateParts = getTodayJstParts();
      currentSunTimes = getCampusSunTimes(currentDateParts);
      currentTimeMin = 720;
      targetTimeMin = 720;
      applyTimeLighting(720);
    }

    // =========================================================================
    // 11C. AED MAP MODE (?mode=aed — 2 AED locations: 本館1F 事務室 & 体育館入口左外壁)
    // =========================================================================
    const bousaiGroup = new THREE.Group();
    bousaiGroup.name = 'BousaiLayer';
    bousaiGroup.visible = false;
    scene.add(bousaiGroup);

    const bousaiItemObjects = [];
    const bousaiAedEntries = [];
    const bousaiAedHitMeshes = [];
    let bousaiAedClickCallback = null;
    let currentBousaiFloor = 'all';

    // Subtle translucent horizontal elevation plane shown when filtering Bousai by 1F-4F
    const bousaiFloorPlaneGroup = new THREE.Group();
    bousaiFloorPlaneGroup.visible = false;
    const floorPlaneW = 124;
    const floorPlaneD = 58;
    const bousaiFloorFill = new THREE.Mesh(
      new THREE.PlaneGeometry(floorPlaneW, floorPlaneD),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    bousaiFloorFill.rotation.x = -Math.PI / 2;
    bousaiFloorFill.position.set(8, 0, -2);
    const bousaiFloorEdge = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(floorPlaneW, floorPlaneD)),
      new THREE.LineBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.55 })
    );
    bousaiFloorEdge.rotation.x = -Math.PI / 2;
    bousaiFloorEdge.position.set(8, 0.02, -2);
    bousaiFloorPlaneGroup.add(bousaiFloorFill, bousaiFloorEdge);
    bousaiGroup.add(bousaiFloorPlaneGroup);

    function clearBousaiItems() {
      bousaiItemObjects.forEach((grp) => {
        bousaiGroup.remove(grp);
        grp.traverse((ch) => {
          if (ch.geometry) ch.geometry.dispose();
          if (ch.material) {
            if (Array.isArray(ch.material)) ch.material.forEach((m) => m.dispose());
            else ch.material.dispose();
          }
        });
      });
      bousaiItemObjects.length = 0;
      bousaiAedEntries.length = 0;
      bousaiAedHitMeshes.length = 0;
    }

    function buildBousaiAed3D(aedList, onSelectAed) {
      clearBousaiItems();
      bousaiAedClickCallback = typeof onSelectAed === 'function' ? onSelectAed : null;
      if (!Array.isArray(aedList)) return;

      const hitProxyMat = new THREE.MeshBasicMaterial({ visible: false });

      aedList.forEach((aed) => {
        const px = Number(aed.position?.x || 0);
        const py = Math.max(0.8, Number(aed.position?.y || 1.4));
        const pz = Number(aed.position?.z || 0);

        const grp = new THREE.Group();
        grp.userData = { bousaiType: 'aed', bousaiId: aed.id, aedFloor: Number(aed.floor || 1) };

        // 1) Ground anchor ring at y=0.14 so exact horizontal footprint is unmistakable
        const groundRingMat = new THREE.MeshBasicMaterial({
          color: 0xf97316,
          transparent: true,
          opacity: 0.85,
          side: THREE.DoubleSide,
          depthWrite: false
        });
        const groundRing = new THREE.Mesh(new THREE.RingGeometry(0.65, 1.05, 24), groundRingMat);
        groundRing.rotation.x = -Math.PI / 2;
        groundRing.position.set(px, 0.14, pz);
        groundRing.userData.pulseRing = true;
        grp.add(groundRing);

        // 2) Thin vertical guide pole from ground (0.12m) up to installation height (py)
        const poleH = Math.max(0.4, py - 0.12);
        const poleMat = new THREE.MeshBasicMaterial({
          color: 0xf97316,
          transparent: true,
          opacity: 0.92
        });
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, poleH, 8), poleMat);
        pole.position.set(px, 0.12 + poleH * 0.5, pz);
        grp.add(pole);

        // 3) Elevated 3D AED pin head at exact installation height (px, py, pz)
        const headGroup = new THREE.Group();
        headGroup.position.set(px, py, pz);

        const beaconMat = new THREE.MeshStandardMaterial({
          color: 0xef4444,
          emissive: 0xdc2626,
          emissiveIntensity: 0.72,
          roughness: 0.25,
          metalness: 0.1,
          transparent: true,
          opacity: 1.0
        });
        const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), beaconMat);
        beacon.userData.pulseOrb = true;
        headGroup.add(beacon);

        // Crisp white equatorial halo ring around the 3D AED marker
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide
        });
        const halo = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.11, 8, 24), haloMat);
        halo.rotation.x = Math.PI / 2;
        headGroup.add(halo);

        // Invisible click hitbox for effortless 3D raycast selection
        const hitMesh = new THREE.Mesh(new THREE.SphereGeometry(2.15, 10, 8), hitProxyMat);
        hitMesh.userData.aedId = aed.id;
        headGroup.add(hitMesh);
        bousaiAedHitMeshes.push(hitMesh);

        grp.add(headGroup);
        bousaiGroup.add(grp);
        bousaiItemObjects.push(grp);
        bousaiAedEntries.push({
          aed,
          grp,
          headGroup,
          poleMat,
          beaconMat,
          haloMat,
          groundRingMat
        });
      });

      setBousaiFloor(currentBousaiFloor);
    }

    function setBousaiFloor(floorKey = 'all') {
      currentBousaiFloor = floorKey === 'all' ? 'all' : Number(floorKey);
      const isAll = currentBousaiFloor === 'all';

      if (isAll) {
        bousaiFloorPlaneGroup.visible = false;
      } else {
        bousaiFloorPlaneGroup.position.y = (currentBousaiFloor - 1) * FLOOR_H + 0.16;
        bousaiFloorPlaneGroup.visible = true;
      }

      bousaiAedEntries.forEach((entry) => {
        const match = isAll || Number(entry.aed.floor) === currentBousaiFloor;
        const scale = isAll ? 1.0 : (match ? 1.36 : 0.72);
        entry.headGroup.scale.setScalar(scale);
        entry.beaconMat.opacity = match ? 1.0 : 0.24;
        entry.beaconMat.emissiveIntensity = match ? (isAll ? 0.72 : 1.05) : 0.18;
        entry.haloMat.opacity = match ? 0.92 : 0.18;
        entry.poleMat.opacity = match ? 0.92 : 0.22;
        entry.groundRingMat.opacity = match ? 0.85 : 0.18;
      });
    }

    function focusAedItem(aed) {
      if (!aed || !aed.position) return;
      const { x, y, z } = aed.position;
      const off = Array.isArray(aed.camOffset) ? aed.camOffset : [-16, 18, 26];
      animateCameraTo([x, y, z], [x + off[0], y + off[1], z + off[2]], 640);
    }

    function setBousaiVisible(on) {
      bousaiGroup.visible = !!on;
    }

    function setBousaiFilter(filterKey = 'all') {
      bousaiItemObjects.forEach((grp) => {
        grp.visible = filterKey === 'all' || grp.userData.bousaiType === filterKey;
      });
    }

    // =========================================================================
    // 12. ARCHITECTURAL LEADER-LINE LABELS & INTERACTIVE OVERLAY PINS
    // =========================================================================
    let activeLabelItems = [];
    let overlayPinItems = [];
    let activePinId = null;
    let labelsDirty = true;
    let lastCamKey = '';
    let lastCompassDeg = '';
    let cachedViewW = initW;
    let cachedViewH = initH;

    function setOverlayPins(pins, onPinClick) {
      if (!pinsLayer) return;
      pinsLayer.innerHTML = '';
      overlayPinItems = [];
      (pins || []).forEach((pin) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const stateCls = `${pin.id === activePinId ? ' is-active' : ''}${pin.dimmed ? ' pin-dimmed' : ''}${pin.emphasis ? ' pin-emphasis' : ''}`;
        btn.className = `map-pin pin-${pin.variant || 'spot'}${stateCls}`;
        btn.dataset.pinId = pin.id;
        btn.setAttribute('aria-label', pin.title || '');
        if (pin.accentColor) btn.style.setProperty('--pin-accent', pin.accentColor);
        btn.innerHTML = `
          <span class="map-pin-badge">
            <span class="map-pin-icon">${pin.iconHtml || ''}</span>
            <span class="map-pin-text">${pin.shortTitle || pin.title || ''}</span>
          </span>
          <span class="map-pin-stem"></span>
          <span class="map-pin-anchor"></span>
        `;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (onPinClick) onPinClick(pin);
        });
        pinsLayer.appendChild(btn);
        overlayPinItems.push({
          el: btn,
          pos: new THREE.Vector3(pin.pos[0], pin.pos[1], pin.pos[2]),
          id: pin.id,
          lastVis: true,
          lastX: -9999,
          lastY: -9999
        });
      });
      labelsDirty = true;
    }

    function setActivePinId(id) {
      activePinId = id;
      overlayPinItems.forEach((item) => {
        item.el.classList.toggle('is-active', item.id === activePinId);
      });
    }

    function rebuildLabels() {
      if (!labelsLayer) return;
      labelsLayer.innerHTML = '';
      activeLabelItems = [];

      if (showLabels) {
        if (currentFloor === 'all') {
          BUILDING_LABELS.forEach((b) => {
            const el = document.createElement('button');
            el.className = 'label-arch';
            el.type = 'button';
            el.innerHTML = `
              <span class="arch-text">${b.name}</span>
              <span class="arch-stem"></span>
              <span class="arch-dot"></span>
            `;
            el.addEventListener('click', (e) => {
              e.stopPropagation();
              animateCameraTo(b.target, b.cam);
            });
            labelsLayer.appendChild(el);
            activeLabelItems.push({ el, pos: b.pos, type: 'bldg', anchorTop: true, id: b.id, priority: 1, lastVis: true, lastX: -9999, lastY: -9999 });
          });

          if (showKyokyoRoad) {
            const el = document.createElement('button');
            el.className = 'label-arch';
            el.type = 'button';
            el.innerHTML = `
              <span class="arch-text">京教ロード</span>
              <span class="arch-stem"></span>
              <span class="arch-dot"></span>
            `;
            el.addEventListener('click', (e) => {
              e.stopPropagation();
              animateCameraTo([-30.4, 2, 160], [-110, 74, 275]);
            });
            labelsLayer.appendChild(el);
            activeLabelItems.push({ el, pos: new THREE.Vector3(-30.4, 6.0, 160), type: 'bldg', anchorTop: true, id: 'bldg-kyokyo-road', priority: 1, lastVis: true, lastX: -9999, lastY: -9999 });
          }

          if (selectedRoomId) {
            const r = ROOM_DATA.find((item) => item.id === selectedRoomId);
            if (r && r.floor === 'all') {
              const el = document.createElement('div');
              el.className = 'label-room highlighted';
              el.textContent = r.name;
              labelsLayer.appendChild(el);
              const pos = getRoomCenter(r);
              pos.y += 2.6;
              activeLabelItems.push({ el, pos, type: 'room', id: r.id, highlighted: true, priority: 3, lastVis: true, lastX: -9999, lastY: -9999 });
            }
          }
        } else {
          const fNum = Number(currentFloor);
          ROOM_DATA.filter((r) => r.floor === fNum).forEach((r) => {
            const isHL = r.id === selectedRoomId;
            const el = document.createElement('button');
            el.type = 'button';
            el.className = 'label-room' + (r.minor && !isHL ? ' compact' : '') + (isHL ? ' highlighted' : '');
            el.textContent = isHL ? r.name : (r.shortName || r.name);
            el.title = r.name;
            el.addEventListener('click', (e) => {
              e.stopPropagation();
              selectRoom(r.id, true);
            });
            labelsLayer.appendChild(el);
            const pos = getRoomCenter(r);
            pos.y += isHL ? 1.5 : 0.7;
            activeLabelItems.push({
              el,
              pos,
              type: 'room',
              id: r.id,
              minor: !!r.minor,
              highlighted: isHL,
              priority: isHL ? 3 : (r.minor ? 0 : 2),
              lastVis: true,
              lastX: -9999,
              lastY: -9999
            });
          });
        }

        if (activeRoute) {
          const sp = activeRoute.points[0];
          const gp = activeRoute.points[activeRoute.points.length - 1];
          const elS = document.createElement('div');
          elS.className = 'pin-start';
          elS.textContent = `出発: ${activeRoute.startRoom.name}`;
          labelsLayer.appendChild(elS);
          activeLabelItems.push({ el: elS, pos: new THREE.Vector3(sp.x, sp.y + 2.2, sp.z), anchorTop: true, highlighted: true, priority: 4, lastVis: true, lastX: -9999, lastY: -9999 });

          const elG = document.createElement('div');
          elG.className = 'pin-goal';
          elG.textContent = `到着: ${activeRoute.endRoom.name}`;
          labelsLayer.appendChild(elG);
          activeLabelItems.push({ el: elG, pos: new THREE.Vector3(gp.x, gp.y + 2.5, gp.z), anchorTop: true, highlighted: true, priority: 5, lastVis: true, lastX: -9999, lastY: -9999 });
        }
      }

      if (measurePoints.length > 0) {
        measurePoints.forEach((pt, idx) => {
          const elP = document.createElement('div');
          elP.className = 'label-measure-pt';
          elP.textContent = String.fromCharCode(65 + (idx % 26));
          labelsLayer.appendChild(elP);
          activeLabelItems.push({ el: elP, pos: new THREE.Vector3(pt.x, pt.y + 1.2, pt.z), highlighted: true, priority: 7, lastVis: true, lastX: -9999, lastY: -9999 });

          if (idx > 0) {
            const prev = measurePoints[idx - 1];
            const segDist = prev.distanceTo(pt);
            const mid = new THREE.Vector3().addVectors(prev, pt).multiplyScalar(0.5);
            mid.y += 1.4;
            const elD = document.createElement('div');
            elD.className = 'label-measure';
            elD.textContent = `${segDist.toFixed(1)} m`;
            labelsLayer.appendChild(elD);
            activeLabelItems.push({ el: elD, pos: mid, highlighted: true, priority: 8, lastVis: true, lastX: -9999, lastY: -9999 });
          }
        });
      }

      // Measure label dimensions once (outside 60fps loop to prevent layout thrashing)
      for (let i = 0; i < activeLabelItems.length; i++) {
        const it = activeLabelItems[i];
        it.bw = Math.max(36, it.el.offsetWidth || 64);
        it.bh = Math.max(18, it.el.offsetHeight || 22);
      }
      labelsDirty = true;
    }

    const tempVec = new THREE.Vector3();
    const projectedScratch = [];
    const placedScratch = [];

    function updateLabelsProjection() {
      const w = cachedViewW;
      const h = cachedViewH;
      const cp = camera.position;
      const ct = controls.target;
      const camKey = `${cp.x.toFixed(2)},${cp.y.toFixed(2)},${cp.z.toFixed(2)}|${ct.x.toFixed(2)},${ct.y.toFixed(2)},${ct.z.toFixed(2)}|${w}x${h}`;

      // Skip all projection & DOM writes when camera is stationary and no labels/pins changed
      if (!labelsDirty && camKey === lastCamKey) return;
      lastCamKey = camKey;
      labelsDirty = false;

      const camDist = cp.distanceTo(ct);

      // 1) Project architectural & room labels (GPU translate3d, diff-checked, zero layout reads)
      if (activeLabelItems.length > 0) {
        projectedScratch.length = 0;
        for (let i = 0; i < activeLabelItems.length; i++) {
          const item = activeLabelItems[i];
          tempVec.copy(item.pos).project(camera);
          const inFront = tempVec.z >= -1 && tempVec.z <= 1;
          const x = (tempVec.x * 0.5 + 0.5) * w;
          const y = (-tempVec.y * 0.5 + 0.5) * h;
          const hideMinor = item.minor && !item.highlighted && camDist > 110;
          const inBounds = x > -70 && x < w + 70 && y > -50 && y < h + 50;
          if (inFront && inBounds && !hideMinor) {
            projectedScratch.push({ item, x, y });
          } else if (item.lastVis) {
            item.el.style.display = 'none';
            item.lastVis = false;
          }
        }
        projectedScratch.sort((a, b) => (b.item.priority || 0) - (a.item.priority || 0));
        placedScratch.length = 0;
        for (let i = 0; i < projectedScratch.length; i++) {
          const p = projectedScratch[i];
          const item = p.item;
          const el = item.el;
          if (!item.lastVis) {
            el.style.display = '';
            item.lastVis = true;
          }
          const bw = item.bw || 64;
          const bh = item.bh || 22;
          let px = p.x;
          let py = p.y;
          if (!item.highlighted && item.type === 'room') {
            for (let attempt = 0; attempt < 3; attempt++) {
              let hit = false;
              for (let k = 0; k < placedScratch.length; k++) {
                const r = placedScratch[k];
                if (Math.abs(px - r.x) < (bw + r.w) * 0.48 && Math.abs(py - r.y) < (bh + r.h) * 0.54) {
                  hit = true;
                  break;
                }
              }
              if (!hit) break;
              py += (attempt % 2 === 0 ? -1 : 1) * (bh + 4) * (Math.floor(attempt / 2) + 1);
            }
          }
          if (Math.abs(px - item.lastX) >= 0.5 || Math.abs(py - item.lastY) >= 0.5) {
            const yShift = item.anchorTop ? '-100%' : '-50%';
            el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, ${yShift})`;
            item.lastX = px;
            item.lastY = py;
          }
          placedScratch.push({ x: px, y: py, w: bw, h: bh });
        }
      }

      // 2) Project interactive spot / bousai pins (diff-checked, skip off-screen mutations)
      if (overlayPinItems.length > 0) {
        for (let i = 0; i < overlayPinItems.length; i++) {
          const pin = overlayPinItems[i];
          tempVec.copy(pin.pos).project(camera);
          const inFront = tempVec.z >= -1 && tempVec.z <= 1;
          const x = (tempVec.x * 0.5 + 0.5) * w;
          const y = (-tempVec.y * 0.5 + 0.5) * h;
          const inBounds = x > -80 && x < w + 80 && y > -80 && y < h + 80;
          if (inFront && inBounds) {
            if (!pin.lastVis) {
              pin.el.style.display = '';
              pin.lastVis = true;
            }
            if (Math.abs(x - pin.lastX) >= 0.5 || Math.abs(y - pin.lastY) >= 0.5) {
              pin.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
              pin.lastX = x;
              pin.lastY = y;
            }
          } else if (pin.lastVis) {
            pin.el.style.display = 'none';
            pin.lastVis = false;
          }
        }
      }

      // 3) Update compass only when camera actually rotated (True North = -15° CCW from scene -Z)
      if (compassDial) {
        const azimDeg = (Math.atan2(cp.x - ct.x, cp.z - ct.z) * 180 / Math.PI - TRUE_NORTH_OFFSET_DEG).toFixed(1);
        if (azimDeg !== lastCompassDeg) {
          lastCompassDeg = azimDeg;
          compassDial.style.transform = `rotate(${azimDeg}deg)`;
        }
      }
    }

    // =========================================================================
    // 13. DISTANCE MEASUREMENT ENGINE & RAYCASTING (1:1 TRUE METERS)
    // =========================================================================
    let measureActive = false;
    let showGroundGrid = true;
    const measurePoints = [];
    const measureGroup = new THREE.Group();
    measureGroup.name = 'MeasureOverlay';
    scene.add(measureGroup);

    const measurePanelEl = document.getElementById('measure-panel');
    const measureReadoutEl = document.getElementById('measure-readout');

    function rebuildMeasureVisuals() {
      while (measureGroup.children.length > 0) {
        const c = measureGroup.children.pop();
        if (c.geometry) c.geometry.dispose();
        if (c.material) c.material.dispose();
      }

      const pinMat = new THREE.MeshStandardMaterial({ color: 0xea580c, emissive: 0x9a3412, roughness: 0.3 });
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
      const tubeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xc2410c, roughness: 0.35 });

      let totalDist = 0;
      measurePoints.forEach((pt, idx) => {
        const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12), pinMat);
        sphere.position.set(pt.x, pt.y + 0.55, pt.z);
        measureGroup.add(sphere);

        const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.3, 20), ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(pt.x, pt.y + 0.14, pt.z);
        measureGroup.add(ring);

        if (idx > 0) {
          const prev = measurePoints[idx - 1];
          const segDist = prev.distanceTo(pt);
          totalDist += segDist;
          const pA = new THREE.Vector3(prev.x, prev.y + 0.35, prev.z);
          const pB = new THREE.Vector3(pt.x, pt.y + 0.35, pt.z);
          const curve = new THREE.LineCurve3(pA, pB);
          const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 1, 0.28, 8, false), tubeMat);
          measureGroup.add(tube);
        }
      });

      if (measurePoints.length === 0) {
        if (measureReadoutEl) measureReadoutEl.innerHTML = '2点をクリックして距離を測定';
      } else if (measurePoints.length === 1) {
        if (measureReadoutEl) measureReadoutEl.innerHTML = '始点 A を設定しました → 次の点をクリック';
      } else {
        const last = measurePoints[measurePoints.length - 1];
        const prev = measurePoints[measurePoints.length - 2];
        const dx = Math.abs(last.x - prev.x);
        const dz = Math.abs(last.z - prev.z);
        const seg = prev.distanceTo(last);
        if (measurePoints.length === 2) {
          if (measureReadoutEl) measureReadoutEl.innerHTML = `${seg.toFixed(1)} m <span class="sub">（東西 ${dx.toFixed(1)}m × 南北 ${dz.toFixed(1)}m）</span>`;
        } else {
          if (measureReadoutEl) measureReadoutEl.innerHTML = `合計 ${totalDist.toFixed(1)} m <span class="sub">（最終区間 ${seg.toFixed(1)}m：東西 ${dx.toFixed(1)}m × 南北 ${dz.toFixed(1)}m）</span>`;
        }
      }
      rebuildLabels();
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const measurePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    let downPos = { x: 0, y: 0 };

    renderer.domElement.addEventListener('pointerdown', (e) => {
      downPos = { x: e.clientX, y: e.clientY };
      camAnim = null; // User manual drag cancels auto camera tween
    });

    renderer.domElement.addEventListener('pointerup', (e) => {
      const dx = e.clientX - downPos.x;
      const dy = e.clientY - downPos.y;
      if (Math.hypot(dx, dy) > 6) return; // Was a drag, not a click

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      // Distance Measurement Mode: intersect ground / active floor plane
      if (measureActive) {
        const yPlane = currentFloor === 'all' ? 0.05 : (Number(currentFloor) - 1) * FLOOR_H + SLAB_H + 0.05;
        measurePlane.set(new THREE.Vector3(0, 1, 0), -yPlane);
        const hitPt = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(measurePlane, hitPt)) {
          measurePoints.push(hitPt);
          rebuildMeasureVisuals();
        }
        return;
      }

      // Bousai Mode: click/tap directly on 3D AED beacon markers
      if (bousaiGroup.visible && bousaiAedHitMeshes.length > 0 && bousaiAedClickCallback) {
        const aedHits = raycaster.intersectObjects(bousaiAedHitMeshes, false);
        if (aedHits.length > 0) {
          const hitAedId = aedHits[0].object.userData.aedId;
          const entry = bousaiAedEntries.find((en) => en.aed.id === hitAedId);
          if (entry) {
            bousaiAedClickCallback(entry.aed);
            return;
          }
        }
      }

      if (currentFloor === 'all') return;

      const activeFloorMeshes = roomMeshes.filter((m) => {
        const r = ROOM_DATA.find((x) => x.id === m.userData.roomId);
        return r && r.floor === Number(currentFloor);
      });

      const hits = raycaster.intersectObjects(activeFloorMeshes, false);
      if (hits.length > 0) {
        const hitRoomId = hits[0].object.userData.roomId;
        if (hitRoomId) selectRoom(hitRoomId, true);
      }
    });



    // =========================================================================
    // 14B. CAMPUS ROUTE NAVIGATION ENGINE (GOOGLE MAPS-STYLE 3D WAYFINDING)
    // =========================================================================
    const navNodes = new Map();
    const navAdj = new Map();
    const routeGroup = new THREE.Group();
    scene.add(routeGroup);

    const walkerMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, roughness: 0.2 })
    );
    walkerMesh.visible = false;
    scene.add(walkerMesh);

    function addNavNode(id, x, floor, z, bldg, kind, label) {
      let mx = x, mz = z;
      if (bldg === 'main') { mx = MX(x); mz = MZ(z); }
      else if (bldg === 'special') { mx = SX(x); mz = SZ(z); }
      else if (bldg === 'connector') { mx = (id === 'w1-mid' || id === 'w2-mid') ? WX(x) : CX(x); mz = CZ(z); }
      else if (bldg === 'media') { mx = MCX(x); mz = MCZ(z); }
      const y = (floor - 1) * FLOOR_H + SLAB_H + 0.95;
      navNodes.set(id, { id, x: mx, y, z: mz, floor, bldg, kind, label });
      navAdj.set(id, []);
    }
    function addNavEdge(a, b, kind = 'walk', penalty = 0) {
      const na = navNodes.get(a), nb = navNodes.get(b);
      if (!na || !nb) return;
      const dist = Math.hypot(na.x - nb.x, (na.y - nb.y) * 1.4, na.z - nb.z) + penalty;
      navAdj.get(a).push({ to: b, cost: dist, kind });
      navAdj.get(b).push({ to: a, cost: dist, kind });
    }

    for (let f = 1; f <= 4; f++) {
      if (f <= 2) addNavNode(`m${f}-w-end`, -27.5, f, 11.2, 'main', 'corridor', `本館 ${f}F 西側廊下`);
      addNavNode(`m${f}-w-stair`, -17.2, f, 11.2, 'main', 'stair', `本館 ${f}F 西階段`);
      addNavNode(`m${f}-mid`, -1.0, f, 11.2, 'main', 'corridor', `本館 ${f}F 中央廊下`);
      addNavNode(`m${f}-e-stair`, 13.0, f, 11.2, 'main', 'stair', `本館 ${f}F 東階段`);
      addNavNode(`m${f}-e-end`, 19.2, f, 11.2, 'main', 'corridor', `本館 ${f}F 東端廊下`);
      if (f <= 2) addNavEdge(`m${f}-w-end`, `m${f}-w-stair`, 'walk');
      addNavEdge(`m${f}-w-stair`, `m${f}-mid`, 'walk');
      addNavEdge(`m${f}-mid`, `m${f}-e-stair`, 'walk');
      addNavEdge(`m${f}-e-stair`, `m${f}-e-end`, 'walk');
      if (f === 2 || f === 3) {
        addNavNode(`m${f}-sky`, 20.0, f, 9.24, 'main', 'corridor', `本館 ${f}F メディアセンター連絡口`);
        addNavEdge(`m${f}-e-end`, `m${f}-sky`, 'walk');
      }
      if (f > 1) {
        addNavEdge(`m${f - 1}-w-stair`, `m${f}-w-stair`, 'stair', 6);
        addNavEdge(`m${f - 1}-e-stair`, `m${f}-e-stair`, 'stair', 6);
      }
    }
    addNavNode('m1-ent-node', -16.0, 1, 20.4, 'main', 'entrance', '本館 正面玄関');
    addNavEdge('m1-ent-node', 'm1-w-stair', 'walk');

    for (let f = 1; f <= 3; f++) {
      addNavNode(`s${f}-w-stair`, -21.5, f, -9.2, 'special', 'stair', `特別教室棟 ${f}F 西階段`);
      addNavNode(`s${f}-mid`, -2.0, f, -9.2, 'special', 'corridor', `特別教室棟 ${f}F 廊下`);
      addNavNode(`s${f}-e-stair`, 13.0, f, -9.2, 'special', 'stair', `特別教室棟 ${f}F 東階段`);
      addNavNode(`s${f}-e-end`, 18.0, f, -9.2, 'special', 'corridor', `特別教室棟 ${f}F 東端`);
      addNavEdge(`s${f}-w-stair`, `s${f}-mid`, 'walk');
      addNavEdge(`s${f}-mid`, `s${f}-e-stair`, 'walk');
      addNavEdge(`s${f}-e-stair`, `s${f}-e-end`, 'walk');
      if (f > 1) {
        addNavEdge(`s${f - 1}-w-stair`, `s${f}-w-stair`, 'stair', 6);
        addNavEdge(`s${f - 1}-e-stair`, `s${f}-e-stair`, 'stair', 6);
      }
    }

    addNavNode('w1-mid', -22.7, 1, 1.0, 'connector', 'bridge', '西側ピロティ通路 (1F)');
    addNavEdge('m1-w-stair', 'w1-mid', 'bridge');
    addNavEdge('w1-mid', 's1-w-stair', 'bridge');
    addNavNode('w2-mid', -22.7, 2, 1.0, 'connector', 'bridge', '西側渡り廊下 (2F)');
    addNavEdge('m2-w-stair', 'w2-mid', 'bridge');
    addNavEdge('w2-mid', 's2-w-stair', 'bridge');
    addNavNode('c1-mid', 13.0, 1, 1.5, 'connector', 'bridge', '連絡棟 1F（生徒昇降口・玄関ホール）');
    addNavEdge('m1-e-stair', 'c1-mid', 'bridge');
    addNavEdge('c1-mid', 's1-e-stair', 'bridge');
    addNavNode('c2-mid', 11.4, 2, 1.0, 'connector', 'bridge', '連絡棟 2F');
    addNavEdge('m2-e-stair', 'c2-mid', 'bridge');
    addNavEdge('c2-mid', 's2-e-stair', 'bridge');
    addNavNode('c3-mid', 13.2, 3, 1.0, 'connector', 'bridge', '3F 屋上の渡り廊下');
    addNavEdge('m3-e-stair', 'c3-mid', 'bridge');
    addNavEdge('c3-mid', 's3-e-stair', 'bridge');

    // メディアセンター (1F-3F 平面図準拠: 北西閉鎖ドア・北西階段は除外、多目的ホールは南出口→東側通路→南階段)
    addNavNode('mc1-hall-exit', 37.0, 1, 4.6, 'media', 'door', '多目的ホール南出口（中庭東側）');
    addNavNode('mc1-e-corr', 37.0, 1, 10.5, 'media', 'corridor', 'メディアセンター 1F 東側通路');
    addNavNode('mc1-s-hall', 35.8, 1, 16.6, 'media', 'corridor', 'メディアセンター 1F 南ホール');
    addNavNode('mc1-w-foyer', 28.2, 1, 15.5, 'media', 'corridor', '展示ホール・湯茶室前');
    addNavNode('mc1-ent-node', 32.6, 1, 20.5, 'media', 'entrance', 'メディアセンター 1F 玄関');
    addNavNode('mc1-s-stair', 36.5, 1, 20.0, 'media', 'stair', 'メディアセンター 1F 南階段');
    addNavNode('mc1-ev', 37.8, 1, 15.0, 'media', 'ev', 'メディアセンター 1F エレベーター');
    addNavEdge('mc1-hall-exit', 'mc1-e-corr', 'walk');
    addNavEdge('mc1-e-corr', 'mc1-s-hall', 'walk');
    addNavEdge('mc1-e-corr', 'mc1-ev', 'walk');
    addNavEdge('mc1-s-hall', 'mc1-ev', 'walk');
    addNavEdge('mc1-s-hall', 'mc1-w-foyer', 'walk');
    addNavEdge('mc1-s-hall', 'mc1-ent-node', 'walk');
    addNavEdge('mc1-s-hall', 'mc1-s-stair', 'walk');

    addNavNode('mc2-s-stair', 36.5, 2, 20.0, 'media', 'stair', 'メディアセンター 2F 南階段');
    addNavNode('mc2-s-hall', 35.8, 2, 16.0, 'media', 'corridor', 'メディアセンター 2F 南ホール');
    addNavNode('mc2-sw-door', 25.6, 2, 14.0, 'media', 'corridor', 'メディアセンター 2F 本館連絡通路口');
    addNavNode('mc2-ev', 37.8, 2, 15.0, 'media', 'ev', 'メディアセンター 2F エレベーター');
    addNavNode('mc2-e-corr', 37.2, 2, 9.0, 'media', 'corridor', 'メディアセンター 2F 東側通路');
    addNavNode('mc2-lib', 35.0, 2, 2.0, 'media', 'corridor', '授業研究室（図書室）');
    addNavNode('mc2-lib-w', 29.2, 2, 2.5, 'media', 'corridor', '図書室西側（書庫入口）');
    addNavEdge('mc2-s-stair', 'mc2-s-hall', 'walk');
    addNavEdge('mc2-s-hall', 'mc2-sw-door', 'walk');
    addNavEdge('mc2-sw-door', 'm2-sky', 'bridge');
    addNavEdge('mc2-s-hall', 'mc2-ev', 'walk');
    addNavEdge('mc2-s-hall', 'mc2-e-corr', 'walk');
    addNavEdge('mc2-e-corr', 'mc2-lib', 'walk');
    addNavEdge('mc2-lib', 'mc2-lib-w', 'walk');

    addNavNode('mc3-s-stair', 36.5, 3, 20.0, 'media', 'stair', 'メディアセンター 3F 南階段');
    addNavNode('mc3-hall', 35.8, 3, 16.0, 'media', 'corridor', 'メディアセンター 3F ホール');
    addNavNode('mc3-sw-door', 25.6, 3, 14.0, 'media', 'corridor', 'メディアセンター 3F 本館連絡通路口');
    addNavNode('mc3-pc-door', 29.8, 3, 13.8, 'media', 'corridor', 'コンピュータ教室・準備室入口');
    addNavNode('mc3-mp-door', 37.4, 3, 13.6, 'media', 'corridor', 'MPルーム入口');
    addNavNode('mc3-ev', 37.8, 3, 15.0, 'media', 'ev', 'メディアセンター 3F エレベーター');
    addNavEdge('mc3-s-stair', 'mc3-hall', 'walk');
    addNavEdge('mc3-hall', 'mc3-sw-door', 'walk');
    addNavEdge('mc3-sw-door', 'm3-sky', 'bridge');
    addNavEdge('mc3-hall', 'mc3-pc-door', 'walk');
    addNavEdge('mc3-hall', 'mc3-mp-door', 'walk');
    addNavEdge('mc3-hall', 'mc3-ev', 'walk');

    addNavEdge('mc1-s-stair', 'mc2-s-stair', 'stair', 6);
    addNavEdge('mc2-s-stair', 'mc3-s-stair', 'stair', 5.5);
    addNavEdge('mc1-ev', 'mc2-ev', 'ev', 3);
    addNavEdge('mc2-ev', 'mc3-ev', 'ev', 3);

    addNavNode('out-rotary', -30.4, 1, 34.0, 'campus', 'outdoor', '正面ロータリー');
    addNavNode('out-south-e', 32.0, 1, 34.0, 'campus', 'outdoor', '庭園前プロムナード');
    addNavNode('out-east-mid', 32.0, 1, -14.0, 'campus', 'outdoor', '東側屋外通路');
    addNavNode('out-east-n1', 35.0, 1, -50.0, 'campus', 'outdoor', 'バレーコート・格技室前');
    addNavNode('out-east-n2', 30.0, 1, -84.0, 'campus', 'outdoor', '体育館・テニスコート前');
    addNavNode('out-west', -62.0, 1, 26.0, 'campus', 'outdoor', '運動場入口');
    addNavEdge('m1-ent-node', 'out-rotary', 'outdoor');
    addNavEdge('out-rotary', 'out-south-e', 'outdoor', 2);
    addNavEdge('out-south-e', 'mc1-ent-node', 'outdoor');
    addNavEdge('out-rotary', 'out-west', 'outdoor');
    addNavEdge('out-south-e', 'out-east-mid', 'outdoor', 3);
    addNavEdge('s1-e-end', 'out-east-mid', 'outdoor');
    addNavEdge('c1-mid', 'out-east-mid', 'outdoor', 4);
    addNavEdge('out-east-mid', 'out-east-n1', 'outdoor');
    addNavEdge('out-east-n1', 'out-east-n2', 'outdoor');

    function findNearestNavNode(r) {
      if (r.id === 'm1-entrance') return 'm1-ent-node';
      if (r.id === 'mc1-ent') return 'mc1-ent-node';
      if (r.id === 'mc1-hall') return 'mc1-hall-exit';
      if (r.id === 'mc1-speaker' || r.id === 'mc1-elec') return 'mc1-e-corr';
      if (r.id === 'mc1-exhibit' || r.id === 'mc1-tea' || r.id === 'mc1-storage') return 'mc1-w-foyer';
      if (r.id === 'mc1-wcf' || r.id === 'mc1-ev') return 'mc1-s-hall';
      if (r.id === 'mc1-wcm' || r.id === 'mc1-wcbf') return 'mc1-s-stair';
      if (r.id === 'mc2-library' || r.id === 'mc2-terrace') return 'mc2-lib';
      if (r.id === 'mc2-stacks') return 'mc2-lib-w';
      if (r.id === 'mc2-research') return 'mc2-e-corr';
      if (r.id === 'mc2-edit' || r.id === 'mc2-ev') return 'mc2-s-hall';
      if (r.id === 'mc2-wc') return 'mc2-s-stair';
      if (r.id === 'mc3-pc' || r.id === 'mc3-ll') return 'mc3-pc-door';
      if (r.id === 'mc3-mp' || r.id === 'mc3-roof') return 'mc3-mp-door';
      if (r.id === 'mc3-hall' || r.id === 'mc3-math' || r.id === 'mc3-ev') return 'mc3-hall';
      if (r.id === 'mc3-wc') return 'mc3-s-stair';
      if (r.id === 'c1-shoe' || r.id === 'c1-hall') return 'c1-mid';
      if (r.id === 'w2-walkway') return 'w2-mid';
      if (r.id === 'c3-walkway') return 'c3-mid';
      if (r.id === 'ext-dome') return 's3-w-stair';
      if (r.id === 'ext-courtyard') return 'c1-mid';
      if (r.id === 'ext-rotary') return 'out-rotary';
      if (r.id === 'ext-garden') return 'out-south-e';
      if (r.id === 'ext-ground') return 'out-west';
      if (r.id === 'ext-volley' || r.id === 'ext-dojo' || r.id === 'ext-training') return 'out-east-n1';
      if (r.id === 'ext-gym' || r.id === 'ext-tennis') return 'out-east-n2';
      const cx = (r.x1 + r.x2) * 0.5, cz = (r.z1 + r.z2) * 0.5;
      const targetF = r.floor === 'all' ? 1 : r.floor;
      let bestId = null, bestD = Infinity;
      navNodes.forEach((n) => {
        if (n.floor !== targetF || n.kind === 'ev') return;
        if (r.bldg !== 'campus' && n.bldg !== r.bldg) return;
        const d = Math.hypot(n.x - cx, n.z - cz);
        if (d < bestD) { bestD = d; bestId = n.id; }
      });
      return bestId;
    }

    function computeShortestRoute(startRoomId, endRoomId, allowElevator = false) {
      const startR = ROOM_DATA.find((x) => x.id === startRoomId);
      const endR = ROOM_DATA.find((x) => x.id === endRoomId);
      if (!startR || !endR) return null;
      const startNodeId = findNearestNavNode(startR), endNodeId = findNearestNavNode(endR);
      if (!startNodeId || !endNodeId) return null;

      const dist = new Map(), prev = new Map(), visited = new Set();
      navNodes.forEach((_, k) => dist.set(k, Infinity));
      dist.set(startNodeId, 0);
      while (visited.size < navNodes.size) {
        let u = null, best = Infinity;
        dist.forEach((d, k) => { if (!visited.has(k) && d < best) { best = d; u = k; } });
        if (!u || best === Infinity) break;
        visited.add(u);
        if (u === endNodeId) break;
        (navAdj.get(u) || []).forEach((e) => {
          if (e.kind === 'ev' && !allowElevator) return;
          const alt = best + e.cost;
          if (alt < dist.get(e.to)) { dist.set(e.to, alt); prev.set(e.to, { from: u, kind: e.kind }); }
        });
      }

      const nodeIds = [];
      let cur = endNodeId;
      while (cur) { nodeIds.unshift(cur); const p = prev.get(cur); if (!p) break; cur = p.from; }
      if (nodeIds[0] !== startNodeId) return null;

      const sC = getRoomCenter(startR), eC = getRoomCenter(endR);
      const points = [];
      const pushPt = (v) => {
        if (points.length === 0 || points[points.length - 1].distanceTo(v) > 0.6) points.push(v);
      };
      pushPt(new THREE.Vector3(sC.x, startR.floor === 'all' ? 1.1 : (startR.floor - 1) * FLOOR_H + SLAB_H + 0.95, sC.z));
      nodeIds.forEach((nid) => { const n = navNodes.get(nid); pushPt(new THREE.Vector3(n.x, n.y, n.z)); });
      pushPt(new THREE.Vector3(eC.x, endR.floor === 'all' ? (endR.id === 'ext-dome' ? 12.2 : 1.1) : (endR.floor - 1) * FLOOR_H + SLAB_H + 0.95, eC.z));

      let totalMeters = 0;
      const cumLen = [0];
      for (let i = 1; i < points.length; i++) {
        totalMeters += points[i].distanceTo(points[i - 1]);
        cumLen.push(totalMeters);
      }

      const steps = [];
      const fText = (r) => r.floor === 'all' ? BLDG_NAMES[r.bldg] : `${BLDG_NAMES[r.bldg]} ${r.floor}F`;
      steps.push({ icon: '🟢', text: `出発：${startR.name}（${fText(startR)}）`, floor: startR.floor === 'all' ? 1 : startR.floor, pos: points[0] });
      let floorChanges = 0;
      for (let i = 1; i < nodeIds.length; i++) {
        const a = navNodes.get(nodeIds[i - 1]), b = navNodes.get(nodeIds[i]);
        const edge = (navAdj.get(a.id) || []).find((e) => e.to === b.id);
        const kind = edge ? edge.kind : 'walk';
        if (a.id === 'mc1-hall-exit' && b.id === 'mc1-e-corr') {
          steps.push({ icon: '🚪', text: '多目的ホールの南出口（中庭東側）から東側通路へ進む', floor: 1, pos: new THREE.Vector3(a.x, a.y, a.z) });
        } else if (a.id === 'mc1-e-corr' && b.id === 'mc1-hall-exit') {
          steps.push({ icon: '🚪', text: '東側通路から南入口（中庭東側）を通って多目的ホールへ', floor: 1, pos: new THREE.Vector3(b.x, b.y, b.z) });
        } else if (b.floor !== a.floor) {
          floorChanges++;
          const dir = b.floor > a.floor ? '上がる' : '下りる';
          const via = kind === 'ev' ? 'エレベーターで' : (b.bldg === 'media' ? '南階段で' : '階段で');
          const prevStep = steps[steps.length - 1];
          if (prevStep && prevStep.mergeKey === `v-${a.bldg}-${kind}-${dir}`) {
            prevStep.text = `${BLDG_NAMES[b.bldg]}の${via} ${b.floor}F へ${dir}`;
            prevStep.floor = b.floor;
            prevStep.pos = new THREE.Vector3(b.x, b.y, b.z);
          } else {
            steps.push({ icon: kind === 'ev' ? '🛗' : '🪜', text: `${BLDG_NAMES[b.bldg]}の${via} ${b.floor}F へ${dir}`, floor: b.floor, pos: new THREE.Vector3(b.x, b.y, b.z), mergeKey: `v-${a.bldg}-${kind}-${dir}` });
          }
        } else if (kind === 'bridge' && b.bldg !== a.bldg) {
          let bridgeDesc;
          if (a.bldg === 'media' || b.bldg === 'media') {
            bridgeDesc = `${b.floor}F 連絡通路を渡って${BLDG_NAMES[b.bldg]}へ`;
          } else if (b.id === 'w1-mid') {
            bridgeDesc = '1F 西側ピロティ通路へ進む';
          } else if (a.id === 'w1-mid') {
            bridgeDesc = `西側ピロティ通路を通って${BLDG_NAMES[b.bldg]} 1F へ`;
          } else if (b.id === 'w2-mid') {
            bridgeDesc = '2F 西側渡り廊下へ進む';
          } else if (a.id === 'w2-mid') {
            bridgeDesc = `西側渡り廊下を渡って${BLDG_NAMES[b.bldg]} 2F へ`;
          } else if (b.id === 'c3-mid') {
            bridgeDesc = '3F 屋上の渡り廊下へ進む';
          } else if (a.id === 'c3-mid') {
            bridgeDesc = `屋上の渡り廊下を渡って${BLDG_NAMES[b.bldg]} 3F へ`;
          } else {
            bridgeDesc = `${b.bldg === 'connector' ? '連絡棟' : BLDG_NAMES[b.bldg]}（${b.floor}F）へ進む`;
          }
          steps.push({ icon: '🌉', text: bridgeDesc, floor: b.floor, pos: new THREE.Vector3(b.x, b.y, b.z) });
        } else if (kind === 'outdoor' && b.bldg === 'campus' && a.bldg !== 'campus') {
          steps.push({ icon: '🚶', text: `屋外通路（${b.label}）へ出る`, floor: 1, pos: new THREE.Vector3(b.x, b.y, b.z) });
        } else if (b.bldg !== a.bldg && b.bldg !== 'campus') {
          steps.push({ icon: '🚶', text: `${BLDG_NAMES[b.bldg]} ${b.floor}F へ入る`, floor: b.floor, pos: new THREE.Vector3(b.x, b.y, b.z) });
        } else if (i === Math.floor(nodeIds.length / 2) && steps.length < 3) {
          steps.push({ icon: '🚶', text: `${b.label}を通過`, floor: b.floor, pos: new THREE.Vector3(b.x, b.y, b.z) });
        }
      }
      if (endR.id === 'ext-dome') steps.push({ icon: '🪜', text: '特別教室棟 3F 西階段から屋上の天文台へ上がる', floor: 3, pos: points[points.length - 1] });
      steps.push({ icon: '🏁', text: `到着：${endR.name}（${fText(endR)}）`, floor: endR.floor === 'all' ? 'all' : endR.floor, pos: points[points.length - 1] });
      return { startRoom: startR, endRoom: endR, points, cumLen, totalMeters: Math.round(totalMeters), estMin: Math.max(1, Math.round(totalMeters / 68 + floorChanges * 0.28)), steps };
    }

    function buildThreeRouteMeshes(route) {
      while (routeGroup.children.length > 0) routeGroup.remove(routeGroup.children[0]);
      if (!route || route.points.length < 2) { walkerMesh.visible = false; return; }
      const tubeMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x1d4ed8, emissiveIntensity: 0.35, roughness: 0.35 });
      const nodeMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x1d4ed8, emissiveIntensity: 0.3 });
      const up = new THREE.Vector3(0, 1, 0);

      for (let i = 0; i < route.points.length - 1; i++) {
        const a = route.points[i], b = route.points[i + 1];
        const dir = new THREE.Vector3().subVectors(b, a);
        const len = dir.length();
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, len, 10), tubeMat);
        cyl.position.copy(a).add(b).multiplyScalar(0.5);
        cyl.quaternion.setFromUnitVectors(up, dir.normalize());
        routeGroup.add(cyl);

        const joint = new THREE.Mesh(new THREE.SphereGeometry(i === 0 ? 0.56 : 0.42, 12, 10), i === 0 ? new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x15803d }) : nodeMat);
        joint.position.copy(a);
        routeGroup.add(joint);
      }
      const goalOrb = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 12), new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x991b1b }));
      goalOrb.position.copy(route.points[route.points.length - 1]);
      routeGroup.add(goalOrb);
      walkerMesh.visible = true;
    }

    const routeSampleOut = new THREE.Vector3();
    const playTargetTmp = new THREE.Vector3();
    const playCamTmp = new THREE.Vector3();

    function sampleRoutePos(route, distVal, out = routeSampleOut) {
      const cl = route.cumLen;
      for (let i = 1; i < cl.length; i++) {
        if (distVal <= cl[i] || i === cl.length - 1) {
          const t = Math.max(0, Math.min(1, (distVal - cl[i - 1]) / Math.max(0.001, cl[i] - cl[i - 1])));
          return out.lerpVectors(route.points[i - 1], route.points[i], t);
        }
      }
      return out.copy(route.points[0]);
    }

    // ResizeObserver for seamless iframe & responsive mobile resizing
    function handleResize() {
      cachedViewW = Math.max(1, container.clientWidth || window.innerWidth);
      cachedViewH = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = cachedViewW / cachedViewH;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(externalCameraActive ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(cachedViewW, cachedViewH);
      labelsDirty = true;
      if (externalCameraActive) wakeWalkRender();
    }
    window.addEventListener('resize', handleResize);
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(handleResize).observe(container);
    }

    // =========================================================================
    // 15. ANIMATION LOOP (SMART IDLE SLEEP, 33FPS WALK CAP, ZERO PER-FRAME ALLOC)
    // =========================================================================
    const WALK_FPS_INTERVAL_MS = 30; // ~33.3fps cap (within 30–36fps target to prevent laptop thermal throttling)
    const WALK_IDLE_DELAY_MS = 1000; // Full GPU render sleep after ~1.0s of stillness
    let stopRoutePlaybackHook = null;
    let externalCameraActive = false;
    let walkFrameCallback = null;
    let walkIdleCheck = null;
    let walkLastRenderNow = 0;
    let walkLastActivityNow = performance.now();
    let walkNeedsImmediateFrame = true;
    let walkIsIdle = false;
    let walkRenderCount = 0;

    function wakeWalkRender() {
      const now = performance.now();
      if (walkIsIdle) {
        walkLastRenderNow = now - 16;
      }
      walkLastActivityNow = now;
      walkNeedsImmediateFrame = true;
      walkIsIdle = false;
    }

    let lastNow = performance.now();
    function animate(now) {
      requestAnimationFrame(animate);

      // Dedicated ultra-low-power Campus Walk branch: Smart Idle (0% GPU after 1.0s) + ~33fps Active cap
      if (externalCameraActive) {
        const timeMoving = Math.abs(targetTimeMin - currentTimeMin) > 0.35;
        const idleReady = !timeMoving && (!walkIdleCheck || walkIdleCheck());
        if (!idleReady) {
          walkLastActivityNow = now;
        } else if (!walkNeedsImmediateFrame && (now - walkLastActivityNow >= WALK_IDLE_DELAY_MS)) {
          walkIsIdle = true;
          return;
        }

        if (!walkNeedsImmediateFrame && (now - walkLastRenderNow < WALK_FPS_INTERVAL_MS)) {
          return;
        }

        const walkDt = walkLastRenderNow > 0
          ? Math.min(0.1, Math.max(0.001, (now - walkLastRenderNow) / 1000))
          : 0.033;
        walkLastRenderNow = now;
        walkNeedsImmediateFrame = false;
        walkIsIdle = false;
        lastNow = now;

        if (timeMoving) {
          currentTimeMin += (targetTimeMin - currentTimeMin) * Math.min(1, walkDt * 5.2);
          if (Math.abs(targetTimeMin - currentTimeMin) <= 0.35) currentTimeMin = targetTimeMin;
          applyTimeLighting(currentTimeMin);
        }

        if (typeof walkFrameCallback === 'function') {
          walkFrameCallback(walkDt, now);
        }

        // Subtle foliage sway & seasonal petals ONLY on Active ~33fps frames (zero clouds, zero updates during Idle)
        if (openWorldVisualMode) {
          const tSec = now * 0.001;
          for (let i = 0; i < swayingFoliage.length; i++) {
            const sf = swayingFoliage[i];
            sf.node.rotation.z = Math.sin(tSec * 1.45 + sf.phase) * sf.amp;
            sf.node.rotation.x = Math.cos(tSec * 1.10 + sf.phase * 1.3) * sf.amp * 0.7;
          }
          const posAttr = moteGeo.attributes.position;
          const arr = posAttr.array;
          for (let i = 0; i < MOTE_COUNT; i++) {
            const i3 = i * 3;
            arr[i3] += moteVelocities[i3] * walkDt;
            arr[i3 + 1] += (moteVelocities[i3 + 1] + Math.sin(tSec * 1.6 + i) * 0.14) * walkDt;
            arr[i3 + 2] += moteVelocities[i3 + 2] * walkDt;
            if (i >= MOTE_KYOKYO_START) {
              if (arr[i3] > -12) arr[i3] = -48;
              if (arr[i3 + 2] > 248) arr[i3 + 2] = 58;
              if (arr[i3 + 2] < 56) arr[i3 + 2] = 246;
            } else {
              if (arr[i3] > 60) arr[i3] = -54;
              if (arr[i3 + 2] > 60) arr[i3 + 2] = -84;
              if (arr[i3 + 2] < -86) arr[i3 + 2] = 58;
            }
            if (arr[i3 + 1] < 0.8) arr[i3 + 1] = 14.8;
            if (arr[i3 + 1] > 15.8) arr[i3 + 1] = 1.1;
          }
          posAttr.needsUpdate = true;
        }

        renderer.render(scene, camera);
        walkRenderCount++;
        return;
      }

      const dt = Math.min(0.1, (now - lastNow) / 1000);
      lastNow = now;

      // Smooth time-of-day interpolation in exact minutes (updates shadows only while transitioning)
      if (Math.abs(targetTimeMin - currentTimeMin) > 0.35) {
        currentTimeMin += (targetTimeMin - currentTimeMin) * Math.min(1, dt * 5.2);
        if (Math.abs(targetTimeMin - currentTimeMin) <= 0.35) currentTimeMin = targetTimeMin;
        applyTimeLighting(currentTimeMin);
      }

      // Lightweight evening pulse on Observatory Dome sprite halo & ring (PR/Staff/Bousai Mode; zero PointLight/Bloom)
      if (currentDomeGlow > 0.05) {
        const pulse = 0.88 + 0.12 * Math.sin(now * 0.0026);
        observatoryHaloMat.opacity = currentDomeGlow * 0.96 * pulse;
        const sSize = 14.2 + 1.8 * pulse;
        observatoryHalo.scale.set(sSize, sSize, 1);
        const rScale = 0.96 + 0.08 * Math.sin(now * 0.0022);
        observatoryRing.scale.set(rScale, rScale, 1);
      }

      // Animate Bousai shelter rings & AED beacons
      if (bousaiGroup.visible) {
        const pScale = 0.96 + 0.06 * Math.sin(now * 0.0032);
        const oScale = 0.93 + 0.10 * Math.sin(now * 0.0048);
        for (let g = 0; g < bousaiItemObjects.length; g++) {
          const grp = bousaiItemObjects[g];
          if (!grp.visible) continue;
          const children = grp.children;
          for (let c = 0; c < children.length; c++) {
            const ch = children[c];
            if (ch.userData.pulseRing) ch.scale.set(pScale, pScale, 1);
            else if (ch.userData.pulseOrb) ch.scale.setScalar(oScale);
          }
        }
        for (let a = 0; a < bousaiAedEntries.length; a++) {
          const beaconMesh = bousaiAedEntries[a].headGroup.children[0];
          if (beaconMesh) {
            beaconMesh.scale.setScalar(oScale);
            beaconMesh.rotation.y = now * 0.0014;
          }
        }
      }

      if (activeRoute && walkerMesh.visible) {
        const dVal = routePlayback
          ? Math.min(1, (now - routePlayback.startTime) / routePlayback.duration) * activeRoute.totalMeters
          : ((now * 0.014) % Math.max(1, activeRoute.totalMeters));
        const wp = sampleRoutePos(activeRoute, dVal, routeSampleOut);
        walkerMesh.position.set(wp.x, wp.y + 0.65, wp.z);
        if (routePlayback) {
          playTargetTmp.set(wp.x + 2, wp.y, wp.z);
          playCamTmp.set(wp.x - 12, wp.y + 24, wp.z + 24);
          controls.target.lerp(playTargetTmp, 0.12);
          camera.position.lerp(playCamTmp, 0.08);
          if (now - routePlayback.startTime >= routePlayback.duration) {
            if (typeof stopRoutePlaybackHook === 'function') stopRoutePlaybackHook();
          }
        }
      }

      if (camAnim) {
        const t = Math.min(1, (now - camAnim.startTime) / camAnim.duration);
        const ease = 1 - Math.pow(1 - t, 3);
        controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, ease);
        camera.position.lerpVectors(camAnim.fromCam, camAnim.toCam, ease);
        if (t >= 1) camAnim = null;
      }
      controls.update();

      if (highlightGroup.visible) {
        highlightBoxMat.opacity = 0.22 + 0.16 * Math.sin(now * 0.006);
      }

      renderer.render(scene, camera);
      updateLabelsProjection();
    }

    function updateWalkShadowFocus() {
      // Real-time building shadows are disabled in Walk Mode for fanless power efficiency
    }

    function setExternalCameraControl(active) {
      const next = !!active;
      if (externalCameraActive === next) return;
      externalCameraActive = next;
      if (next) {
        camAnim = null;
        controls.enabled = false;
        camera.near = 0.12;
        camera.fov = 56;
        camera.updateProjectionMatrix();
        // Ultra-low-power Walk Mode: DPR locked to 1.0 and real-time shadowMap completely OFF (eliminates 2nd shadow pass)
        renderer.setPixelRatio(1);
        renderer.setSize(cachedViewW, cachedViewH);
        renderer.shadowMap.enabled = false;
        sunLight.castShadow = false;
        lastShadowEnabled = false;
        applyTimeLighting(currentTimeMin);
        wakeWalkRender();
      } else {
        controls.enabled = true;
        camera.near = 1.0;
        camera.fov = 42;
        camera.updateProjectionMatrix();
        // Restore crisp architectural PR/Staff/Bousai DPR (capped 1.5) and on-demand campus shadow map
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(cachedViewW, cachedViewH);
        renderer.shadowMap.enabled = true;
        sunLight.target.position.set(-58, 0, -10);
        sunLight.target.updateMatrixWorld();
        const ad = 175;
        sunLight.shadow.camera.left = -ad;
        sunLight.shadow.camera.right = ad;
        sunLight.shadow.camera.top = ad;
        sunLight.shadow.camera.bottom = -ad;
        sunLight.shadow.camera.updateProjectionMatrix();
        lastShadowEnabled = false;
        applyTimeLighting(currentTimeMin);
        markShadowDirty();
      }
    }

    // Initial state (11:00 bright daytime)
    applyTimeLighting(660);
    applyFloorState();
    requestAnimationFrame(animate);

    return {
      ROOM_DATA,
      BLDG_NAMES,
      CATEGORY_COLORS,
      DEFAULT_BIRD_TARGET,
      DEFAULT_BIRD_CAM,
      setFloor,
      getCurrentFloor: () => currentFloor,
      setUpperMode: (mode) => { upperMode = mode; applyFloorState(); },
      selectRoom,
      getSelectedRoomId: () => selectedRoomId,
      animateCameraTo,
      setViewPreset: (preset) => {
        if (preset === 'bird') animateCameraTo(DEFAULT_BIRD_TARGET, DEFAULT_BIRD_CAM);
        else if (preset === 'campus') animateCameraTo([8, 5, 4], [-44, 72, 110]);
        else if (preset === 'top') animateCameraTo([-54, 0, -2], [-54, 325, 14]);
        else if (preset === 'ground') { setFloor('all'); animateCameraTo([-134, 0, 27.5], [-134, 182, 31], 680); }
      },
      setShowLabels: (on) => { showLabels = !!on; rebuildLabels(); },
      getShowLabels: () => showLabels,
      setShowKyokyoRoad: (on) => {
        showKyokyoRoad = !!on;
        kyokyoRoadGroup.visible = showKyokyoRoad;
        markShadowDirty();
        rebuildLabels();
        if (showKyokyoRoad) animateCameraTo([-28, 2, 86], [-192, 182, 336], 760);
        else if (controls.target.z > 55) animateCameraTo(DEFAULT_BIRD_TARGET, DEFAULT_BIRD_CAM, 680);
      },
      getShowKyokyoRoad: () => showKyokyoRoad,
      setMeasureMode: (on) => {
        measureActive = !!on;
        document.body.classList.toggle('measure-active', measureActive);
        groundGridGroup.visible = measureActive && showGroundGrid;
        if (!measureActive) {
          measurePoints.length = 0;
          rebuildMeasureVisuals();
        }
      },
      isMeasureActive: () => measureActive,
      setMeasureGrid: (on) => {
        showGroundGrid = !!on;
        groundGridGroup.visible = measureActive && showGroundGrid;
      },
      isMeasureGridOn: () => showGroundGrid,
      undoMeasure: () => { if (measurePoints.length > 0) { measurePoints.pop(); rebuildMeasureVisuals(); } },
      clearMeasure: () => { measurePoints.length = 0; rebuildMeasureVisuals(); },
      setTimeMinutes,
      getTimeMinutes: () => currentTimeMin,
      setDateParts,
      getDateParts: () => ({ ...currentDateParts }),
      getSunTimes: () => currentSunTimes,
      setBousaiFixedLighting,
      setStaffDaylightMode,
      setHighResShadows,
      setOverlayPins,
      setActivePinId,
      buildBousaiAed3D,
      setBousaiVisible,
      setBousaiFilter,
      setBousaiFloor,
      setBousaiGhostMode,
      getBousaiGhostMode: () => bousaiGhostActive,
      focusAedItem,
      getThreeContext: () => ({
        scene,
        camera,
        controls,
        renderer,
        domElement: renderer.domElement,
        markShadowDirty,
        wakeWalkRender
      }),
      setExternalCameraControl,
      setOpenWorldVisualMode,
      setWalkSeason,
      updateWalkShadowFocus,
      wakeWalkRender,
      setWalkIdleCheck: (fn) => { walkIdleCheck = typeof fn === 'function' ? fn : null; },
      setWalkFrameCallback: (fn) => { walkFrameCallback = typeof fn === 'function' ? fn : null; },
      getWalkPerfInfo: () => ({
        walkIsIdle,
        walkRenderCount,
        pixelRatio: renderer.getPixelRatio(),
        shadowMapEnabled: renderer.shadowMap.enabled,
        drawCalls: renderer.info.render.calls
      }),
      // Route navigation bindings
      computeShortestRoute,
      startRoute: (startId, endId, useEv) => {
        routePlayback = null;
        const route = computeShortestRoute(startId, endId, !!useEv);
        if (!route) return null;
        activeRoute = route;
        routeXray = true;
        buildThreeRouteMeshes(route);
        selectRoom(route.endRoom.id, false);
        const _ic = document.getElementById('info-card');
        if (_ic) _ic.classList.remove('visible');
        currentFloor = route.endRoom.floor === 'all' ? 'all' : route.endRoom.floor;
        applyFloorState();
        // Focus route overview
        let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, avgY = 0;
        route.points.forEach((p) => { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z); avgY += p.y; });
        avgY /= route.points.length;
        const cx = (minX + maxX) * 0.5, cz = (minZ + maxZ) * 0.5;
        const dist = Math.min(130, Math.max(26, maxX - minX, maxZ - minZ) * 1.45 + 24);
        animateCameraTo([cx, avgY, cz], [cx - dist * 0.42, avgY + dist * 0.85, cz + dist * 0.92], 700);
        return route;
      },
      clearRoute: () => {
        routePlayback = null;
        activeRoute = null;
        routeXray = false;
        buildThreeRouteMeshes(null);
        applyFloorState();
      },
      toggleRouteXray: () => {
        if (!activeRoute) return false;
        routeXray = !routeXray;
        applyFloorState();
        return routeXray;
      },
      toggleRoutePlayback: (onStopCb) => {
        if (!activeRoute) return false;
        if (routePlayback) {
          routePlayback = null;
          if (onStopCb) onStopCb();
          return false;
        }
        stopRoutePlaybackHook = () => {
          routePlayback = null;
          if (onStopCb) onStopCb();
        };
        routeXray = true;
        applyFloorState();
        routePlayback = { startTime: performance.now(), duration: Math.max(5500, activeRoute.totalMeters * 85) };
        return true;
      },
      focusRouteStep: (step) => {
        routePlayback = null;
        routeXray = false;
        currentFloor = step.floor;
        applyFloorState();
        animateCameraTo([step.pos.x + 2, step.pos.y, step.pos.z], [step.pos.x - 14, step.pos.y + 32, step.pos.z + 32], 620);
      },
      registerUIHooks: ({ onRenderRoomList, onFloorChange } = {}) => {
        renderRoomListHook = onRenderRoomList || null;
        updateFloorButtonsHook = onFloorChange || null;
      }
    };
}
