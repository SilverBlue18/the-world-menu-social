// D · PAPER WORLD v2 (user: "I like the pop-up book, but every version looks flat").
// Against flatness: real paper (fibre texture + micro-relief bump, visible thickness, WHITE CORE on every cut edge),
// layers spread deep in space and leaning on fold tabs so they shadow each other, curved pages with a page block,
// warm key + cool back/rim light + a glowing paper lantern, low close camera, and post-processing:
// N8AO ambient occlusion (contact shadows between paper layers), depth of field, vignette, SMAA. Tone mapping ACES.
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO, DepthOfField, Vignette, SMAA } from "@react-three/postprocessing";
import * as THREE from "three";
import { B2 } from "../brand/BrandV2";

const W = 1080, H = 1920;
const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// ---------- procedural textures (deterministic) ----------
const paperTex = (() => { let cache: { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null = null; return () => {
  if (cache) return cache;
  const mk = (bumpy: boolean) => { const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!; const r = rnd(bumpy ? 7 : 3);
    g.fillStyle = bumpy ? "#808080" : "#ffffff"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { const x = r() * 512, y = r() * 512, l = 4 + r() * 18, a = r() * Math.PI; const v = bumpy ? (r() > 0.5 ? 150 : 100) : 225 + r() * 30;
      g.strokeStyle = `rgba(${v},${v},${v},${bumpy ? 0.35 : 0.25})`; g.lineWidth = 0.6 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); if (!bumpy) t.colorSpace = THREE.SRGBColorSpace; return t; };
  cache = { map: mk(false), bump: mk(true) }; return cache; }; })();
const woodTex = (() => { let t: THREE.CanvasTexture | null = null; return () => {
  if (t) return t; const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const g = c.getContext("2d")!; const r = rnd(11);
  g.fillStyle = "#6B4129"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 160; i++) { const y = r() * 256; g.strokeStyle = `rgba(${40 + r() * 30},${22 + r() * 15},${12},${0.25 + r() * 0.3})`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 4); g.stroke(); }
  t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 6); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();

// ---------- one cut piece of coloured paper: coloured face, white core on the cut edges ----------
const Paper: React.FC<{ pts: [number, number][]; color: string; pos: [number, number, number]; rot?: [number, number, number]; tab?: boolean; depth?: number }> = ({ pts, color, pos, rot = [0, 0, 0], tab = true, depth = 0.028 }) => {
  const { geo, mats } = useMemo(() => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1, curveSegments: 32 });
    const { map, bump } = paperTex();
    const face = new THREE.MeshStandardMaterial({ color, map, bumpMap: bump, bumpScale: 0.6, roughness: 0.92 });
    const core = new THREE.MeshStandardMaterial({ color: "#F4EFE4", roughness: 0.95 });
    return { geo, mats: [face, core] };
  }, [pts, color, depth]);
  const minX = Math.min(...pts.map((p) => p[0])), maxX = Math.max(...pts.map((p) => p[0]));
  return (
    <group position={pos} rotation={rot}>
      <mesh geometry={geo} material={mats} castShadow receiveShadow />
      {tab && <mesh position={[(minX + maxX) / 2, 0.004, 0.09]} rotation={[-Math.PI / 2 + 0.25, 0, 0]} castShadow receiveShadow>
        <planeGeometry args={[(maxX - minX) * 0.9, 0.18]} /><meshStandardMaterial color={color} roughness={0.95} side={THREE.DoubleSide} /></mesh>}
    </group>
  );
};
const mountain = (w: number, h: number, peaks: number, seed: number): [number, number][] => { const r = rnd(seed); const p: [number, number][] = [[-w / 2, 0]];
  for (let i = 0; i < peaks; i++) { const x0 = -w / 2 + (i + 0.5) * w / peaks, ph = h * (0.65 + r() * 0.35); p.push([x0 - w / peaks * 0.35, ph * 0.55], [x0 - w / peaks * 0.08, ph * 0.95], [x0, ph], [x0 + w / peaks * 0.1, ph * 0.9], [x0 + w / peaks * 0.38, ph * 0.5]); }
  p.push([w / 2, 0]); return p; };
const wave = (w: number, h: number, n: number, ph = 0): [number, number][] => { const p: [number, number][] = [[-w / 2, 0]]; for (let i = 0; i <= n * 10; i++) { const x = -w / 2 + w * i / (n * 10); p.push([x, h + 0.07 * Math.sin(i / 10 * Math.PI * 2 + ph)]); } p.push([w / 2, 0]); return p; };
const circle = (r: number, n = 48): [number, number][] => Array.from({ length: n }, (_, i) => [r * Math.cos(i / n * Math.PI * 2), r * Math.sin(i / n * Math.PI * 2) + r]);
const jar = (s: number): [number, number][] => [[-0.3 * s, 0], [-0.42 * s, 0.28 * s], [-0.4 * s, 0.6 * s], [-0.24 * s, 0.74 * s], [-0.26 * s, 0.84 * s], [0.26 * s, 0.84 * s], [0.24 * s, 0.74 * s], [0.4 * s, 0.6 * s], [0.42 * s, 0.28 * s], [0.3 * s, 0]];
const cloud = (w: number): [number, number][] => { const p: [number, number][] = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * i / 40; p.push([-w / 2 * Math.cos(a), 0.05 + Math.sin(a) * w * 0.22 * (1 + 0.25 * Math.sin(a * 5))]); } return p; };

// ---------- the open book: curved pages + page block + cover ----------
const Page: React.FC<{ side: 1 | -1 }> = ({ side }) => {
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(2.75, 3.5, 40, 4); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), u = (x + 1.375) / 2.75, d = side > 0 ? u : 1 - u; p.setZ(i, 0.16 * Math.pow(1 - d, 3) + 0.03 * Math.sin(d * Math.PI)); }
    g.computeVertexNormals(); return g; }, [side]);
  const { map, bump } = paperTex();
  return <mesh geometry={geo} position={[side * 1.4, 0.2, 0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow castShadow>
    <meshStandardMaterial color="#E6DAC2" map={map} bumpMap={bump} bumpScale={0.4} roughness={0.95} side={THREE.DoubleSide} /></mesh>;
};
const Book: React.FC = () => (
  <group>
    <mesh position={[0, 0.07, 0.6]} castShadow receiveShadow><boxGeometry args={[5.9, 0.12, 3.75]} /><meshStandardMaterial color={B2.tomato} roughness={0.7} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 1.4, 0.15, 0.6]} castShadow receiveShadow><boxGeometry args={[2.75, 0.07, 3.5]} /><meshStandardMaterial color="#EDE4D0" roughness={1} /></mesh>)}
    {[-1, 1].map((s) => [0, 1, 2, 3].map((k) => <mesh key={`${s}${k}`} position={[s * 1.4, 0.125 + k * 0.016, 2.352]}><boxGeometry args={[2.72, 0.004, 0.004]} /><meshStandardMaterial color="#cfc3a8" /></mesh>))}
    <Page side={-1} /><Page side={1} />
  </group>
);

const Cam: React.FC = () => { const { camera } = useThree(); const c = camera as THREE.PerspectiveCamera;
  c.position.set(0.15, 2.25, 6.5); c.fov = 50; c.aspect = W / H; c.near = 0.1; c.far = 80; c.lookAt(0.2, 1.1, 0.1); c.updateProjectionMatrix(); return null; };

export const FrameD2: React.FC = () => {
  const wood = woodTex();
  return (
    <AbsoluteFill style={{ background: "#1c120c" }}>
      <ThreeCanvas width={W} height={H} shadows={{ type: THREE.PCFSoftShadowMap }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace }}>
        <Cam />
        <color attach="background" args={["#24160f"]} />
        <fog attach="fog" args={["#24160f", 9, 22]} />
        <hemisphereLight args={["#ffe9cf", "#4a3020", 0.9]} />
        {/* warm key from the top-left window */}
        <directionalLight position={[-5, 7, 5]} intensity={3.6} color="#ffe2b8" castShadow shadow-mapSize={[4096, 4096]} shadow-radius={6}
          shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0002} shadow-normalBias={0.02} />
        {/* cool back light: separates every paper layer with a rim */}
        <directionalLight position={[3, 4, -6]} intensity={2.2} color="#9fc6d4" />
        {/* the paper lantern glow */}
        <pointLight position={[1.45, 2.25, 0.15]} intensity={5} distance={4} color="#ff9a52" castShadow />
        {/* table + far room bokeh */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial map={wood} roughness={0.7} /></mesh>
        {[[-4, 3.5, -9, "#ffb46a"], [3.5, 4.2, -10, "#ffd29a"], [-1.5, 5.5, -12, "#ff9a52"], [5.5, 2.8, -8, "#ffcf8a"], [-6, 2.2, -7, "#ffbf7a"]].map(([x, y, z, c], i) =>
          <mesh key={i} position={[x as number, y as number, z as number]}><sphereGeometry args={[0.35, 16, 16]} /><meshBasicMaterial color={c as string} toneMapped={false} /></mesh>)}
        <Book />
        {/* ===== the pop-up, back to front ===== */}
        <Paper pts={circle(0.5)} color={B2.tomato} pos={[1.15, 2.2, -1.35]} rot={[0.05, -0.05, 0]} tab={false} />
        <Paper pts={cloud(1.3)} color="#F4EADA" pos={[-1.0, 2.55, -1.25]} rot={[0.05, 0.1, 0]} tab={false} />
        <Paper pts={mountain(5.3, 2.35, 4, 3)} color="#B9C6A6" pos={[0, 0.19, -1.25]} rot={[-0.08, 0, 0]} />
        <Paper pts={mountain(5.2, 1.75, 3, 9)} color="#7F9A64" pos={[0, 0.19, -0.7]} rot={[-0.05, 0, 0]} />
        <Paper pts={cloud(0.9)} color="#FBF5EA" pos={[1.6, 1.55, -0.55]} rot={[0.03, -0.1, 0]} tab={false} />
        <Paper pts={mountain(5.0, 1.15, 5, 21)} color={B2.olive} pos={[0, 0.19, -0.2]} rot={[-0.03, 0, 0]} />
        {/* the junk on the waves, with layered sails */}
        <group position={[-0.95, 0.19, 0.25]} rotation={[0, 0.12, 0]}>
          <Paper pts={[[-0.78, 0.36], [0.82, 0.36], [0.6, 0.1], [-0.55, 0.1]]} color="#5E3B26" pos={[0, 0, 0]} />
          <Paper pts={[[0, 0.37], [0, 1.65], [-0.66, 1.4], [-0.74, 0.42]]} color={B2.tomato} pos={[0, 0, 0.05]} tab={false} />
          {[0.6, 0.85, 1.1, 1.35].map((y) => <mesh key={y} position={[-0.36, y, 0.085]}><boxGeometry args={[0.72, 0.012, 0.004]} /><meshStandardMaterial color="#F4EFE4" /></mesh>)}
          <Paper pts={[[0.14, 0.37], [0.14, 1.28], [0.6, 1.08], [0.64, 0.42]]} color="#EE5266" pos={[0, 0, 0.1]} tab={false} />
          <mesh position={[0.02, 0.95, 0.07]}><boxGeometry args={[0.03, 1.4, 0.03]} /><meshStandardMaterial color="#3b2416" /></mesh>
        </group>
        <Paper pts={wave(5.2, 0.36, 5, 0)} color="#2E5E66" pos={[0, 0.19, 0.45]} rot={[-0.06, 0, 0]} />
        <Paper pts={wave(5.2, 0.24, 6, 1.4)} color="#4C7F86" pos={[0, 0.19, 0.8]} rot={[-0.04, 0, 0]} />
        {/* the fermenting jars, the hero, front right, one with fish tails in it */}
        {[[0.55, 1.35, 1.0, "#B0673C"], [1.2, 1.5, 0.82, "#9A5A33"], [1.72, 1.25, 0.66, "#C47A48"]].map(([x, z, s, c], i) => (
          <group key={i} position={[x as number, 0.19, z as number]} rotation={[0, -0.25, 0]}>
            <Paper pts={jar(s as number)} color={c as string} pos={[0, 0, 0]} depth={0.05} />
            <Paper pts={[[-0.41 * (s as number), 0.4 * (s as number)], [0.41 * (s as number), 0.4 * (s as number)], [0.42 * (s as number), 0.5 * (s as number)], [-0.42 * (s as number), 0.5 * (s as number)]]} color={B2.olive} pos={[0, 0, 0.055]} depth={0.01} tab={false} />
            {i === 0 && <>{/* two fish heads-down in the brine: body + forked tail, silver */}
              <group position={[0.1, 0.8, 0.02]} rotation={[0, 0, -0.35]}><Paper pts={[[-0.06, 0], [0.06, 0], [0.09, 0.2], [0.05, 0.32], [0.16, 0.44], [0.02, 0.38], [-0.02, 0.38], [-0.16, 0.44], [-0.05, 0.32], [-0.09, 0.2]]} color="#B9C6C3" pos={[0, 0, 0]} tab={false} /></group>
              <group position={[-0.16, 0.8, 0.035]} rotation={[0, 0, 0.3]}><Paper pts={[[-0.05, 0], [0.05, 0], [0.08, 0.17], [0.04, 0.27], [0.14, 0.38], [0.02, 0.33], [-0.02, 0.33], [-0.14, 0.38], [-0.04, 0.27], [-0.08, 0.17]]} color="#9FAEAB" pos={[0, 0, 0]} tab={false} /></group></>}
          </group>))}
        {/* paper lantern on a string */}
        <group position={[1.45, 2.25, 0.15]}>
          <mesh position={[0, 0.6, 0]}><boxGeometry args={[0.008, 1.2, 0.008]} /><meshStandardMaterial color="#2B2B2B" /></mesh>
          <mesh><sphereGeometry args={[0.2, 24, 16]} /><meshStandardMaterial color="#ff6a3a" emissive="#ff6a3a" emissiveIntensity={1.6} roughness={0.9} /></mesh>
          {[-0.2, 0.2].map((y) => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.09, 0.09, 0.05, 20]} /><meshStandardMaterial color="#2B2B2B" /></mesh>)}
        </group>
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={0.4} intensity={2.0} distanceFalloff={0.6} quality="high" halfRes={false} />
          <DepthOfField worldFocusDistance={6.2} worldFocusRange={3.2} bokehScale={4} />
          <Vignette eskil={false} offset={0.3} darkness={0.6} />
          <SMAA />
        </EffectComposer>
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 620, background: "linear-gradient(180deg, rgba(0,0,0,.6), rgba(0,0,0,.2) 60%, rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 70, right: 150, top: 250, textAlign: "center", fontFamily: "Inter" }}>
        <div style={{ fontWeight: 800, fontSize: 68, lineHeight: 1.08, color: "#fff", textShadow: "0 3px 6px rgba(0,0,0,.8)" }}>people fermented <span style={{ color: "#FF4A5F" }}>fish</span></div>
        <div style={{ fontWeight: 600, fontSize: 34, color: B2.cream, marginTop: 12, textShadow: "0 2px 6px rgba(0,0,0,.8)" }}>on faisait fermenter du poisson</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center" }}><div style={{ background: B2.olive, color: B2.cream, fontFamily: "Inter", fontWeight: 800, fontSize: 36, padding: "12px 28px", borderRadius: 40, letterSpacing: 3, boxShadow: "0 8px 24px rgba(0,0,0,.35)" }}>SOUTHERN CHINA</div></div>
    </AbsoluteFill>
  );
};
