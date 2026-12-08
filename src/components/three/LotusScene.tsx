"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

type NumRef = React.RefObject<number>;
export type Pointer = { x: number; y: number };

type Props = {
  /** 0..1 scroll progress through the hero */
  scroll: NumRef;
  /** 0 (closed bud) .. 1 (full bloom), tweened by the hero intro */
  bloom: NumRef;
  /** DOM element the lotus sits under (bottom-centre); falls back to screen bottom */
  anchor: React.RefObject<HTMLElement | null>;
  pointer: React.RefObject<Pointer>;
};

// deterministic pseudo-random so renders stay pure
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** A single lotus petal: pointed at both ends, cupped across its width, tip curling outward. */
function petalGeometry({ w = 0.5, len = 1.4, cup = 0.16, curl = 0.28, colors }: { w?: number; len?: number; cup?: number; curl?: number; colors?: [string, string, string] }) {
  const g = new THREE.PlaneGeometry(1, 1, 14, 28);
  const p = g.attributes.position;
  const col: number[] = [];
  const [c0, c1, c2] = (colors ?? ["#c2185b", "#f09ab3", "#fff4f0"]).map((c) => new THREE.Color(c));
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * 2; // -1..1 across
    const v = p.getY(i) + 0.5; // 0..1 along
    const width = Math.sin(Math.PI * Math.pow(v, 0.72)) * w * (1 - 0.2 * v);
    const z = -x * x * cup * (width / w) + v * v * curl;
    p.setXYZ(i, x * width, v * len, z);
    if (v < 0.35) c.copy(c0).lerp(c1, v / 0.35);
    else c.copy(c1).lerp(c2, (v - 0.35) / 0.65);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

const LAYERS = [
  { n: 6, scale: 0.6, closed: 0.08, open: 0.42, offset: 0.0, gold: false },
  { n: 8, scale: 0.82, closed: 0.14, open: 0.82, offset: 0.39, gold: false },
  { n: 10, scale: 1.0, closed: 0.22, open: 1.18, offset: 0.16, gold: false },
  { n: 12, scale: 1.0, closed: 0.45, open: 1.38, offset: 0.27, gold: true },
];

function Lotus({ scroll, bloom, anchor }: Omit<Props, "pointer">) {
  const outer = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const petals = useRef<{ mesh: THREE.Mesh; layer: number; i: number }[]>([]);
  const { size, viewport, gl } = useThree();

  const petalGeo = useMemo(() => petalGeometry({}), []);
  // outer ring: wider petals with a warm gold base fading to blush and white
  const outerGeo = useMemo(() => petalGeometry({ w: 0.6, len: 1.35, cup: 0.2, curl: 0.22, colors: ["#c99a3e", "#f3c2cf", "#fffaf6"] }), []);
  const petalMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, sheen: 1, sheenColor: new THREE.Color("#ffe2b8"), sheenRoughness: 0.4, clearcoat: 0.25, side: THREE.DoubleSide }),
    []
  );
  const goldMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d4a94e", metalness: 1, roughness: 0.2 }), []);

  const placed = useRef(false);
  useFrame((st, dt) => {
    if (!outer.current || !spin.current) return;
    const s = scroll.current ?? 0;
    const b = bloom.current ?? 0;

    // Place the lotus under the anchor element (arch), in world units at z = 0
    const upp = viewport.width / size.width;
    const el = anchor.current;
    const r = el?.getBoundingClientRect();
    const c = gl.domElement.getBoundingClientRect();
    let tx = viewport.width * 0.22, ty = -viewport.height * 0.47, ts = Math.min(viewport.width * 0.13, 0.9);
    if (r && r.width > 0) {
      tx = (r.left + r.width / 2 - c.left - c.width / 2) * upp;
      ty = -(r.bottom - c.top - c.height / 2) * upp + 0.15;
      ts = r.width * upp * 0.3;
    }
    const k = placed.current ? 0.15 : 1;
    placed.current = true;
    outer.current.position.x += (tx - outer.current.position.x) * k;
    outer.current.position.y += (ty - outer.current.position.y) * k;
    const sc = ts * (0.75 + 0.25 * b) * (1 + s * 0.25);
    outer.current.scale.setScalar(outer.current.scale.x + (sc - outer.current.scale.x) * k);

    // slow turn, faster as you scroll
    spin.current.rotation.y += dt * (0.12 + s * 0.6);

    // bloom: each layer opens from a bud to full flower
    const eased = 1 - Math.pow(1 - Math.min(1, b), 3);
    for (const p of petals.current) {
      const L = LAYERS[p.layer];
      const wobble = Math.sin(st.clock.elapsedTime * 0.8 + p.i) * 0.02;
      p.mesh.rotation.x = THREE.MathUtils.lerp(L.closed, L.open, eased) + s * 0.35 * (p.layer + 1) * 0.4 + wobble;
    }
  });

  let k = 0;
  return (
    <group ref={outer}>
      {/* tilt toward camera so we look into the flower */}
      <group rotation={[0.42, 0, 0]}>
        <group ref={spin}>
          {LAYERS.map((L, li) =>
            Array.from({ length: L.n }, (_, i) => {
              const a = (i / L.n) * Math.PI * 2 + L.offset;
              const idx = k++;
              return (
                <group key={`${li}-${i}`} rotation={[0, a, 0]}>
                  <mesh
                    ref={(m) => { if (m) petals.current[idx] = { mesh: m, layer: li, i }; }}
                    geometry={L.gold ? outerGeo : petalGeo}
                    material={petalMat}
                    scale={L.scale}
                  />
                </group>
              );
            })
          )}
          {/* seed pod + stamens */}
          <mesh position={[0, 0.12, 0]} material={goldMat}>
            <cylinderGeometry args={[0.2, 0.14, 0.16, 32]} />
          </mesh>
          {Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.26, 0.26 + rand(i) * 0.06, Math.sin(a) * 0.26]} material={goldMat}>
                <sphereGeometry args={[0.03, 12, 12]} />
              </mesh>
            );
          })}
        </group>
      </group>
    </group>
  );
}

function Rig({ pointer }: { pointer: React.RefObject<Pointer> }) {
  useFrame(({ camera }) => {
    const p = pointer.current ?? { x: 0, y: 0 };
    camera.position.x += (p.x * 0.35 - camera.position.x) * 0.04;
    camera.position.y += (p.y * 0.2 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function LotusScene({ scroll, bloom, anchor, pointer }: Props) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 7], fov: 35 }} gl={{ antialias: true, alpha: true }} style={{ pointerEvents: "none" }}>
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} color="#fff4e6" />
      <pointLight position={[-3, -1, 3]} intensity={6} color="#ffc2d4" />
      <Lotus scroll={scroll} bloom={bloom} anchor={anchor} />
      <Rig pointer={pointer} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 3]} scale={[10, 3, 1]} color="#fff3dc" />
        <Lightformer form="ring" intensity={2} position={[-4, 1, 3]} scale={3} color="#ffd1dc" />
        <Lightformer form="rect" intensity={1.5} position={[4, -2, 3]} scale={[4, 4, 1]} color="#ffe6b0" />
      </Environment>
    </Canvas>
  );
}
