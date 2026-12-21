/**
 * Staff Mode Only (?mode=staff): Event & Sports Day Setup Simulator
 * - Exact 1:1 true-meter scale matching Distance Measurement (1.0 Three.js unit = 1.0 m)
 * - Coleman Party Shade Light / 300+ (3.0m × 3.0m × 2.3m, arched canopy + 4 legs, castShadow, max 30)
 * - Dodgeball Court lines (default 20.0m × 10.0m, customizable 16-24m × 8-12m, numbered labels)
 * - Ground-plane drag-and-drop (temporarily pauses OrbitControls), rotation, adjacent +3.0m duplicate
 * - Compact URL-safe Base64 serialization for permalink sharing (?mode=staff&plan=...)
 */
import * as THREE from 'three';

export const MAX_SHADES = 30;
export const SHADE_SIZE_M = 3.0;
export const SHADE_PEAK_H = 2.30;
export const SHADE_ARCH_H = 1.83;
export const SHADE_CORNER_H = 0.90;
export const SHADE_LEG_H = SHADE_ARCH_H; // Legacy export alias

export const DEFAULT_COURT_LEN = 20.0;
export const DEFAULT_COURT_WID = 10.0;

/**
 * Generates a crisp numbered ground/billboard label texture for Dodgeball courts ("コート1", etc.).
 */
function createCourtLabelTexture(labelText, lenM, widM) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 96);

  // Soft translucent dark pill for instant readability over both dirt and artificial turf
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath();
  ctx.roundRect(10, 10, 236, 76, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 32px "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(labelText, 128, 38);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 18px "Noto Sans JP", sans-serif';
  ctx.fillText(`${lenM.toFixed(1)}m × ${widM.toFixed(1)}m`, 128, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Evaluates a point on the Coleman Party Shade Light / 300+ dome canopy surface.
 * Normalized coords u, v ∈ [-1, +1] map to footprint x, z ∈ [-1.5m, +1.5m]:
 *   - Center peak (0, 0)          : y = 2.30m
 *   - 4 arch apexes (±1, 0)/(0,±1): y = 1.83m
 *   - 4 corner tips (±1, ±1)      : y = 0.90m (full 3.00m × 3.00m footprint)
 * Subtle height-based inward taper produces the taut trapezoidal silhouette of the real dome frame.
 */
function evalShadeCanopyPoint(u, v) {
  const half = SHADE_SIZE_M * 0.5; // 1.50m
  const u2 = u * u;
  const v2 = v * v;
  const y = SHADE_PEAK_H - 0.47 * (u2 + v2) - 0.46 * (u2 * v2);
  const hNorm = Math.max(0, (y - SHADE_CORNER_H) / (SHADE_PEAK_H - SHADE_CORNER_H));
  const taper = 1.0 - 0.075 * hNorm;
  return {
    x: u * half * taper,
    y,
    z: v * half * taper
  };
}

/**
 * Builds all shared BufferGeometries for the Coleman Party Shade Light / 300+ once so up to 30
 * placed shades reuse identical GPU buffers with minimal draw & memory overhead.
 */
function createSharedShadeGeometries() {
  const half = SHADE_SIZE_M * 0.5;
  const segs = 16;

  // 1) 16×16 biquadratic dome canopy with 4 crisp parabolic arch openings
  const canopyGeo = new THREE.PlaneGeometry(SHADE_SIZE_M, SHADE_SIZE_M, segs, segs);
  canopyGeo.rotateX(-Math.PI / 2);
  const posAttr = canopyGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const u = Math.max(-1, Math.min(1, posAttr.getX(i) / half));
    const v = Math.max(-1, Math.min(1, posAttr.getZ(i) / half));
    const pt = evalShadeCanopyPoint(u, v);
    posAttr.setXYZ(i, pt.x, pt.y, pt.z);
  }
  canopyGeo.computeVertexNormals();
  canopyGeo.computeBoundingBox();
  canopyGeo.computeBoundingSphere();

  // 2) Top ventilation cap (diameter ~0.56m) + dark vent collar slightly raised over the 2.30m apex
  const ventCapGeo = new THREE.ConeGeometry(0.28, 0.075, 16);
  const ventCollarGeo = new THREE.CylinderGeometry(0.16, 0.21, 0.045, 16);

  // 3) Dark-red arch trim piping along all 4 arch edges (TubeGeometry along exact canopy border)
  const buildEdgeTube = (fixedAxis, fixedVal) => {
    const pts = [];
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const t = -1 + (2 * i) / steps;
      const u = fixedAxis === 'u' ? fixedVal : t;
      const v = fixedAxis === 'v' ? fixedVal : t;
      const p = evalShadeCanopyPoint(u, v);
      pts.push(new THREE.Vector3(p.x * 1.003, p.y - 0.005, p.z * 1.003));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 18, 0.017, 5, false);
  };
  const pipingGeos = [
    buildEdgeTube('v', -1),
    buildEdgeTube('v', 1),
    buildEdgeTube('u', -1),
    buildEdgeTube('u', 1)
  ];

  // 4) Corner frame poles (0.0m -> 0.91m, 3.6cm diameter), base foot caps, and black fabric buckles
  const legGeo = new THREE.CylinderGeometry(0.018, 0.018, SHADE_CORNER_H + 0.02, 8);
  const footGeo = new THREE.CylinderGeometry(0.036, 0.042, 0.025, 8);
  const buckleGeo = new THREE.BoxGeometry(0.058, 0.095, 0.058);

  // 5) Shared hit-proxy volume & selection wireframe outline
  const hitGeo = new THREE.BoxGeometry(SHADE_SIZE_M + 0.16, SHADE_PEAK_H + 0.08, SHADE_SIZE_M + 0.16);
  const selGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(SHADE_SIZE_M + 0.14, SHADE_PEAK_H + 0.10, SHADE_SIZE_M + 0.14));

  return {
    canopyGeo,
    ventCapGeo,
    ventCollarGeo,
    pipingGeos,
    legGeo,
    footGeo,
    buckleGeo,
    hitGeo,
    selGeo
  };
}

/**
 * Instantiates a lightweight Coleman Party Shade Light / 300+ (Darkroom) mesh group from shared
 * geometries & materials.
 * - Outer silver-gray (#cfd4d8) FrontSide with shadowSide: DoubleSide for true arched shadows
 * - Inner Darkroom matte-black (#181a1c) BackSide visible under the 4 arch openings
 * - Dark-red (#a62629) arch piping, floating top vent cap, 4 silver corner poles & black buckles
 */
function buildShadeMeshGroup(sharedMats, sharedGeos) {
  const grp = new THREE.Group();
  const half = SHADE_SIZE_M * 0.5; // 1.50m
  const tagShared = (obj) => {
    obj.userData.isSharedGeometry = true;
    return obj;
  };

  // Outer canopy (silver-gray FrontSide, casts double-sided shadow onto ground)
  const canopyOuter = tagShared(new THREE.Mesh(sharedGeos.canopyGeo, sharedMats.canopyOuter));
  canopyOuter.castShadow = true;
  canopyOuter.receiveShadow = true;
  grp.add(canopyOuter);

  // Inner canopy (Darkroom matte-black BackSide — zero Z-fighting against FrontSide)
  const canopyInner = tagShared(new THREE.Mesh(sharedGeos.canopyGeo, sharedMats.canopyInner));
  canopyInner.castShadow = false;
  canopyInner.receiveShadow = true;
  grp.add(canopyInner);

  // Top ventilation cap & dark recessed vent collar at peak y = 2.30m
  const ventCollar = tagShared(new THREE.Mesh(sharedGeos.ventCollarGeo, sharedMats.darkAccent));
  ventCollar.position.set(0, SHADE_PEAK_H + 0.005, 0);
  grp.add(ventCollar);

  const ventCap = tagShared(new THREE.Mesh(sharedGeos.ventCapGeo, sharedMats.canopyOuter));
  ventCap.position.set(0, SHADE_PEAK_H + 0.048, 0);
  ventCap.castShadow = true;
  ventCap.receiveShadow = true;
  grp.add(ventCap);

  // Dark-red arch edge piping on all 4 openings
  for (let i = 0; i < sharedGeos.pipingGeos.length; i++) {
    const pipe = tagShared(new THREE.Mesh(sharedGeos.pipingGeos[i], sharedMats.redPiping));
    pipe.castShadow = false;
    grp.add(pipe);
  }

  // 4 corner silver poles (ground y=0 to corner hem y=0.90m), foot caps, and black corner buckles
  const cornerOff = half - 0.015;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const lx = sx * cornerOff;
    const lz = sz * cornerOff;

    const leg = tagShared(new THREE.Mesh(sharedGeos.legGeo, sharedMats.leg));
    leg.position.set(lx, (SHADE_CORNER_H + 0.02) * 0.5, lz);
    leg.castShadow = true;
    leg.receiveShadow = true;
    grp.add(leg);

    const foot = tagShared(new THREE.Mesh(sharedGeos.footGeo, sharedMats.darkAccent));
    foot.position.set(lx, 0.0125, lz);
    grp.add(foot);

    const buckle = tagShared(new THREE.Mesh(sharedGeos.buckleGeo, sharedMats.darkAccent));
    buckle.position.set(lx, SHADE_CORNER_H - 0.02, lz);
    buckle.castShadow = true;
    grp.add(buckle);
  });

  // Invisible hit-box volume for effortless click/tap & drag selection
  const hitMesh = tagShared(new THREE.Mesh(sharedGeos.hitGeo, sharedMats.hitProxy));
  hitMesh.position.y = (SHADE_PEAK_H + 0.08) * 0.5;
  hitMesh.userData.isEventHitProxy = true;
  grp.add(hitMesh);

  // Selection highlight wireframe outline (visible only when selected)
  const selOutline = tagShared(new THREE.LineSegments(sharedGeos.selGeo, sharedMats.selectLine));
  selOutline.position.y = (SHADE_PEAK_H + 0.10) * 0.5;
  selOutline.visible = false;
  selOutline.userData.isSelectionOutline = true;
  grp.add(selOutline);

  return grp;
}

/**
 * Builds a crisp, Z-fighting-free Dodgeball Court (length L × width W, outer courts 2.0m each end, inner court L-4m × W).
 */
function buildCourtMeshGroup(lengthM, widthM, courtNum, sharedMats) {
  const grp = new THREE.Group();
  const yLine = 0.16; // Cleanly elevated above ground & sports turf (+0.04..+0.12)
  const lineW = 0.14;
  const halfL = lengthM * 0.5;
  const halfW = widthM * 0.5;
  const outerDepth = Math.min(2.0, Math.max(1.2, (lengthM - 6.0) * 0.16));
  const innerHalfL = halfL - outerDepth;

  // Subtle translucent tinted play surface so court footprint is crystal clear on both turf & dirt
  const fillMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(lengthM, widthM),
    sharedMats.courtFill
  );
  fillMesh.rotation.x = -Math.PI / 2;
  fillMesh.position.y = yLine - 0.02;
  fillMesh.renderOrder = 3;
  fillMesh.userData.isEventHitProxy = true;
  grp.add(fillMesh);

  const addLine = (w, d, x, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), sharedMats.courtLine);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, yLine, z);
    m.renderOrder = 4;
    grp.add(m);
  };

  // Outer perimeter (Length along local X, Width along local Z)
  addLine(lengthM + lineW, lineW, 0, -halfW);
  addLine(lengthM + lineW, lineW, 0, halfW);
  addLine(lineW, widthM + lineW, -halfL, 0);
  addLine(lineW, widthM + lineW, halfL, 0);

  // Inner court end lines (separating 2.0m outer courts at left & right ends)
  addLine(lineW, widthM, -innerHalfL, 0);
  addLine(lineW, widthM, innerHalfL, 0);

  // Center line dividing the two inner halves
  addLine(lineW, widthM, 0, 0);

  // Crisp court number badge sprite floating slightly above center
  const badgeTex = createCourtLabelTexture(`コート${courtNum}`, lengthM, widthM);
  const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: false });
  const badge = new THREE.Sprite(badgeMat);
  badge.scale.set(5.4, 2.0, 1);
  badge.position.set(0, 1.35, 0);
  badge.renderOrder = 6;
  badge.userData.isCourtLabel = true;
  grp.add(badge);

  // Selection highlight frame around court perimeter
  const pts = [
    -halfL - 0.25, yLine + 0.06, -halfW - 0.25,
     halfL + 0.25, yLine + 0.06, -halfW - 0.25,
     halfL + 0.25, yLine + 0.06, -halfW - 0.25,
     halfL + 0.25, yLine + 0.06,  halfW + 0.25,
     halfL + 0.25, yLine + 0.06,  halfW + 0.25,
    -halfL - 0.25, yLine + 0.06,  halfW + 0.25,
    -halfL - 0.25, yLine + 0.06,  halfW + 0.25,
    -halfL - 0.25, yLine + 0.06, -halfW - 0.25
  ];
  const selGeo = new THREE.BufferGeometry();
  selGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const selOutline = new THREE.LineSegments(selGeo, sharedMats.selectLine);
  selOutline.visible = false;
  selOutline.userData.isSelectionOutline = true;
  grp.add(selOutline);

  return grp;
}

export class CampusEventPlanner {
  constructor({ scene, camera, controls, domElement, markShadowDirty, isBlockedCb, onChange }) {
    this.scene = scene;
    this.camera = camera;
    this.controls = controls;
    this.domElement = domElement;
    this.markShadowDirty = markShadowDirty || (() => {});
    this.isBlockedCb = isBlockedCb || (() => false);
    this.onChange = onChange || (() => {});

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'StaffEventSetupLayer';
    this.scene.add(this.rootGroup);

    this.items = []; // { id, type: 'shade'|'court', x, z, rotDeg, length?, width?, courtNum?, group }
    this.selectedId = null;
    this.nextIdSeq = 1;
    this.defaultCourtLength = DEFAULT_COURT_LEN;
    this.defaultCourtWidth = DEFAULT_COURT_WID;

    // Shared lightweight materials & geometries (built once, reused across up to 30 shades)
    this.sharedShadeGeos = createSharedShadeGeometries();
    this.sharedMats = {
      canopyOuter: new THREE.MeshStandardMaterial({
        color: 0xcfd4d8, // Coleman Darkroom bright silver-gray exterior
        roughness: 0.70,
        metalness: 0.08,
        side: THREE.FrontSide,
        shadowSide: THREE.DoubleSide
      }),
      canopyInner: new THREE.MeshStandardMaterial({
        color: 0x181a1c, // Darkroom Technology matte-black interior lining
        roughness: 0.88,
        metalness: 0.04,
        side: THREE.BackSide
      }),
      redPiping: new THREE.MeshStandardMaterial({
        color: 0xa62629, // Coleman signature dark-red arch piping
        roughness: 0.55,
        metalness: 0.06
      }),
      leg: new THREE.MeshStandardMaterial({
        color: 0xd0d5dd, // Slim silver aluminum corner frame legs
        roughness: 0.35,
        metalness: 0.55
      }),
      darkAccent: new THREE.MeshStandardMaterial({
        color: 0x181a1c, // Corner buckles, foot caps & top vent collar
        roughness: 0.75,
        metalness: 0.12
      }),
      courtLine: new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -5,
        polygonOffsetUnits: -10
      }),
      courtFill: new THREE.MeshBasicMaterial({
        color: 0xf8fafc,
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -8
      }),
      hitProxy: new THREE.MeshBasicMaterial({ visible: false }),
      selectLine: new THREE.LineBasicMaterial({ color: 0xf59e0b })
    };

    // Raycasting & drag state
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.dragHit = new THREE.Vector3();
    this.dragOffset = new THREE.Vector3();
    this.draggingItem = null;
    this.pointerDownPos = { x: 0, y: 0 };
    this.didDragMove = false;
    this.lastShadowSyncMs = 0;

    this._bindPointerEvents();
  }

  _updatePointerNDC(e) {
    const rect = this.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
  }

  _pickItemAtPointer(e) {
    if (this.items.length === 0) return null;
    this._updatePointerNDC(e);
    const proxies = [];
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      it.group.traverse((ch) => {
        if (ch.isMesh && ch.userData.isEventHitProxy) {
          ch.userData.ownerItemId = it.id;
          proxies.push(ch);
        }
      });
    }
    const hits = this.raycaster.intersectObjects(proxies, false);
    if (hits.length === 0) return null;
    const hitId = hits[0].object.userData.ownerItemId;
    return this.items.find((it) => it.id === hitId) || null;
  }

  _bindPointerEvents() {
    this._onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (this.isBlockedCb()) return;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.didDragMove = false;

      const hitItem = this._pickItemAtPointer(e);
      if (hitItem) {
        this.selectItem(hitItem.id);
        // Pause OrbitControls while dragging the placed shade/court smoothly on the ground
        if (this.raycaster.ray.intersectPlane(this.groundPlane, this.dragHit)) {
          this.draggingItem = hitItem;
          this.dragOffset.set(hitItem.x - this.dragHit.x, 0, hitItem.z - this.dragHit.z);
          this.controls.enabled = false;
          this.domElement.style.cursor = 'grabbing';
        }
      }
    };

    this._onPointerMove = (e) => {
      if (!this.draggingItem) return;
      this._updatePointerNDC(e);
      if (this.raycaster.ray.intersectPlane(this.groundPlane, this.dragHit)) {
        const nx = Math.max(-210, Math.min(80, this.dragHit.x + this.dragOffset.x));
        const nz = Math.max(-115, Math.min(90, this.dragHit.z + this.dragOffset.z));
        this.draggingItem.x = Math.round(nx * 10) / 10;
        this.draggingItem.z = Math.round(nz * 10) / 10;
        this.draggingItem.group.position.set(this.draggingItem.x, 0, this.draggingItem.z);
        this.didDragMove = true;

        // Throttled live shadow update for Coleman shades during drag
        const now = performance.now();
        if (this.draggingItem.type === 'shade' && now - this.lastShadowSyncMs > 70) {
          this.lastShadowSyncMs = now;
          this.markShadowDirty();
        }
      }
    };

    this._onPointerUp = (e) => {
      if (this.draggingItem) {
        const movedShade = this.draggingItem.type === 'shade';
        this.draggingItem = null;
        this.controls.enabled = true;
        this.domElement.style.cursor = '';
        if (movedShade) this.markShadowDirty();
        this._emitChange();
        return;
      }
      // Clicking empty ground deselects cleanly (only if it was a click, not an orbit drag)
      if (this.isBlockedCb()) return;
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist <= 6 && this.selectedId) {
        const hitItem = this._pickItemAtPointer(e);
        if (!hitItem) this.selectItem(null);
      }
    };

    this.domElement.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  getShadeCount() {
    let n = 0;
    for (let i = 0; i < this.items.length; i++) {
      if (this.items[i].type === 'shade') n++;
    }
    return n;
  }

  getCourtCount() {
    let n = 0;
    for (let i = 0; i < this.items.length; i++) {
      if (this.items[i].type === 'court') n++;
    }
    return n;
  }

  getRemainingShades() {
    return Math.max(0, MAX_SHADES - this.getShadeCount());
  }

  getSelectedItem() {
    return this.items.find((it) => it.id === this.selectedId) || null;
  }

  _getPlacementPoint() {
    // Place near current camera look target on the ground (defaults onto the athletic field if outside bounds)
    const tx = this.controls?.target?.x ?? -105;
    const tz = this.controls?.target?.z ?? 25;
    const x = Math.max(-195, Math.min(68, Math.round(tx * 10) / 10));
    const z = Math.max(-105, Math.min(75, Math.round(tz * 10) / 10));
    return { x, z };
  }

  addShade({ x, z, rotDeg = 0, select = true } = {}) {
    if (this.getShadeCount() >= MAX_SHADES) return null;
    const pt = (x === undefined || z === undefined) ? this._getPlacementPoint() : { x, z };
    const id = `ev-shade-${this.nextIdSeq++}`;
    const group = buildShadeMeshGroup(this.sharedMats, this.sharedShadeGeos);
    const rx = Math.round(pt.x * 10) / 10;
    const rz = Math.round(pt.z * 10) / 10;
    const rDeg = ((Math.round(rotDeg) % 360) + 360) % 360;

    group.position.set(rx, 0, rz);
    group.rotation.y = THREE.MathUtils.degToRad(rDeg);
    this.rootGroup.add(group);

    const item = { id, type: 'shade', x: rx, z: rz, rotDeg: rDeg, group };
    this.items.push(item);
    this.markShadowDirty();
    if (select) this.selectItem(id);
    else this._emitChange();
    return item;
  }

  addCourt({ x, z, rotDeg = 0, length = this.defaultCourtLength, width = this.defaultCourtWidth, select = true } = {}) {
    const pt = (x === undefined || z === undefined) ? this._getPlacementPoint() : { x, z };
    const id = `ev-court-${this.nextIdSeq++}`;
    const len = Math.max(12, Math.min(30, Math.round(Number(length) * 10) / 10));
    const wid = Math.max(6, Math.min(18, Math.round(Number(width) * 10) / 10));
    const courtNum = this.getCourtCount() + 1;
    const group = buildCourtMeshGroup(len, wid, courtNum, this.sharedMats);
    const rx = Math.round(pt.x * 10) / 10;
    const rz = Math.round(pt.z * 10) / 10;
    const rDeg = ((Math.round(rotDeg) % 360) + 360) % 360;

    group.position.set(rx, 0, rz);
    group.rotation.y = THREE.MathUtils.degToRad(rDeg);
    this.rootGroup.add(group);

    const item = { id, type: 'court', x: rx, z: rz, rotDeg: rDeg, length: len, width: wid, courtNum, group };
    this.items.push(item);
    if (select) this.selectItem(id);
    else this._emitChange();
    return item;
  }

  selectItem(id) {
    this.selectedId = id;
    this.items.forEach((it) => {
      const isSel = it.id === this.selectedId;
      it.group.traverse((ch) => {
        if (ch.userData.isSelectionOutline) ch.visible = isSel;
      });
    });
    this._emitChange();
  }

  setSelectedRotation(rotDeg) {
    const it = this.getSelectedItem();
    if (!it) return;
    it.rotDeg = ((Math.round(rotDeg) % 360) + 360) % 360;
    it.group.rotation.y = THREE.MathUtils.degToRad(it.rotDeg);
    if (it.type === 'shade') this.markShadowDirty();
    this._emitChange();
  }

  rotateSelectedBy(deltaDeg) {
    const it = this.getSelectedItem();
    if (!it) return;
    this.setSelectedRotation(it.rotDeg + deltaDeg);
  }

  /**
   * Updates default court dimensions and live-rebuilds the currently selected court if one is selected.
   */
  setCourtDimensions(lengthM, widthM) {
    const len = Math.max(12, Math.min(30, Math.round(Number(lengthM) * 10) / 10));
    const wid = Math.max(6, Math.min(18, Math.round(Number(widthM) * 10) / 10));
    this.defaultCourtLength = len;
    this.defaultCourtWidth = wid;

    const sel = this.getSelectedItem();
    if (sel && sel.type === 'court') {
      sel.length = len;
      sel.width = wid;
      this._rebuildCourtVisual(sel);
      this._emitChange();
    }
  }

  _disposeGroup(grp) {
    grp.traverse((obj) => {
      if (obj.geometry && !obj.userData.isSharedGeometry) obj.geometry.dispose();
      if (obj.isSprite && obj.material?.map) {
        obj.material.map.dispose();
        obj.material.dispose();
      }
    });
  }

  _rebuildCourtVisual(item) {
    const isSel = item.id === this.selectedId;
    this.rootGroup.remove(item.group);
    this._disposeGroup(item.group);
    const nextGroup = buildCourtMeshGroup(item.length, item.width, item.courtNum, this.sharedMats);
    nextGroup.position.set(item.x, 0, item.z);
    nextGroup.rotation.y = THREE.MathUtils.degToRad(item.rotDeg);
    nextGroup.traverse((ch) => {
      if (ch.userData.isSelectionOutline) ch.visible = isSel;
    });
    item.group = nextGroup;
    this.rootGroup.add(nextGroup);
  }

  _renumberCourts() {
    let idx = 1;
    this.items.forEach((it) => {
      if (it.type === 'court') {
        if (it.courtNum !== idx) {
          it.courtNum = idx;
          this._rebuildCourtVisual(it);
        }
        idx++;
      }
    });
  }

  /**
   * Duplicates the selected item cleanly:
   * - Shade: places flush next to the selected shade (+3.0m along local +X axis, respecting rotation!)
   * - Court: places adjacent along local +Z axis (+width + 2.0m spacing)
   */
  duplicateSelected() {
    const it = this.getSelectedItem();
    if (!it) return null;
    const rad = THREE.MathUtils.degToRad(it.rotDeg);
    if (it.type === 'shade') {
      if (this.getShadeCount() >= MAX_SHADES) return null;
      // Local +X rotated by Y=rad is (cos(rad), -sin(rad)) in Three.js
      const nx = it.x + Math.cos(rad) * SHADE_SIZE_M;
      const nz = it.z - Math.sin(rad) * SHADE_SIZE_M;
      return this.addShade({ x: nx, z: nz, rotDeg: it.rotDeg, select: true });
    }
    // Court: place parallel beside the selected court (+width + 2.0m lane along local +Z)
    const step = it.width + 2.0;
    const nx = it.x + Math.sin(rad) * step;
    const nz = it.z + Math.cos(rad) * step;
    return this.addCourt({ x: nx, z: nz, rotDeg: it.rotDeg, length: it.length, width: it.width, select: true });
  }

  deleteSelected() {
    if (!this.selectedId) return;
    const idx = this.items.findIndex((it) => it.id === this.selectedId);
    if (idx === -1) return;
    const [removed] = this.items.splice(idx, 1);
    this.rootGroup.remove(removed.group);
    this._disposeGroup(removed.group);
    this.selectedId = null;
    if (removed.type === 'court') this._renumberCourts();
    if (removed.type === 'shade') this.markShadowDirty();
    this._emitChange();
  }

  clearAll() {
    this.items.forEach((it) => {
      this.rootGroup.remove(it.group);
      this._disposeGroup(it.group);
    });
    this.items = [];
    this.selectedId = null;
    this.markShadowDirty();
    this._emitChange();
  }

  exportCompactData() {
    const shades = [];
    const courts = [];
    this.items.forEach((it) => {
      const rx = Math.round(it.x * 10) / 10;
      const rz = Math.round(it.z * 10) / 10;
      const rd = Math.round(it.rotDeg);
      if (it.type === 'shade') {
        shades.push([rx, rz, rd]);
      } else {
        courts.push([rx, rz, rd, Math.round(it.length * 10) / 10, Math.round(it.width * 10) / 10]);
      }
    });
    return { s: shades, c: courts };
  }

  importCompactData(payload) {
    this.clearAll();
    if (!payload || typeof payload !== 'object') return;
    if (Array.isArray(payload.s)) {
      payload.s.slice(0, MAX_SHADES).forEach((entry) => {
        if (Array.isArray(entry) && entry.length >= 2) {
          this.addShade({ x: Number(entry[0]), z: Number(entry[1]), rotDeg: Number(entry[2] || 0), select: false });
        }
      });
    }
    if (Array.isArray(payload.c)) {
      payload.c.slice(0, 20).forEach((entry) => {
        if (Array.isArray(entry) && entry.length >= 2) {
          this.addCourt({
            x: Number(entry[0]),
            z: Number(entry[1]),
            rotDeg: Number(entry[2] || 0),
            length: Number(entry[3] || DEFAULT_COURT_LEN),
            width: Number(entry[4] || DEFAULT_COURT_WID),
            select: false
          });
        }
      });
    }
    this.markShadowDirty();
    this._emitChange();
  }

  _emitChange() {
    this.onChange({
      shadeCount: this.getShadeCount(),
      remainingShades: this.getRemainingShades(),
      courtCount: this.getCourtCount(),
      selected: this.getSelectedItem()
    });
  }
}

/**
 * URL-safe Base64 encoding/decoding helpers for Staff Mode permalink sharing (?mode=staff&plan=...).
 */
export function encodePlanToBase64Url(planObj) {
  const json = JSON.stringify(planObj);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodePlanFromBase64Url(encoded) {
  if (!encoded || typeof encoded !== 'string') return null;
  try {
    const pad = encoded.length % 4 === 0 ? '' : '='.repeat(4 - (encoded.length % 4));
    const b64 = encoded.replace(/-/g, '+').replace(/_/g, '/') + pad;
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  } catch {
    return null;
  }
}
