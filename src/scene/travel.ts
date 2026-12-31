import * as THREE from "three";
import * as Astronomy from "astronomy-engine";
import { bodyById, namedStars, type Entry, type StarData } from "@/data/bodies";
import type { PinnedLocation } from "@/data/earthLocations";
import { daysToDate } from "@/scene/orbits";
import { sim, viewport } from "@/scene/state";

const D2R = Math.PI / 180;
const AU_KM = 149597870.7;
const LY_KM = 9.4607e12;
const C_KMS = 299792.458;

/* ------------------------------------------------------------ live state */

/** Mutable travel state shared by the 3D camera loop, 3D craft/arc, and the HUD. */
export const travel = {
  request: null as null | "start" | "abort",
  destId: null as string | null,
  active: false,
  done: false,
  paused: false,
  speedMul: 1,
  elapsed: 0,
  duration: 18,
  progress: 0,
  headT: 0,
  showPath: true,
  phase: "launch" as "launch" | "transit" | "approach" | "arrived",
  stopDist: 3,
  n: new THREE.Vector3(0, 1, 0), // outward surface normal at the launch pad
  startCam: new THREE.Vector3(),
  startTarget: new THREE.Vector3(),
  craftPos: new THREE.Vector3(),
  craftDir: new THREE.Vector3(0, 0, -1),
  s0: new THREE.Vector3(),
  ctrl: new THREE.Vector3(),
  dStop: new THREE.Vector3(),
  hasArc: false,
  resume: null as null | { prev: string | null; focus: THREE.Vector3 },
};

/* ------------------------------------------------------------- planning */

export interface Milestone {
  at: number; // 0..1 along the journey
  title: string;
  text: string;
}

export interface TravelPlan {
  destId: string;
  destName: string;
  fromName: string;
  accent: string;
  tagline: string;
  trueKm: number;
  lightMin: number;
  isStar: boolean;
  milestones: Milestone[];
}

const ASTRO: Record<string, Astronomy.Body> = {
  mercury: Astronomy.Body.Mercury,
  venus: Astronomy.Body.Venus,
  mars: Astronomy.Body.Mars,
  jupiter: Astronomy.Body.Jupiter,
  saturn: Astronomy.Body.Saturn,
  uranus: Astronomy.Body.Uranus,
  neptune: Astronomy.Body.Neptune,
};

/** True Earth → destination distance in km, using astronomy-engine at the current sim time. */
function earthDistanceKm(destId: string, date: Date): number {
  if (destId === "moon") return 384400;
  if (destId === "belt") return 2.7 * AU_KM;
  if (destId === "kuiper") return 40 * AU_KM;
  const e = Astronomy.HelioVector(Astronomy.Body.Earth, date);
  if (destId === "sun") return Math.hypot(e.x, e.y, e.z) * AU_KM;
  const body = ASTRO[destId];
  if (!body) return NaN;
  const d = Astronomy.HelioVector(body, date);
  return Math.hypot(d.x - e.x, d.y - e.y, d.z - e.z) * AU_KM;
}

function buildMilestones(
  dest: Entry,
  star: StarData | undefined,
  pin: PinnedLocation,
  a: number,
): Milestone[] {
  const rot = 1674.4 * Math.cos(pin.lat * D2R);
  const facts = dest.facts;
  const ms: Milestone[] = [
    {
      at: 0,
      title: `Liftoff from ${pin.name}`,
      text: `Earth spins at ~${Math.round(rot).toLocaleString()} km/h at ${pin.lat.toFixed(1)}° latitude — eastward rockets borrow that speed for free.`,
    },
    {
      at: 0.11,
      title: "Crossing the Kármán line (100 km)",
      text: "Air is now too thin for wings. Reaching low orbit takes ~28,000 km/h — one sunrise every 92 minutes.",
    },
    {
      at: 0.25,
      title: "Leaving Earth's gravity well",
      text: "Looking back, Earth's curved blue horizon and thin atmosphere shell protect all known life.",
    },
    {
      at: 0.4,
      title: "Passing the Moon's orbit (384,400 km)",
      text: "Light from the Moon takes 1.3 seconds to reach Earth. Its pull drives our ocean tides.",
    },
  ];

  if (star) {
    ms.push({
      at: 0.54,
      title: "Crossing interstellar space",
      text: `Light from ${dest.name} took ${star.distanceLy} years to reach your eyes on Earth. Our Sun shrinks to a point behind you.`,
    });
    ms.push({
      at: 0.8,
      title: `Approaching ${dest.name}`,
      text: `${star.kindLabel}. ${facts[1] ?? facts[0]}`,
    });
  } else if (dest.id === "moon") {
    ms.push({
      at: 0.62,
      title: "Lunar gravity capture",
      text: "The Moon is tidally locked so one face always turns toward Earth. You are sliding into lunar orbit.",
    });
  } else if (dest.id === "sun") {
    ms.push({
      at: 0.54,
      title: "Closing on the Sun",
      text: "Its photosphere glows at 5,500 °C. You will hold station safely outside its outer corona.",
    });
  } else if (a > 5.5) {
    ms.push({
      at: 0.54,
      title: "Crossing the Asteroid Belt",
      text: "Over a million asteroids orbit here, yet they are ~1 million km apart on average — clear sailing!",
    });
  } else if (a > 0) {
    const pct = Math.round(100 / (a * a));
    ms.push({
      at: 0.54,
      title: a < 1 ? "Sunlight grows fierce" : "Sunlight dims across space",
      text: `At ${a.toFixed(2)} AU from the Sun, sunlight is ${pct}% as bright as on Earth.`,
    });
  }
  if (!star) {
    ms.push({
      at: 0.8,
      title: `Final approach to ${dest.name}`,
      text: facts[1] ?? facts[0],
    });
  }
  ms.push({ at: 0.93, title: "Orbital insertion", text: dest.tagline });
  ms.push({ at: 1, title: `Arrived at ${dest.name}`, text: facts[0] });
  return ms;
}

/** Build a complete, real-distance travel plan from the pinned Earth location. */
export function planTravel(destId: string, pin: PinnedLocation): TravelPlan | null {
  const dest = bodyById(destId);
  if (!dest) return null;
  const star = namedStars.find((s) => s.id === destId);
  const date = daysToDate(sim.days);
  const km = star ? star.distanceLy * LY_KM : earthDistanceKm(destId, date);
  if (!isFinite(km) || km <= 0) return null;
  const a = "elements" in dest && dest.elements ? dest.elements.a : 0;
  return {
    destId,
    destName: dest.name,
    fromName: pin.name,
    accent: dest.accent,
    tagline: dest.tagline,
    trueKm: km,
    lightMin: km / C_KMS / 60,
    isStar: !!star,
    milestones: buildMilestones(dest, star, pin, a),
  };
}

/* ------------------------------------------------------------ formatting */

export function fmtDist(km: number): string {
  if (!isFinite(km)) return "—";
  if (km >= 9e12) {
    const ly = km / LY_KM;
    return `${ly.toFixed(ly < 10 ? 2 : 1)} light-years`;
  }
  if (km >= 1e9) return `${(km / 1e9).toFixed(2)} billion km`;
  if (km >= 1e6) return `${(km / 1e6).toFixed(km >= 1e8 ? 0 : 1)} million km`;
  return `${Math.round(km).toLocaleString()} km`;
}

export function fmtLight(min: number): string {
  if (min < 1) return `${Math.round(min * 60)} s`;
  if (min < 60) return `${min.toFixed(1)} min`;
  if (min < 1440) return `${(min / 60).toFixed(1)} h`;
  if (min < 525960) return `${(min / 1440).toFixed(0)} days`;
  return `${(min / 525960).toFixed(1)} years`;
}

/* ---------------------------------------------------------- flight frame */

const smooth = (x: number) => {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};
const ease = (p: number) => p * p * p * (p * (p * 6 - 15) + 10);

function evalBezier(
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  t: number,
  out: THREE.Vector3,
) {
  const u = 1 - t;
  return out
    .copy(a)
    .multiplyScalar(u * u)
    .addScaledVector(b, 2 * u * t)
    .addScaledVector(c, t * t);
}

const tToE = new THREE.Vector3();
const tSide = new THREE.Vector3();
const tCamCurve = new THREE.Vector3();
const tLook = new THREE.Vector3();
const tNext = new THREE.Vector3();
const tUp = new THREE.Vector3(0, 1, 0);

/**
 * Drives the 3D Explorer Craft and trailing chase camera along a live Bézier
 * arc from the Earth launch pin to the live moving destination.
 * Returns true while the flight owns the camera.
 */
export function travelFrame(
  camera: THREE.PerspectiveCamera,
  c: { enabled: boolean; target: THREE.Vector3; update: () => void },
  step: number,
): boolean {
  if (travel.request === "start") {
    travel.request = null;
    const id = travel.destId;
    const E = viewport.positions.earth;
    const D = id ? viewport.positions[id] : undefined;
    if (id && E && D) {
      const dist = E.distanceTo(D);
      travel.active = true;
      travel.done = false;
      travel.paused = false;
      travel.elapsed = 0;
      travel.progress = 0;
      travel.phase = "launch";
      travel.duration = THREE.MathUtils.clamp(12 + dist * 0.08, 15, 28);
      travel.stopDist = Math.max((viewport.focusRadius[id] ?? 2) * 3.1 + 0.7, 2.5);
      if (viewport.hasPinnedPinWorld) {
        travel.n.copy(viewport.pinnedPinWorld).sub(E).normalize();
      } else {
        travel.n.set(0.3, 0.7, 0.6).normalize();
      }
      travel.startCam.copy(camera.position);
      travel.startTarget.copy(c.target);
      travel.hasArc = true;
      c.enabled = false;
    } else {
      travel.destId = null;
    }
  }

  if (travel.request === "abort") {
    travel.request = null;
    if (travel.active || travel.done) {
      travel.active = false;
      travel.done = false;
      travel.hasArc = false;
      c.enabled = true;
      travel.resume = { prev: "__abort__", focus: c.target.clone() };
    }
  }

  if (!travel.active) return false;

  const id = travel.destId!;
  const E = viewport.positions.earth;
  const D = viewport.positions[id];
  if (!E || !D) {
    travel.active = false;
    travel.hasArc = false;
    c.enabled = true;
    travel.resume = { prev: "__abort__", focus: c.target.clone() };
    return false;
  }

  if (!travel.paused) {
    travel.elapsed += Math.min(step, 0.25) * travel.speedMul;
  }
  const p = THREE.MathUtils.clamp(travel.elapsed / travel.duration, 0, 1);
  travel.progress = p;
  travel.phase = p < 0.12 ? "launch" : p < 0.85 ? "transit" : "approach";

  const e = ease(p);
  travel.headT = e;
  const sceneDist = E.distanceTo(D);

  // Live Bézier arc endpoints: Earth launch pin -> viewing orbit near destination
  travel.s0.copy(travel.n).multiplyScalar(1.38).add(E);
  tToE.copy(E).sub(D).normalize();
  travel.dStop.copy(tToE).multiplyScalar(travel.stopDist).add(D);
  travel.ctrl
    .copy(travel.s0)
    .lerp(travel.dStop, 0.5)
    .addScaledVector(travel.n, sceneDist * 0.2 + 2.8);

  // Craft rides right on the live trajectory
  evalBezier(travel.s0, travel.ctrl, travel.dStop, e, travel.craftPos);
  evalBezier(
    travel.s0,
    travel.ctrl,
    travel.dStop,
    Math.min(1, e + 0.012),
    tNext,
  );
  if (tNext.distanceToSquared(travel.craftPos) > 1e-8) {
    travel.craftDir.copy(tNext).sub(travel.craftPos).normalize();
  } else {
    travel.craftDir.copy(D).sub(travel.craftPos).normalize();
  }

  if (travel.paused) {
    // Allow user to freely orbit around the spacecraft mid-flight!
    if (!c.enabled) c.enabled = true;
    c.target.copy(travel.craftPos);
    c.update();
    travel.startCam.copy(camera.position);
    travel.startTarget.copy(c.target);
    return true;
  }

  if (c.enabled) c.enabled = false;

  // Chase camera trails smoothly behind & slightly above-right of the spacecraft
  // so both the flying craft/arc AND the approaching world are in open view!
  const camE = Math.max(0, e - 0.032 * Math.sin(Math.PI * e) - 0.012 * (1 - e));
  evalBezier(travel.s0, travel.ctrl, travel.dStop, camE, tCamCurve);

  // Side + upward chase offset that shrinks cleanly on approach
  tSide.crossVectors(travel.craftDir, tUp);
  if (tSide.lengthSq() < 1e-5) tSide.set(1, 0, 0);
  tSide.normalize();
  const chaseSpread = (0.85 + Math.min(sceneDist * 0.04, 3.6)) * (1 - 0.55 * e);
  tCamCurve.addScaledVector(tSide, chaseSpread * 0.65);
  tCamCurve.addScaledVector(tUp, chaseSpread * 0.55);

  // Look ahead from the craft toward the destination
  tLook.copy(travel.craftPos).lerp(D, 0.25 + 0.75 * smooth((p - 0.55) / 0.45));

  const w = smooth(travel.elapsed / 1.15);
  camera.position.copy(travel.startCam).lerp(tCamCurve, w);
  c.target.copy(travel.startTarget).lerp(tLook, w);
  c.update();

  if (p >= 1) {
    travel.active = false;
    travel.done = true;
    travel.phase = "arrived";
    c.enabled = true;
    c.target.copy(D);
    travel.resume = { prev: id, focus: D.clone() };
    c.update();
  }
  return true;
}
