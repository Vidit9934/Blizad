import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
} from "@react-three/drei";
import * as THREE from "three";
import { story, type Stage } from "@/components/immersive/story";
import { makeBoltGeometry } from "@/components/immersive/bolt";
import { weather } from "@/components/immersive/weather";

const COL = {
  marketing: new THREE.Color("#0A7CFF"),
  tech: new THREE.Color("#FFFFFF"),
  tools: new THREE.Color("#00D9FF"),
  spark: new THREE.Color("#00D9FF"),
};
type Pose = { x: number; y: number; s: number };
const POSE: Record<Stage, Pose> = {
  // Placed beside, never across, the display text: hero/manifesto live in the right-hand column.
  hero: { x: 2.5, y: -0.1, s: 0.9 },
  manifesto: { x: 2.2, y: 0, s: 1 },
};
const damp = THREE.MathUtils.damp;
/** Fixed header's bottom edge in px, and the bolt's height in world units at scale 1 (measured: ~280px tall at scale .57, 238px/unit, incl. perspective and the idle bob). */
const NAV_BOTTOM_PX = 92;
const BOLT_UNITS = 2.15;

const VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime; uniform vec2 uMouse; uniform vec3 uBlue; uniform vec3 uSpark; uniform vec2 uGlow; uniform float uFlash; uniform float uCharge; varying vec2 vUv;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a*noise(p); p *= 2.02; a *= 0.5; } return v; }
  void main(){
    vec2 uv = vUv*2.0 - 1.0; uv.x *= 1.8;
    float t = uTime * 0.07;
    vec2 q = vec2(fbm(uv*1.3 + t), fbm(uv*1.3 - t + 3.1));
    float f = fbm(uv*1.6 + q*1.9 + uMouse*0.25);
    float bands = abs(sin(f * 16.0));
    float filament = smoothstep(0.16, 0.0, bands) * smoothstep(0.2, 0.75, f);
    // Thundersnow: lightning inside the cloud. Faint at rest, burning during a strike, stirred when a bolt is being called.
    filament *= mix(0.18, 1.0, clamp(uFlash + uCharge * 0.35, 0.0, 1.0));
    float glow = smoothstep(1.25, 0.0, length(uv - uGlow));
    vec3 col = uBlue * (filament * 1.1 + glow * 0.45) + uSpark * pow(filament, 5.0) * 0.6;
    float vig = smoothstep(1.9, 0.2, length(uv));
    gl_FragColor = vec4(col * vig, clamp(max(filament * 0.95, glow * 0.6) * vig, 0.0, 1.0));
  }`;

function ElectricField() {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
      uGlow: { value: new THREE.Vector2(0.55, 0) },
      uFlash: { value: 0 },
      uCharge: { value: 0 },
      uBlue: { value: new THREE.Color("#0A7CFF") },
      uSpark: { value: new THREE.Color("#00D9FF") },
    }),
    [],
  );
  const target = useMemo(() => new THREE.Vector2(), []);
  const glowTarget = useMemo(() => new THREE.Vector2(), []);
  useFrame((_, dt) => {
    uniforms.uTime.value += dt * (1 + weather.charge * 1.5);
    uniforms.uFlash.value = weather.flash;
    uniforms.uCharge.value += (weather.charge - uniforms.uCharge.value) * (1 - Math.exp(-6 * dt));
    target.set(story.pointer.x, -story.pointer.y);
    uniforms.uMouse.value.lerp(target, 1 - Math.exp(-2.5 * dt));
    const p = POSE[story.stage];
    glowTarget.set(p.x / 3.4, p.y / 2);
    uniforms.uGlow.value.lerp(glowTarget, 1 - Math.exp(-2 * dt));
  });
  return (
    <mesh position={[0, 0, -3]} scale={[18, 10, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={VERT}
        fragmentShader={FRAG}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

/** Fresnel rim, additive, snow-white: one uniform (uFrost), no texture. */
function makeFrostMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uFrost: { value: 0.45 }, uColor: { value: new THREE.Color("#EAF4FF") } },
    vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `uniform float uFrost; uniform vec3 uColor; varying vec3 vN; varying vec3 vV;
      void main(){ float r = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 3.0); gl_FragColor = vec4(uColor * r * uFrost, r * uFrost); }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/** Soft round flake sprite, drawn once. */
function makeFlakeTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d");
  if (g) {
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.4, "rgba(255,255,255,0.5)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

const SNOW_BOX = { x: 10, y: 6, z: 3 };

/** Snow around the bolt, blown along the same wind as the 2D layer (weather.wind), thinned by the storm level, lit by strikes. */
function WindSnow({ count }: { count: number }) {
  const points = useRef<THREE.Points>(null);
  const texture = useMemo(() => makeFlakeTexture(), []);
  const { positions, speeds } = useMemo(() => {
    const p = new Float32Array(count * 3);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * SNOW_BOX.x;
      p[i * 3 + 1] = (Math.random() - 0.5) * SNOW_BOX.y;
      p[i * 3 + 2] = (Math.random() - 0.5) * SNOW_BOX.z;
      s[i] = 0.25 + Math.random() * 0.5;
    }
    return { positions: p, speeds: s };
  }, [count]);

  useFrame((_, dt) => {
    const pts = points.current;
    if (!pts) return;
    const wind = (0.6 + 0.4 * weather.stormLevel) * (1 + weather.gust * 3);
    const halfX = SNOW_BOX.x / 2;
    const halfY = SNOW_BOX.y / 2;
    for (let i = 0; i < count; i++) {
      const sp = speeds[i] * wind * dt;
      positions[i * 3] += weather.wind.x * sp;
      positions[i * 3 + 1] -= weather.wind.y * sp;
      if (positions[i * 3 + 1] < -halfY) {
        positions[i * 3 + 1] = halfY;
        positions[i * 3] = (Math.random() - 0.5) * SNOW_BOX.x;
      }
      if (positions[i * 3] > halfX) positions[i * 3] = -halfX;
    }
    (pts.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    pts.geometry.setDrawRange(0, Math.ceil(count * (0.15 + 0.85 * weather.stormLevel)));
    (pts.material as THREE.PointsMaterial).opacity = Math.min(1, 0.7 + weather.flash * 0.5);
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        color="#EAF4FF"
        size={0.1}
        sizeAttenuation
        transparent
        depthWrite={false}
        opacity={0.7}
      />
    </points>
  );
}

function Shards({ lite }: { lite: boolean }) {
  const geo = useMemo(() => makeBoltGeometry(), []);
  const group = useRef<THREE.Group>(null);
  const shard = useRef<THREE.Group>(null);
  const { size } = useThree();
  const projected = useMemo(() => new THREE.Vector3(), []);
  const light = useRef<THREE.PointLight>(null);
  const coreBase = useMemo(() => COL.spark.clone(), []);
  const frost = useMemo(() => makeFrostMaterial(), []);
  const cone = useMemo(() => ({ x: -100, y: -100 }), []);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const mobile = size.width < 768;
    // Below 1100px the headline spans the viewport, so the bolt moves above it (same pose as phones) instead of crossing letters.
    const stacked = mobile || size.width < 1100;
    const pose = POSE[story.stage];
    const t = state.clock.elapsedTime;

    // Stacked hero: fit the bolt into the pixel gap between the nav and the top of the hero copy, so it is never cut
    // by the header (the fixed y/scale clipped at ~800px and shrank to nothing at ~1024px). Height of the bolt at scale 1 is BOLT_UNITS.
    let fitY: number | null = null;
    let fitScale = 0;
    if (stacked && story.stage === "hero") {
      const copy = document.querySelector(".hero2__copy");
      if (copy) {
        const pxPerUnit =
          size.height /
          (2 * 6 * Math.tan((((state.camera as THREE.PerspectiveCamera).fov ?? 35) * Math.PI) / 360));
        const zoneTop = NAV_BOTTOM_PX + 14;
        const zoneBottom = Math.max(copy.getBoundingClientRect().top - 8, zoneTop + 90);
        fitY = (size.height / 2 - (zoneTop + zoneBottom) / 2) / pxPerUnit;
        fitScale = Math.min(pose.s * 0.7, ((zoneBottom - zoneTop) * 0.92) / (BOLT_UNITS * pxPerUnit));
      }
    }

    // v4: while an aisle word is hovered, the bolt steps back so the dealt cards own the moment
    const recede =
      story.stage === "hero" && story.hoverAisle && !mobile ? 1 : 0;
    g.position.x = damp(
      g.position.x,
      stacked ? 0 : pose.x + recede * 0.55,
      3,
      dt,
    );
    g.position.y = damp(
      g.position.y,
      (stacked
        ? story.stage === "hero"
          ? (fitY ?? 1.15)
          : story.stage === "manifesto"
            ? 1.55
            : pose.y
        : pose.y) +
        Math.sin(t * 0.9) * 0.06,
      3,
      dt,
    );
    g.scale.setScalar(
      damp(
        g.scale.x,
        stacked
          ? story.stage === "hero" && fitY !== null
            ? fitScale
            : pose.s * (story.stage === "manifesto" ? 0.45 : 0.6)
          : pose.s * (1 - recede * 0.22),
        3,
        dt,
      ),
    );
    g.rotation.y = damp(
      g.rotation.y,
      story.pointer.x * 0.45 + Math.sin(t * 0.35) * 0.35,
      4,
      dt,
    );
    g.rotation.x = damp(g.rotation.x, story.pointer.y * 0.25, 4, dt);

    // Tell the 2D layers where the bolt is on screen (cone glow + sheet lightning centre on it). Written only on change.
    projected.copy(g.position).project(state.camera);
    const cx = Math.round((projected.x * 0.5 + 0.5) * 1000) / 10;
    const cy = Math.round((-projected.y * 0.5 + 0.5) * 1000) / 10;
    if (Math.abs(cx - cone.x) > 0.5 || Math.abs(cy - cone.y) > 0.5) {
      cone.x = cx;
      cone.y = cy;
      const root = document.querySelector<HTMLElement>(".atmosphere");
      root?.style.setProperty("--cone-x", `${cx}%`);
      root?.style.setProperty("--cone-y", `${cy}%`);
    }

    const s = shard.current;
    if (!s) return;
    const k = 1 - Math.exp(-4 * dt);
    const target = story.hoverAisle ? COL[story.hoverAisle] : COL.spark;
    const [glass, core] = s.children as THREE.Mesh[];
    const gm = glass.material as THREE.MeshPhysicalMaterial;
    (lite ? gm.color : gm.attenuationColor).lerp(target, k);
    // The core keeps its tint in `coreBase` and is brightened on top, so charge/strike boosts never compound frame to frame.
    coreBase.lerp(target, k);
    const boost = 1 + weather.charge * 0.7 + weather.flash * 1.2;
    (core.material as THREE.MeshBasicMaterial).color.copy(coreBase).multiplyScalar(boost);
    if (light.current) light.current.intensity = 6 + weather.charge * 5 + weather.flash * 14;
    frost.uniforms.uFrost.value = 0.45 + weather.charge * 0.3 + weather.flash * 0.6;
  });

  return (
    <group ref={group}>
      <pointLight
        ref={light}
        position={[0, 0, 1.2]}
        intensity={6}
        distance={6}
        color="#00D9FF"
      />
      {/* one glass bolt; the hover aisle tints it */}
      <group ref={shard}>
        <mesh geometry={geo}>
          {lite ? (
            <meshPhysicalMaterial
              color="#00D9FF"
              roughness={0.15}
              metalness={0.1}
              clearcoat={1}
              clearcoatRoughness={0.05}
              transparent
              opacity={0.85}
              emissive="#00D9FF"
              emissiveIntensity={0.25}
            />
          ) : (
            <MeshTransmissionMaterial
              color="#FFFFFF"
              attenuationColor="#00D9FF"
              attenuationDistance={0.9}
              thickness={0.35}
              roughness={0.02}
              ior={1.45}
              chromaticAberration={0.12}
              anisotropicBlur={0}
              distortion={0.2}
              distortionScale={0.3}
              temporalDistortion={0.08}
              samples={2}
              resolution={512}
              backside
              backsideThickness={0.2}
            />
          )}
        </mesh>
        {/* lightning trapped inside the glass: never remove this core mesh */}
        <mesh geometry={geo} scale={[0.5, 0.5, 0.3]}>
          <meshBasicMaterial color="#00D9FF" toneMapped={false} />
        </mesh>
      </group>
      {/* ice on the glass: a fresnel rim in snow-white (no texture, works for the lite material too) */}
      <mesh geometry={geo} scale={1.015} material={frost} />
    </group>
  );
}

/** Tracks which [data-3d] section owns the screen, the pointer, and whether anything 3D is visible. */
function useStoryTracking(): boolean {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const ratios = new Map<HTMLElement, number>();
    const watched = new Set<HTMLElement>();
    const evaluate = () => {
      let best: HTMLElement | null = null;
      let max = 0;
      for (const [el, r] of ratios)
        if (el.isConnected && r > max) {
          max = r;
          best = el;
        }
      setVisible(max > 0.02 && !document.hidden);
      if (best) story.stage = best.dataset["3d"] as Stage;
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          ratios.set(e.target as HTMLElement, e.intersectionRatio);
        evaluate();
      },
      { threshold: [0, 0.05, 0.15, 0.3, 0.5, 0.75, 1] },
    );
    // This canvas lives in Layout and survives route changes, so it must follow the DOM: sections of a page we just
    // navigated to mount after us (and the old page's sections unmount). A one-time scan left Home unobserved, the
    // layer saw "nothing 3D on screen" and faded out.
    const sync = () => {
      let changed = false;
      for (const el of watched)
        if (!el.isConnected) {
          io.unobserve(el);
          watched.delete(el);
          ratios.delete(el);
          changed = true;
        }
      document.querySelectorAll<HTMLElement>("[data-3d]").forEach((el) => {
        if (watched.has(el)) return;
        watched.add(el);
        io.observe(el);
      });
      if (changed) evaluate();
    };
    sync();
    let raf = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(sync);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    const onVisibility = () => evaluate();
    document.addEventListener("visibilitychange", onVisibility);
    const move = (e: PointerEvent) => {
      story.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      story.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return visible;
}

export function Scene3DCanvas({ tier }: { tier: "full" | "light" }) {
  const lite = tier === "light";
  const active = useStoryTracking();
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-700"
      style={{ opacity: active ? 1 : 0 }}
    >
      <Canvas
        dpr={[1, lite ? 1.25 : 1.75]}
        frameloop={active ? "always" : "never"}
        gl={{
          antialias: !lite,
          alpha: true,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 6], fov: 35 }}
        onCreated={({ gl }) => {
          document.documentElement.dataset.webgl = "on";
          gl.domElement.addEventListener("webglcontextlost", (event) =>
            event.preventDefault(),
          );
        }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 4, 5]} intensity={3} />
        <ElectricField />
        <Shards lite={lite} />
        <WindSnow count={lite ? 30 : 50} />
        <Environment resolution={lite ? 64 : 256} frames={1}>
          <Lightformer
            form="rect"
            intensity={8}
            position={[0, 3, 3]}
            scale={[8, 1, 1]}
          />
          <Lightformer
            form="rect"
            intensity={6}
            color="#0A7CFF"
            position={[-4, 0, 2]}
            rotation-y={Math.PI / 2}
            scale={[6, 2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={5}
            color="#FFFFFF"
            position={[4, 1, -1]}
            rotation-y={-Math.PI / 2}
            scale={[4, 4, 1]}
          />
          <Lightformer
            form="ring"
            intensity={10}
            color="#00D9FF"
            position={[3, -1, 2]}
            scale={1.5}
          />
        </Environment>
      </Canvas>
    </div>
  );
}
