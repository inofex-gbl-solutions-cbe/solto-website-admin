import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { applyFinish, buildModel, FINISH_STYLE } from './models';
import { FINISH_LABEL } from './productData';
import type { FinishKey, ModelKey } from './productData';

const HOME = { x: 3.4, y: 1.9, z: 4.2 };

/** Interactive 360 degree viewer: drag to rotate, scroll / pinch to zoom, switch the metal finish. */
export default function Product360({ model, finishes, label }: { model: ModelKey; finishes: FinishKey[]; label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ setFinish: (f: FinishKey) => void; setAuto: (a: boolean) => void; reset: () => void } | null>(null);
  const [finish, setFinish] = useState<FinishKey>(finishes[0]);
  const [auto, setAuto] = useState(true);
  const [ready, setReady] = useState(false);
  const [noGL, setNoGL] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setNoGL(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(4, 6, 5);
    scene.add(key, new THREE.AmbientLight(0xffffff, 0.25));

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
    camera.position.set(HOME.x, HOME.y, HOME.z);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 3.2;
    controls.maxDistance = 11;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2.6;

    const built = buildModel(model, finishes[0]);
    scene.add(built.group);

    // soft contact shadow under the part
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    grd.addColorStop(0, 'rgba(0,0,0,0.35)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.9;
    scene.add(shadow);

    const resize = () => {
      const w = el.clientWidth || 600, h = el.clientHeight || 460;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let idle: number | undefined;
    let wantAuto = true;
    const pause = () => { controls.autoRotate = false; window.clearTimeout(idle); };
    const resume = () => { window.clearTimeout(idle); idle = window.setTimeout(() => { controls.autoRotate = wantAuto; }, 2200); };
    controls.addEventListener('start', pause);
    controls.addEventListener('end', resume);

    let raf = 0;
    const loop = () => { raf = requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera); };
    loop();
    setReady(true);

    api.current = {
      setFinish: (f) => applyFinish(built.materials, f),
      setAuto: (a) => { wantAuto = a; controls.autoRotate = a; },
      reset: () => { camera.position.set(HOME.x, HOME.y, HOME.z); controls.target.set(0, 0, 0); controls.update(); },
    };

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
      ro.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
      });
      built.materials.forEach((m) => m.dispose());
      pmrem.dispose();
      renderer.dispose();
      el.removeChild(renderer.domElement);
      api.current = null;
    };
  }, [model, finishes]);

  useEffect(() => { api.current?.setFinish(finish); }, [finish, ready]);
  useEffect(() => { api.current?.setAuto(auto); }, [auto, ready]);

  if (noGL) {
    return <div className="p360 p360--fallback">3D view is not supported on this device or browser.</div>;
  }

  return (
    <div className="p360" role="group" aria-label={`${label} 360 degree view`}>
      <div ref={host} className="p360-canvas" />
      <span className="p360-badge">360°</span>
      <div className="p360-hint">Drag to rotate · Scroll to zoom</div>
      <div className="p360-tools">
        <button type="button" onClick={() => setAuto((a) => !a)} aria-label={auto ? 'Pause rotation' : 'Start rotation'}>{auto ? <Pause size={16} /> : <Play size={16} />}</button>
        <button type="button" onClick={() => api.current?.reset()} aria-label="Reset view"><RotateCcw size={16} /></button>
      </div>
      {finishes.length > 1 && (
        <div className="p360-finishes" role="radiogroup" aria-label="Finish">
          {finishes.map((f) => (
            <button key={f} type="button" role="radio" aria-checked={finish === f} className={finish === f ? 'on' : ''} onClick={() => setFinish(f)} title={FINISH_LABEL[f]}>
              <i style={{ background: FINISH_STYLE[f].swatch }} /> {FINISH_LABEL[f]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
