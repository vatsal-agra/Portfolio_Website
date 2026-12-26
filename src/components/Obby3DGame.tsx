import { useEffect, useRef, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import * as THREE from 'three';
import { Button } from '@/components/ui/button';
import { BASE, LEVELS, SPAWNS, TRIGGERS, pathBlocks, spawnPlayer, stepPlayer, type Block, type Vec } from '@/games/obby';

const KIND = { path: '#00ff00', light: '#ffffff', dark: '#000000', decoy: '#ffffff', trigger: '#ffffff' };
/** Colour a trigger turns when you aim at it, as in the original. */
const AIM = ['#80ff00', '#ff8000', '#ff0080', '#ffff00', '#00ff00'];
const EYES = 1.65;
const STEP = 1 / 120;

/** The plain white cube face Ursina uses: light grey with a darker edge. */
const cubeTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#adadad';
  c.fillRect(0, 0, 64, 64);
  c.fillStyle = '#dcdcdc';
  c.fillRect(1, 1, 62, 62);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const INSTRUCTIONS = [
  '1) you have to reach the other platform',
  '2) try clicking on the white boxes around you',
  '3) one of those white boxes is a button for opening an obby',
  '4) find that one white box, click on it and the obby will appear',
  '5) complete the obby, reach the other platform',
  '6) if you fall you go back to your last platform',
  '7) stand in the hole on the other platform',
  '8) then click on the box you are standing on, and woohoo!!',
];

export default function Obby3DGame({ onClose }: { onClose: () => void }) {
  const mount = useRef<HTMLDivElement>(null);
  const press = useRef({ x: 0, z: 0, jump: false, click: () => {} });
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(0);
  const [locked, setLocked] = useState(false);
  const [failed, setFailed] = useState(false);
  const [touch] = useState(() => window.matchMedia('(pointer: coarse)').matches);

  useEffect(() => {
    const host = mount.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    host.appendChild(renderer.domElement);
    const el = renderer.domElement;
    el.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#404040');
    const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 200);
    camera.rotation.order = 'YXZ';

    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const texture = cubeTexture();
    const meshes: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>[] = [];
    const solid: Vec[] = [];
    const colorOf = (b: Block) => (b.kind === 'path' ? LEVELS[b.level].color : KIND[b.kind]);
    const add = (b: Block) => {
      const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: texture, color: colorOf(b) }));
      // The original's z axis points forward; three.js points it back, so it is flipped for drawing.
      mesh.position.set(b.pos[0], b.pos[1] - 0.5, -b.pos[2]);
      mesh.userData = b;
      scene.add(mesh);
      meshes.push(mesh);
      solid.push(b.pos);
    };
    BASE.forEach(add);

    let level = 0; // courses opened so far
    let player = spawnPlayer(SPAWNS[0]);
    let yaw = 0;
    let pitch = -0.15;
    let safe = 0; // last platform reached
    const keys = new Set<string>();
    const ray = new THREE.Raycaster();
    const centre = new THREE.Vector2(0, 0);
    let aimed: THREE.Intersection | undefined;

    const near = (l: number) => Math.hypot(player.x - TRIGGERS[l][0], player.z - TRIGGERS[l][2]) < 2 && Math.abs(player.y - TRIGGERS[l][1]) < 2;
    const buildable = (b: Block) => b.kind === 'path' && b.level === 0;

    const click = (remove = false) => {
      if (!aimed) return;
      const mesh = aimed.object as (typeof meshes)[number];
      const b = mesh.userData as Block;
      if (buildable(b)) {
        // As in the original, green blocks can be built on (left click) and removed (right click).
        if (remove) {
          scene.remove(mesh);
          mesh.material.dispose();
          const i = meshes.indexOf(mesh);
          meshes.splice(i, 1);
          solid.splice(i, 1);
        } else {
          const n = aimed.face!.normal;
          const pos: Vec = [b.pos[0] + Math.round(n.x), b.pos[1] + Math.round(n.y), b.pos[2] - Math.round(n.z)];
          const inside = Math.abs(player.x - pos[0]) < 0.8 && Math.abs(player.z - pos[2]) < 0.8 && player.y < pos[1] && player.y + 1.75 > pos[1] - 1;
          const taken = solid.some((s) => s.every((v, i) => v === pos[i]));
          if (!inside && !taken) add({ pos, kind: 'path', level: 0 });
        }
      } else if (!remove && b.kind === 'trigger' && b.level === level && (level === 0 || near(level))) {
        if (level < LEVELS.length) pathBlocks(level).forEach(add);
        level++;
        setDone(level);
        if (level > LEVELS.length) document.exitPointerLock?.();
      }
    };
    press.current.click = () => click();

    const turn = (dx: number, dy: number, rate: number) => {
      yaw -= dx * rate;
      pitch = Math.max(-1.55, Math.min(1.55, pitch - dy * rate));
    };
    const isLocked = () => document.pointerLockElement === el;
    let drag: number | null = null;
    let dragged = 0;
    const onDown = (e: PointerEvent) => {
      if (isLocked()) return click(e.button === 2);
      drag = e.pointerId;
      dragged = 0;
      el.setPointerCapture(e.pointerId);
      if (e.pointerType === 'mouse') {
        // Browsers can refuse the lock; dragging to look still works then.
        const request = el.requestPointerLock?.() as unknown as Promise<void> | undefined;
        request?.catch?.(() => {});
      }
    };
    const onMove = (e: PointerEvent) => {
      if (isLocked()) turn(e.movementX, e.movementY, 0.0022);
      else if (drag === e.pointerId) {
        dragged += Math.abs(e.movementX) + Math.abs(e.movementY);
        turn(e.movementX, e.movementY, 0.006);
      }
    };
    const onUp = (e: PointerEvent) => {
      if (drag === e.pointerId && e.pointerType !== 'mouse' && dragged < 8) click();
      drag = null;
    };
    const onLock = () => setLocked(isLocked());
    const onKey = (e: KeyboardEvent) => {
      const down = e.type === 'keydown';
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (down && e.code === 'KeyR' && !e.ctrlKey && !e.metaKey) return setRun((n) => n + 1);
      if (down) keys.add(e.code);
      else keys.delete(e.code);
    };
    const noMenu = (e: Event) => e.preventDefault();
    const blur = () => keys.clear();
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('contextmenu', noMenu);
    document.addEventListener('pointerlockchange', onLock);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    window.addEventListener('blur', blur);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    let frame = 0;
    let last = performance.now();
    let owed = 0;
    const has = (...codes: string[]) => (codes.some((c) => keys.has(c)) ? 1 : 0);
    const loop = (now: number) => {
      owed += Math.min(0.1, (now - last) / 1000);
      last = now;
      let side = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft') + press.current.x;
      let ahead = has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown') + press.current.z;
      const length = Math.max(1, Math.hypot(side, ahead));
      side /= length;
      ahead /= length;
      const sin = Math.sin(yaw);
      const cos = Math.cos(yaw);
      while (owed >= STEP) {
        owed -= STEP;
        stepPlayer(player, solid, side * cos - ahead * sin, side * sin + ahead * cos, keys.has('Space') || press.current.jump, STEP);
        if (player.grounded) for (let l = safe + 1; l < SPAWNS.length; l++) if (near(l)) safe = l;
        if (player.y < -14) player = spawnPlayer(SPAWNS[safe]);
      }
      camera.position.set(player.x, player.y + EYES, -player.z);
      camera.rotation.set(pitch, yaw, 0);

      camera.updateMatrixWorld();
      ray.setFromCamera(centre, camera);
      const hit = ray.intersectObjects(meshes, false)[0];
      if (hit?.object !== aimed?.object) {
        if (aimed) {
          const old = aimed.object as (typeof meshes)[number];
          old.material.color.set(colorOf(old.userData as Block));
        }
        if (hit) {
          const mesh = hit.object as (typeof meshes)[number];
          const b = mesh.userData as Block;
          if (b.kind === 'decoy') mesh.material.color.set('#ffff00');
          else if (b.kind === 'trigger') mesh.material.color.set(AIM[b.level]);
          else mesh.material.color.lerp(new THREE.Color('#ffffff'), 0.25);
        }
      }
      aimed = hit;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      if (isLocked()) document.exitPointerLock();
      document.removeEventListener('pointerlockchange', onLock);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', blur);
      meshes.forEach((m) => m.material.dispose());
      geometry.dispose();
      texture.dispose();
      renderer.dispose();
      el.remove();
    };
  }, [run]);

  const restart = () => {
    setDone(0);
    setRun((n) => n + 1);
  };
  useEffect(() => setDone(0), [run]);

  const won = done > LEVELS.length;
  const stick = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId);
    const x = (e.clientX - box.left - box.width / 2) / (box.width / 2);
    const z = (box.top + box.height / 2 - e.clientY) / (box.height / 2);
    const size = Math.max(1, Math.hypot(x, z));
    Object.assign(press.current, { x: x / size, z: z / size });
  };
  const letGo = () => Object.assign(press.current, { x: 0, z: 0 });

  return (
    <div className="bg-black p-4 text-white sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xl font-semibold">3D Obstacle Course</p>
        <div className="flex">
          <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 hover:text-white" onClick={restart}>
            <RotateCcw className="mr-2 h-4 w-4" /> Restart
          </Button>
          <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 hover:text-white" onClick={onClose}>
            <X className="mr-2 h-4 w-4" /> Close
          </Button>
        </div>
      </div>

      <div className="relative h-[min(66svh,600px)] select-none overflow-hidden rounded-md bg-[#404040]">
        <div ref={mount} className="absolute inset-0" />
        {failed && <p className="absolute inset-0 grid place-items-center p-8 text-center">This game needs WebGL, which this browser has turned off.</p>}

        <span className="pointer-events-none absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#ff0080]" />
        <ol className={`pointer-events-none absolute left-3 top-3 space-y-0.5 text-sm leading-snug [text-shadow:0_1px_2px_#000] ${done ? 'hidden' : ''} ${touch ? 'max-w-[62%] text-xs' : ''}`}>
          {INSTRUCTIONS.map((line) => <li key={line}>{line}</li>)}
        </ol>
        <ul className="pointer-events-none absolute right-3 z-10 top-3 text-right font-medium [text-shadow:0_1px_2px_#000]">
          {[1, 2, 3, 4].filter((l) => done > l).map((l) => (
            <li key={l} style={{ color: AIM[l] }}>level {l} complete</li>
          ))}
          {won && <li style={{ color: AIM[4] }}>wow you won! good job! :)</li>}
        </ul>

        {won && (
          <div className="absolute inset-0 grid place-content-center gap-5 bg-black/75 p-6 text-center">
            <p className="text-3xl font-bold text-[#ff4d4d] sm:text-4xl">
              wow!!!!! congratulations
              <br />
              you just finished the hardest obby
            </p>
            <Button className="mx-auto" onClick={restart}>Play again</Button>
          </div>
        )}
        {!locked && !touch && !won && !failed && (
          <p className="pointer-events-none absolute inset-x-0 bottom-6 mx-auto w-fit rounded-md bg-white px-5 py-3 font-semibold text-foreground">
            Click the game to look around
          </p>
        )}
        {touch && !won && (
          <>
            <div
              onPointerDown={stick}
              onPointerMove={(e) => e.buttons && stick(e)}
              onPointerUp={letGo}
              onPointerCancel={letGo}
              aria-label="Move"
              className="absolute bottom-4 left-4 grid h-28 w-28 touch-none place-items-center rounded-full border-2 border-white/60 bg-white/10 text-sm"
            >
              Move
            </div>
            <div className="absolute bottom-4 right-4 flex flex-col gap-3">
              <button onPointerDown={() => press.current.click()} className="h-14 w-20 touch-none rounded-md bg-white/20 font-medium">
                Click
              </button>
              <button
                onPointerDown={() => (press.current.jump = true)}
                onPointerUp={() => (press.current.jump = false)}
                onPointerCancel={() => (press.current.jump = false)}
                onPointerLeave={() => (press.current.jump = false)}
                className="h-14 w-20 touch-none rounded-md bg-white/30 font-medium"
              >
                Jump
              </button>
            </div>
          </>
        )}
      </div>

      <p className="mt-3 text-center text-sm text-white/75">
        {touch
          ? 'Drag anywhere to look around. Aim the pink dot at a box and press Click.'
          : 'WASD to move, mouse to look, Space to jump, click to press a box, R to restart, Esc to free the mouse.'}
      </p>
    </div>
  );
}
