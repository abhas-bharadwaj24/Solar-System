import sunUrl from "@/assets/textures/sun.jpg";
import mercuryUrl from "@/assets/textures/mercury.jpg";
import venusUrl from "@/assets/textures/venus.jpg";
import earthUrl from "@/assets/textures/earth.jpg";
import earthNightUrl from "@/assets/textures/earth_night.jpg";
import earthCloudsUrl from "@/assets/textures/earth_clouds.jpg";
import earthNormalUrl from "@/assets/textures/earth_normal.jpg";
import earthSpecularUrl from "@/assets/textures/earth_specular.jpg";
import moonUrl from "@/assets/textures/moon.jpg";
import marsUrl from "@/assets/textures/mars.jpg";
import jupiterUrl from "@/assets/textures/jupiter.jpg";
import saturnUrl from "@/assets/textures/saturn.jpg";
import saturnRingUrl from "@/assets/textures/saturn_ring.png";
import uranusUrl from "@/assets/textures/uranus.jpg";
import neptuneUrl from "@/assets/textures/neptune.jpg";

export const EARTH_MAPS = {
  day: earthUrl,
  night: earthNightUrl,
  clouds: earthCloudsUrl,
  normal: earthNormalUrl,
  specular: earthSpecularUrl,
};
export const SATURN_RING_URL = saturnRingUrl;

export type BodyKind = "star" | "planet" | "moon" | "region" | "starfield";

export interface Stat {
  label: string;
  value: string;
}

export interface DeepDive {
  title: string;
  text: string;
}

/** JPL "Keplerian elements for approximate positions" (epoch J2000) */
export interface Elements {
  a: number; // semi-major axis, AU
  e: number; // eccentricity
  i: number; // inclination, deg
  L: number; // mean longitude at epoch, deg
  peri: number; // longitude of perihelion, deg
  node: number; // longitude of ascending node, deg
  period: number; // sidereal orbital period, days
}

export interface BodyData {
  id: string;
  name: string;
  kind: BodyKind;
  order: number;
  accent: string;
  tagline: string;
  kindLabel: string;
  texture?: string;
  radius: number; // scene units
  tilt?: number; // axial tilt, deg
  rotationHours?: number; // sidereal rotation, hours (negative = retrograde)
  atmosphere?: { color: string; intensity: number };
  ring?: { inner: number; outer: number; opacity: number; tilt: number };
  moons?: string[];
  elements?: Elements;
  parent?: string;
  moonOrbit?: { radius: number; periodDays: number; phase: number; incl: number };
  region?: { inner: number; outer: number; tilt: number };
  sky?: [number, number, number]; // fixed position for distant objects
  chipLabel?: string;
  facts: string[];
  overview: string;
  deepDive: DeepDive[];
  stats: Stat[];
}

const beltStats: Stat[] = [
  { label: "Region", value: "2.2 – 3.2 AU from the Sun" },
  { label: "Known objects", value: "1,300,000+" },
  { label: "Largest member", value: "Ceres (940 km)" },
  { label: "Total mass", value: "~3% of the Moon" },
  { label: "First discovered", value: "Ceres, 1801" },
];

export const bodies: BodyData[] = [
  {
    id: "sun",
    name: "The Sun",
    kind: "star",
    order: 0,
    accent: "#f59e0b",
    tagline: "Our star — 99.86% of the solar system's mass",
    kindLabel: "G-type main-sequence star",
    texture: sunUrl,
    radius: 6.2,
    tilt: 7.25,
    rotationHours: 609.12,
    moons: [],
    chipLabel: "Sun",
    facts: [
      "Every second the Sun converts about 600 million tonnes of hydrogen into helium.",
      "Light leaving the surface reaches Earth in 8 minutes 20 seconds.",
      "Its core is 15 million °C; energy takes ~100,000 years to random-walk out to the surface.",
      "The Sun's magnetic field flips roughly every 11 years, driving the sunspot cycle.",
      "It is 4.6 billion years old and about halfway through its hydrogen-burning life.",
    ],
    overview:
      "The Sun is a vast ball of plasma held together by gravity and powered by nuclear fusion in its core. It contains 99.86% of all mass in the solar system — everything else, from Jupiter down to the smallest pebble, is leftover building material. Its gravity sets the clock for every orbit you see in this scene, and its radiation drives weather, seasons and every food chain on Earth.",
    deepDive: [
      {
        title: "How fusion works",
        text: "In the 15-million-degree core, protons smash together hard enough to overcome their electric repulsion and fuse into helium. The helium nucleus is slightly lighter than the four protons that formed it, and that missing mass becomes energy — 4 million tonnes of it per second, radiated as light.",
      },
      {
        title: "Layers of the Sun",
        text: "Energy moves out through the radiative zone (photons bounce around for ~170,000 years), then the convective zone where boiling plasma rises and falls like water in a pot. Above that sit the photosphere (the 'surface' we see), the chromosphere, and the corona — mysteriously hotter than the surface at over 1 million °C.",
      },
      {
        title: "What happens next",
        text: "In about 5 billion years the Sun runs low on core hydrogen, swells into a red giant, and will likely swallow Mercury and Venus. It then sheds its outer layers into a planetary nebula and settles down as a white dwarf, slowly cooling forever.",
      },
    ],
    stats: [
      { label: "Type", value: "G2V yellow dwarf" },
      { label: "Diameter", value: "1,392,700 km (109 × Earth)" },
      { label: "Mass", value: "1.989 × 10³⁰ kg (333,000 × Earth)" },
      { label: "Surface temp.", value: "5,505 °C" },
      { label: "Core temp.", value: "15,000,000 °C" },
      { label: "Rotation", value: "25.4 days (equator)" },
      { label: "Age", value: "4.6 billion years" },
      { label: "Composition", value: "73% hydrogen, 25% helium" },
    ],
  },
  {
    id: "mercury",
    name: "Mercury",
    kind: "planet",
    order: 1,
    accent: "#a8a29e",
    tagline: "Smallest planet, biggest temperature swings",
    kindLabel: "Terrestrial planet",
    texture: mercuryUrl,
    radius: 0.62,
    tilt: 0.03,
    rotationHours: 1407.6,
    moons: [],
    chipLabel: "Mercury",
    elements: {
      a: 0.38709927,
      e: 0.20563593,
      i: 7.00497902,
      L: 252.2503235,
      peri: 77.45779628,
      node: 48.33076593,
      period: 87.969,
    },
    facts: [
      "One Mercury day (sunrise to sunrise) lasts 176 Earth days — two Mercury years.",
      "Its 3:2 spin–orbit resonance means it rotates three times for every two orbits.",
      "Surface temperatures range from +430 °C in daylight to −180 °C at night.",
      "Despite the heat, radar found water ice hiding in permanently shadowed polar craters.",
      "Mercury's huge iron core fills about 85% of the planet's radius.",
    ],
    overview:
      "Mercury is a scorched, cratered world barely larger than the Moon, racing around the Sun every 88 days on the most eccentric orbit of any planet. With almost no atmosphere to trap or share heat, it swings between furnace and deep freeze. Its oversized iron core makes it the second-densest planet in the solar system after Earth.",
    deepDive: [
      {
        title: "Why its day is so strange",
        text: "Mercury spins slowly — one rotation takes 59 Earth days — while orbiting quickly. Combine the two and a solar day lasts 176 Earth days. Stand on the surface and you could watch the Sun crawl halfway across the sky, stop, and briefly reverse.",
      },
      {
        title: "A shrinking planet",
        text: "As the iron core cools and contracts, the whole planet shrinks. The crust wrinkles into cliffs called lobate scarps, some running hundreds of kilometres and up to 3 km tall — evidence Mercury has shrunk by up to 14 km in radius since forming.",
      },
    ],
    stats: [
      { label: "Diameter", value: "4,879 km (0.38 × Earth)" },
      { label: "Mass", value: "0.055 × Earth" },
      { label: "Gravity", value: "3.7 m/s² (38% of Earth)" },
      { label: "Day (rotation)", value: "58.6 Earth days" },
      { label: "Year", value: "88 Earth days" },
      { label: "Distance from Sun", value: "0.39 AU (58 million km)" },
      { label: "Moons", value: "None" },
      { label: "Atmosphere", value: "Almost none (exosphere)" },
    ],
  },
  {
    id: "venus",
    name: "Venus",
    kind: "planet",
    order: 2,
    accent: "#eab308",
    tagline: "Earth's twin — turned into a greenhouse oven",
    kindLabel: "Terrestrial planet",
    texture: venusUrl,
    radius: 1.05,
    tilt: 177.36,
    rotationHours: -5832.5,
    atmosphere: { color: "#fde68a", intensity: 1.0 },
    moons: [],
    chipLabel: "Venus",
    elements: {
      a: 0.72333566,
      e: 0.00677672,
      i: 3.39467605,
      L: 181.9790995,
      peri: 131.60246718,
      node: 76.67984255,
      period: 224.701,
    },
    facts: [
      "Venus rotates backwards, and so slowly that a Venus day is longer than its year.",
      "Surface pressure is 92 times Earth's — like being 900 m underwater.",
      "At 465 °C it is the hottest planet, hotter even than Mercury.",
      "Its clouds are made of sulfuric acid droplets, not water.",
      "Winds in the cloud tops circle the planet in just 4 days — 'super-rotation'.",
    ],
    overview:
      "Venus is Earth's near twin in size and composition, but a runaway greenhouse effect transformed it into the most hostile world in the solar system. A crushing carbon-dioxide atmosphere 90 times denser than ours traps heat under a permanent blanket of sulfuric-acid clouds, baking the surface at 465 °C — day and night, pole to equator.",
    deepDive: [
      {
        title: "How a greenhouse runs away",
        text: "Venus likely once had oceans. As the young Sun brightened, water evaporated, and water vapour — a greenhouse gas — trapped more heat, evaporating more water. Eventually sunlight split the water vapour into hydrogen (which escaped to space) and oxygen, while volcanoes pumped out CO₂ that nothing could absorb. The result: a 465 °C oven.",
      },
      {
        title: "Why it spins backwards",
        text: "Venus rotates retrograde and its axis is flipped 177°. The leading explanation is that thick, chaotic solar tides in its enormous atmosphere gradually reversed the spin over billions of years — a reminder that atmosphere and rotation can be coupled.",
      },
    ],
    stats: [
      { label: "Diameter", value: "12,104 km (0.95 × Earth)" },
      { label: "Mass", value: "0.82 × Earth" },
      { label: "Gravity", value: "8.87 m/s² (90% of Earth)" },
      { label: "Day (rotation)", value: "243 Earth days (retrograde)" },
      { label: "Year", value: "225 Earth days" },
      { label: "Distance from Sun", value: "0.72 AU (108 million km)" },
      { label: "Moons", value: "None" },
      { label: "Surface temp.", value: "465 °C" },
    ],
  },
  {
    id: "earth",
    name: "Earth",
    kind: "planet",
    order: 3,
    accent: "#2563eb",
    tagline: "The only world known to host life",
    kindLabel: "Terrestrial planet",
    texture: earthUrl,
    radius: 1.12,
    tilt: 23.44,
    rotationHours: 23.9345,
    atmosphere: { color: "#60a5fa", intensity: 1.1 },
    moons: ["moon"],
    chipLabel: "Earth",
    elements: {
      a: 1.00000261,
      e: 0.01671123,
      i: 0.00005,
      L: 100.46457166,
      peri: 102.93768193,
      node: 0,
      period: 365.256,
    },
    facts: [
      "Earth is the densest planet in the solar system and the only one with liquid surface water.",
      "Its magnetic field, generated by a churning liquid-iron core, deflects the solar wind.",
      "71% of the surface is ocean, yet all that water is only 0.02% of Earth's mass.",
      "Plate tectonics continuously recycles the crust — unique among known planets.",
      "The Moon's pull stabilises Earth's tilt, keeping our seasons steady over millions of years.",
    ],
    overview:
      "Earth sits in the Sun's habitable zone, where temperatures allow liquid water to pool on the surface. A nitrogen-oxygen atmosphere, a protective magnetic field, active plate tectonics and a large stabilising moon combine to make it the only place in the universe where we know life exists. From space, its most striking feature is that it is blue.",
    deepDive: [
      {
        title: "The habitable zone",
        text: "Not too hot, not too cold: between roughly 0.95 and 1.4 AU a planet can hold liquid water. But zone alone isn't enough — Venus sits inside it and is a furnace. Atmosphere, geology and time matter just as much as distance.",
      },
      {
        title: "A restless surface",
        text: "Earth's crust is broken into about 15 major plates that drift centimetres per year. Where they collide, mountains rise; where they pull apart, new crust forms; where one dives under another, volcanoes erupt and earthquakes shake. This recycling also regulates carbon dioxide, keeping climate stable over geological time.",
      },
    ],
    stats: [
      { label: "Diameter", value: "12,742 km" },
      { label: "Mass", value: "5.97 × 10²⁴ kg" },
      { label: "Gravity", value: "9.81 m/s²" },
      { label: "Day (rotation)", value: "23 h 56 m 4 s" },
      { label: "Year", value: "365.26 days" },
      { label: "Distance from Sun", value: "1 AU (150 million km)" },
      { label: "Moons", value: "1 (the Moon)" },
      { label: "Avg. temperature", value: "15 °C" },
    ],
  },
  {
    id: "moon",
    name: "The Moon",
    kind: "moon",
    order: 3.5,
    accent: "#94a3b8",
    tagline: "Earth's companion, born from a giant impact",
    kindLabel: "Natural satellite",
    texture: moonUrl,
    radius: 0.3,
    tilt: 6.68,
    rotationHours: 655.7,
    parent: "earth",
    moonOrbit: { radius: 2.5, periodDays: 27.3217, phase: 135, incl: 5.14 },
    moons: [],
    chipLabel: "Moon",
    facts: [
      "The Moon is tidally locked, so we always see the same face from Earth.",
      "It drifts away from Earth by about 3.8 cm every year.",
      "Its gravity creates ocean tides and slows Earth's rotation, lengthening our day.",
      "Twelve humans have walked on it, all between 1969 and 1972.",
      "Its 'seas' are ancient lava floods that filled giant impact basins.",
    ],
    overview:
      "The Moon is Earth's only natural satellite and the fifth largest moon in the solar system. It most likely formed 4.5 billion years ago when a Mars-sized body struck the young Earth and the debris reassembled in orbit. It is the only other world humans have visited, and its stable, airless surface preserves 4 billion years of solar-system history.",
    deepDive: [
      {
        title: "The giant-impact hypothesis",
        text: "Isotopic fingerprints show the Moon and Earth are made of almost identical rock. The best explanation: a body called Theia, roughly Mars-sized, struck Earth off-centre, throwing a ring of vaporised mantle into orbit that cooled and clumped into the Moon within perhaps 100 years.",
      },
      {
        title: "Phases and eclipses",
        text: "The Moon doesn't glow — it reflects sunlight. As it orbits, we see varying amounts of its lit half: new, crescent, quarter, gibbous, full. When the Sun, Earth and Moon line up exactly, Earth's shadow turns the Moon copper-red: a lunar eclipse.",
      },
    ],
    stats: [
      { label: "Diameter", value: "3,475 km (0.27 × Earth)" },
      { label: "Mass", value: "0.012 × Earth" },
      { label: "Gravity", value: "1.62 m/s² (17% of Earth)" },
      { label: "Day (rotation)", value: "27.3 Earth days" },
      { label: "Orbit", value: "27.3 days at 384,400 km" },
      { label: "Surface temp.", value: "−173 to +127 °C" },
      { label: "Atmosphere", value: "None (trace exosphere)" },
      { label: "First landing", value: "Apollo 11, 20 July 1969" },
    ],
  },
  {
    id: "mars",
    name: "Mars",
    kind: "planet",
    order: 4,
    accent: "#ea580c",
    tagline: "The rusty world we're learning to explore",
    kindLabel: "Terrestrial planet",
    texture: marsUrl,
    radius: 0.78,
    tilt: 25.19,
    rotationHours: 24.6229,
    atmosphere: { color: "#fca5a5", intensity: 0.5 },
    moons: ["Phobos", "Deimos"],
    chipLabel: "Mars",
    elements: {
      a: 1.52371034,
      e: 0.0933941,
      i: 1.84969142,
      L: -4.55343205,
      peri: -23.94362959,
      node: 49.55953891,
      period: 686.98,
    },
    facts: [
      "Mars hosts Olympus Mons, a volcano 22 km tall — nearly three times Everest.",
      "Valles Marineris is a canyon system 4,000 km long and up to 7 km deep.",
      "Its red colour comes from iron oxide — rust — coating the dust and rock.",
      "Dust storms can wrap the entire planet for months.",
      "Ancient river valleys and deltas prove liquid water flowed here billions of years ago.",
    ],
    overview:
      "Mars is a cold desert world with a thin carbon-dioxide atmosphere, seasonal polar ice caps and the largest volcano in the solar system. Billions of years ago it was warmer and wetter, with rivers and lakes; today it is the most explored planet beyond Earth, orbited and driven by robots searching for signs of past habitability.",
    deepDive: [
      {
        title: "Water on Mars",
        text: "Orbiters have mapped thousands of ancient river channels, deltas and lake beds. Rover missions found rounded pebbles, clay minerals and organic molecules — all formed in long-standing water. Today water survives as ice in the polar caps and buried glaciers, plus briny seasonal streaks.",
      },
      {
        title: "Why Mars lost its air",
        text: "Mars is small, so its core cooled quickly and its protective magnetic field died around 4 billion years ago. The solar wind then stripped away most of the atmosphere, and with thinner air the oceans boiled away or froze. Mars shows how a planet can lose its habitability.",
      },
    ],
    stats: [
      { label: "Diameter", value: "6,779 km (0.53 × Earth)" },
      { label: "Mass", value: "0.107 × Earth" },
      { label: "Gravity", value: "3.72 m/s² (38% of Earth)" },
      { label: "Day (rotation)", value: "24 h 37 m" },
      { label: "Year", value: "687 Earth days" },
      { label: "Distance from Sun", value: "1.52 AU (228 million km)" },
      { label: "Moons", value: "2 (Phobos, Deimos)" },
      { label: "Avg. temperature", value: "−63 °C" },
    ],
  },
  {
    id: "belt",
    name: "Asteroid Belt",
    kind: "region",
    order: 5,
    accent: "#78716c",
    tagline: "A ring of leftover planet-building debris",
    kindLabel: "Circumstellar disc",
    radius: 0.01,
    region: { inner: 32, outer: 38.6, tilt: 0 },
    moons: [],
    chipLabel: "Asteroid Belt",
    facts: [
      "Despite millions of asteroids, the belt's total mass is only ~3% of the Moon's.",
      "Jupiter's gravity stirred this region and prevented a planet from forming.",
      "Ceres, the largest object, is a dwarf planet with briny water beneath its crust.",
      "Asteroids are separated by hundreds of thousands of kilometres on average.",
      "Most meteorites on Earth are chips of belt asteroids.",
    ],
    overview:
      "Between Mars and Jupiter lies a ring of rocky rubble that never assembled into a planet. Jupiter's powerful gravity kept colliding at destructive speeds, so the debris stayed small. The belt is a fossil record of the early solar system — and a source of meteorites that fall to Earth.",
    deepDive: [
      {
        title: "Why no planet formed here",
        text: "Anywhere else, gravity would have clumped this material into a planet. But Jupiter's resonances pumped energy into the region: collisions shattered rather than merged. The belt was probably far more massive originally, and Jupiter ejected most of it.",
      },
    ],
    stats: beltStats,
  },
  {
    id: "jupiter",
    name: "Jupiter",
    kind: "planet",
    order: 6,
    accent: "#d97706",
    tagline: "The giant that shaped the whole solar system",
    kindLabel: "Gas giant",
    texture: jupiterUrl,
    radius: 3.1,
    tilt: 3.13,
    rotationHours: 9.9259,
    moons: ["Io", "Europa", "Ganymede", "Callisto"],
    chipLabel: "Jupiter",
    elements: {
      a: 5.202887,
      e: 0.04838624,
      i: 1.30439695,
      L: 34.39644051,
      peri: 14.72847983,
      node: 100.47390909,
      period: 4332.589,
    },
    facts: [
      "Jupiter is 2.5 times more massive than all other planets combined.",
      "A day lasts under 10 hours — the fastest spin of any planet.",
      "The Great Red Spot is a storm wider than Earth, raging for centuries.",
      "Its magnetic field is the largest structure in the solar system, visible as auroras.",
      "Ganymede, its largest moon, is bigger than the planet Mercury.",
    ],
    overview:
      "Jupiter is a gas giant so massive that the Sun and it orbit a point just outside the Sun's surface. Its banded clouds of hydrogen and helium are stirred by 600 km/h jet streams into a striped, turbulent pattern, with no solid surface to land on. Its gravity has shepherded — and protected — the inner planets for 4.6 billion years.",
    deepDive: [
      {
        title: "Inside a gas giant",
        text: "Pressure inside Jupiter is so extreme that hydrogen gradually becomes a liquid metal, conducting electricity and generating a colossal magnetic field. Near the centre, a dense core of rock and ice may be diluted into the surrounding metallic hydrogen, reaching perhaps 35,000 °C.",
      },
      {
        title: "The protector (and bully)",
        text: "Jupiter's gravity deflects and captures comets and asteroids — likely sparing Earth many impacts. But simulations show it also flings some debris inward. Either way, no other planet has influenced the solar system's architecture more.",
      },
    ],
    stats: [
      { label: "Diameter", value: "139,820 km (11 × Earth)" },
      { label: "Mass", value: "318 × Earth" },
      { label: "Gravity", value: "24.8 m/s² (2.5 × Earth)" },
      { label: "Day (rotation)", value: "9 h 56 m" },
      { label: "Year", value: "11.86 Earth years" },
      { label: "Distance from Sun", value: "5.2 AU (778 million km)" },
      { label: "Moons", value: "95 known" },
      { label: "Cloud-top temp.", value: "−145 °C" },
    ],
  },
  {
    id: "saturn",
    name: "Saturn",
    kind: "planet",
    order: 7,
    accent: "#f0b429",
    tagline: "The jewel of the solar system",
    kindLabel: "Gas giant",
    texture: saturnUrl,
    radius: 2.6,
    tilt: 26.73,
    rotationHours: 10.656,
    moons: ["Titan", "Enceladus", "Mimas", "Rhea", "Iapetus"],
    ring: { inner: 3.3, outer: 6.2, opacity: 1, tilt: 26.73 },
    chipLabel: "Saturn",
    elements: {
      a: 9.53667594,
      e: 0.05386179,
      i: 2.48599187,
      L: 49.95424423,
      peri: 92.59887831,
      node: 113.66242448,
      period: 10759.22,
    },
    facts: [
      "Saturn is less dense than water — it would float in a big enough ocean.",
      "Its rings span 280,000 km but are often only ~10 metres thick.",
      "The rings are 99% water ice, and may be younger than the dinosaurs.",
      "A hexagonal jet stream swirls around its north pole.",
      "Titan, its largest moon, has rivers and seas of liquid methane.",
    ],
    overview:
      "Saturn is a pale-gold gas giant crowned by the most spectacular ring system in the solar system: billions of chunks of water ice, from dust grains to house-sized boulders, all orbiting in a razor-thin disc. Its low density, 600 km/h winds and host of exotic moons make it a favourite target for exploration.",
    deepDive: [
      {
        title: "The rings, up close",
        text: "Cassini revealed the rings as thousands of narrow ringlets with waves, ripples and braids — sculpted by tiny 'shepherd' moons. Most of the ice is nearly pure water, and the particles range from grains to mountains. Ring particles orbit at up to 70,000 km/h, yet collisions keep them astonishingly flat.",
      },
      {
        title: "Two ocean worlds",
        text: "Enceladus jets water vapour from a subsurface ocean through cracks in its icy south pole, and Titan hides a global water ocean beneath a hazy nitrogen atmosphere. Both are prime candidates in the search for life beyond Earth.",
      },
    ],
    stats: [
      { label: "Diameter", value: "116,460 km (9.1 × Earth)" },
      { label: "Mass", value: "95 × Earth" },
      { label: "Density", value: "0.69 g/cm³ (floats!)" },
      { label: "Day (rotation)", value: "10 h 39 m" },
      { label: "Year", value: "29.4 Earth years" },
      { label: "Distance from Sun", value: "9.5 AU (1.4 billion km)" },
      { label: "Moons", value: "146 known" },
      { label: "Ring span", value: "280,000 km, ~10 m thick" },
    ],
  },
  {
    id: "uranus",
    name: "Uranus",
    kind: "planet",
    order: 8,
    accent: "#06b6d4",
    tagline: "The ice giant tipped on its side",
    kindLabel: "Ice giant",
    texture: uranusUrl,
    radius: 1.6,
    tilt: 97.77,
    rotationHours: -17.24,
    atmosphere: { color: "#a5f3fc", intensity: 0.8 },
    moons: ["Titania", "Oberon", "Miranda", "Ariel", "Umbriel"],
    ring: { inner: 2.1, outer: 3.1, opacity: 0.4, tilt: 97.77 },
    chipLabel: "Uranus",
    elements: {
      a: 19.18916464,
      e: 0.04725744,
      i: 0.77263783,
      L: 313.23810451,
      peri: 170.9542763,
      node: 74.01692503,
      period: 30685.4,
    },
    facts: [
      "Uranus rolls around the Sun on its side, tilted 98° — probably after a colossal impact.",
      "Each pole gets 42 years of continuous sunlight, then 42 years of darkness.",
      "It is the coldest planet in the solar system, dipping to −224 °C.",
      "Methane in its atmosphere absorbs red light, giving it a cyan colour.",
      "It was the first planet discovered with a telescope (William Herschel, 1781).",
    ],
    overview:
      "Uranus is an ice giant: a world of water, ammonia and methane ices wrapped in a hydrogen-helium atmosphere. Something enormous struck it long ago, tipping it over so it orbits like a rolling ball. That odd tilt creates the most extreme seasons in the solar system, and its 13 faint rings circle it like a bullseye.",
    deepDive: [
      {
        title: "A sideways world",
        text: "An Earth-sized impact could explain the 98° tilt — and the fact that its moons and rings orbit the same tilted plane. Seasons last 21 Earth years each; near a solstice, one hemisphere basks in sunlight for two decades while the other freezes in darkness.",
      },
      {
        title: "The ice giants",
        text: "Uranus and Neptune are a class of their own: smaller than gas giants, richer in 'ices'. Their interiors are hot and slushy, and both generate odd magnetic fields that are tilted far from their rotation axes and offset from centre.",
      },
    ],
    stats: [
      { label: "Diameter", value: "50,724 km (4 × Earth)" },
      { label: "Mass", value: "14.5 × Earth" },
      { label: "Gravity", value: "8.87 m/s²" },
      { label: "Day (rotation)", value: "17 h 14 m (retrograde)" },
      { label: "Year", value: "84 Earth years" },
      { label: "Distance from Sun", value: "19.2 AU (2.9 billion km)" },
      { label: "Moons", value: "28 known" },
      { label: "Min. temperature", value: "−224 °C" },
    ],
  },
  {
    id: "neptune",
    name: "Neptune",
    kind: "planet",
    order: 9,
    accent: "#1d4ed8",
    tagline: "Windiest world, found by mathematics",
    kindLabel: "Ice giant",
    texture: neptuneUrl,
    radius: 1.55,
    tilt: 28.32,
    rotationHours: 16.11,
    atmosphere: { color: "#93c5fd", intensity: 0.9 },
    moons: ["Triton", "Nereid", "Proteus"],
    chipLabel: "Neptune",
    elements: {
      a: 30.06992276,
      e: 0.00859048,
      i: 1.77004347,
      L: -55.12002869,
      peri: 44.96476227,
      node: 131.78422574,
      period: 60189,
    },
    facts: [
      "Neptune was predicted on paper before anyone saw it — a triumph of Newton's gravity.",
      "Supersonic winds reach 2,100 km/h, the fastest in the solar system.",
      "It has only completed one orbit since its discovery in 1846.",
      "Triton, its large moon, orbits backwards and is probably a captured Kuiper-belt object.",
      "It radiates 2.6 times more heat than it receives from the distant Sun.",
    ],
    overview:
      "Neptune is the most distant planet: a deep-blue ice giant 30 AU from the Sun, so far out that sunlight takes four hours to arrive. Despite the feeble sunlight, it is the stormiest world we know, with supersonic winds and dark vortices drifting through its methane-rich clouds. It was discovered in 1846 exactly where mathematics said it must be.",
    deepDive: [
      {
        title: "The planet predicted by maths",
        text: "Uranus kept drifting off its predicted course. Mathematicians Urbain Le Verrier and John Couch Adams independently calculated where an unseen planet must be pulling it. Berlin Observatory pointed a telescope there on 23 September 1846 and found Neptune within a degree of the prediction — on the first night.",
      },
      {
        title: "An internal furnace",
        text: "Neptune glows with its own heat, radiating far more energy than it absorbs. Internal heat from its formation drives powerful convection, which explains why the windiest planet is also one of the most distant and dimly lit.",
      },
    ],
    stats: [
      { label: "Diameter", value: "49,244 km (3.9 × Earth)" },
      { label: "Mass", value: "17 × Earth" },
      { label: "Gravity", value: "11.15 m/s²" },
      { label: "Day (rotation)", value: "16 h 6 m" },
      { label: "Year", value: "164.8 Earth years" },
      { label: "Distance from Sun", value: "30 AU (4.5 billion km)" },
      { label: "Moons", value: "16 known" },
      { label: "Wind speed", value: "up to 2,100 km/h" },
    ],
  },
  {
    id: "kuiper",
    name: "Kuiper Belt",
    kind: "region",
    order: 10,
    accent: "#64748b",
    tagline: "The frozen frontier beyond Neptune",
    kindLabel: "Circumstellar disc",
    radius: 0.01,
    region: { inner: 110, outer: 142, tilt: 2 },
    moons: [],
    chipLabel: "Kuiper Belt",
    facts: [
      "Contains hundreds of thousands of icy bodies over 100 km across.",
      "Pluto, Eris, Haumea and Makemake live here — all dwarf planets.",
      "It is a belt, not a cloud, and lies in the same plane as the planets.",
      "Short-period comets, like Halley's, originate from this region.",
      "New Horizons flew past Pluto and Arrokoth here in 2015 and 2019.",
    ],
    overview:
      "Beyond Neptune stretches a vast doughnut of frozen leftovers from the solar system's birth: the Kuiper Belt. These icy bodies are pristine time capsules of the material that formed the planets, and they feed the short-period comets that occasionally visit the inner solar system.",
    deepDive: [
      {
        title: "Pluto's demotion",
        text: "When Eris — a Kuiper-belt object of similar size — was found in 2005, astronomers had to define what a planet is. Pluto, unable to clear its orbital neighbourhood, was reclassified as a dwarf planet in 2006. It remains a geologically active world with glaciers, mountains and a thin blue haze.",
      },
    ],
    stats: [
      { label: "Region", value: "30 – 55 AU from the Sun" },
      { label: "Known objects", value: "3,000+ catalogued" },
      { label: "Largest member", value: "Pluto (2,377 km)" },
      { label: "Composition", value: "Methane, ammonia and water ices" },
      { label: "Discovered", value: "1992 (first object after Pluto)" },
    ],
  },
];

export interface StarData {
  id: string;
  name: string;
  kindLabel: string;
  accent: string;
  tagline: string;
  distanceLy: number;
  magnitude: number;
  spectral: string;
  raDeg: number;
  decDeg: number;
  position: [number, number, number];
  size: number;
  overview: string;
  facts: string[];
  stats: Stat[];
  deepDive: DeepDive[];
}

const D2R = Math.PI / 180;
const EPS = 23.4392911 * D2R;

function raDecToThreeUnit(raDeg: number, decDeg: number): [number, number, number] {
  const ra = raDeg * D2R;
  const dec = decDeg * D2R;
  const xeq = Math.cos(dec) * Math.cos(ra);
  const yeq = Math.cos(dec) * Math.sin(ra);
  const zeq = Math.sin(dec);
  const xe = xeq;
  const ye = yeq * Math.cos(EPS) + zeq * Math.sin(EPS);
  const ze = -yeq * Math.sin(EPS) + zeq * Math.cos(EPS);
  return [xe, ze, -ye];
}

export const namedStars: StarData[] = [
  {
    id: "sirius",
    name: "Sirius",
    kindLabel: "Main-sequence star (A1V) + white dwarf",
    accent: "#38bdf8",
    tagline: "The brightest star in our night sky",
    distanceLy: 8.6,
    magnitude: -1.46,
    spectral: "A1V",
    raDeg: 101.287,
    decDeg: -16.716,
    position: raDecToThreeUnit(101.287, -16.716),
    size: 4.4,
    overview:
      "Sirius, the 'Dog Star' in Canis Major, is the brightest star we can see from Earth — not because it is unusually powerful, but because it is only 8.6 light-years away. It is actually two stars: a brilliant blue-white main-sequence star orbited every 50 years by Sirius B, a white dwarf the size of Earth but as massive as the Sun.",
    facts: [
      "Sirius is 25 times more luminous than the Sun.",
      "Ancient Egyptians watched its rising to predict the Nile flood.",
      "Sirius B packs a solar mass into an Earth-sized body — a teaspoon would weigh tonnes.",
      "It has a magnitude of −1.46, brighter than any other night-sky star.",
    ],
    stats: [
      { label: "Distance", value: "8.6 light-years" },
      { label: "Apparent magnitude", value: "−1.46 (brightest star)" },
      { label: "Spectral type", value: "A1V + white dwarf" },
      { label: "Mass", value: "2.06 × Sun" },
      { label: "Luminosity", value: "25 × Sun" },
      { label: "Surface temp.", value: "9,940 °C" },
    ],
    deepDive: [
      {
        title: "Parallax — how we measure the stars",
        text: "As Earth orbits, nearby stars appear to shift slightly against distant ones. Halve that angle and you have a parallax of one arcsecond = one parsec (3.26 light-years). Sirius's parallax of 0.379 arcseconds tells us it is 8.6 light-years away — the fifth closest star system.",
      },
    ],
  },
  {
    id: "betelgeuse",
    name: "Betelgeuse",
    kindLabel: "Red supergiant (M1-2 Ia)",
    accent: "#f87171",
    tagline: "A dying giant that will explode as a supernova",
    distanceLy: 550,
    magnitude: 0.5,
    spectral: "M1-2 Ia",
    raDeg: 88.793,
    decDeg: 7.407,
    position: raDecToThreeUnit(88.793, 7.407),
    size: 4.8,
    overview:
      "Betelgeuse is the red shoulder of Orion and a colossal supergiant: if it replaced the Sun, its surface would reach past Jupiter's orbit. It is in its final stages of life and will eventually collapse and detonate as a supernova, briefly outshining the entire galaxy. When it happens, it will be visible in daylight for months.",
    facts: [
      "Betelgeuse is roughly 700 times the Sun's diameter and 100,000× brighter.",
      "Its famous 2019 'Great Dimming' was caused by a huge dust cloud it belched out.",
      "It is only about 8-10 million years old — massive stars live fast and die young.",
      "A supernova could happen tomorrow or in 100,000 years.",
    ],
    stats: [
      { label: "Distance", value: "~550 light-years" },
      { label: "Spectral type", value: "M1-2 red supergiant" },
      { label: "Radius", value: "~700 × Sun" },
      { label: "Mass", value: "~16 × Sun" },
      { label: "Luminosity", value: "~100,000 × Sun" },
      { label: "Fate", value: "Type II supernova" },
    ],
    deepDive: [
      {
        title: "Why big stars die young",
        text: "Luminosity rises steeply with mass — a star 20× heavier burns fuel thousands of times faster. Betelgeuse fuses elements in shells like an onion: hydrogen, helium, carbon, oxygen, silicon, until an iron core forms. Iron fusion consumes energy, so the core collapses in about a second and the star blows itself apart.",
      },
    ],
  },
  {
    id: "vega",
    name: "Vega",
    kindLabel: "Main-sequence star (A0V)",
    accent: "#7dd3fc",
    tagline: "The northern star of the future",
    distanceLy: 25,
    magnitude: 0.03,
    spectral: "A0V",
    raDeg: 279.235,
    decDeg: 38.784,
    position: raDecToThreeUnit(279.235, 38.784),
    size: 3.9,
    overview:
      "Vega in Lyra is the fifth-brightest star in the sky and the anchor of the magnitude scale — it defined magnitude 0. It spins extremely fast, once every 12.5 hours, flattening it into an ellipse and making it brighter at its poles than its equator. In about 12,000 years, Earth's axial wobble will make Vega our pole star.",
    facts: [
      "Vega spins at 236 km/h at its equator, flattening into an oblate spheroid.",
      "It was the first star (after the Sun) to be photographed, in 1850.",
      "A debris disc of dust — a possible forming planetary system — surrounds it.",
      "Vega was the northern pole star around 12,000 BC and will be again in 13,700 AD.",
    ],
    stats: [
      { label: "Distance", value: "25 light-years" },
      { label: "Apparent magnitude", value: "0.03" },
      { label: "Spectral type", value: "A0V" },
      { label: "Mass", value: "2.1 × Sun" },
      { label: "Luminosity", value: "40 × Sun" },
      { label: "Surface temp.", value: "9,600 °C" },
    ],
    deepDive: [
      {
        title: "Precession of the axis",
        text: "Earth's 23.4° tilt makes it wobble like a slowing top, completing a circle every 25,772 years. That's why the pole star changes: Thuban, then Kochab, now Polaris, and eventually Vega. The constellations shift too — our sky is a slow-motion animation.",
      },
    ],
  },
  {
    id: "polaris",
    name: "Polaris",
    kindLabel: "Cepheid variable supergiant (F7Ib)",
    accent: "#fcd34d",
    tagline: "The North Star — a cosmic lighthouse",
    distanceLy: 433,
    magnitude: 1.98,
    spectral: "F7Ib",
    raDeg: 37.946,
    decDeg: 89.264,
    position: raDecToThreeUnit(37.946, 89.264),
    size: 3.6,
    overview:
      "Polaris sits almost exactly above Earth's north pole, so the whole northern sky appears to revolve around it while it stays put. It is a Cepheid variable supergiant whose brightness pulses every four days — the same class of star used to measure the scale of the universe. It is actually a triple system.",
    facts: [
      "Polaris is only 0.7° from the true north celestial pole.",
      "Its two companion stars include a close supergiant and a distant sun-like star.",
      "Cepheid variables pulse in a cycle tied directly to their true brightness.",
      "It lies around 433 light-years away, though estimates have ranged widely.",
    ],
    stats: [
      { label: "Distance", value: "~433 light-years" },
      { label: "Apparent magnitude", value: "1.98" },
      { label: "Spectral type", value: "F7Ib supergiant" },
      { label: "Mass", value: "~5.4 × Sun" },
      { label: "Luminosity", value: "~1,260 × Sun" },
      { label: "Pulse period", value: "3.97 days" },
    ],
    deepDive: [
      {
        title: "Standard candles",
        text: "Henrietta Swan Leavitt discovered in 1908 that a Cepheid's pulse period reveals its intrinsic brightness. Compare that to how dim it looks and you get its distance. Edwin Hubble used Cepheids to prove other galaxies existed — and that the universe is expanding.",
      },
    ],
  },
  {
    id: "proxima",
    name: "Proxima Centauri",
    kindLabel: "Red dwarf (M5.5Ve)",
    accent: "#fb923c",
    tagline: "Our nearest stellar neighbour",
    distanceLy: 4.246,
    magnitude: 11.13,
    spectral: "M5.5Ve",
    raDeg: 217.429,
    decDeg: -62.68,
    position: raDecToThreeUnit(217.429, -62.68),
    size: 2.7,
    overview:
      "Proxima Centauri is the closest star to the Sun, just 4.25 light-years away in the Alpha Centauri system. This tiny red dwarf is 100 times fainter than the Sun yet prone to violent flares, and it hosts at least one rocky planet in the habitable zone — the most obvious first destination for interstellar probes.",
    facts: [
      "Proxima is 1/8 the Sun's mass and only a little larger than Jupiter.",
      "Despite being nearest, it is far too faint to see without a telescope.",
      "Planet Proxima b is at least 1.07 Earth masses and orbits in 11.2 days.",
      "Its habitable-zone planet receives 400 times Earth's X-ray dose.",
    ],
    stats: [
      { label: "Distance", value: "4.246 light-years" },
      { label: "Apparent magnitude", value: "11.13 (invisible to eye)" },
      { label: "Spectral type", value: "M5.5Ve red dwarf" },
      { label: "Mass", value: "0.12 × Sun" },
      { label: "Luminosity", value: "0.0017 × Sun" },
      { label: "Planets", value: "3 known" },
    ],
    deepDive: [
      {
        title: "The scale of the gap",
        text: "Shrink the Sun to a basketball and Proxima Centauri sits about 2,600 km away. At the speed of the fastest spacecraft ever launched it would take over 6,000 years to arrive. Proposed 'starshot' gram-scale probes, pushed by lasers at 20% of light speed, could make the trip in about 20 years.",
      },
    ],
  },
  {
    id: "aldebaran",
    name: "Aldebaran",
    kindLabel: "Orange giant (K5III)",
    accent: "#fb923c",
    tagline: "The glowing eye of Taurus",
    distanceLy: 65,
    magnitude: 0.86,
    spectral: "K5III",
    raDeg: 68.98,
    decDeg: 16.509,
    position: raDecToThreeUnit(68.98, 16.509),
    size: 4.0,
    overview:
      "Aldebaran is the orange eye of the bull in Taurus, a giant star that has already exhausted the hydrogen in its core. It has swollen to 44 times the Sun's diameter and cooled to a deep orange — a preview of what our Sun will become in five billion years. It hosts at least one giant planet.",
    facts: [
      "Aldebaran means 'the follower' in Arabic, chasing the Pleiades across the sky.",
      "Pioneer 10 is drifting in its direction and will pass close in ~2 million years.",
      "It is 44× the Sun's diameter and 440× more luminous.",
      "Its orange colour indicates a cool 3,900 °C surface.",
    ],
    stats: [
      { label: "Distance", value: "65 light-years" },
      { label: "Apparent magnitude", value: "0.86" },
      { label: "Spectral type", value: "K5III orange giant" },
      { label: "Radius", value: "44 × Sun" },
      { label: "Luminosity", value: "440 × Sun" },
      { label: "Planets", value: "1 confirmed" },
    ],
    deepDive: [
      {
        title: "Colour tells temperature",
        text: "A star's colour is a thermometer: blue means over 25,000 K, white about 10,000 K, yellow around 6,000 K, and red as cool as 3,000 K. That's the physics of blackbody radiation, and it lets astronomers read a star's temperature from a photograph.",
      },
    ],
  },
  {
    id: "rigel",
    name: "Rigel",
    kindLabel: "Blue supergiant (B8Ia)",
    accent: "#60a5fa",
    tagline: "Orion's blazing blue-white foot — 120,000 Suns bright",
    distanceLy: 863,
    magnitude: 0.13,
    spectral: "B8Ia",
    raDeg: 78.634,
    decDeg: -8.202,
    position: raDecToThreeUnit(78.634, -8.202),
    size: 4.1,
    overview:
      "Rigel is the brightest star in Orion and the seventh brightest in the night sky, shining with the light of roughly 120,000 Suns from 860 light-years away. Its intense blue-white glow comes from a scorching surface above 12,000 °C — and like Betelgeuse across Orion's shoulders, it is destined to end in a supernova.",
    facts: [
      "Rigel illuminates the nearby Witch Head Nebula with its fierce ultraviolet glare.",
      "It is actually a quadruple star system, though its companions are outshone.",
      "Despite being farther than Sirius, Rigel's true power puts it in the top 10 sky beacons.",
    ],
    stats: [
      { label: "Distance", value: "~863 light-years" },
      { label: "Apparent magnitude", value: "0.13" },
      { label: "Spectral type", value: "B8Ia blue supergiant" },
      { label: "Luminosity", value: "~120,000 × Sun" },
      { label: "Surface temp.", value: "12,100 °C" },
      { label: "Radius", value: "~79 × Sun" },
    ],
    deepDive: [
      {
        title: "A tale of two giants in Orion",
        text: "Orion frames stellar evolution in one glance: blue-hot Rigel and red-cool Betelgeuse are both massive supergiants, one fiercely young at ~8 million years and the other swollen near collapse.",
      },
    ],
  },
  {
    id: "arcturus",
    name: "Arcturus",
    kindLabel: "Orange giant (K1.5III)",
    accent: "#fbbf24",
    tagline: "Brightest star in the northern celestial hemisphere",
    distanceLy: 36.7,
    magnitude: -0.05,
    spectral: "K1.5III",
    raDeg: 213.915,
    decDeg: 19.182,
    position: raDecToThreeUnit(213.915, 19.182),
    size: 4.3,
    overview:
      "Follow the arc of the Big Dipper's handle and you 'arc to Arcturus', the amber jewel of Boötes and the fourth-brightest star in the entire night sky. Arcturus is an ancient visitor from outside the Sun's galactic neighbourhood, plunging vertically through the Milky Way disc at 122 km/s.",
    facts: [
      "Light from Arcturus was used to trigger the opening of the 1933 Chicago World's Fair.",
      "Its high speed through space suggests it originated in a small dwarf galaxy absorbed by the Milky Way.",
      "It is 25 times the Sun's diameter and roughly 170 times as luminous.",
    ],
    stats: [
      { label: "Distance", value: "36.7 light-years" },
      { label: "Apparent magnitude", value: "−0.05" },
      { label: "Spectral type", value: "K1.5III orange giant" },
      { label: "Radius", value: "25.4 × Sun" },
      { label: "Luminosity", value: "170 × Sun" },
      { label: "Space speed", value: "122 km/s" },
    ],
    deepDive: [
      {
        title: "How to find it in the sky",
        text: "Look for the Big Dipper (Ursa Major), trace the curve of its handle outward away from the bowl, and the first dazzling orange star you meet is Arcturus.",
      },
    ],
  },
  {
    id: "alphacen",
    name: "Alpha Centauri",
    kindLabel: "Binary sun-like stars (G2V + K1V)",
    accent: "#fde047",
    tagline: "Twin suns of the Southern Cross pointer",
    distanceLy: 4.37,
    magnitude: -0.27,
    spectral: "G2V + K1V",
    raDeg: 219.902,
    decDeg: -60.834,
    position: raDecToThreeUnit(219.902, -60.834),
    size: 4.2,
    overview:
      "Alpha Centauri is the third-brightest star in Earth's sky and the closest star system to our solar system, just 4.37 light-years away. Through binoculars it splits into a golden pair of Sun-like stars orbiting each other every 80 years — while dim Proxima Centauri orbits far around both.",
    facts: [
      "Alpha Centauri A is almost a twin of our Sun in mass, temperature and colour.",
      "Visible primarily from the Southern Hemisphere, pointing toward the Southern Cross.",
      "If you stood on a planet there, our Sun would shine as a bright star in Cassiopeia.",
    ],
    stats: [
      { label: "Distance", value: "4.37 light-years" },
      { label: "Apparent magnitude", value: "−0.27 (combined)" },
      { label: "Spectral type", value: "G2V + K1V" },
      { label: "Mass", value: "1.1 + 0.91 × Sun" },
      { label: "Orbital period", value: "79.9 years" },
      { label: "System", value: "Triple (with Proxima)" },
    ],
    deepDive: [
      {
        title: "Pointer to the Southern Cross",
        text: "In southern skies, Alpha and Beta Centauri form 'The Pointers' aiming directly at Crux (the Southern Cross), used by sailors across the Southern Hemisphere for centuries.",
      },
    ],
  },
  {
    id: "antares",
    name: "Antares",
    kindLabel: "Red supergiant (M1.5Iab)",
    accent: "#ef4444",
    tagline: "The fiery heart of Scorpius — rival of Mars",
    distanceLy: 550,
    magnitude: 1.06,
    spectral: "M1.5Iab",
    raDeg: 247.352,
    decDeg: -26.432,
    position: raDecToThreeUnit(247.352, -26.432),
    size: 4.2,
    overview:
      "Antares gets its name from the Greek 'Anti-Ares' — rival of Mars — because this crimson supergiant glows right along the ecliptic where red Mars periodically passes nearby. Around 680 times the Sun's width, it anchors the curving tail of Scorpius near the rich Milky Way centre.",
    facts: [
      "Antares sits close to the galactic centre direction in Sagittarius and Scorpius.",
      "Its hot blue companion star Antares B orbits inside its vast outer gas envelope.",
      "If placed at the centre of our solar system, its surface would swallow Mars.",
    ],
    stats: [
      { label: "Distance", value: "~550 light-years" },
      { label: "Apparent magnitude", value: "1.06 (variable)" },
      { label: "Spectral type", value: "M1.5Iab + B2.5V" },
      { label: "Radius", value: "~680 × Sun" },
      { label: "Luminosity", value: "~75,900 × Sun" },
      { label: "Surface temp.", value: "3,400 °C" },
    ],
    deepDive: [
      {
        title: "Beacon of summer nights",
        text: "In northern summers and southern winters, Antares glows low along the Milky Way dust lanes — a landmark for finding the heart of our galaxy.",
      },
    ],
  },
];

export const allBodies = [...bodies, ...namedStars];
export type Entry = BodyData | StarData;
export const bodyById = (id: string | null) =>
  allBodies.find((b) => b.id === id) ?? null;
export const thumbOf = (e: Entry) => ("texture" in e ? e.texture : undefined);
