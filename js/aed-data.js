/**
 * AEDマップモード（?mode=aed ／ 旧 ?mode=bousai・?mode=disaster も後方互換）専用：AED設置場所データ
 *
 * 初任教職員向けに、実物どおりの 2 箇所のみを掲載しています。
 *   1. 事務室（本館1F 屋内） … 建物内部のため屋外3Dボックスは配置せず、AEDマップのピンのみで位置を示す
 *   2. 体育館前（入口左・屋外） … campus-scene.js の体育館入口ポーチ外壁に常設3D AEDボックスあり
 *      （座標は campus-scene.js の GYM_AED_BOX_POS と完全一致させること）
 *
 * 【座標系（実寸 1:1 メートル）】
 * - X軸：東がプラス(+)、西がマイナス(-)
 * - Z軸：南（正門側）がプラス(+)、北（体育館側）がマイナス(-)
 * - Y軸：AEDボックス中心の設置高さ（1F 床 0.0m、体育館入口ポーチ床 0.5m）
 */
export const AED_FLOOR_HEIGHT = 3.6;

export const AED_LOCATIONS = [
  {
    id: 'aed-main-1f-office',
    name: '事務室（本館1F屋内）',
    building: '本館',
    floor: 1,
    indoor: true,
    place: '本館1F 事務室内',
    position: { x: -21.25, y: 1.4, z: 17.0 },
    description: '本館1階・正面玄関西側の事務室内に設置されています。建物内部のため外からは見えません。事務室で職員に声をかけて持ち出してください。'
  },
  {
    id: 'aed-gym-entrance',
    name: '体育館前（入口左外壁）',
    building: '体育館',
    floor: 1,
    indoor: false,
    place: '体育館入口 左側外壁（スロープ上）',
    position: { x: 26.98, y: 1.8, z: -74.0 },
    camOffset: [11, 6, 7],
    description: '屋根付きスロープを登りきった一段高い入口ポーチ、体育館入口ドアのすぐ左側のベージュ外壁に白い壁掛けAEDボックスがあります（扉を開けると警報が鳴ります）。'
  }
];
