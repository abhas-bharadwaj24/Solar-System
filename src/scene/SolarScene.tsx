import { memo, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import * as Astronomy from "astronomy-engine";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, Line, OrbitControls } from "@react-three/drei";
import type { BodyData, StarData } from "@/data/bodies";
import { bodies, EARTH_MAPS, namedStars, SATURN_RING_URL } from "@/data/bodies";
import { CONSTELLATIONS, STAR_CATALOG } from "@/data/starCatalog";
import type { PinnedLocation } from "@/data/earthLocations";
import {
  buildSkyMatrix,
  circularOrbit,
  daysToDate,
  EARTH_OBLIQUITY_DEG,
  earthGmstRad,
  equatorialToThree,
  horizonToSkyVec,
  latLonToLocal,
  localToLatLon,
  moonGeoPosition,
  orbitalPosition,
  orbitPath,
  ringPath,
} from "@/scene/orbits";
import {
  dotTexture,
  earthOverlayTexture,
  glowTexture,
  makeRingGeometry,
  moonTexture,
  ringTexture,
  starFlareTexture,
} from "@/scene/procedural";
import { sim, viewport } from "@/scene/state";
import { travel, travelFrame } from "@/scene/travel";

const TAU = Math.PI * 2;
const D2R = Math.PI / 180;
const ORIGIN = new THREE.Vector3(0, 0, 0);
const tmpV = new THREE.Vector3();
const tmpV2 = new THREE.Vector3();

export interface SceneProps {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  showOrbits: boolean;
  showLabels: boolean;
  starlight: boolean;
  showConstellations: boolean;
  showEarthMap: boolean;
  pinnedLocation: PinnedLocation | null;
  onPinEarth: (lat: number, lon: number) => void;
  skyView: boolean;
}

/* ------------------------------------------------------------- textures */

function useBodyTexture(url?: string, srgb = true) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(url, (t) => {
      if (cancelled) return;
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.anisotropy = 8;
      t.wrapS = THREE.RepeatWrapping;
      setTex(t);
    });
    return () => {
      cancelled = true;
    };
  }, [url, srgb]);
  return tex;
}

/* ---------------------------------------------------------------- labels */

type LabelTarget = { id: string; name: string; accent: string; chipLabel?: string };

function MapLabel({
  body,
  onSelect,
  selected,
  offset,
  small,
  maxDistance,
  starlight = false,
}: {
  body: LabelTarget;
  onSelect: (id: string | null) => void;
  selected: boolean;
  offset: number;
  small?: boolean;
  maxDistance?: number;
  starlight?: boolean;
}) {
  const anchor = useRef<THREE.Group>(null);
  const el = useRef<HTMLDivElement>(null);
  const v = useMemo(() => new THREE.Vector3(), []);
  const fwd = useMemo(() => new THREE.Vector3(), []);
  const rel = useMemo(() => new THREE.Vector3(), []);

  // Wait two frames so R3F finishes binding the canvas event target before drei mounts Html
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setReady(true));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, []);

  useFrame(({ camera }) => {
    const node = el.current;
    const a = anchor.current;
    if (!node || !a) return;
    a.getWorldPosition(v);
    rel.copy(v).sub(camera.position);
    const dist = rel.length();
    camera.getWorldDirection(fwd);
    const behind = rel.dot(fwd) < 0;
    const p = rel.copy(v).project(camera);
    const far = !!maxDistance && dist > maxDistance;
    const off = behind || far || Math.abs(p.x) > 1.38 || Math.abs(p.y) > 1.38;
    const flag = off ? "1" : "0";
    if (node.dataset.off !== flag) {
      node.dataset.off = flag;
      node.style.display = off ? "none" : "";
    }
  });

  if (!ready) return <group ref={anchor} position={[0, offset, 0]} />;

  return (
    <group ref={anchor} position={[0, offset, 0]}>
      <Html center zIndexRange={[14, 0]} style={{ pointerEvents: "none" }}>
        <div ref={el} style={{ pointerEvents: "none", whiteSpace: "nowrap" }}>
          <button
            onPointerDown={(e) => {
              e.stopPropagation();
              onSelect(body.id);
            }}
            style={{ pointerEvents: "auto" }}
            className={[
              "flex -translate-y-1/2 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-sm transition backdrop-blur-md",
              starlight
                ? selected
                  ? "border-white/40 bg-slate-900/90 text-white shadow-md ring-2 ring-white/25"
                  : "border-white/15 bg-slate-900/70 text-slate-200 hover:border-white/35 hover:bg-slate-900/90 hover:text-white"
                : selected
                  ? "border-slate-900/15 bg-white text-slate-900 shadow-md ring-2 ring-slate-900/10"
                  : "border-white/75 bg-white/84 text-slate-600 hover:bg-white hover:text-slate-900",
              small ? "text-[10px] tracking-wide" : "",
            ].join(" ")}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: body.accent, boxShadow: `0 0 0 2px ${body.accent}33` }}
            />
            {body.chipLabel ?? body.name}
          </button>
        </div>
      </Html>
    </group>
  );
}

/* ----------------------------------------------------------- atmosphere */

function Atmosphere({
  radius,
  color,
  intensity,
  scale = 1.045,
}: {
  radius: number;
  color: string;
  intensity: number;
  scale?: number;
}) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uIntensity: { value: intensity },
          uPower: { value: 2.5 },
        },
        vertexShader: /* glsl */ `
          varying vec3 vN; varying vec3 vV;
          void main() {
            vN = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vV = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform float uIntensity; uniform float uPower;
          varying vec3 vN; varying vec3 vV;
          void main() {
            float f = pow(1.0 - clamp(dot(vN, vV), 0.0, 1.0), uPower);
            gl_FragColor = vec4(uColor, f * uIntensity);
          }`,
      }),
    [color, intensity],
  );
  return (
    <mesh scale={scale} raycast={() => null}>
      <sphereGeometry args={[radius, 48, 32]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}

/* ---------------------------------------------------------------- rings */

function PlanetRing({ body }: { body: BodyData }) {
  const ring = body.ring!;
  const geo = useMemo(
    () => makeRingGeometry(ring.inner, ring.outer, 180),
    [ring.inner, ring.outer],
  );
  const saturnTex = useBodyTexture(body.id === "saturn" ? SATURN_RING_URL : undefined);
  const uranusTex = useMemo(
    () => (body.id === "uranus" ? ringTexture("uranus") : null),
    [body.id],
  );
  const tex = body.id === "saturn" ? saturnTex : uranusTex;
  return (
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
      <meshBasicMaterial
        map={tex ?? undefined}
        side={THREE.DoubleSide}
        transparent
        opacity={ring.opacity}
        depthWrite={false}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------- sun glow */

function SunGlow({ radius, starlight }: { radius: number; starlight: boolean }) {
  const inner = useMemo(
    () =>
      glowTexture(
        [
          [0, "rgba(255,249,224,0.96)"],
          [0.24, "rgba(255,208,122,0.58)"],
          [0.55, "rgba(255,158,64,0.20)"],
          [1, "rgba(255,140,40,0)"],
        ],
        "sun-inner",
        256,
      ),
    [],
  );
  const outer = useMemo(
    () =>
      glowTexture(
        [
          [0, "rgba(255,224,170,0.34)"],
          [0.4, "rgba(255,190,110,0.14)"],
          [1, "rgba(255,170,80,0)"],
        ],
        "sun-outer",
        256,
      ),
    [],
  );
  const g1 = useRef<THREE.Sprite>(null);
  useFrame(() => {
    if (g1.current) {
      const s = radius * (starlight ? 3.9 : 3.4) * (1 + 0.02 * Math.sin(performance.now() / 900));
      g1.current.scale.setScalar(s);
    }
  });
  return (
    <>
      <sprite ref={g1} scale={radius * 3.4} raycast={() => null}>
        <spriteMaterial
          map={inner}
          transparent
          opacity={starlight ? 1 : 0.95}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <sprite scale={radius * (starlight ? 8.2 : 6.6)} raycast={() => null}>
        <spriteMaterial
          map={outer}
          transparent
          opacity={starlight ? 0.68 : 0.5}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
    </>
  );
}

/* --------------------------------------------------- high-res earth layer */

function EarthPinMarker({
  pin,
  radius,
  starlight,
  onClick,
}: {
  pin: PinnedLocation;
  radius: number;
  starlight: boolean;
  onClick: () => void;
}) {
  const pulse = useRef<THREE.Mesh>(null);
  const pinGroup = useRef<THREE.Group>(null);
  const localPos = useMemo(
    () => latLonToLocal(pin.lat, pin.lon, radius),
    [pin.lat, pin.lon, radius],
  );
  const quat = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    const dir = localPos.clone().normalize();
    return new THREE.Quaternion().setFromUnitVectors(up, dir);
  }, [localPos]);

  useFrame(() => {
    if (pulse.current) {
      const t = (performance.now() / 1400) % 1;
      pulse.current.scale.setScalar(1 + t * 2.1);
      (pulse.current.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.85;
    }
    if (pinGroup.current) {
      pinGroup.current.getWorldPosition(viewport.pinnedPinWorld);
      viewport.hasPinnedPinWorld = true;
    }
  });

  useEffect(() => {
    return () => {
      viewport.hasPinnedPinWorld = false;
    };
  }, []);

  return (
    <group ref={pinGroup} position={localPos} quaternion={quat}>
      {/* Surface pulse ring */}
      <mesh ref={pulse} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} raycast={() => null}>
        <ringGeometry args={[0.028, 0.044, 32]} />
        <meshBasicMaterial
          color="#ef4444"
          transparent
          opacity={0.8}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Anchor dot */}
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <circleGeometry args={[0.025, 24]} />
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>
      {/* Google Maps-style stem + glowing head */}
      <mesh position={[0, 0.075, 0]} raycast={() => null}>
        <cylinderGeometry args={[0.008, 0.005, 0.14, 12]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>
      <mesh
        position={[0, 0.16, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        <sphereGeometry args={[0.042, 20, 16]} />
        <meshBasicMaterial color="#ef4444" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.16, 0]} raycast={() => null}>
        <sphereGeometry args={[0.02, 16, 12]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
      <Html position={[0, 0.27, 0]} center zIndexRange={[16, 0]} style={{ pointerEvents: "none" }}>
        <div
          className={[
            "pointer-events-none flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold shadow-md backdrop-blur-md",
            starlight
              ? "border-rose-400/40 bg-slate-900/90 text-white"
              : "border-rose-200 bg-white/95 text-slate-900",
          ].join(" ")}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
          {pin.name}
        </div>
      </Html>
    </group>
  );
}

function EarthBodyView({
  body,
  selected,
  onSelect,
  showOrbits,
  showLabels,
  starlight,
  showEarthMap,
  pinnedLocation,
  onPinEarth,
}: {
  body: BodyData;
  selected: boolean;
  onSelect: (id: string | null) => void;
  showOrbits: boolean;
  showLabels: boolean;
  starlight: boolean;
  showEarthMap: boolean;
  pinnedLocation: PinnedLocation | null;
  onPinEarth: (lat: number, lon: number) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const dayTex = useBodyTexture(EARTH_MAPS.day);
  const nightTex = useBodyTexture(EARTH_MAPS.night);
  const cloudsTex = useBodyTexture(EARTH_MAPS.clouds, false);
  const normalTex = useBodyTexture(EARTH_MAPS.normal, false);
  const specTex = useBodyTexture(EARTH_MAPS.specular, false);
  const borderTex = useMemo(() => earthOverlayTexture(), []);

  const path = useMemo(
    () => (body.elements ? orbitPath(body.elements, 320, "earth") : null),
    [body.elements],
  );

  // Night-side city lights shader material
  const nightMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uMap: { value: null as THREE.Texture | null },
          uSunDir: { value: new THREE.Vector3(-1, 0, 0) },
          uBoost: { value: 2.0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vWorldN;
          void main() {
            vUv = uv;
            vWorldN = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap;
          uniform vec3 uSunDir;
          uniform float uBoost;
          varying vec2 vUv;
          varying vec3 vWorldN;
          void main() {
            float ndl = dot(normalize(vWorldN), normalize(uSunDir));
            float night = smoothstep(0.08, -0.18, ndl);
            vec3 lights = texture2D(uMap, vUv).rgb;
            vec3 warm = lights * vec3(1.15, 1.0, 0.78);
            gl_FragColor = vec4(warm * (night * uBoost), night);
          }`,
      }),
    [],
  );

  // Day/night-aware clouds shader so night clouds don't wash out golden city lights
  const cloudMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uMap: { value: null as THREE.Texture | null },
          uSunDir: { value: new THREE.Vector3(-1, 0, 0) },
          uNightOpacity: { value: 0.12 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vWorldN;
          void main() {
            vUv = uv;
            vWorldN = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap;
          uniform vec3 uSunDir;
          uniform float uNightOpacity;
          varying vec2 vUv;
          varying vec3 vWorldN;
          void main() {
            float cov = texture2D(uMap, vUv).r;
            float ndl = dot(normalize(vWorldN), normalize(uSunDir));
            float dayLit = smoothstep(-0.15, 0.35, ndl);
            vec3 col = mix(vec3(0.08, 0.12, 0.22), vec3(0.98, 0.99, 1.0), dayLit);
            float alpha = cov * mix(uNightOpacity, 0.72, dayLit);
            gl_FragColor = vec4(col, alpha);
          }`,
      }),
    [],
  );

  useEffect(() => {
    nightMat.uniforms.uMap.value = nightTex;
  }, [nightTex, nightMat]);

  useEffect(() => {
    cloudMat.uniforms.uMap.value = cloudsTex;
  }, [cloudsTex, cloudMat]);

  useEffect(() => {
    nightMat.uniforms.uBoost.value = starlight ? 2.6 : 1.75;
    cloudMat.uniforms.uNightOpacity.value = starlight ? 0.08 : 0.14;
  }, [starlight, nightMat, cloudMat]);

  useEffect(() => {
    return () => {
      viewport.earthSpinObj = null;
    };
  }, []);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const days = sim.days;
    orbitalPosition(body.elements!, days, g.position, "earth");
    viewport.positions[body.id] = g.position;

    if (spin.current) {
      spin.current.rotation.y = earthGmstRad(days);
      viewport.earthSpinObj = spin.current;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y = ((days * 0.015) % 1) * TAU;
    }
    // Sun is at world origin (0,0,0), so sunDir from Earth is -g.position normalized
    nightMat.uniforms.uSunDir.value.copy(g.position).negate().normalize();
    cloudMat.uniforms.uSunDir.value.copy(nightMat.uniforms.uSunDir.value);

    if (halo.current) {
      halo.current.scale.setScalar(1 + 0.04 * Math.sin(performance.now() / 620));
    }
  });

  const tilt = EARTH_OBLIQUITY_DEG * D2R;
  const labelOffset = body.radius * 1.38 + 0.35;

  return (
    <>
      {showOrbits && path && (
        <Line
          points={path}
          color={selected ? body.accent : starlight ? "#475569" : "#94a3b8"}
          lineWidth={selected ? 1.8 : 1}
          transparent
          opacity={selected ? 0.85 : starlight ? 0.45 : 0.38}
        />
      )}

      <group ref={group}>
        {/* Exact astronomical obliquity around X so North Pole points toward RA 6h, Dec +90° */}
        <group rotation={[-tilt, 0, 0]}>
          <group ref={spin}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                if (selected && spin.current) {
                  // Clicking directly on Earth when Earth is active drops a Location Pin!
                  const localPt = spin.current.worldToLocal(e.point.clone());
                  const { lat, lon } = localToLatLon(localPt);
                  onPinEarth(lat, lon);
                } else {
                  onSelect(body.id);
                }
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHovered(true);
                document.body.style.cursor = selected ? "crosshair" : "pointer";
              }}
              onPointerOut={() => {
                setHovered(false);
                document.body.style.cursor = "auto";
              }}
            >
              <sphereGeometry args={[body.radius, 96, 64]} />
              <meshPhongMaterial
                map={dayTex ?? undefined}
                normalMap={normalTex ?? undefined}
                normalScale={new THREE.Vector2(0.75, 0.75)}
                specularMap={specTex ?? undefined}
                specular={new THREE.Color("#4f7cac")}
                shininess={22}
                color={!dayTex ? body.accent : "#ffffff"}
              />
            </mesh>

            {/* Night-side golden city lights */}
            {nightTex && (
              <mesh scale={1.002} raycast={() => null}>
                <sphereGeometry args={[body.radius, 72, 48]} />
                <primitive object={nightMat} attach="material" />
              </mesh>
            )}

            {/* Toggleable country borders & lat/lon grid */}
            {showEarthMap && (
              <mesh scale={1.005} raycast={() => null}>
                <sphereGeometry args={[body.radius, 72, 48]} />
                <meshBasicMaterial
                  map={borderTex}
                  transparent
                  opacity={selected ? 0.78 : 0.42}
                  depthWrite={false}
                />
              </mesh>
            )}

            {/* Drifting 2K day/night cloud cover */}
            {cloudsTex && (
              <mesh ref={cloudsRef} scale={1.014} raycast={() => null}>
                <sphereGeometry args={[body.radius, 72, 48]} />
                <primitive object={cloudMat} attach="material" />
              </mesh>
            )}

            {/* 3D Google Maps Pin on pinned Earth location */}
            {pinnedLocation && (
              <EarthPinMarker
                pin={pinnedLocation}
                radius={body.radius}
                starlight={starlight}
                onClick={() => onSelect("earth")}
              />
            )}
          </group>
        </group>

        <Atmosphere
          radius={body.radius}
          color="#60a5fa"
          intensity={starlight ? 0.78 : 0.55}
          scale={1.055}
        />

        {(hovered || selected) && (
          <mesh ref={halo} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
            <ringGeometry args={[body.radius * 1.48, body.radius * 1.58, 72]} />
            <meshBasicMaterial
              color={body.accent}
              transparent
              opacity={selected ? 0.85 : 0.5}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}

        {showLabels && (
          <MapLabel
            body={body}
            onSelect={onSelect}
            selected={selected}
            offset={labelOffset}
            starlight={starlight}
          />
        )}
      </group>
    </>
  );
}

/* ---------------------------------------------------------------- bodies */

function BodyView({
  body,
  selectedId,
  onSelect,
  showOrbits,
  showLabels,
  starlight,
}: {
  body: BodyData;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  showOrbits: boolean;
  showLabels: boolean;
  starlight: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const selected = selectedId === body.id;

  const isSun = body.id === "sun";
  const isMoon = body.id === "moon";
  const tex = useBodyTexture(body.texture);
  const fallbackMoonTex = useMemo(() => (isMoon ? moonTexture() : null), [isMoon]);

  const path = useMemo(
    () => (body.elements ? orbitPath(body.elements, 320, body.id) : null),
    [body.elements, body.id],
  );

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const days = sim.days;

    if (body.elements) {
      orbitalPosition(body.elements, days, g.position, body.id);
    } else if (body.moonOrbit && body.parent) {
      const parent = viewport.positions[body.parent];
      if (parent) {
        if (isMoon) {
          moonGeoPosition(days, body.moonOrbit.radius, g.position);
          g.position.add(parent);
        } else {
          const mo = body.moonOrbit;
          circularOrbit(mo.radius, mo.phase + (360 * days) / mo.periodDays, mo.incl, g.position);
          g.position.add(parent);
        }
      }
    } else {
      g.position.set(0, 0, 0);
    }
    viewport.positions[body.id] = g.position;

    if (spin.current && body.rotationHours) {
      spin.current.rotation.y = (((days * 24) / body.rotationHours) % 1) * TAU;
    }
    if (halo.current) {
      halo.current.scale.setScalar(1 + 0.04 * Math.sin(performance.now() / 620));
    }
  });

  const tilt = (body.tilt ?? 0) * D2R;
  const labelOffset = body.radius * 1.35 + (isSun ? 2.4 : 0.32);
  const surface = isSun ? tex : isMoon ? (tex ?? fallbackMoonTex) : tex;

  return (
    <>
      {showOrbits && path && (
        <Line
          points={path}
          color={selected ? body.accent : starlight ? "#475569" : "#94a3b8"}
          lineWidth={selected ? 1.8 : 1}
          transparent
          opacity={selected ? 0.85 : starlight ? 0.45 : 0.38}
        />
      )}

      <group ref={group}>
        <group rotation={[-tilt, 0, 0]}>
          <group ref={spin}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelect(body.id);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHovered(true);
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                setHovered(false);
                document.body.style.cursor = "auto";
              }}
            >
              <sphereGeometry args={[body.radius, 72, 54]} />
              {isSun ? (
                <meshBasicMaterial map={tex ?? undefined} toneMapped={false} color={!tex ? "#fbbf24" : "#ffffff"} />
              ) : (
                <meshStandardMaterial
                  map={surface ?? undefined}
                  color={!surface ? body.accent : "#ffffff"}
                  roughness={0.92}
                  metalness={0.02}
                />
              )}
            </mesh>
            {body.ring && <PlanetRing body={body} />}
          </group>
        </group>

        {body.atmosphere && (
          <Atmosphere
            radius={body.radius}
            color={body.atmosphere.color}
            intensity={body.atmosphere.intensity * (starlight ? 0.65 : 0.48)}
          />
        )}

        {isSun && <SunGlow radius={body.radius} starlight={starlight} />}

        {(hovered || selected) && (
          <mesh ref={halo} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
            <ringGeometry args={[body.radius * 1.5, body.radius * 1.6, 72]} />
            <meshBasicMaterial
              color={body.accent}
              transparent
              opacity={selected ? 0.85 : 0.5}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}

        {showLabels && (
          <MapLabel
            body={body}
            onSelect={onSelect}
            selected={selected}
            offset={labelOffset}
            maxDistance={body.parent ? 24 : undefined}
            starlight={starlight}
          />
        )}
      </group>
    </>
  );
}

/* ----------------------------------------------------------------- belts */

function BeltView({
  body,
  selectedId,
  onSelect,
  showLabels,
  starlight,
  count,
  color,
  opacity,
  spinPeriod,
}: {
  body: BodyData;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  showLabels: boolean;
  starlight: boolean;
  count: number;
  color: string;
  opacity: number;
  spinPeriod: number;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const selected = selectedId === body.id;
  const region = body.region!;

  const rocks = useMemo(() => {
    let seed = body.id === "belt" ? 1337 : 90210;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const out: { r: number; a: number; y: number; s: number; rot: number }[] = [];
    for (let i = 0; i < count; i++) {
      const r =
        region.inner + (region.outer - region.inner) * (rand() * 0.7 + rand() * 0.3);
      out.push({
        r,
        a: rand() * 360,
        y: (rand() - 0.5) * (region.outer - region.inner) * 0.2,
        s: 0.025 + Math.pow(rand(), 3) * 0.17,
        rot: rand() * TAU,
      });
    }
    return out;
  }, [body.id, count, region.inner, region.outer]);

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const p = new THREE.Vector3();
    const sc = new THREE.Vector3();
    rocks.forEach((rock, i) => {
      e.set(rock.rot, rock.rot * 1.7, rock.rot * 0.6);
      q.setFromEuler(e);
      p.set(Math.cos(rock.a * D2R) * rock.r, rock.y, -Math.sin(rock.a * D2R) * rock.r);
      sc.setScalar(rock.s);
      m.compose(p, q, sc);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [rocks]);

  useFrame(() => {
    if (ref.current) {
      ref.current.rotation.y = ((sim.days / spinPeriod) % 1) * TAU;
    }
    const g = group.current;
    if (g) {
      circularOrbit(
        (region.inner + region.outer) / 2,
        34,
        region.tilt,
        g.position,
      );
      viewport.positions[body.id] = g.position;
    }
  });

  const mid = (region.inner + region.outer) / 2;
  const thickness = (region.outer - region.inner) / 2 + 0.5;

  return (
    <group ref={group}>
      <instancedMesh ref={ref} args={[undefined, undefined, count]} raycast={() => null}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={color}
          roughness={1}
          metalness={0}
          transparent
          opacity={opacity}
        />
      </instancedMesh>

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(body.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <torusGeometry args={[mid, thickness, 6, 96]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {(hovered || selected) && (
        <Line
          points={ringPath(mid, 128, region.tilt)}
          color={selected ? body.accent : "#94a3b8"}
          lineWidth={selected ? 1.6 : 1}
          transparent
          opacity={selected ? 0.8 : 0.45}
        />
      )}

      {showLabels && (
        <MapLabel
          body={body}
          onSelect={onSelect}
          selected={selected}
          offset={3}
          small
          starlight={starlight}
        />
      )}
    </group>
  );
}

/* ------------------------------------------- real 2,055-star sky & constellations */

/** Real Galactic North Pole (J2000): RA 192.859°, Dec +27.128° -> quaternion aligning +Y with NGP */
const GALACTIC_QUAT = (() => {
  const ngp = equatorialToThree(192.85948, 27.12825, 1).normalize();
  return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), ngp);
})();

function MilkyWayBand({ radius, starlight, boost = 1 }: { radius: number; starlight: boolean; boost?: number }) {
  const dustTex = useMemo(
    () =>
      glowTexture(
        [
          [0, "rgba(255,255,255,0.42)"],
          [0.35, "rgba(210,228,255,0.18)"],
          [1, "rgba(180,210,255,0)"],
        ],
        "mw-dust",
        128,
      ),
    [],
  );
  const starDot = useMemo(() => dotTexture(), []);
  const { dustGeo, starGeo } = useMemo(() => {
    const count = 1600;
    const p = new Float32Array(count * 3);
    const c = new Float32Array(count * 3);
    const sp = new Float32Array(1800 * 3);
    const sc = new Float32Array(1800 * 3);
    let seed = 7717;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const col = new THREE.Color();
    const v = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      const lon = rand() * TAU;
      const lat = ((rand() - 0.5) + (rand() - 0.5) + (rand() - 0.5)) * 0.2;
      const r = radius * (0.98 + rand() * 0.04);
      v.set(
        r * Math.cos(lat) * Math.cos(lon),
        r * Math.sin(lat),
        r * Math.cos(lat) * Math.sin(lon),
      ).applyQuaternion(GALACTIC_QUAT);
      p[i * 3] = v.x;
      p[i * 3 + 1] = v.y;
      p[i * 3 + 2] = v.z;

      const coreGlow = 0.5 + 0.5 * Math.cos(lon);
      if (starlight) {
        col.setHSL(0.61 - coreGlow * 0.08, 0.42, 0.36 + coreGlow * 0.28);
      } else {
        col.setHSL(0.61, 0.2, 0.52);
      }
      c[i * 3] = col.r;
      c[i * 3 + 1] = col.g;
      c[i * 3 + 2] = col.b;
    }
    for (let i = 0; i < 1800; i++) {
      const lon = rand() * TAU;
      const lat = ((rand() - 0.5) + (rand() - 0.5)) * 0.26;
      const r = radius * (0.97 + rand() * 0.05);
      v.set(
        r * Math.cos(lat) * Math.cos(lon),
        r * Math.sin(lat),
        r * Math.cos(lat) * Math.sin(lon),
      ).applyQuaternion(GALACTIC_QUAT);
      sp[i * 3] = v.x;
      sp[i * 3 + 1] = v.y;
      sp[i * 3 + 2] = v.z;
      if (starlight) col.setHSL(0.58 + rand() * 0.08, 0.35, 0.72 + rand() * 0.25);
      else col.setHSL(0.61, 0.16, 0.38 + rand() * 0.2);
      sc[i * 3] = col.r;
      sc[i * 3 + 1] = col.g;
      sc[i * 3 + 2] = col.b;
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(p, 3));
    dg.setAttribute("color", new THREE.BufferAttribute(c, 3));
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    sg.setAttribute("color", new THREE.BufferAttribute(sc, 3));
    return { dustGeo: dg, starGeo: sg };
  }, [radius, starlight]);

  return (
    <group>
      {starlight && (
        <points geometry={dustGeo} raycast={() => null}>
          <pointsMaterial
            size={26}
            sizeAttenuation={false}
            map={dustTex}
            transparent
            opacity={0.14 * boost}
            blending={THREE.AdditiveBlending}
            vertexColors
            depthWrite={false}
            toneMapped={false}
          />
        </points>
      )}
      <points geometry={starGeo} raycast={() => null}>
        <pointsMaterial
          size={starlight ? 2.5 : 1.7}
          sizeAttenuation={false}
          map={starDot}
          transparent
          opacity={(starlight ? 0.65 : 0.28) * boost}
          blending={starlight ? THREE.AdditiveBlending : THREE.NormalBlending}
          vertexColors
          depthWrite={false}
          toneMapped={false}
        />
      </points>
    </group>
  );
}

function CatalogStars({
  radius,
  starlight,
  boost = 1,
}: {
  radius: number;
  starlight: boolean;
  boost?: number;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const { geo, mat } = useMemo(() => {
    const n = STAR_CATALOG.length;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const size = new Float32Array(n);
    const phase = new Float32Array(n);
    const v = new THREE.Vector3();
    const color = new THREE.Color();

    let seed = 2026;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < n; i++) {
      const [ra, dec, mag] = STAR_CATALOG[i];
      equatorialToThree(ra, dec, radius, v);
      pos[i * 3] = v.x;
      pos[i * 3 + 1] = v.y;
      pos[i * 3 + 2] = v.z;

      // Apparent size curve from mag -1.5 (brightest) down to 6.0
      const m = THREE.MathUtils.clamp(mag, -1.5, 6.2);
      const norm = 1 - (m + 1.5) / 7.7;
      size[i] = 2.8 + Math.pow(norm, 1.5) * 12.0;
      phase[i] = rand() * TAU;

      // Realistic spectral tint distribution (blue-white, white, warm gold, orange-red)
      const roll = rand();
      if (roll > 0.88) color.set("#ffd2a1");
      else if (roll > 0.72) color.set("#fff4d6");
      else if (roll > 0.35) color.set("#e2ecff");
      else color.set("#9ec5ff");

      col[i * 3] = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));

    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: 1.0 },
        uAlpha: { value: 1.0 },
        uAtlasTint: { value: 0.0 },
      },
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aPhase;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vTwinkle;
        uniform float uTime;
        uniform float uScale;
        void main() {
          vColor = color;
          vTwinkle = 0.82 + 0.18 * sin(uTime * 2.4 + aPhase);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(aSize * uScale * (0.92 + 0.12 * vTwinkle), 1.5, 16.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        varying float vTwinkle;
        uniform float uAlpha;
        uniform float uAtlasTint;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv) * 2.0;
          if (d > 1.0) discard;
          float core = exp(-d * d * 5.0);
          float halo = pow(1.0 - d, 1.8) * 0.65;
          float glow = clamp(core + halo, 0.0, 1.0);
          // In light Atlas mode, deepen star hues slightly so they read cleanly on pale sky
          vec3 darkInk = mix(vColor, vColor * 0.45 + vec3(0.12, 0.20, 0.34), uAtlasTint);
          gl_FragColor = vec4(darkInk, glow * vTwinkle * uAlpha);
        }`,
    });

    return { geo: g, mat: m };
  }, [radius]);

  useEffect(() => {
    matRef.current = mat;
  }, [mat]);

  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime;
    mat.uniforms.uScale.value = starlight ? 1.42 : 0.92;
    mat.uniforms.uAlpha.value = (starlight ? 1.0 : 0.68) * boost;
    mat.uniforms.uAtlasTint.value = starlight ? 0.0 : 0.85;
    mat.blending = starlight ? THREE.AdditiveBlending : THREE.NormalBlending;
  });

  return <points geometry={geo} material={mat} raycast={() => null} />;
}

function ConstellationLines({
  radius,
  starlight,
  boost = 1,
  showNames = false,
}: {
  radius: number;
  starlight: boolean;
  boost?: number;
  showNames?: boolean;
}) {
  const lines = useMemo(() => {
    const byHip = new Map<number, [number, number]>();
    for (const [ra, dec, , hip] of STAR_CATALOG) {
      if (hip) byHip.set(hip, [ra, dec]);
    }
    return CONSTELLATIONS.map((c) => {
      const segPts: [THREE.Vector3, THREE.Vector3][] = [];
      const sum = new THREE.Vector3();
      let count = 0;
      for (const [a, b] of c.segments) {
        const sa = byHip.get(a);
        const sb = byHip.get(b);
        if (sa && sb) {
          const va = equatorialToThree(sa[0], sa[1], radius);
          const vb = equatorialToThree(sb[0], sb[1], radius);
          segPts.push([va, vb]);
          sum.add(va).add(vb);
          count += 2;
        }
      }
      const center = count ? sum.divideScalar(count).normalize().multiplyScalar(radius) : null;
      return { id: c.id, name: c.name, segPts, center };
    });
  }, [radius]);

  return (
    <group>
      {lines.map((c) => (
        <group key={c.id}>
          {c.segPts.map((pair, idx) => (
            <Line
              key={`${c.id}-${idx}`}
              points={pair}
              color={starlight ? "#7dd3fc" : "#64748b"}
              lineWidth={starlight ? 1.15 : 0.8}
              transparent
              opacity={(starlight ? 0.42 : 0.22) * boost}
            />
          ))}
          {showNames && starlight && c.center && (
            <Html position={c.center} center zIndexRange={[6, 0]} style={{ pointerEvents: "none" }}>
              <span className="pointer-events-none select-none whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.22em] text-sky-300/60">
                {c.name}
              </span>
            </Html>
          )}
        </group>
      ))}
    </group>
  );
}

const ATLAS_STAR_LABELS = new Set(["sirius", "polaris"]);

function NamedStarView({
  star,
  selectedId,
  onSelect,
  showLabels,
  starlight,
  distance = 450,
  allStarLabels = false,
}: {
  star: StarData;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  showLabels: boolean;
  starlight: boolean;
  distance?: number;
  allStarLabels?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const selected = selectedId === star.id;
  const sprite = useRef<THREE.Sprite>(null);
  const tex = useMemo(() => starFlareTexture(star.accent, star.id), [star.id, star.accent]);

  const pos = useMemo(
    () => new THREE.Vector3(...star.position).normalize().multiplyScalar(distance),
    [star.position, distance],
  );

  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += dt;
    if (sprite.current) {
      const base = star.size * (starlight ? 2.85 : 1.6);
      const s = base * (1 + 0.08 * Math.sin(t.current * 2.1 + star.size));
      sprite.current.scale.set(s, s, 1);
    }
    viewport.positions[star.id] = pos;
  });

  return (
    <group position={pos}>
      <sprite ref={sprite} scale={star.size * 2} raycast={() => null}>
        <spriteMaterial
          map={tex}
          transparent
          opacity={starlight ? 0.98 : 0.85}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect(star.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[star.size * 0.9, 16, 12]} />
        <meshBasicMaterial
          color={star.accent}
          transparent
          opacity={hovered || selected ? 0.55 : 0.14}
          depthWrite={false}
        />
      </mesh>
      {showLabels && (starlight || allStarLabels || selected || hovered || ATLAS_STAR_LABELS.has(star.id)) && (
        <MapLabel
          body={star}
          onSelect={onSelect}
          selected={selected}
          offset={star.size * 1.1}
          small
          starlight={starlight}
        />
      )}
    </group>
  );
}

/* ----------------------------------------------------- earth sky view dome */

const SKY_BODIES_META: {
  id: string;
  name: string;
  astro: Astronomy.Body;
  accent: string;
  size: number;
}[] = [
  { id: "sun", name: "The Sun", astro: Astronomy.Body.Sun, accent: "#fbbf24", size: 4.5 },
  { id: "moon", name: "The Moon", astro: Astronomy.Body.Moon, accent: "#e2e8f0", size: 3.1 },
  { id: "mercury", name: "Mercury", astro: Astronomy.Body.Mercury, accent: "#a8a29e", size: 1.1 },
  { id: "venus", name: "Venus", astro: Astronomy.Body.Venus, accent: "#fde047", size: 1.85 },
  { id: "mars", name: "Mars", astro: Astronomy.Body.Mars, accent: "#f97316", size: 1.5 },
  { id: "jupiter", name: "Jupiter", astro: Astronomy.Body.Jupiter, accent: "#fbbf24", size: 1.95 },
  { id: "saturn", name: "Saturn", astro: Astronomy.Body.Saturn, accent: "#f0b429", size: 1.65 },
  { id: "uranus", name: "Uranus", astro: Astronomy.Body.Uranus, accent: "#22d3ee", size: 1.15 },
  { id: "neptune", name: "Neptune", astro: Astronomy.Body.Neptune, accent: "#3b82f6", size: 1.1 },
];

const COMPASS_POINTS: [string, number][] = [
  ["N", 0],
  ["NE", 45],
  ["E", 90],
  ["SE", 135],
  ["S", 180],
  ["SW", 225],
  ["W", 270],
  ["NW", 315],
];

function LocalSkyView({
  location,
  selectedId,
  onSelect,
  showLabels,
  showConstellations,
}: {
  location: PinnedLocation;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  showLabels: boolean;
  showConstellations: boolean;
}) {
  const skyRadius = 180;
  const celestialRef = useRef<THREE.Group>(null);
  const bodyRefs = useRef<Record<string, THREE.Group | null>>({});
  const controlsRef = useRef<any>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);

  const [sunAltState, setSunAltState] = useState(0);
  const lastCheck = useRef(0);

  const sunGlow = useMemo(
    () =>
      glowTexture(
        [
          [0, "rgba(255,253,235,1)"],
          [0.25, "rgba(253,224,132,0.8)"],
          [0.55, "rgba(251,146,60,0.28)"],
          [1, "rgba(251,146,60,0)"],
        ],
        "sky-sun",
        256,
      ),
    [],
  );
  const moonTex = useBodyTexture(bodies.find((b) => b.id === "moon")?.texture);

  // Sky atmosphere gradient dome driven by Sun altitude
  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uZenith: { value: new THREE.Color("#071024") },
          uHorizon: { value: new THREE.Color("#132345") },
          uGround: { value: new THREE.Color("#090d16") },
          uSunDir: { value: new THREE.Vector3(0, 1, 0) },
          uSunGlow: { value: 0.25 },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uZenith;
          uniform vec3 uHorizon;
          uniform vec3 uGround;
          uniform vec3 uSunDir;
          uniform float uSunGlow;
          varying vec3 vDir;
          void main() {
            float y = vDir.y;
            vec3 sky = y >= 0.0
              ? mix(uHorizon, uZenith, pow(clamp(y, 0.0, 1.0), 0.55))
              : mix(uHorizon, uGround, smoothstep(0.0, -0.18, y));
            float sunMatch = max(dot(vDir, normalize(uSunDir)), 0.0);
            sky += vec3(1.0, 0.65, 0.32) * pow(sunMatch, 10.0) * uSunGlow;
            gl_FragColor = vec4(sky, 1.0);
          }`,
      }),
    [],
  );

  const initCamZ = location.lat >= 0 ? -0.13 : 0.13;

  // Aim toward the rich ecliptic sky (South-East in North Hem., North-East in South Hem.)
  useEffect(() => {
    camera.position.set(-0.045, -0.06, initCamZ);
    camera.fov = 62;
    camera.updateProjectionMatrix();
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
    return () => {
      camera.fov = 45;
      camera.updateProjectionMatrix();
    };
  }, [camera, initCamZ]);

  // Horizon rings (0°, 30°, 60° altitude)
  const altRings = useMemo(() => {
    return [0, 30, 60].map((alt) => {
      const r = skyRadius * Math.cos(alt * D2R);
      const y = skyRadius * Math.sin(alt * D2R);
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= 144; i++) {
        const a = (i / 144) * TAU;
        pts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
      }
      return { alt, pts };
    });
  }, []);

  const mat4 = useMemo(() => new THREE.Matrix4(), []);
  const obs = useMemo(
    () => new Astronomy.Observer(location.lat, location.lon, 0),
    [location.lat, location.lon],
  );
  const sunDir = useMemo(() => new THREE.Vector3(), []);
  const sunLightRef = useRef<THREE.DirectionalLight>(null);

  useFrame(({ clock }, dt) => {
    const days = sim.days;
    // Rotate the celestial sphere (2,055 stars, Milky Way, constellations, named stars)
    if (celestialRef.current) {
      buildSkyMatrix(location.lat, location.lon, days, mat4);
      celestialRef.current.quaternion.setFromRotationMatrix(mat4);
    }

    // Update solar system bodies on the sky dome
    const date = daysToDate(days);
    let sunAlt = -18;
    for (const sb of SKY_BODIES_META) {
      const grp = bodyRefs.current[sb.id];
      if (!grp) continue;
      const eq = Astronomy.Equator(sb.astro, date, obs, true, true);
      const hor = Astronomy.Horizon(date, obs, eq.ra, eq.dec, "normal");
      horizonToSkyVec(hor.altitude, hor.azimuth, skyRadius * 0.94, grp.position);
      viewport.positions[sb.id] = grp.position;
      if (sb.id === "sun") {
        sunAlt = hor.altitude;
        sunDir.copy(grp.position).normalize();
        if (sunLightRef.current) {
          sunLightRef.current.position.copy(sunDir).multiplyScalar(300);
        }
      }
    }

    // Smooth atmospheric color by Sun altitude
    const dayT = THREE.MathUtils.clamp((sunAlt + 6) / 18, 0, 1);
    const twiT = THREE.MathUtils.clamp(1 - Math.abs(sunAlt + 2) / 10, 0, 1);
    const zenith = new THREE.Color("#09132d")
      .lerp(new THREE.Color("#1e3a8a"), twiT * 0.65)
      .lerp(new THREE.Color("#2563eb"), dayT);
    const horizon = new THREE.Color("#182c56")
      .lerp(new THREE.Color("#ea580c"), twiT * 0.58)
      .lerp(new THREE.Color("#bae6fd"), dayT);
    const ground = new THREE.Color("#040710").lerp(new THREE.Color("#1e293b"), dayT);

    skyMat.uniforms.uZenith.value.copy(zenith);
    skyMat.uniforms.uHorizon.value.copy(horizon);
    skyMat.uniforms.uGround.value.copy(ground);
    skyMat.uniforms.uSunDir.value.copy(sunDir);
    skyMat.uniforms.uSunGlow.value = twiT * 0.65 + dayT * 0.25;

    if (clock.elapsedTime - lastCheck.current > 0.4) {
      lastCheck.current = clock.elapsedTime;
      setSunAltState(sunAlt);
    }

    // Handle zoom buttons inside sky view (adjust FOV like binoculars!)
    if (viewport.request === "in" || viewport.request === "out") {
      camera.fov = THREE.MathUtils.clamp(
        camera.fov * (viewport.request === "in" ? 0.78 : 1.25),
        14,
        82,
      );
      camera.updateProjectionMatrix();
      viewport.request = null;
    } else if (viewport.request === "reset") {
      camera.position.set(-0.045, -0.06, initCamZ);
      camera.fov = 62;
      camera.updateProjectionMatrix();
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
      viewport.request = null;
    }
    void dt;
  });

  // Stars dim smoothly during bright daylight, dazzle brightly once twilight hits
  const starBoost = THREE.MathUtils.clamp(1 - (sunAltState + 4) / 14, 0.14, 1.15);

  return (
    <>
      <ambientLight intensity={0.28} />
      <directionalLight ref={sunLightRef} position={[100, 140, 80]} intensity={1.55} />

      {/* Dynamic Day/Twilight/Night Sky Atmosphere Sphere */}
      <mesh raycast={() => null}>
        <sphereGeometry args={[skyRadius * 1.2, 48, 32]} />
        <primitive ref={skyMatRef} object={skyMat} attach="material" />
      </mesh>

      {/* Celestial Sphere (real stars + constellations + Milky Way rotated to local horizon) */}
      <group ref={celestialRef}>
        <MilkyWayBand radius={skyRadius} starlight={true} boost={starBoost} />
        <CatalogStars radius={skyRadius} starlight={true} boost={starBoost} />
        {showConstellations && (
          <ConstellationLines
            radius={skyRadius * 0.99}
            starlight={true}
            boost={starBoost}
            showNames={showLabels}
          />
        )}
        {namedStars.map((st) => (
          <NamedStarView
            key={st.id}
            star={st}
            selectedId={selectedId}
            onSelect={onSelect}
            showLabels={showLabels}
            starlight={true}
            distance={skyRadius * 0.95}
            allStarLabels
          />
        ))}
      </group>

      {/* Sun, Moon, and Planets at real local Alt/Az */}
      {SKY_BODIES_META.map((sb) => {
        const selected = selectedId === sb.id;
        return (
          <group
            key={sb.id}
            ref={(r) => {
              bodyRefs.current[sb.id] = r;
            }}
          >
            {sb.id === "sun" ? (
              <sprite
                scale={sb.size * 5}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect("sun");
                }}
              >
                <spriteMaterial map={sunGlow} transparent depthWrite={false} toneMapped={false} />
              </sprite>
            ) : sb.id === "moon" ? (
              <mesh
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect("moon");
                }}
              >
                <sphereGeometry args={[sb.size, 32, 24]} />
                <meshStandardMaterial
                  map={moonTex ?? undefined}
                  emissive="#cbd5e1"
                  emissiveIntensity={0.28}
                  roughness={0.9}
                />
              </mesh>
            ) : (
              <mesh
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(sb.id);
                }}
              >
                <sphereGeometry args={[sb.size, 24, 18]} />
                <meshBasicMaterial color={sb.accent} toneMapped={false} />
              </mesh>
            )}
            {showLabels && (
              <MapLabel
                body={sb}
                onSelect={onSelect}
                selected={selected}
                offset={sb.size * 1.4 + 1.5}
                small
                starlight={true}
              />
            )}
          </group>
        );
      })}

      {/* Horizon & Altitude Rings + Cardinal Compass Markers */}
      {altRings.map((ring) => (
        <Line
          key={ring.alt}
          points={ring.pts}
          color={ring.alt === 0 ? "#60a5fa" : "#94a3b8"}
          lineWidth={ring.alt === 0 ? 1.4 : 0.7}
          transparent
          opacity={ring.alt === 0 ? 0.55 : 0.18}
        />
      ))}

      {/* Subtle Earth ground silhouette below horizon */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} raycast={() => null}>
        <circleGeometry args={[skyRadius * 1.15, 72]} />
        <meshBasicMaterial color="#050811" transparent opacity={0.82} side={THREE.DoubleSide} />
      </mesh>

      {COMPASS_POINTS.map(([label, az]) => {
        const p = horizonToSkyVec(2.2, az, skyRadius * 0.92);
        return (
          <Html key={label} position={p} center zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
            <span
              className={[
                "select-none rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wider backdrop-blur-sm",
                label === "N"
                  ? "border-rose-400/50 bg-rose-950/75 text-rose-200"
                  : "border-white/15 bg-slate-900/65 text-slate-300",
              ].join(" ")}
            >
              {label}
            </span>
          </Html>
        );
      })}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.07}
        rotateSpeed={-0.36}
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI * 0.46}
        maxPolarAngle={Math.PI * 0.96}
      />
    </>
  );
}

/* ------------------------------------------------- 3d flight arc & probe */

const ARC_SAMPLES = 120;
const TRAIL_SAMPLES = 40;
const arcTargetQ = new THREE.Quaternion();
const arcUp = new THREE.Vector3(0, 0, 1);
const tourYAxis = new THREE.Vector3(0, 1, 0);
const markerLook = new THREE.Vector3();

/** Glowing trace path + comet trail + explorer craft + destination beacon. */
function TravelCraftAndArc({ starlight }: { starlight: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const craftRef = useRef<THREE.Group>(null);
  const flareRef = useRef<THREE.Sprite>(null);
  const markerRef = useRef<THREE.Group>(null);
  const markerRingRef = useRef<THREE.Mesh>(null);

  const flareTex = useMemo(
    () =>
      glowTexture(
        [
          [0, "rgba(255,255,255,1)"],
          [0.25, "rgba(56,189,248,0.85)"],
          [0.65, "rgba(14,165,233,0.2)"],
          [1, "rgba(14,165,233,0)"],
        ],
        "thruster",
        128,
      ),
    [],
  );

  // Full trace path with per-vertex alpha (bright glow at the craft head)
  const { arcObj, arcGeo } = useMemo(() => {
    const positions = new Float32Array((ARC_SAMPLES + 1) * 3);
    const alphas = new Float32Array(ARC_SAMPLES + 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColor: { value: new THREE.Color("#38bdf8") },
        uOpacity: { value: 0.85 },
      },
      vertexShader: /* glsl */ `
        attribute float aAlpha;
        varying float vA;
        void main() {
          vA = aAlpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vA;
        void main() {
          gl_FragColor = vec4(uColor, vA * uOpacity);
        }`,
    });
    const obj = new THREE.Line(g, mat);
    obj.frustumCulled = false;
    return { arcObj: obj, arcGeo: g };
  }, []);

  // Comet trail behind the craft (additive glow)
  const { trailObj, trailGeo } = useMemo(() => {
    const positions = new Float32Array(TRAIL_SAMPLES * 3);
    const alphas = new Float32Array(TRAIL_SAMPLES);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: new THREE.Color("#7dd3fc") } },
      vertexShader: /* glsl */ `
        attribute float aAlpha;
        varying float vA;
        void main() {
          vA = aAlpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vA;
        void main() {
          gl_FragColor = vec4(uColor, vA);
        }`,
    });
    const obj = new THREE.Line(g, mat);
    obj.frustumCulled = false;
    return { trailObj: obj, trailGeo: g };
  }, []);

  useFrame(({ camera }) => {
    const g = groupRef.current;
    if (!g) return;
    const show = (travel.active || travel.done) && travel.hasArc && travel.showPath;
    g.visible = show;
    if (!show) return;

    const a = travel.s0;
    const b = travel.ctrl;
    const c = travel.dStop;
    const headT = travel.headT;
    const now = performance.now();

    // Full trace path vertices + alpha glow centered on the craft head
    const attr = arcGeo.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const alphaAttr = arcGeo.attributes.aAlpha as THREE.BufferAttribute;
    const aArr = alphaAttr.array as Float32Array;
    for (let i = 0; i <= ARC_SAMPLES; i++) {
      const t = i / ARC_SAMPLES;
      const u = 1 - t;
      arr[i * 3] = u * u * a.x + 2 * u * t * b.x + t * t * c.x;
      arr[i * 3 + 1] = u * u * a.y + 2 * u * t * b.y + t * t * c.y;
      arr[i * 3 + 2] = u * u * a.z + 2 * u * t * b.z + t * t * c.z;
      // faint full path + bright glow near the head
      const d = t - headT;
      aArr[i] = 0.16 + 0.84 * Math.exp(-(d * d) / 0.012);
    }
    attr.needsUpdate = true;
    alphaAttr.needsUpdate = true;
    const arcMat = arcObj.material as THREE.ShaderMaterial;
    arcMat.uniforms.uColor.value.set(starlight ? "#38bdf8" : "#0284c7");
    arcMat.uniforms.uOpacity.value = travel.done ? 0.5 : 0.9;

    // Comet trail: sample the curve just behind the head, fading to the tail
    const tAttr = trailGeo.attributes.position as THREE.BufferAttribute;
    const tArr = tAttr.array as Float32Array;
    const tAlphaAttr = trailGeo.attributes.aAlpha as THREE.BufferAttribute;
    const tAArr = tAlphaAttr.array as Float32Array;
    const span = 0.055;
    for (let i = 0; i < TRAIL_SAMPLES; i++) {
      const f = i / (TRAIL_SAMPLES - 1); // 0 tail -> 1 head
      const t = Math.max(0, headT - span * (1 - f));
      const u = 1 - t;
      tArr[i * 3] = u * u * a.x + 2 * u * t * b.x + t * t * c.x;
      tArr[i * 3 + 1] = u * u * a.y + 2 * u * t * b.y + t * t * c.y;
      tArr[i * 3 + 2] = u * u * a.z + 2 * u * t * b.z + t * t * c.z;
      tAArr[i] = f * f * (travel.done ? 0.25 : 0.9);
    }
    tAttr.needsUpdate = true;
    tAlphaAttr.needsUpdate = true;

    // Explorer craft
    if (craftRef.current) {
      craftRef.current.position.copy(travel.craftPos);
      arcTargetQ.setFromUnitVectors(arcUp, travel.craftDir);
      craftRef.current.quaternion.copy(arcTargetQ);
      const distCam = camera.position.distanceTo(travel.craftPos);
      const scale = THREE.MathUtils.clamp(distCam * 0.052, 0.09, 0.45);
      craftRef.current.scale.setScalar(scale);
    }
    if (flareRef.current) {
      const pulse = 1 + 0.18 * Math.sin(now * 0.015);
      flareRef.current.scale.setScalar((travel.done ? 0.55 : 1.15) * pulse);
    }

    // Destination beacon: pulsing billboard ring + vertical light beam
    if (markerRef.current && markerRingRef.current) {
      const destPos = travel.destId ? viewport.positions[travel.destId] : undefined;
      if (destPos) {
        markerRef.current.position.copy(destPos);
        const destR = viewport.focusRadius[travel.destId!] ?? 2;
        const pulse = 1 + 0.12 * Math.sin(now * 0.004);
        markerRef.current.scale.setScalar(destR * 2.1 * pulse);
        markerLook.copy(camera.position);
        markerRef.current.lookAt(markerLook);
        const ringMat = markerRingRef.current.material as THREE.MeshBasicMaterial;
        ringMat.opacity = travel.done ? 0.5 : 0.75;
      }
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      <primitive object={arcObj} />
      <primitive object={trailObj} />

      {/* Destination beacon */}
      <group ref={markerRef}>
        <mesh ref={markerRingRef} raycast={() => null}>
          <ringGeometry args={[0.82, 1.0, 64]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh raycast={() => null}>
          <ringGeometry args={[1.12, 1.16, 64]} />
          <meshBasicMaterial
            color="#7dd3fc"
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Explorer craft */}
      <group ref={craftRef}>
        <mesh raycast={() => null}>
          <cylinderGeometry args={[0.14, 0.18, 0.42, 8]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.65} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.25]} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
          <coneGeometry args={[0.2, 0.16, 16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.4} roughness={0.35} />
        </mesh>
        <mesh position={[0.62, 0, 0]} raycast={() => null}>
          <boxGeometry args={[0.92, 0.02, 0.32]} />
          <meshStandardMaterial color="#1d4ed8" metalness={0.5} roughness={0.25} />
        </mesh>
        <mesh position={[-0.62, 0, 0]} raycast={() => null}>
          <boxGeometry args={[0.92, 0.02, 0.32]} />
          <meshStandardMaterial color="#1d4ed8" metalness={0.5} roughness={0.25} />
        </mesh>
        <sprite ref={flareRef} position={[0, 0, -0.34]} scale={1.0} raycast={() => null}>
          <spriteMaterial
            map={flareTex}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      </group>
    </group>
  );
}

/* ---------------------------------------------------------- camera rig */

function CameraRig({
  controlsRef,
  selectedId,
}: {
  controlsRef: React.RefObject<any>;
  selectedId: string | null;
}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const st = useRef<{
    prev: string | null;
    transitioning: boolean;
    timer: number;
    offset: THREE.Vector3;
    lastFocus: THREE.Vector3;
  }>({
    prev: "__init__",
    transitioning: false,
    timer: 0,
    offset: new THREE.Vector3(),
    lastFocus: new THREE.Vector3(),
  });
  const desired = useMemo(() => new THREE.Vector3(), []);
  const focusV = useMemo(() => new THREE.Vector3(), []);
  const userInteracting = useRef(false);

  useEffect(() => {
    viewport.camera = camera;
  }, [camera]);

  useEffect(() => {
    const c = controlsRef.current;
    if (!c || typeof c.addEventListener !== "function") return;
    const onStart = () => {
      userInteracting.current = true;
      st.current.transitioning = false;
    };
    const onEnd = () => {
      userInteracting.current = false;
    };
    c.addEventListener("start", onStart);
    c.addEventListener("end", onEnd);
    return () => {
      c.removeEventListener("start", onStart);
      c.removeEventListener("end", onEnd);
    };
  }, [controlsRef]);

  useFrame((_, dt) => {
    const c = controlsRef.current;
    if (!c) return;
    const s = st.current;
    const step = Math.min(dt, 0.05);

    // Interstellar/interplanetary flight owns the camera while active
    if (travelFrame(camera, c, dt)) return;
    if (travel.resume) {
      s.prev = travel.resume.prev;
      s.lastFocus.copy(travel.resume.focus);
      s.transitioning = false;
      travel.resume = null;
    }

    const focusId = selectedId && viewport.positions[selectedId] ? selectedId : null;
    focusV.copy(focusId ? viewport.positions[focusId] : ORIGIN);
    const rad = focusId ? (viewport.focusRadius[focusId] ?? 2) : 130;
    const minDist = focusId ? Math.max(rad * 1.45 + 0.25, 0.9) : 16;
    if ("minDistance" in c) c.minDistance = minDist;

    if (viewport.request) {
      if (viewport.request === "in" || viewport.request === "out") {
        const dir = tmpV.copy(camera.position).sub(c.target);
        const len = THREE.MathUtils.clamp(
          dir.length() * (viewport.request === "in" ? 0.68 : 1.46),
          minDist,
          470,
        );
        dir.setLength(len);
        camera.position.copy(c.target).add(dir);
      } else if (viewport.request === "focusPin" && viewport.positions.earth) {
        const earthPos = viewport.positions.earth;
        const outward = tmpV2.set(0, 0.35, 1).normalize();
        if (viewport.earthSpinObj && viewport.pinnedLocation) {
          viewport.earthSpinObj.updateWorldMatrix(true, false);
          latLonToLocal(viewport.pinnedLocation.lat, viewport.pinnedLocation.lon, 1.12, outward);
          viewport.earthSpinObj.localToWorld(outward);
          outward.sub(earthPos).normalize();
        } else if (viewport.hasPinnedPinWorld) {
          outward.copy(viewport.pinnedPinWorld).sub(earthPos).normalize();
        }
        s.prev = "earth";
        s.transitioning = true;
        s.timer = 0;
        s.offset.copy(outward).multiplyScalar(3.6);
      } else if (viewport.request === "nightSide" && viewport.positions.earth) {
        // Swing around to Earth's dark hemisphere away from Sun (Sun is at origin)
        const earthPos = viewport.positions.earth;
        const away = tmpV2.copy(earthPos).normalize();
        away.y += 0.22;
        away.normalize();
        s.prev = "earth";
        s.transitioning = true;
        s.timer = 0;
        s.offset.copy(away).multiplyScalar(3.3);
      } else if (viewport.request === "ringEdge") {
        // Look nearly along Saturn's ring plane so its paper-thin profile shines
        s.transitioning = true;
        s.timer = 0;
        s.offset.set(rad * 3.8, rad * 0.28, rad * 3.2);
      } else if (viewport.request === "poleView") {
        // Look straight at Uranus's 98°-tilted pole & bullseye rings
        s.transitioning = true;
        s.timer = 0;
        s.offset.set(0, 0.4, rad * 4.4);
      } else if (viewport.request === "overviewLook") {
        s.transitioning = true;
        s.timer = 0;
        s.offset.set(18, 72, 138);
      } else {
        s.prev = "__reset__";
      }
      viewport.request = null;
    }

    if (focusId !== s.prev) {
      s.prev = focusId;
      s.transitioning = true;
      s.timer = 0;
      const dir = tmpV.copy(camera.position).sub(focusV);
      if (dir.lengthSq() < 1e-6) dir.set(0.5, 0.35, 1);
      dir.normalize();
      if (dir.y < 0.2) {
        dir.y = 0.34;
        dir.normalize();
      }
      const dist = focusId ? Math.max(rad * 4.2 + 1.0, 2.8) : 155;
      s.offset.copy(dir).multiplyScalar(dist);
    }

    if (s.transitioning) {
      s.timer += step;
      desired.copy(focusV).add(s.offset);
      const k = 1 - Math.exp(-step * 4.4);
      camera.position.lerp(desired, k);
      c.target.lerp(focusV, k);
      if (
        camera.position.distanceTo(desired) <
          Math.max(0.05, s.offset.length() * 0.004) ||
        s.timer > 5.5
      ) {
        s.transitioning = false;
      }
    } else {
      const delta = tmpV.copy(focusV).sub(s.lastFocus);
      camera.position.add(delta);
      c.target.copy(focusV);
      // Gentle cinematic glide around the world during Guided Tour when idle
      if (viewport.tourOrbit && focusId && !userInteracting.current) {
        const rel = tmpV2.copy(camera.position).sub(focusV);
        rel.applyAxisAngle(tourYAxis, step * 0.14);
        camera.position.copy(focusV).add(rel);
      }
    }
    s.lastFocus.copy(focusV);
    c.update();
  });
  return null;
}

/* ---------------------------------------------------------------- scene */

function SceneContents({
  selectedId,
  onSelect,
  showOrbits,
  showLabels,
  starlight,
  showConstellations,
  showEarthMap,
  pinnedLocation,
  onPinEarth,
  skyView,
}: SceneProps) {
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    for (const b of bodies) {
      viewport.focusRadius[b.id] = b.region
        ? (b.id === "belt" ? 17 : 21)
        : b.radius * 1.15;
    }
    for (const s of namedStars) viewport.focusRadius[s.id] = 8;
    viewport.controls = null;
  }, []);

  useEffect(() => {
    if (skyView) return;
    const id = requestAnimationFrame(() => {
      viewport.controls = controlsRef.current;
    });
    return () => cancelAnimationFrame(id);
  }, [skyView]);

  useFrame((_, dt) => {
    if (sim.paused) return;
    if (sim.live) {
      sim.days = (Date.now() - Date.UTC(2000, 0, 1, 12, 0, 0)) / 86400000;
    } else {
      sim.days += Math.min(dt, 0.05) * sim.speed;
    }
  });

  useEffect(() => {
    (window as unknown as { __solar: unknown }).__solar = { sim, viewport, travel };
  }, []);

  if (skyView && pinnedLocation) {
    return (
      <LocalSkyView
        location={pinnedLocation}
        selectedId={selectedId}
        onSelect={onSelect}
        showLabels={showLabels}
        showConstellations={showConstellations}
      />
    );
  }

  return (
    <>
      <ambientLight intensity={starlight ? 0.24 : 0.34} />
      <hemisphereLight
        args={[starlight ? "#e2e8f0" : "#ffffff", starlight ? "#334155" : "#cbd5e1", starlight ? 0.16 : 0.26]}
        position={[0, 1, 0]}
      />
      <pointLight
        position={[0, 0, 0]}
        intensity={starlight ? 1.1 : 0.85}
        decay={0}
        distance={0}
        color="#fff4e2"
      />

      <MilkyWayBand radius={545} starlight={starlight} />
      <CatalogStars radius={540} starlight={starlight} />
      {showConstellations && (
        <ConstellationLines radius={532} starlight={starlight} showNames={showLabels} />
      )}

      {bodies.map((b) =>
        b.region ? (
          <BeltView
            key={b.id}
            body={b}
            selectedId={selectedId}
            onSelect={onSelect}
            showLabels={showLabels}
            starlight={starlight}
            count={b.id === "belt" ? 900 : 1500}
            color={b.id === "belt" ? "#b3a99c" : "#c3ccd8"}
            opacity={b.id === "belt" ? 1 : 0.7}
            spinPeriod={b.id === "belt" ? 1680 : 90000}
          />
        ) : b.id === "earth" ? (
          <EarthBodyView
            key={b.id}
            body={b}
            selected={selectedId === "earth"}
            onSelect={onSelect}
            showOrbits={showOrbits}
            showLabels={showLabels}
            starlight={starlight}
            showEarthMap={showEarthMap}
            pinnedLocation={pinnedLocation}
            onPinEarth={onPinEarth}
          />
        ) : (
          <BodyView
            key={b.id}
            body={b}
            selectedId={selectedId}
            onSelect={onSelect}
            showOrbits={showOrbits}
            showLabels={showLabels}
            starlight={starlight}
          />
        ),
      )}

      {namedStars.map((s) => (
        <NamedStarView
          key={s.id}
          star={s}
          selectedId={selectedId}
          onSelect={onSelect}
          showLabels={showLabels}
          starlight={starlight}
        />
      ))}

      <TravelCraftAndArc starlight={starlight} />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.055}
        rotateSpeed={0.55}
        zoomSpeed={0.75}
        enablePan={false}
        minDistance={0.9}
        maxDistance={470}
      />
      <CameraRig controlsRef={controlsRef} selectedId={selectedId} />
    </>
  );
}

export const SolarScene = memo(function SolarScene(props: SceneProps) {
  return <SceneContents {...props} />;
});
