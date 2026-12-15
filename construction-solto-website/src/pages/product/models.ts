import * as THREE from 'three';
import type { FinishKey, ModelKey } from './productData';

export const FINISH_STYLE: Record<FinishKey, { color: number; metalness: number; roughness: number; swatch: string }> = {
  zinc: { color: 0xb9c1c8, metalness: 0.95, roughness: 0.34, swatch: '#b9c1c8' },
  steel: { color: 0xdde2e6, metalness: 1, roughness: 0.2, swatch: '#dde2e6' },
  black: { color: 0x2b2e33, metalness: 0.75, roughness: 0.42, swatch: '#2b2e33' },
  brass: { color: 0xc9a24a, metalness: 1, roughness: 0.28, swatch: '#c9a24a' },
};

/** Helical external thread: radius follows a triangle wave along (y - pitch * angle / 2pi), giving a true screw thread. */
function threadGeometry(rMajor: number, rMinor: number, length: number, pitch: number) {
  const around = 72;
  const along = Math.max(48, Math.round((length / pitch) * 16));
  const pos: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= along; j++) {
    const y = -length / 2 + (j / along) * length;
    const dEnd = Math.min(y + length / 2, length / 2 - y);
    const cham = Math.min(1, dEnd / (pitch * 1.3)); // chamfered thread ends
    for (let i = 0; i < around; i++) {
      const th = (i / around) * Math.PI * 2;
      const t = y / pitch - th / (2 * Math.PI);
      const f = Math.abs(2 * (t - Math.floor(t)) - 1); // triangle wave 0..1
      const r = (rMinor + (rMajor - rMinor) * (1 - f)) * (0.78 + 0.22 * cham);
      pos.push(r * Math.cos(th), y, r * Math.sin(th));
    }
  }
  for (let j = 0; j < along; j++) {
    for (let i = 0; i < around; i++) {
      const a = j * around + i;
      const b = j * around + ((i + 1) % around);
      const c = (j + 1) * around + i;
      const d = (j + 1) * around + ((i + 1) % around);
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function hexShape(R: number) {
  const s = new THREE.Shape();
  for (let k = 0; k < 6; k++) {
    const a = Math.PI / 6 + (k * Math.PI) / 3;
    k === 0 ? s.moveTo(R * Math.cos(a), R * Math.sin(a)) : s.lineTo(R * Math.cos(a), R * Math.sin(a));
  }
  s.closePath();
  return s;
}
const circlePath = (r: number) => { const p = new THREE.Path(); p.absarc(0, 0, r, 0, Math.PI * 2, true); return p; };

/** Extrude a flat shape up the Y axis (base at y = 0) with softly rounded edges. */
function extrudeY(shape: THREE.Shape, h: number, bevel = 0.06) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: bevel > 0, bevelThickness: h * bevel, bevelSize: h * bevel * 1.2, bevelSegments: 2, curveSegments: 40, steps: 1 });
  g.rotateX(-Math.PI / 2);
  return g;
}
const hexSolid = (R: number, h: number, holeR = 0) => { const s = hexShape(R); if (holeR) s.holes.push(circlePath(holeR)); return extrudeY(s, h, 0.07); };
const ring = (outer: number, inner: number, h: number) => { const s = new THREE.Shape(); s.absarc(0, 0, outer, 0, Math.PI * 2, false); s.holes.push(circlePath(inner)); return extrudeY(s, h, 0.12); };
const cyl = (r: number, h: number, seg = 40) => new THREE.CylinderGeometry(r, r, h, seg);

function lathePin(r: number, length: number, cham: number, taper = 0) {
  const r0 = r, r1 = r - taper;
  const pts = [[0, -length / 2], [r0 - cham, -length / 2], [r0, -length / 2 + cham], [r1, length / 2 - cham], [r1 - cham, length / 2], [0, length / 2]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 56);
}

export interface Built { group: THREE.Group; materials: THREE.MeshStandardMaterial[] }

export function buildModel(key: ModelKey, finish: FinishKey): Built {
  const st = FINISH_STYLE[finish];
  const main = new THREE.MeshStandardMaterial({ color: st.color, metalness: st.metalness, roughness: st.roughness, side: THREE.DoubleSide });
  const dark = new THREE.MeshStandardMaterial({ color: new THREE.Color(st.color).multiplyScalar(0.72), metalness: st.metalness, roughness: Math.min(1, st.roughness + 0.12), side: THREE.DoubleSide });
  const group = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); group.add(m); return m; };
  const cap = (r: number, y: number, up: boolean) => { const m = add(new THREE.CircleGeometry(r, 40), main, 0, y); m.rotation.x = up ? -Math.PI / 2 : Math.PI / 2; };

  if (key === 'bolt') {
    // M12 hex bolt: head, washer face, smooth shank, rolled thread
    add(hexSolid(10.97, 7.5), main, 0, 0, 0);
    add(cyl(8.6, 0.9), main, 0, -0.45);
    add(cyl(6, 12), main, 0, -6.9);
    add(threadGeometry(6, 4.9, 30, 1.75), main, 0, -27.9);
    cap(4.6, -42.9, false);
  } else if (key === 'nut') {
    // M12 hex nut with a true internal thread
    add(hexSolid(10.97, 10.8, 6.15), main, 0, 0, 0);
    add(threadGeometry(6.05, 4.95, 11.2, 1.75), main, 0, 5.4, 0);
  } else if (key === 'washer') {
    add(ring(12, 6.6, 2.5), main, 0, 0, 0);
    add(ring(9.6, 5.3, 2), main, 0, 2.6, 0);
    add(ring(7.2, 4.3, 1.6), dark, 0, 4.7, 0);
  } else if (key === 'screw') {
    // M10 socket head cap screw
    add(cyl(8.5, 5.5), main, 0, 2.75);
    add(extrudeY((() => { const s = new THREE.Shape(); s.absarc(0, 0, 8.5, 0, Math.PI * 2, false); s.holes.push((() => { const h = new THREE.Path(); for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; k === 0 ? h.moveTo(4.62 * Math.cos(a), 4.62 * Math.sin(a)) : h.lineTo(4.62 * Math.cos(a), 4.62 * Math.sin(a)); } h.closePath(); return h; })()); return s; })(), 4.5, 0), main, 0, 5.5, 0);
    add(cyl(5.4, 0.6), dark, 0, -0.3);
    add(threadGeometry(5, 4.1, 32, 1.5), main, 0, -16.3);
    cap(3.9, -32.3, false);
  } else if (key === 'anchor') {
    // wedge anchor: stud, expansion clip, wedge, washer and nut
    add(cyl(6, 44), main, 0, 22);
    add(cyl(6.9, 22, 40), dark, 0, 17);
    add(new THREE.ConeGeometry(6.6, 8, 40), dark, 0, 4).rotation.x = Math.PI;
    add(threadGeometry(6, 4.9, 66, 1.75), main, 0, 77);
    cap(4.6, 110, true);
    add(ring(12, 6.6, 2.5), main, 0, 88, 0);
    add(hexSolid(10.97, 10.8, 6.15), main, 0, 90.6, 0);
  } else {
    // pins: dowel, taper and small dowel
    const dowel = add(lathePin(5, 42, 0.8), main, -9, 0, 0);
    const taper = add(lathePin(4.2, 46, 0.7, 1.4), main, 3, 0, 4);
    const small = add(lathePin(3, 30, 0.6), dark, 12, -6, -3);
    dowel.rotation.z = 0.06; taper.rotation.z = -0.1; small.rotation.z = 0.18;
  }

  // centre + normalise so every model fills the viewport similarly
  const box = new THREE.Box3().setFromObject(group);
  const c = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const wrap = new THREE.Group();
  group.position.set(-c.x, -c.y, -c.z);
  wrap.add(group);
  wrap.scale.setScalar(3 / Math.max(size.x, size.y, size.z));
  // lean long parts so they read well from the default camera
  if (key === 'bolt' || key === 'screw') wrap.rotation.z = 0.55;
  if (key === 'anchor') wrap.rotation.z = 0.7;
  if (key === 'pin') wrap.rotation.z = 0.9;
  if (key === 'nut') wrap.rotation.x = 0.5;
  if (key === 'washer') wrap.rotation.x = 0.7;
  const out = new THREE.Group();
  out.add(wrap);
  return { group: out, materials: [main, dark] };
}

export function applyFinish(materials: THREE.MeshStandardMaterial[], finish: FinishKey) {
  const st = FINISH_STYLE[finish];
  materials[0].color.setHex(st.color); materials[0].metalness = st.metalness; materials[0].roughness = st.roughness;
  materials[1].color.setHex(st.color).multiplyScalar(0.72); materials[1].metalness = st.metalness; materials[1].roughness = Math.min(1, st.roughness + 0.12);
}
