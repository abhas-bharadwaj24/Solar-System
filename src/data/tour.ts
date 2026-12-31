export type TourActionKind =
  | "speed-fast"
  | "speed-live"
  | "starlight-on"
  | "atlas-on"
  | "night-side"
  | "ring-edge"
  | "pole-view"
  | "overview-look"
  | "locate-earth"
  | "constellations";

export interface TourStop {
  id: string;
  chapter: string;
  title: string;
  story: string;
  actionLabel: string;
  actionKind: TourActionKind;
  actionNote: string;
  question: string;
  options: string[];
  answerIndex: number;
  answerExplain: string;
}

export const TOUR_STOPS: TourStop[] = [
  {
    id: "sun",
    chapter: "01 · The Anchor",
    title: "The Sun — Engine of the Solar System",
    story:
      "Nearly all of the mass in our solar system — 99.86% of it — sits inside this single boiling sphere of plasma. Every orbit you see in this model is bent around its gravity, and every ray takes about 8 minutes 20 seconds to reach Earth.",
    actionLabel: "Ignite Shining Star View",
    actionKind: "starlight-on",
    actionNote: "See how the Sun's corona blazes against 2,055 real stars.",
    question: "How long does sunlight take to travel from the Sun to Earth?",
    options: ["About 8 seconds", "About 8 minutes", "About 8 hours"],
    answerIndex: 1,
    answerExplain: "Light covers 150 million km at 300,000 km/s in 8 minutes 20 seconds.",
  },
  {
    id: "mercury",
    chapter: "02 · Inner Scorcher",
    title: "Mercury — The 3:2 Spin-Orbit Dancer",
    story:
      "Closest to the Sun, Mercury races along the most stretched-out orbit of any major planet, completing a full year in just 88 Earth days. Notice how close it hugs the Sun's glare.",
    actionLabel: "Speed up time to watch its orbit",
    actionKind: "speed-fast",
    actionNote: "Watch Mercury whip past the slower outer worlds.",
    question: "What is a day (sunrise to sunrise) like on Mercury?",
    options: ["Just 6 hours long", "The same as Earth (24h)", "176 Earth days — two Mercury years!"],
    answerIndex: 2,
    answerExplain: "Mercury spins slowly (59 days) while orbiting fast (88 days), stretching one solar day to 176 Earth days.",
  },
  {
    id: "venus",
    chapter: "03 · Runaway Greenhouse",
    title: "Venus — Earth's Twin Turned Furnace",
    story:
      "Venus is almost Earth's twin in size, yet a crushing CO₂ blanket traps heat so fiercely that its surface reaches 465 °C — hot enough to melt lead. Even stranger: it rotates backwards compared to almost every other planet.",
    actionLabel: "Watch Venus spin backwards",
    actionKind: "speed-fast",
    actionNote: "Speed up time to watch its retrograde cloud bands.",
    question: "Which planet is hotter at the surface?",
    options: ["Mercury (closest to the Sun)", "Venus (thick CO₂ atmosphere)", "Mars (iron dust)"],
    answerIndex: 1,
    answerExplain: "Mercury has no atmosphere to trap heat, so its night side plunges to −180 °C, while Venus stays 465 °C everywhere.",
  },
  {
    id: "earth",
    chapter: "04 · Pale Blue Dot",
    title: "Earth — Live Day, Night & City Lights",
    story:
      "Zoom into your home world as it spins in real time. The bright terminator line sweeps across continents right where sunrise or sunset is happening at this exact second — while golden city lights glow across the night side.",
    actionLabel: "Inspect night-side city lights",
    actionKind: "night-side",
    actionNote: "Swings around to Earth's live night hemisphere & golden cities.",
    question: "What keeps Earth's 23.4° axial tilt — and our seasons — steady?",
    options: ["Jupiter's magnetic field", "Our unusually large Moon", "Ocean currents"],
    answerIndex: 1,
    answerExplain: "Without the Moon's gravitational anchor, Earth's tilt could wobble chaotically by tens of degrees.",
  },
  {
    id: "moon",
    chapter: "05 · Earth's Companion",
    title: "The Moon — Born of a Giant Collision",
    story:
      "Orbiting 384,400 km from Earth, the Moon is tidally locked so the same familiar face always points toward us. Its ancient dark lava plains record impacts from the violent youth of the solar system.",
    actionLabel: "Watch lunar orbit motion",
    actionKind: "speed-fast",
    actionNote: "See the Moon glide around Earth along its 5.1° tilted path.",
    question: "Is the Moon drifting closer to or farther from Earth?",
    options: ["Slowly spiraling away (~3.8 cm/yr)", "Falling closer each year", "Completely fixed forever"],
    answerIndex: 0,
    answerExplain: "Tidal friction transfers spin energy from Earth to the Moon's orbit, pushing it 3.8 cm farther every year.",
  },
  {
    id: "mars",
    chapter: "06 · The Red Frontier",
    title: "Mars — Ancient Rivers, Giant Canyons",
    story:
      "A dusty iron-oxide desert with polar ice caps and a 24 h 37 m day remarkably close to Earth's. Billions of years ago, rivers carved deltas across Mars before its weak gravity and lost magnetic field let most of its air escape.",
    actionLabel: "Return to live 1× clock",
    actionKind: "speed-live",
    actionNote: "See Mars positioned accurately for today's date.",
    question: "How tall is Olympus Mons, the largest volcano on Mars?",
    options: ["About the same as Mt. Everest (8.8 km)", "Nearly three times Everest (~22 km)", "Under 3 km"],
    answerIndex: 1,
    answerExplain: "Without moving tectonic plates, lava piled up in one spot for millions of years to build a 22 km mountain.",
  },
  {
    id: "belt",
    chapter: "07 · Unfinished Planet",
    title: "Asteroid Belt — Leftover Building Blocks",
    story:
      "Between Mars and Jupiter orbits a sparse ring of rocky fragments. Contrary to sci-fi movies, asteroids here are typically hundreds of thousands of kilometres apart — spacecraft fly straight through without dodging a thing.",
    actionLabel: "Step back to see the belt ring",
    actionKind: "overview-look",
    actionNote: "Look at how the belt cleanly divides rocky inner worlds from gas giants.",
    question: "Why didn't the Asteroid Belt form into a fifth rocky planet?",
    options: ["Too cold for rocks to stick", "Jupiter's gravity kept stirring it up", "It is the remains of an exploded moon"],
    answerIndex: 1,
    answerExplain: "Jupiter's powerful orbital resonances pumped speeds up so fragments shattered rather than merged.",
  },
  {
    id: "jupiter",
    chapter: "08 · King of Planets",
    title: "Jupiter — The 10-Hour Storm Giant",
    story:
      "More massive than every other planet combined, Jupiter spins once in under 10 hours — whipping hydrogen clouds into bright belts and the Great Red Spot, a hurricane wider than Earth that has raged for centuries.",
    actionLabel: "Watch Jupiter's 10-hour hyper-spin",
    actionKind: "speed-fast",
    actionNote: "Even at gentle speeds, Jupiter visibly rotates faster than any other world.",
    question: "How fast does Jupiter complete one rotation (one Jovian day)?",
    options: ["9 hours 56 minutes", "24 hours", "5 Earth days"],
    answerIndex: 0,
    answerExplain: "Its rapid 9h 56m spin visibly flattens Jupiter at the poles and drives 600 km/h jet streams.",
  },
  {
    id: "saturn",
    chapter: "09 · The Ringed Jewel",
    title: "Saturn — Razor-Thin Rings of Water Ice",
    story:
      "Saturn's rings span 280,000 km — almost enough to bridge the gap from Earth to the Moon — yet average only ~10 metres thick. They are 99% pure water ice sculpted by tiny shepherd moons.",
    actionLabel: "Tilt to edge-on ring perspective",
    actionKind: "ring-edge",
    actionNote: "Watch how razor-thin Saturn's rings look near the ring plane!",
    question: "What would happen if you found an ocean big enough to drop Saturn into?",
    options: ["It would sink like iron", "It would float — density is 0.69 g/cm³!", "It would freeze instantly"],
    answerIndex: 1,
    answerExplain: "Made mostly of light hydrogen and helium, Saturn is the only planet less dense than liquid water.",
  },
  {
    id: "uranus",
    chapter: "10 · The Sideways World",
    title: "Uranus — Rolling on Its Side at 98°",
    story:
      "Look at the tilt of Uranus's faint ring system: instead of spinning upright like a top, Uranus rolls around the Sun on its side. Each pole experiences 42 straight years of summer sunlight followed by 42 years of winter night.",
    actionLabel: "Inspect its 98° sideways pole",
    actionKind: "pole-view",
    actionNote: "View Uranus's vertical bullseye ring plane straight on.",
    question: "Why does Uranus look smooth pale cyan-blue?",
    options: ["Liquid nitrogen oceans", "Methane gas absorbs red sunlight", "Reflected ice rings"],
    answerIndex: 1,
    answerExplain: "Trace methane in its cold hydrogen-helium atmosphere absorbs red wavelengths and scatters cyan light.",
  },
  {
    id: "neptune",
    chapter: "11 · Outpost of Winds",
    title: "Neptune — Predicted by Maths Before Seen",
    story:
      "Thirty times farther from the Sun than Earth, Neptune receives 900 times fainter sunlight — yet internal heat drives supersonic 2,100 km/h winds. Astronomers calculated where its gravity was tugging Uranus before ever spotting it in 1846.",
    actionLabel: "View in deep-space Shining Stars",
    actionKind: "starlight-on",
    actionNote: "Feel the vast quiet darkness 4.5 billion km from the Sun.",
    question: "How long is one Neptunian year (one orbit around the Sun)?",
    options: ["12 Earth years", "84 Earth years", "164.8 Earth years"],
    answerIndex: 2,
    answerExplain: "Since its discovery in 1846, Neptune has only completed a single full orbit!",
  },
  {
    id: "kuiper",
    chapter: "12 · The Frozen Frontier",
    title: "Kuiper Belt — Beyond the Eighth Planet",
    story:
      "Beyond Neptune lies a vast icy doughnut of primitive worlds left over from the dawn of the solar system — home to dwarf planets Pluto, Eris, Haumea and Makemake, and the cradle of short-period comets.",
    actionLabel: "Zoom out to see the whole system",
    actionKind: "overview-look",
    actionNote: "Step back to admire all eight orbits inside the Kuiper Belt.",
    question: "Why was Pluto reclassified as a dwarf planet in 2006?",
    options: ["It doesn't orbit the Sun", "It shares its orbit with thousands of Kuiper objects", "It has no moons"],
    answerIndex: 1,
    answerExplain: "Pluto orbits the Sun and is round, but hasn't cleared its crowded Kuiper neighbourhood of similar icy neighbours.",
  },
  {
    id: "sirius",
    chapter: "13 · Into the Stars",
    title: "Sirius & Our Neighbouring Stars",
    story:
      "Look beyond our solar system to real Hipparcos & Gaia stars at their exact sky coordinates. Sirius, 8.6 light-years away, shines brightest in Earth's night sky — actually a blazing blue-white star paired with an Earth-sized white dwarf.",
    actionLabel: "Light up stars & constellations",
    actionKind: "constellations",
    actionNote: "Reveals Orion, Canis Major, Ursa Major & the Milky Way band.",
    question: "How far away is Proxima Centauri, the closest star beyond our Sun?",
    options: ["About 4.25 light-years", "About 425 light-years", "About 42,500 light-years"],
    answerIndex: 0,
    answerExplain: "Even at the speed of light, reaching our very nearest stellar neighbour takes over 4 years.",
  },
];
