import * as THREE from "three";
import * as Astronomy from "astronomy-engine";
import type { Elements } from "@/data/bodies";

/** J2000.0 epoch — 2000-01-01 12:00 UTC, in ms */
export const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);
export const MS_PER_DAY = 86400000;

export const daysToDate = (days: number) =>
  new Date(J2000_MS + days * MS_PER_DAY);

export const dateToDays = (d: number | Date) =>
  ((d instanceof Date ? d.getTime() : d) - J2000_MS) / MS_PER_DAY;

/** Radial compression: keeps the outer planets on screen while preserving order. */
export const AU_SCALE = 23;
export const auToScene = (au: number) => AU_SCALE * Math.pow(au, 0.45);

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;
const TAU = Math.PI * 2;
export const EARTH_OBLIQUITY_DEG = 23.4392911;
const EPS = EARTH_OBLIQUITY_DEG * D2R;

const ASTRO_BODIES: Record<string, Astronomy.Body> = {
  mercury: Astronomy.Body.Mercury,
  venus: Astronomy.Body.Venus,
  earth: Astronomy.Body.Earth,
  mars: Astronomy.Body.Mars,
  jupiter: Astronomy.Body.Jupiter,
  saturn: Astronomy.Body.Saturn,
  uranus: Astronomy.Body.Uranus,
  neptune: Astronomy.Body.Neptune,
};

/** Newton–Raphson solution of Kepler's equation E − e·sinE = M */
function solveKepler(M: number, e: number) {
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 6; i++) {
    const d = E - e * Math.sin(E) - M;
    if (Math.abs(d) < 1e-9) break;
    E -= d / (1 - e * Math.cos(E));
  }
  return E;
}

/**
 * Heliocentric ecliptic position for a planet at `days` past J2000.
 * Uses VSOP87 via astronomy-engine when bodyId is recognized, else Keplerian elements.
 */
export function orbitalPosition(
  el: Elements,
  days: number,
  target = new THREE.Vector3(),
  bodyId?: string,
): THREE.Vector3 {
  const astroBody = bodyId ? ASTRO_BODIES[bodyId] : undefined;
  if (astroBody && Math.abs(days) < 36500 * 3) {
    const date = daysToDate(days);
    const hv = Astronomy.HelioVector(astroBody, date);
    const ecl = Astronomy.Ecliptic(hv).vec;
    const rAu = Math.sqrt(ecl.x * ecl.x + ecl.y * ecl.y + ecl.z * ecl.z);
    const R = auToScene(rAu);
    const scale = rAu > 1e-9 ? R / rAu : 0;
    return target.set(ecl.x * scale, ecl.z * scale, -ecl.y * scale);
  }

  const n = 360 / el.period;
  let M = (el.L - el.peri + n * days) % 360;
  if (M < 0) M += 360;
  const m = M * D2R;
  const e = el.e;

  const E = solveKepler(m, e);
  const nu = Math.atan2(Math.sqrt(1 - e * e) * Math.sin(E), Math.cos(E) - e);
  const rAu = el.a * (1 - e * Math.cos(E));
  const R = auToScene(rAu);

  const w = (el.peri - el.node) * D2R;
  const O = el.node * D2R;
  const i = el.i * D2R;
  const cosw = Math.cos(w),
    sinw = Math.sin(w);
  const cosO = Math.cos(O),
    sinO = Math.sin(O);
  const cosi = Math.cos(i),
    sini = Math.sin(i);

  const ux = Math.cos(nu);
  const uy = Math.sin(nu);

  const xe =
    (cosw * cosO - sinw * sinO * cosi) * ux +
    (-sinw * cosO - cosw * sinO * cosi) * uy;
  const ye =
    (cosw * sinO + sinw * cosO * cosi) * ux +
    (-sinw * sinO + cosw * cosO * cosi) * uy;
  const ze = sinw * sini * ux + cosw * sini * uy;

  return target.set(R * xe, R * ze, -R * ye);
}

/** True distance in AU using astronomy-engine or elements */
export function bodyDistanceAu(bodyId: string, el: Elements, days: number): number {
  const astroBody = ASTRO_BODIES[bodyId];
  if (astroBody && Math.abs(days) < 36500 * 3) {
    const hv = Astronomy.HelioVector(astroBody, daysToDate(days));
    return Math.sqrt(hv.x * hv.x + hv.y * hv.y + hv.z * hv.z);
  }
  const p = orbitalPosition(el, days);
  return Math.pow(p.length() / AU_SCALE, 1 / 0.45);
}

/** Sampled orbit path (scene units) for drawing the ellipse. */
export function orbitPath(
  el: Elements,
  segments = 256,
  bodyId?: string,
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  const baseDays = dateToDays(Date.now());
  const daysPerStep = el.period / segments;
  for (let k = 0; k <= segments; k++) {
    pts.push(orbitalPosition(el, baseDays + k * daysPerStep, new THREE.Vector3(), bodyId));
  }
  return pts;
}

/** Geocentric Moon position scaled onto visual orbit around Earth */
export function moonGeoPosition(
  days: number,
  visualRadius: number,
  target = new THREE.Vector3(),
): THREE.Vector3 {
  const date = daysToDate(days);
  const gv = Astronomy.GeoMoon(date);
  const ecl = Astronomy.Ecliptic(gv).vec;
  const len = Math.sqrt(ecl.x * ecl.x + ecl.y * ecl.y + ecl.z * ecl.z) || 1;
  const s = visualRadius / len;
  return target.set(ecl.x * s, ecl.z * s, -ecl.y * s);
}

/** Simple inclined circular orbit (used for belts). */
export function circularOrbit(
  radius: number,
  angleDeg: number,
  inclDeg = 0,
  target = new THREE.Vector3(),
): THREE.Vector3 {
  const a = angleDeg * D2R;
  const i = inclDeg * D2R;
  const x = Math.cos(a) * radius;
  const z = -Math.sin(a) * radius;
  return target.set(x, Math.sin(i) * Math.sin(a) * radius, z);
}

export function ringPath(
  radius: number,
  segments = 180,
  tiltDeg = 0,
): [number, number, number][] {
  const pts: [number, number, number][] = [];
  const t = tiltDeg * D2R;
  for (let k = 0; k <= segments; k++) {
    const a = (k / segments) * TAU;
    const x = Math.cos(a) * radius;
    const z = -Math.sin(a) * radius;
    const y = Math.sin(t) * Math.sin(a) * radius;
    pts.push([x, y, z]);
  }
  return pts;
}

/** Convert J2000 Equatorial (raDeg, decDeg) to Three.js Ecliptic world coordinates */
export function equatorialToThree(
  raDeg: number,
  decDeg: number,
  radius = 1,
  target = new THREE.Vector3(),
): THREE.Vector3 {
  const ra = raDeg * D2R;
  const dec = decDeg * D2R;
  const xeq = Math.cos(dec) * Math.cos(ra);
  const yeq = Math.cos(dec) * Math.sin(ra);
  const zeq = Math.sin(dec);
  const xe = xeq;
  const ye = yeq * Math.cos(EPS) + zeq * Math.sin(EPS);
  const ze = -yeq * Math.sin(EPS) + zeq * Math.cos(EPS);
  return target.set(radius * xe, radius * ze, -radius * ye);
}

/** Exact Greenwich Mean Sidereal Time (radians) for Earth's axial spin */
export function earthGmstRad(days: number): number {
  const gmstHours = Astronomy.SiderealTime(daysToDate(days));
  return gmstHours * 15 * D2R;
}

/** Convert geographic (latDeg, lonDeg) into local Earth sphere coordinates matching Three.js SphereGeometry */
export function latLonToLocal(
  latDeg: number,
  lonDeg: number,
  radius = 1,
  target = new THREE.Vector3(),
): THREE.Vector3 {
  const lat = latDeg * D2R;
  const lon = lonDeg * D2R;
  return target.set(
    radius * Math.cos(lat) * Math.cos(lon),
    radius * Math.sin(lat),
    -radius * Math.cos(lat) * Math.sin(lon),
  );
}

/** Inverse of latLonToLocal for a normalized local Earth vector */
export function localToLatLon(v: THREE.Vector3): { lat: number; lon: number } {
  const n = v.clone().normalize();
  const lat = Math.asin(THREE.MathUtils.clamp(n.y, -1, 1)) * R2D;
  const lon = Math.atan2(-n.z, n.x) * R2D;
  return { lat, lon };
}

/** Local Sky Horizon (altitude deg, azimuth deg clockwise from North) -> Three.js (N=-Z, E=+X, Up=+Y) */
/**
 * Matrix transforming Three.js Ecliptic-world unit vectors into Local Observer Horizon
 * coordinates: +X = East, +Y = Zenith (Up), +Z = South (so North = -Z).
 */
export function buildSkyMatrix(
  latDeg: number,
  lonDeg: number,
  days: number,
  target = new THREE.Matrix4(),
): THREE.Matrix4 {
  const gmstRad = earthGmstRad(days);
  const lat = latDeg * D2R;
  const lon = lonDeg * D2R;

  const tiltQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -EPS);
  const spinQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), gmstRad);
  const earthQ = tiltQ.multiply(spinQ);

  const up = new THREE.Vector3(
    Math.cos(lat) * Math.cos(lon),
    Math.sin(lat),
    -Math.cos(lat) * Math.sin(lon),
  ).applyQuaternion(earthQ);
  const east = new THREE.Vector3(-Math.sin(lon), 0, -Math.cos(lon)).applyQuaternion(earthQ);
  const south = new THREE.Vector3(
    Math.sin(lat) * Math.cos(lon),
    -Math.cos(lat),
    -Math.sin(lat) * Math.sin(lon),
  ).applyQuaternion(earthQ);

  return target.makeBasis(east, up, south).transpose();
}

export function horizonToSkyVec(
  altDeg: number,
  azDeg: number,
  radius = 1,
  target = new THREE.Vector3(),
): THREE.Vector3 {
  const alt = altDeg * D2R;
  const az = azDeg * D2R;
  const ca = Math.cos(alt);
  return target.set(
    radius * ca * Math.sin(az),
    radius * Math.sin(alt),
    -radius * ca * Math.cos(az),
  );
}

export function compassDir(azDeg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const idx = Math.round((((azDeg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export function moonPhaseLabel(phaseAngleDeg: number): string {
  const a = ((phaseAngleDeg % 360) + 360) % 360;
  if (a < 22.5 || a >= 337.5) return "New Moon";
  if (a < 67.5) return "Waxing Crescent";
  if (a < 112.5) return "First Quarter";
  if (a < 157.5) return "Waxing Gibbous";
  if (a < 202.5) return "Full Moon";
  if (a < 247.5) return "Waning Gibbous";
  if (a < 292.5) return "Last Quarter";
  return "Waning Crescent";
}

export interface SkyObjectPlacement {
  id: string;
  name: string;
  alt: number;
  az: number;
  dir: string;
  kind: "sun" | "moon" | "planet" | "star";
  accent: string;
  mag?: number;
}

export interface LocalSkyReport {
  localSolarTime: string;
  skyPhase: "Daylight" | "Golden Hour" | "Twilight" | "Night";
  sunAlt: number;
  sunAz: number;
  moonAlt: number;
  moonAz: number;
  moonIllumPct: number;
  moonPhaseName: string;
  visiblePlanets: SkyObjectPlacement[];
  visibleStars: SkyObjectPlacement[];
  placements: Record<string, SkyObjectPlacement>;
}

const SKY_BODIES: { id: string; name: string; body: Astronomy.Body; accent: string; kind: "sun" | "moon" | "planet" }[] = [
  { id: "sun", name: "The Sun", body: Astronomy.Body.Sun, accent: "#f59e0b", kind: "sun" },
  { id: "moon", name: "The Moon", body: Astronomy.Body.Moon, accent: "#cbd5e1", kind: "moon" },
  { id: "mercury", name: "Mercury", body: Astronomy.Body.Mercury, accent: "#a8a29e", kind: "planet" },
  { id: "venus", name: "Venus", body: Astronomy.Body.Venus, accent: "#eab308", kind: "planet" },
  { id: "mars", name: "Mars", body: Astronomy.Body.Mars, accent: "#ea580c", kind: "planet" },
  { id: "jupiter", name: "Jupiter", body: Astronomy.Body.Jupiter, accent: "#d97706", kind: "planet" },
  { id: "saturn", name: "Saturn", body: Astronomy.Body.Saturn, accent: "#f0b429", kind: "planet" },
  { id: "uranus", name: "Uranus", body: Astronomy.Body.Uranus, accent: "#06b6d4", kind: "planet" },
  { id: "neptune", name: "Neptune", body: Astronomy.Body.Neptune, accent: "#3b82f6", kind: "planet" },
];

export function computeLocalSkyReport(
  lat: number,
  lon: number,
  days: number,
  namedStarsList: { id: string; name: string; raDeg: number; decDeg: number; accent: string; magnitude: number }[],
): LocalSkyReport {
  const date = daysToDate(days);
  const obs = new Astronomy.Observer(lat, lon, 0);

  // Approximate mean local solar time from longitude + UTC
  const utcHours =
    date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  let solarH = (utcHours + lon / 15) % 24;
  if (solarH < 0) solarH += 24;
  const hh = Math.floor(solarH);
  const mm = Math.floor((solarH - hh) * 60);
  const localSolarTime = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;

  const placements: Record<string, SkyObjectPlacement> = {};
  const visiblePlanets: SkyObjectPlacement[] = [];

  for (const sb of SKY_BODIES) {
    const eq = Astronomy.Equator(sb.body, date, obs, true, true);
    const hor = Astronomy.Horizon(date, obs, eq.ra, eq.dec, "normal");
    const item: SkyObjectPlacement = {
      id: sb.id,
      name: sb.name,
      alt: hor.altitude,
      az: hor.azimuth,
      dir: compassDir(hor.azimuth),
      kind: sb.kind,
      accent: sb.accent,
    };
    placements[sb.id] = item;
    if (sb.kind === "planet" && hor.altitude > 2) {
      visiblePlanets.push(item);
    }
  }
  visiblePlanets.sort((a, b) => b.alt - a.alt);

  const sunAlt = placements.sun.alt;
  const skyPhase: LocalSkyReport["skyPhase"] =
    sunAlt > 6
      ? "Daylight"
      : sunAlt > -0.8
        ? "Golden Hour"
        : sunAlt > -12
          ? "Twilight"
          : "Night";

  const illum = Astronomy.Illumination(Astronomy.Body.Moon, date);
  const moonPhaseDeg = Astronomy.MoonPhase(date);

  const visibleStars: SkyObjectPlacement[] = [];
  for (const st of namedStarsList) {
    const hor = Astronomy.Horizon(date, obs, st.raDeg / 15, st.decDeg, "normal");
    const item: SkyObjectPlacement = {
      id: st.id,
      name: st.name,
      alt: hor.altitude,
      az: hor.azimuth,
      dir: compassDir(hor.azimuth),
      kind: "star",
      accent: st.accent,
      mag: st.magnitude,
    };
    placements[st.id] = item;
    if (hor.altitude > 5 && st.magnitude < 3) {
      visibleStars.push(item);
    }
  }
  visibleStars.sort((a, b) => (a.mag ?? 9) - (b.mag ?? 9));

  return {
    localSolarTime,
    skyPhase,
    sunAlt,
    sunAz: placements.sun.az,
    moonAlt: placements.moon.alt,
    moonAz: placements.moon.az,
    moonIllumPct: Math.round(illum.phase_fraction * 100),
    moonPhaseName: moonPhaseLabel(moonPhaseDeg),
    visiblePlanets,
    visibleStars,
    placements,
  };
}
