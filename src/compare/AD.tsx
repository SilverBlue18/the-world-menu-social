// Style-frame comparison for the reimagined ketchup video (user: "do A and D"):
//  A · A WORLD ON A PLATE: a 3D tilt-shift miniature. The plate is the world, a glossy ketchup sea, food islands,
//      little ships on the trade route. CC0 Kenney models (food, pirate, nature kits) + real lights and soft shadows.
//  D · PAPER WORLD: a pop-up book on a table; each page unfolds into a layered paper scene (here: southern China).
// Both show the same beat ("In southern China, people fermented fish…") with the channel captions on top.
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Model, useModels, CameraRig } from "../three3d/kit";
import { useThree } from "@react-three/fiber";
import { B2 } from "../brand/BrandV2";

const W = 1080, H = 1920;
const ClayJar: React.FC<{ h: number; position: [number, number, number]; color?: string }> = ({ h, position, color = "#B0673C" }) => {
  const geo = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.32, 0], [0.42, 0.25], [0.44, 0.55], [0.34, 0.8], [0.22, 0.9], [0.24, 1.0], [0, 1.0]].map(([x, y]) => new THREE.Vector2(x * h, y * h)), 40), [h]);
  return <group position={position}><mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial color={color} roughness={0.75} /></mesh>
    <mesh position={[0, h * 0.62, 0]}><cylinderGeometry args={[h * 0.445, h * 0.445, h * 0.1, 40]} /><meshStandardMaterial color="#3E5F3A" roughness={0.8} /></mesh></group>;
};
const PCam: React.FC<{ pos: [number, number, number]; look: [number, number, number]; fov: number }> = ({ pos, look, fov }) => {
  const { camera, set } = useThree(); const c = camera as THREE.PerspectiveCamera;
  c.position.set(...pos); c.fov = fov; c.aspect = W / H; c.near = 0.1; c.far = 200; c.lookAt(...look); c.updateProjectionMatrix(); c.updateMatrixWorld(); return null;
};
const Cap: React.FC<{ a: string; hl: string; b?: string; fr: string }> = ({ a, hl, b = "", fr }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 620, background: "linear-gradient(180deg, rgba(0,0,0,.62), rgba(0,0,0,.25) 60%, rgba(0,0,0,0))" }} />
    <div style={{ position: "absolute", left: 70, right: 150, top: 250, textAlign: "center", fontFamily: "Inter" }}>
      <div style={{ fontWeight: 800, fontSize: 68, lineHeight: 1.08, color: "#fff", textShadow: "0 3px 6px rgba(0,0,0,.8)" }}>{a}<span style={{ color: "#FF4A5F" }}>{hl}</span>{b}</div>
      <div style={{ fontWeight: 600, fontSize: 34, color: B2.cream, marginTop: 12, textShadow: "0 2px 6px rgba(0,0,0,.8)" }}>{fr}</div>
    </div>
  </>
);
// fake tilt-shift: blur the top and bottom bands of the frame
const TiltShift: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 560, backdropFilter: "blur(10px)", WebkitMaskImage: "linear-gradient(180deg, #000 30%, transparent)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 520, backdropFilter: "blur(12px)", WebkitMaskImage: "linear-gradient(0deg, #000 35%, transparent)" }} />
  </>
);

// ================= A · A WORLD ON A PLATE =================
const MA = {
  plate: "3d/food/plate-dinner.glb", fries: "3d/food/fries.glb", bottle: "3d/food/bottle-ketchup.glb", fish: "3d/food/fish.glb",
  soy: "3d/food/soy.glb", pot: "3d/food/pot-stew-lid.glb", chop: "3d/food/chopstick.glb", tomato: "3d/food/tomato.glb",
  mush: "3d/food/mushroom.glb", ship: "3d/pirate/ship-medium.glb", shipL: "3d/pirate/ship-large.glb", palm: "3d/pirate/palm-detailed-bend.glb",
  rocks: "3d/pirate/rocks-sand-a.glb", rocks2: "3d/pirate/rocks-sand-c.glb", patch: "3d/pirate/patch-sand-foliage.glb", barrel: "3d/pirate/barrel.glb",
};
const PorcelainPlate: React.FC = () => {
  const geo = useMemo(() => new THREE.LatheGeometry([[0, 0.02], [4.3, 0.02], [4.45, 0.08], [4.7, 0.3], [5.2, 0.5], [5.35, 0.48], [5.3, 0.36], [4.6, 0.1], [4.4, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 96), []);
  return <mesh geometry={geo} castShadow receiveShadow><meshPhysicalMaterial color="#FBF8F1" roughness={0.25} clearcoat={0.6} side={THREE.DoubleSide} /></mesh>;
};
const KetchupSea: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.CircleGeometry(4.3, 160, 0, Math.PI * 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.03 * Math.sin(x * 4.2) * Math.cos(y * 3.6) + 0.02 * Math.sin((x + y) * 7)); }
    g.computeVertexNormals(); return g;
  }, []);
  return <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]} receiveShadow>
    <meshPhysicalMaterial color="#C11F2E" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} sheen={0.3} />
  </mesh>;
};
const Route: React.FC<{ pts: [number, number][] }> = ({ pts }) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0.16, z))), [pts]);
  return <>{Array.from({ length: 34 }).map((_, i) => { const p = curve.getPoint(i / 33); return <mesh key={i} position={p}><sphereGeometry args={[0.035, 10, 10]} /><meshStandardMaterial color={B2.cream} /></mesh>; })}</>;
};
const Island: React.FC<{ x: number; z: number; r: number; children?: React.ReactNode; m: Record<string, any> }> = ({ x, z, r, children, m }) => (
  <group position={[x, 0.04, z]}>
    <mesh position={[0, 0.06, 0]} castShadow receiveShadow><cylinderGeometry args={[r, r * 1.15, 0.16, 48]} /><meshStandardMaterial color="#E9D3A6" roughness={0.95} /></mesh>
    <mesh position={[0, 0.15, 0]} receiveShadow><cylinderGeometry args={[r * 0.86, r, 0.04, 48]} /><meshStandardMaterial color="#7FA35B" roughness={1} /></mesh>
    {children}
  </group>
);
export const FrameA: React.FC = () => {
  const m = useModels(Object.values(MA));
  const g = (k: keyof typeof MA) => m![MA[k]];
  return (
    <AbsoluteFill style={{ background: "#2B2B2B" }}>
      <ThreeCanvas width={W} height={H} shadows>
        <PCam pos={[1.6, 9.6, 8.2]} look={[0.4, 0, -0.2]} fov={58} />
        <color attach="background" args={["#3A2A22"]} />
        <hemisphereLight args={["#fff4e0", "#5a3a2a", 1.1]} />
        <directionalLight position={[-6, 12, 5]} intensity={3} color="#fff0d8" castShadow shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} />
        {/* the table */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#6E4630" roughness={0.9} /></mesh>
        {m && <>
          <PorcelainPlate />
          <KetchupSea />
          {/* China island: fish, soy, a stew pot (the fermenting jars), chopsticks */}
          <Island x={1.6} z={-1.4} r={1.15} m={m}>
            <ClayJar h={0.6} position={[0.15, 0.17, 0.05]} /><ClayJar h={0.42} position={[0.55, 0.17, 0.4]} color="#9A5A33" />
            <Model g={g("soy")} look="A" h={0.6} position={[-0.45, 0.17, -0.25]} />
            <Model g={g("fish")} look="A" w={0.75} position={[-0.2, 0.17, 0.55]} rotation={[0, 0.6, 0]} />
            <Model g={g("chop")} look="A" w={0.9} position={[0.55, 0.17, -0.45]} rotation={[0, -0.4, 0]} />
            <Model g={g("palm")} look="A" h={0.9} position={[0.75, 0.17, 0.35]} />
          </Island>
          {/* England island: mushrooms */}
          <Island x={-2.1} z={-0.6} r={0.9} m={m}>
            <Model g={g("mush")} look="A" h={0.5} position={[0, 0.17, 0]} /><Model g={g("mush")} look="A" h={0.32} position={[0.4, 0.17, 0.25]} />
            <Model g={g("barrel")} look="A" h={0.3} position={[-0.35, 0.17, 0.3]} />
          </Island>
          {/* America island: tomatoes */}
          <Island x={-0.9} z={2.0} r={0.85} m={m}>
            <Model g={g("tomato")} look="A" h={0.45} position={[0.1, 0.17, 0]} /><Model g={g("tomato")} look="A" h={0.32} position={[-0.35, 0.17, 0.25]} />
          </Island>
          <Route pts={[[1.2, -0.5], [0.4, -0.9], [-0.6, -1.0], [-1.3, -0.3], [-1.4, 0.9], [-1.0, 1.4]]} />
          <Model g={g("ship")} look="A" w={0.9} position={[0.35, 0.06, -0.75]} rotation={[0, 2.2, 0]} />
          <Model g={g("shipL")} look="A" w={1.0} position={[-1.35, 0.06, 0.6]} rotation={[0, 3.0, 0]} />
          {/* fries fence on the rim + the giant bottle at the edge of the world */}
          {Array.from({ length: 9 }).map((_, i) => { const a = Math.PI * 0.95 + i * 0.13; return <Model key={i} g={g("fries")} look="A" h={0.9} position={[Math.cos(a) * 5.9, 0, Math.sin(a) * 5.9]} rotation={[0, -a, 0]} />; })}
          <Model g={g("bottle")} look="A" h={4.6} position={[4.6, 0, -4.4]} rotation={[0, -0.7, 0]} />
        </>}
      </ThreeCanvas>
      <TiltShift />
      <Cap a="people fermented " hl="fish" fr="on faisait fermenter du poisson" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center" }}><div style={{ background: B2.olive, color: B2.cream, fontFamily: "Inter", fontWeight: 800, fontSize: 36, padding: "12px 28px", borderRadius: 40, letterSpacing: 3 }}>SOUTHERN CHINA</div></div>
    </AbsoluteFill>
  );
};

// ================= D · PAPER WORLD (pop-up book) =================
const Paper: React.FC<{ pts: [number, number][]; color: string; pos: [number, number, number]; rot?: [number, number, number]; depth?: number }> = ({ pts, color, pos, rot = [0, 0, 0], depth = 0.015 }) => {
  const geo = useMemo(() => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 24 }); }, [pts, depth]);
  return <mesh geometry={geo} position={pos} rotation={rot} castShadow receiveShadow><meshStandardMaterial color={color} roughness={1} /></mesh>;
};
const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 24): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const mountain = (w: number, h: number, peaks = 3): [number, number][] => { const p: [number, number][] = [[-w / 2, 0]]; for (let i = 0; i < peaks; i++) { const x0 = -w / 2 + (i + 0.5) * w / peaks; p.push([x0 - w / peaks * 0.3, h * (0.55 + 0.1 * (i % 2))], [x0, h * (0.85 + 0.15 * ((i + 1) % 2))], [x0 + w / peaks * 0.3, h * 0.6]); } p.push([w / 2, 0]); return p; };
const jar = (s: number): [number, number][] => [[-0.32 * s, 0], [-0.4 * s, 0.3 * s], [-0.36 * s, 0.6 * s], [-0.22 * s, 0.72 * s], [-0.24 * s, 0.8 * s], [0.24 * s, 0.8 * s], [0.22 * s, 0.72 * s], [0.36 * s, 0.6 * s], [0.4 * s, 0.3 * s], [0.32 * s, 0]];
const wave = (w: number, h: number, n = 6): [number, number][] => { const p: [number, number][] = [[-w / 2, 0]]; for (let i = 0; i <= n * 8; i++) { const x = -w / 2 + w * i / (n * 8); p.push([x, h + 0.06 * Math.sin(i / 8 * Math.PI * 2)]); } p.push([w / 2, 0]); return p; };
export const FrameD: React.FC = () => (
  <AbsoluteFill style={{ background: "#2B2B2B" }}>
    <ThreeCanvas width={W} height={H} shadows>
      <PCam pos={[0, 4.6, 9.6]} look={[0, 1.0, 0.3]} fov={58} />
      <color attach="background" args={["#5A3A28"]} />
      <hemisphereLight args={["#fff4e6", "#6a4a34", 1.0]} />
      <directionalLight position={[-4, 8, 6]} intensity={2.8} color="#fff1dc" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0003} />
      <pointLight position={[1.5, 2.5, 1.5]} intensity={6} color="#ffb86b" distance={6} />
      {/* table + open book (two pages, slight V) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#6E4630" roughness={0.85} /></mesh>
      <mesh position={[0, 0.06, 0.6]} receiveShadow castShadow><boxGeometry args={[5.6, 0.12, 3.6]} /><meshStandardMaterial color={B2.tomato} roughness={0.8} /></mesh>
      <mesh position={[-1.38, 0.14, 0.6]} rotation={[0, 0, 0.03]} receiveShadow><boxGeometry args={[2.7, 0.05, 3.4]} /><meshStandardMaterial color={B2.cream} roughness={1} /></mesh>
      <mesh position={[1.38, 0.14, 0.6]} rotation={[0, 0, -0.03]} receiveShadow><boxGeometry args={[2.7, 0.05, 3.4]} /><meshStandardMaterial color={B2.cream} roughness={1} /></mesh>
      {/* the pop-up: layered paper planes standing at different depths */}
      <Paper pts={arc(0, 0, 0.55, 0, Math.PI * 2)} color={B2.tomato} pos={[1.2, 2.25, -0.85]} />
      <Paper pts={mountain(5.0, 2.0, 4)} color="#A9B89A" pos={[-2.5 + 2.5, 0.17, -0.9]} />
      <Paper pts={mountain(5.0, 1.45, 3)} color={B2.olive} pos={[0, 0.17, -0.4]} />
      {/* a junk boat in paper on paper waves */}
      <group position={[-0.9, 0.17, 0.15]}>
        <Paper pts={[[-0.7, 0.35], [0.75, 0.35], [0.55, 0.12], [-0.5, 0.12]]} color="#5E3B26" pos={[0, 0, 0]} />
        <Paper pts={[[0, 0.36], [0, 1.6], [-0.62, 1.35], [-0.7, 0.4]]} color={B2.tomato} pos={[0, 0, 0.02]} />
        <Paper pts={[[0.12, 0.36], [0.12, 1.25], [0.55, 1.05], [0.6, 0.4]]} color="#EE5266" pos={[0, 0, 0.02]} />
      </group>
      <Paper pts={wave(5.0, 0.34, 5)} color="#2E5E66" pos={[0, 0.17, 0.45]} />
      <Paper pts={wave(5.0, 0.22, 6)} color="#4C7F86" pos={[0, 0.17, 0.85]} />
      {/* the fermenting jars, front and centre */}
      {[[0.9, 1.25, 1.0], [1.55, 1.35, 0.8], [2.1, 1.15, 0.65]].map(([x, z, s], i) => (
        <group key={i} position={[x, 0.17, z]}>
          <Paper pts={jar(s)} color={["#B0673C", "#9A5A33", "#C47A48"][i]} pos={[0, 0, 0]} depth={0.03} />
          <Paper pts={[[-0.36 * s, 0.42 * s], [0.36 * s, 0.42 * s], [0.38 * s, 0.52 * s], [-0.38 * s, 0.52 * s]]} color={B2.olive} pos={[0, 0, 0.032]} depth={0.005} />
          {i === 0 && <Paper pts={[[-0.05, 0.8 * s], [0.25, 1.05 * s], [0.38, 0.92 * s], [0.08, 0.78 * s]]} color="#C7D0CE" pos={[0, 0, 0.01]} />}
        </group>))}
      {/* paper banner */}
    </ThreeCanvas>
    <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center" }}><div style={{ background: B2.olive, color: B2.cream, fontFamily: "Inter", fontWeight: 800, fontSize: 36, padding: "12px 28px", borderRadius: 40, letterSpacing: 3 }}>SOUTHERN CHINA</div></div>
    <Cap a="people fermented " hl="fish" fr="on faisait fermenter du poisson" />
  </AbsoluteFill>
);


// ================= I · ISO-INFOGRAPHIC (user: "try iso-infographic even") =================
// An isometric diorama of the whole journey on one board, orthographic camera (no perspective), tiles + small food
// models + a dashed route with a ship + leader-line labels with numbers, like lemo-opuscar's "From Bean to Cup".
const ISO_CAM = { pos: new THREE.Vector3(10, 10.9, 10), zoom: 128, target: new THREE.Vector3(0, 0.9, 0) };
const IsoCam: React.FC = () => { const { camera } = useThree(); camera.position.copy(ISO_CAM.pos); camera.lookAt(ISO_CAM.target); (camera as THREE.OrthographicCamera).zoom = ISO_CAM.zoom; camera.updateProjectionMatrix(); return null; };
const isoProject = (x: number, y: number, z: number): [number, number] => {
  const c = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 100); c.position.copy(ISO_CAM.pos); c.lookAt(ISO_CAM.target); c.zoom = ISO_CAM.zoom; c.updateProjectionMatrix(); c.updateMatrixWorld();
  const v = new THREE.Vector3(x, y, z).project(c); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H];
};
const Tile: React.FC<{ x: number; z: number; w: number; d: number; top: string; side: string; h?: number; children?: React.ReactNode }> = ({ x, z, w, d, top, side, h = 0.35, children }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, h, d]} /><meshStandardMaterial color={side} roughness={0.9} /></mesh>
    <mesh position={[0, h + 0.01, 0]} receiveShadow><boxGeometry args={[w * 0.98, 0.02, d * 0.98]} /><meshStandardMaterial color={top} roughness={0.95} /></mesh>
    <group position={[0, h + 0.02, 0]}>{children}</group>
  </group>
);
const MI = { pot: "3d/food/pot-stew-lid.glb", soy: "3d/food/soy.glb", fish: "3d/food/fish.glb", mush: "3d/food/mushroom.glb", barrel: "3d/pirate/barrel.glb",
  tomato: "3d/food/tomato.glb", bottle: "3d/food/bottle-ketchup.glb", ship: "3d/pirate/ship-medium.glb", palm: "3d/pirate/palm-detailed-straight.glb", crate: "3d/pirate/crate.glb" };
const ROUTE_I: [number, number][] = [[1.5, 1.6], [1.6, 0.6], [0.9, -0.2], [-0.4, -0.5], [-1.3, -1.2], [-1.0, -2.2]];
export const FrameI: React.FC = () => {
  const m = useModels(Object.values(MI)); const g = (k: keyof typeof MI) => m![MI[k]];
  const curve = new THREE.CatmullRomCurve3(ROUTE_I.map(([x, z]) => new THREE.Vector3(x, 0.32, z)));
  const lab = (x: number, y: number, z: number, dx: number, dy: number, title: string, sub: string, red?: boolean) => {
    const [px, py] = isoProject(x, y, z), lx = px + dx, ly = py + dy;
    return (<React.Fragment key={title}>
      <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}><path d={`M${px} ${py} L${lx} ${ly}`} stroke={B2.charcoal} strokeWidth="3" /><circle cx={px} cy={py} r="8" fill={B2.charcoal} /></svg>
      <div style={{ position: "absolute", left: lx - (dx < 0 ? 300 : 0), top: ly - 30, width: 300, textAlign: dx < 0 ? "right" : "left", fontFamily: "Inter" }}>
        <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: 3, color: red ? B2.tomato : B2.charcoal }}>{title}</div>
        <div style={{ fontWeight: 600, fontSize: 26, color: "#5a5a5a" }}>{sub}</div>
      </div></React.Fragment>);
  };
  return (
    <AbsoluteFill style={{ background: B2.cream }}>
      <ThreeCanvas width={W} height={H} shadows orthographic>
        <IsoCam />
        <hemisphereLight args={["#ffffff", "#d9cbb2", 1.4]} />
        <directionalLight position={[-5, 12, 6]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0004} />
        {/* sea board */}
        <Tile x={0} z={0} w={4.6} d={5.6} top="#4C7F86" side="#2E5E66" h={0.2} />
        {m && <>
          {/* China */}
          <Tile x={1.35} z={1.9} w={1.6} d={1.4} top="#8FB46A" side="#5E7A45">
            <ClayJar h={0.42} position={[-0.25, 0, 0.1]} /><ClayJar h={0.3} position={[0.05, 0, 0.45]} color="#9A5A33" /><Model g={g("soy")} look="A" h={0.42} position={[0.3, 0, -0.25]} />
            <Model g={g("fish")} look="A" w={0.45} position={[0.25, 0, 0.35]} rotation={[0, 0.8, 0]} /><Model g={g("palm")} look="A" h={0.6} position={[-0.55, 0, -0.45]} />
          </Tile>
          {/* England */}
          <Tile x={-1.25} z={-1.25} w={1.5} d={1.3} top="#9BB07A" side="#6A7D50">
            <Model g={g("mush")} look="A" h={0.35} position={[0, 0, 0]} /><Model g={g("mush")} look="A" h={0.24} position={[0.35, 0, 0.3]} /><Model g={g("barrel")} look="A" h={0.25} position={[-0.4, 0, 0.3]} />
          </Tile>
          {/* America (1812) */}
          <Tile x={-0.7} z={-2.4} w={1.2} d={0.9} top="#A9C27F" side="#6E8F3A">
            <Model g={g("tomato")} look="A" h={0.3} position={[-0.15, 0, 0]} /><Model g={g("tomato")} look="A" h={0.22} position={[0.25, 0, 0.15]} />
          </Tile>
          {/* today: the bottle */}
          <Tile x={1.45} z={-1.9} w={1.0} d={1.0} top={B2.cream} side="#CFC3AC">
            <Model g={g("bottle")} look="A" h={0.85} position={[0, 0, 0]} />
          </Tile>
          {Array.from({ length: 26 }).map((_, i) => { const p = curve.getPoint(i / 25); return <mesh key={i} position={p}><boxGeometry args={[0.08, 0.02, 0.08]} /><meshStandardMaterial color={B2.tomato} /></mesh>; })}
          <Model g={g("ship")} look="A" w={0.55} position={[0.1, 0.2, -0.35]} rotation={[0, 2.3, 0]} />
        </>}
      </ThreeCanvas>
      {lab(1.35, 0.6, 1.9, 150, 230, "1 · SOUTHERN CHINA", "fish fermented: kê-tsiap")}
      {lab(-1.25, 0.6, -1.25, -250, 30, "2 · ENGLAND ~1700", "mushroom, walnut, oyster")}
      {lab(-0.7, 0.5, -2.4, -200, -170, "3 · 1812", "tomato arrives", true)}
      {lab(1.45, 1.1, -1.9, -60, -290, "4 · 1876 → NOW", "Heinz bottles it")}
      <div style={{ position: "absolute", left: 70, top: 1560, fontFamily: "Playfair Display", fontWeight: 900, fontSize: 64, color: B2.charcoal, lineHeight: 1 }}>From fish<br />to fries</div>
      <div style={{ position: "absolute", left: 72, top: 1700, fontFamily: "Inter", fontWeight: 800, fontSize: 24, letterSpacing: 5, color: B2.olive }}>ISOMETRIC JOURNEY · 4 STOPS</div>
      <Cap a="people fermented " hl="fish" fr="on faisait fermenter du poisson" />
    </AbsoluteFill>
  );
};
