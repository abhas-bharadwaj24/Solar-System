# Solar Atlas

An interactive 3D map of the solar system that runs in your browser. Fly between planets, click any world or star to learn about it, travel through time, and look up at the sky from any point on Earth.

**[Open the live map](https://solar-system-three-lyart.vercel.app)**

![Solar system overview in Shining Stars mode](shots/f4-starlight-overview.png)

## Features

- **Real planetary positions:** planets are placed for the exact date and time using [Astronomy Engine](https://github.com/cosinekitty/astronomy).
- **Click to explore:** facts and statistics for the Sun, all eight planets, the Moon, the asteroid and Kuiper belts, and ten notable stars.
- **Time control:** follow the live clock, pause, or speed time up to about 300 days per second.
- **Earth locations:** search for a city, use your device's location, or click the globe to drop a pin.
- **Sky View:** see the stars, constellations and planets from your pinned location.
- **Two looks:** a bright Atlas view and a dark Shining Stars view with 2,055 catalogued stars.
- **Space flights:** launch from your pinned spot on Earth and follow a flight to another planet, the Moon, the Sun or a star, with facts along the way. You can pause, speed up or stop the flight.
- **Guided tour:** 13 chapters from the Sun to Sirius, each with a short story, something to try and a quiz question. It moves on by itself, or you can step through it.
- **Swipe-away panels:** slide the side panel off the screen for a clear view, then bring it back from the tab at the edge.

Distances are compressed so that the outer planets fit on screen, so the map is not to scale. Flights last seconds and are illustrative, not real spacecraft routes.

![Tokyo pinned on Earth at night](shots/f2-tokyo-night.png)

## Getting started

You need [Node.js](https://nodejs.org/) 20.19 or later in the 20.x line, or 22.12 or later.

```bash
git clone https://github.com/abhas-bharadwaj24/Solar-System.git
cd Solar-System
npm install
npm run dev
```

Then open the address shown in the terminal, usually `http://localhost:5173`.

To create a production build:

```bash
npm run build
npm run preview
```

The build is bundled into a single file, `dist/index.html`.

## Controls

| Input | Action |
| --- | --- |
| Drag | Orbit the camera |
| Scroll | Zoom |
| Click | Select a planet, region or star |
| Click on Earth | Drop a location pin |
| Swipe right on the side panel | Hide it |
| Tap the edge tab, or press `[` | Hide or show the side panel |
| `←` / `→` | Previous or next object, or tour chapter |
| `Space` | Pause or resume time |
| `Esc` | Stop a flight, leave Sky View, or close the panel or tour |

## If the map doesn't appear

The map needs WebGL 2, which browsers use to draw 3D graphics. If you see a notice about graphics acceleration:

1. Turn on graphics (or hardware) acceleration in your browser's System settings.
2. If it is already on, restart the browser fully by opening `chrome://restart` or `edge://restart`. Save your work in other tabs first.
3. If the notice is still there, open `chrome://gpu` or `edge://gpu` and check the WebGL line.

## Location privacy

Your browser asks for permission before sharing your location. If you decline, the app picks a city based on your time zone. The app code uses your location only on your device, for the pin, Sky View and flights, and does not send it anywhere.

## Project structure

```text
src/
  components/   Search, info, tour and flight panels, and other interface parts
  data/         Planets, stars, constellations, cities and tour chapters
  scene/        3D scene, orbits, flights and generated textures
  assets/       Planet textures
shots/          Screenshots
*.mjs           Optional screenshot and image-analysis scripts
```

## Built with

React, TypeScript, Three.js, React Three Fiber, Tailwind CSS and Vite.

## Credits

- Planetary calculations: [Astronomy Engine](https://github.com/cosinekitty/astronomy)
- Planet textures: [Solar System Scope](https://www.solarsystemscope.com/textures/), based on NASA imagery
- Star data: Hipparcos and Gaia DR3, via `star-catalog-lite`
- Country borders: `world-atlas`
