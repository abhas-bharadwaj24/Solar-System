import { useCallback, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { allBodies, bodyById, type Entry } from "@/data/bodies";
import {
  describeCoordinates,
  WORLD_CITIES,
  type EarthCity,
  type PinnedLocation,
} from "@/data/earthLocations";
import { SolarScene } from "@/scene/SolarScene";
import { dateToDays, daysToDate } from "@/scene/orbits";
import {
  requestFocusPin,
  requestRecenter,
  requestReset,
  requestZoomIn,
  requestZoomOut,
  sim,
  viewport,
} from "@/scene/state";
import { SearchBar } from "@/components/SearchBar";
import { InfoPanel } from "@/components/InfoPanel";
import { TimeBar } from "@/components/TimeBar";
import { Controls } from "@/components/Controls";
import { ChipRail } from "@/components/ChipRail";
import { Welcome } from "@/components/Welcome";
import { Icon } from "@/components/Icons";
import { cn } from "@/utils/cn";

const TOUR = [
  "sun",
  "mercury",
  "venus",
  "earth",
  "moon",
  "mars",
  "belt",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "kuiper",
  "sirius",
  "polaris",
];

const fmtDateTime = (d: Date, showSec: boolean) => {
  const dateStr = d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  if (!showSec) return dateStr;
  const timeStr = d.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  return `${dateStr} · ${timeStr}`;
};

const TZ_FALLBACK: Record<string, string> = {
  "America/New_York": "city-nyc",
  "America/Chicago": "city-chicago",
  "America/Los_Angeles": "city-la",
  "America/Toronto": "city-toronto",
  "America/Vancouver": "city-vancouver",
  "America/Mexico_City": "city-mexico",
  "America/Sao_Paulo": "city-sao-paulo",
  "America/Argentina/Buenos_Aires": "city-buenos-aires",
  "Europe/London": "city-london",
  "Europe/Paris": "city-paris",
  "Europe/Berlin": "city-berlin",
  "Europe/Madrid": "city-madrid",
  "Europe/Rome": "city-rome",
  "Europe/Amsterdam": "city-amsterdam",
  "Europe/Stockholm": "city-stockholm",
  "Atlantic/Reykjavik": "city-reykjavik",
  "Europe/Athens": "city-athens",
  "Europe/Istanbul": "city-istanbul",
  "Europe/Moscow": "city-moscow",
  "Africa/Cairo": "city-cairo",
  "Africa/Nairobi": "city-nairobi",
  "Africa/Johannesburg": "city-cape-town",
  "Asia/Dubai": "city-dubai",
  "Asia/Kolkata": "city-mumbai",
  "Asia/Calcutta": "city-mumbai",
  "Asia/Bangkok": "city-bangkok",
  "Asia/Singapore": "city-singapore",
  "Asia/Jakarta": "city-jakarta",
  "Asia/Hong_Kong": "city-hong-kong",
  "Asia/Shanghai": "city-shanghai",
  "Asia/Seoul": "city-seoul",
  "Asia/Tokyo": "city-tokyo",
  "Australia/Sydney": "city-sydney",
  "Australia/Melbourne": "city-melbourne",
  "Pacific/Auckland": "city-auckland",
};

function guessCityFromTimezone(): EarthCity {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const hitId = TZ_FALLBACK[tz];
    if (hitId) {
      const c = WORLD_CITIES.find((x) => x.id === hitId);
      if (c) return c;
    }
  } catch {
    // ignore
  }
  return WORLD_CITIES.find((x) => x.id === "city-london")!;
}

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [starlight, setStarlight] = useState(false);
  const [showConstellations, setShowConstellations] = useState(true);
  const [showEarthMap, setShowEarthMap] = useState(true);
  const [paused, setPaused] = useState(false);
  const [live, setLive] = useState(true);
  const [speed, setSpeed] = useState(4);
  const [dateLabel, setDateLabel] = useState(() =>
    fmtDateTime(daysToDate(sim.days), true),
  );
  const [welcome, setWelcome] = useState(true);
  const [tour, setTour] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);
  const [pinnedLocation, setPinnedLocation] = useState<PinnedLocation | null>(null);
  const [locating, setLocating] = useState(false);
  const [skyView, setSkyView] = useState(false);

  const entry: Entry | null = useMemo(
    () => bodyById(selectedId) ?? null,
    [selectedId],
  );

  useEffect(() => {
    sim.paused = paused;
  }, [paused]);

  useEffect(() => {
    sim.live = live;
    if (!live) sim.speed = speed;
  }, [live, speed]);

  useEffect(() => {
    viewport.pinnedLocation = pinnedLocation;
  }, [pinnedLocation]);

  useEffect(() => {
    const id = window.setInterval(
      () => setDateLabel(fmtDateTime(daysToDate(sim.days), live || speed < 1)),
      200,
    );
    return () => window.clearInterval(id);
  }, [live, speed]);

  // guided tour
  useEffect(() => {
    if (!tour) return;
    setSkyView(false);
    setSelectedId(TOUR[tourIndex]);
    const id = window.setTimeout(() => {
      setTourIndex((i) => (i + 1) % TOUR.length);
    }, 15000);
    return () => window.clearTimeout(id);
  }, [tour, tourIndex]);

  const select = useCallback(
    (id: string | null) => {
      setSelectedId(id);
      if (id === null || TOUR[tourIndex] !== id) setTour(false);
      if (id === null && welcome) setWelcome(false);
    },
    [tourIndex, welcome],
  );

  const handleSelect = useCallback(
    (id: string | null) => {
      setWelcome(false);
      select(id);
    },
    [select],
  );

  const pinCity = useCallback((city: EarthCity) => {
    setWelcome(false);
    setTour(false);
    setSkyView(false);
    const pin: PinnedLocation = {
      name: city.name,
      subtitle: `${city.country} · ${Math.abs(city.lat).toFixed(2)}°${city.lat >= 0 ? "N" : "S"}, ${Math.abs(city.lon).toFixed(2)}°${city.lon >= 0 ? "E" : "W"}`,
      lat: city.lat,
      lon: city.lon,
      cityId: city.id,
    };
    setPinnedLocation(pin);
    setSelectedId("earth");
    window.setTimeout(() => requestFocusPin(), 180);
  }, []);

  const handlePinEarth = useCallback((lat: number, lon: number) => {
    setWelcome(false);
    setTour(false);
    const pin = describeCoordinates(lat, lon);
    setPinnedLocation(pin);
    setSelectedId("earth");
  }, []);

  const handleLocateMe = useCallback(() => {
    setWelcome(false);
    setTour(false);
    setSkyView(false);

    if (!navigator.geolocation) {
      pinCity(guessCityFromTimezone());
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude, longitude } = pos.coords;
        const pin = describeCoordinates(latitude, longitude);
        setPinnedLocation(pin);
        setSelectedId("earth");
        window.setTimeout(() => requestFocusPin(), 220);
      },
      () => {
        setLocating(false);
        pinCity(guessCityFromTimezone());
      },
      { enableHighAccuracy: false, timeout: 4500, maximumAge: 300000 },
    );
  }, [pinCity]);

  const navigate = useCallback((dir: number) => {
    setSelectedId((cur) => {
      const i = allBodies.findIndex((b) => b.id === cur);
      const n = allBodies.length;
      return allBodies[(i + dir + n) % n].id;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "Escape") {
        if (skyView) setSkyView(false);
        else {
          setSelectedId(null);
          setTour(false);
        }
      } else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === "ArrowRight") {
        setWelcome(false);
        navigate(1);
      } else if (e.key === "ArrowLeft") {
        setWelcome(false);
        navigate(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, skyView]);

  const goNow = useCallback(() => {
    sim.days = dateToDays(new Date());
    setDateLabel(fmtDateTime(daysToDate(sim.days), true));
  }, []);

  const handleReset = useCallback(() => {
    if (skyView) {
      requestReset();
      return;
    }
    setSelectedId(null);
    setTour(false);
    requestReset();
  }, [skyView]);

  const enterSkyView = useCallback(() => {
    if (!pinnedLocation) {
      handleLocateMe();
      return;
    }
    setTour(false);
    setSelectedId(null);
    setSkyView(true);
  }, [pinnedLocation, handleLocateMe]);

  const exitSkyView = useCallback(() => {
    setSkyView(false);
    setSelectedId("earth");
    window.setTimeout(() => requestFocusPin(), 150);
  }, []);

  const effectiveStarlight = skyView || starlight;

  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden transition-colors duration-700",
        effectiveStarlight
          ? "bg-[radial-gradient(130%_120%_at_50%_0%,#0b132b_0%,#060a17_55%,#02040a_100%)]"
          : "bg-[radial-gradient(130%_120%_at_50%_-10%,#ffffff_0%,#f1f5fa_40%,#e2e9f2_100%)]",
      )}
    >
      <div className="absolute inset-0">
        <Canvas
          flat
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          camera={{ position: [0, 56, 140], fov: 45, near: 0.2, far: 2600 }}
          onPointerMissed={(e: MouseEvent) => {
            const target = e.target as HTMLElement | null;
            if (target && target.tagName !== "CANVAS") return;
            select(null);
          }}
          onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        >
          <SolarScene
            selectedId={selectedId}
            onSelect={handleSelect}
            showOrbits={showOrbits}
            showLabels={showLabels}
            starlight={starlight}
            showConstellations={showConstellations}
            showEarthMap={showEarthMap}
            pinnedLocation={pinnedLocation}
            onPinEarth={handlePinEarth}
            skyView={skyView}
          />
        </Canvas>
      </div>

      {/* soft atmospheric vignette */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 transition-opacity duration-700",
          effectiveStarlight
            ? "bg-[radial-gradient(115%_95%_at_50%_50%,transparent_55%,rgba(2,6,23,0.45))]"
            : "bg-[radial-gradient(115%_95%_at_50%_50%,transparent_52%,rgba(148,163,184,0.22))]",
        )}
      />

      {/* top-right mode switcher + Sky View status */}
      <div className="absolute right-3 top-3 z-20 flex items-center gap-2 sm:right-4 sm:top-4">
        {!skyView ? (
          <div
            className={cn(
              "flex items-center gap-1 rounded-full border p-1 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.35)] backdrop-blur-xl",
              starlight
                ? "border-white/15 bg-slate-900/85"
                : "border-slate-200/90 bg-white/95",
            )}
          >
            <button
              onClick={() => setStarlight(false)}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition",
                !starlight
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-300 hover:text-white",
              )}
            >
              Atlas
            </button>
            <button
              onClick={() => setStarlight(true)}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition",
                starlight
                  ? "bg-indigo-500 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              <Icon name="sparkles" size={12} />
              Shining Stars
            </button>
          </div>
        ) : (
          <button
            onClick={exitSkyView}
            className="flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-900/90 px-3.5 py-2 text-[12px] font-semibold text-white shadow-lg backdrop-blur-xl transition hover:bg-slate-800"
          >
            <Icon name="globe" size={14} />
            Back to Space
          </button>
        )}
      </div>

      {/* Sky View Location Banner */}
      {skyView && pinnedLocation && (
        <div className="pointer-events-auto absolute left-1/2 top-4 z-20 hidden -translate-x-1/2 items-center gap-3 rounded-full border border-white/20 bg-slate-900/85 px-4 py-2 text-white shadow-xl backdrop-blur-xl md:flex">
          <Icon name="pin" size={14} className="text-rose-400" />
          <div className="text-[12px]">
            <span className="font-semibold">{pinnedLocation.name}</span>
            <span className="mx-1.5 text-slate-400">·</span>
            <span className="text-slate-300">{pinnedLocation.subtitle}</span>
          </div>
          <button
            onClick={exitSkyView}
            className="ml-1 rounded-full bg-white/15 px-2.5 py-1 text-[10.5px] font-semibold text-white transition hover:bg-white/25"
          >
            Exit Sky
          </button>
        </div>
      )}

      {/* left column: brand, search, info */}
      <div className="absolute left-3 top-3 z-20 flex w-[min(92vw,362px)] flex-col gap-2.5 sm:left-4 sm:top-4">
        <SearchBar
          onSelect={handleSelect}
          onSelectCity={pinCity}
          onLocateMe={handleLocateMe}
          onTour={() => {
            setWelcome(false);
            setSkyView(false);
            setTour((t) => !t);
            if (!tour) setTourIndex(0);
          }}
          touring={tour}
          locating={locating}
          starlight={effectiveStarlight}
        />
        {entry && (
          <InfoPanel
            entry={entry}
            onClose={() => select(null)}
            onNavigate={handleSelect}
            onRecenter={requestRecenter}
            starlight={effectiveStarlight}
            pinnedLocation={pinnedLocation}
            onLocateMe={handleLocateMe}
            onSelectCity={pinCity}
            onFocusPin={() => {
              setSelectedId("earth");
              window.setTimeout(() => requestFocusPin(), 120);
            }}
            onEnterSkyView={enterSkyView}
            skyView={skyView}
          />
        )}
      </div>

      {/* bottom centre: tour pill / earth pin hint + jump rail */}
      {!skyView && (
        <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex">
          {tour && (
            <div
              className={cn(
                "animate-rise pointer-events-auto flex items-center gap-2.5 rounded-full border px-3 py-1.5 shadow-[0_12px_40px_-22px_rgba(15,23,42,0.5)] backdrop-blur-xl",
                starlight
                  ? "border-white/15 bg-slate-900/90 text-white"
                  : "border-slate-200/90 bg-white/95 text-slate-800",
              )}
            >
              <Icon name="route" size={14} className="shrink-0 text-slate-400" />
              <span className="text-[11.5px] font-semibold">
                Guided tour · {tourIndex + 1}/{TOUR.length}
              </span>
              <span className="text-[11.5px] text-slate-400">{entry?.name}</span>
              <button
                onClick={() => setTourIndex((i) => (i + 1) % TOUR.length)}
                className="rounded-full bg-slate-500/15 p-1 transition hover:bg-slate-500/25"
                title="Next stop"
              >
                <Icon name="next" size={13} />
              </button>
              <button
                onClick={() => setTour(false)}
                className="rounded-full bg-slate-500/15 p-1 transition hover:bg-slate-500/25"
                title="Stop tour"
              >
                <Icon name="close" size={13} />
              </button>
            </div>
          )}
          {!tour && selectedId === "earth" && (
            <div
              className={cn(
                "animate-fade pointer-events-auto flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium shadow-sm backdrop-blur-xl",
                starlight
                  ? "border-white/15 bg-slate-900/80 text-slate-200"
                  : "border-slate-200 bg-white/90 text-slate-600",
              )}
            >
              <Icon name="pin" size={12} className="text-rose-500" />
              <span>Click anywhere on the 3D Earth globe to place your location pin</span>
              {pinnedLocation && (
                <button
                  onClick={enterSkyView}
                  className="ml-1 rounded-full bg-sky-600 px-2.5 py-0.5 text-[10.5px] font-semibold text-white hover:bg-sky-500"
                >
                  Open Sky View
                </button>
              )}
            </div>
          )}
          <ChipRail
            selectedId={selectedId}
            onSelect={handleSelect}
            starlight={effectiveStarlight}
          />
        </div>
      )}

      {/* bottom left: time machine */}
      <div className="absolute bottom-3 left-3 z-20 sm:bottom-4 sm:left-4">
        <TimeBar
          paused={paused}
          setPaused={setPaused}
          live={live}
          setLive={setLive}
          speed={speed}
          setSpeed={setSpeed}
          onNow={goNow}
          dateLabel={dateLabel}
          starlight={effectiveStarlight}
        />
      </div>

      {/* bottom right: view controls */}
      <div className="absolute bottom-3 right-3 z-20 sm:bottom-4 sm:right-4">
        <Controls
          showOrbits={showOrbits}
          setShowOrbits={setShowOrbits}
          showLabels={showLabels}
          setShowLabels={setShowLabels}
          starlight={effectiveStarlight}
          setStarlight={setStarlight}
          showConstellations={showConstellations}
          setShowConstellations={setShowConstellations}
          showEarthMap={showEarthMap}
          setShowEarthMap={setShowEarthMap}
          skyView={skyView}
          onToggleSkyView={() => (skyView ? exitSkyView() : enterSkyView())}
          canSkyView={!!pinnedLocation}
          onZoomIn={requestZoomIn}
          onZoomOut={requestZoomOut}
          onReset={handleReset}
        />
      </div>

      {welcome && (
        <Welcome
          onStart={() => {
            setWelcome(false);
            handleSelect("earth");
          }}
          onLocate={handleLocateMe}
          onTour={() => {
            setWelcome(false);
            setTour(true);
            setTourIndex(0);
          }}
        />
      )}
    </div>
  );
}
