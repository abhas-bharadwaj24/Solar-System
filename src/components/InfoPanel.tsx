import { useEffect, useMemo, useState } from "react";
import { allBodies, namedStars, thumbOf, type Entry } from "@/data/bodies";
import { WORLD_CITIES, type EarthCity, type PinnedLocation } from "@/data/earthLocations";
import { Icon, type IconName } from "@/components/Icons";
import {
  bodyDistanceAu,
  computeLocalSkyReport,
  type LocalSkyReport,
} from "@/scene/orbits";
import { sim } from "@/scene/state";
import { cn } from "@/utils/cn";

const MILLION_KM_PER_AU = 149.598;
const QUICK_DESTS = [
  { id: "moon", name: "The Moon" },
  { id: "mars", name: "Mars" },
  { id: "jupiter", name: "Jupiter" },
  { id: "saturn", name: "Saturn" },
  { id: "sun", name: "The Sun" },
  { id: "sirius", name: "Sirius" },
  { id: "alphacen", name: "Alpha Centauri" },
];

const QUICK_CITIES = ["city-nyc", "city-london", "city-mumbai", "city-tokyo", "city-sydney"]
  .map((id) => WORLD_CITIES.find((c) => c.id === id)!)
  .filter(Boolean);

function Section({
  title,
  icon,
  starlight,
  children,
}: {
  title: string;
  icon: IconName;
  starlight: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-5">
      <h3
        className={cn(
          "mb-2 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.09em]",
          starlight ? "text-slate-400" : "text-slate-400",
        )}
      >
        <Icon name={icon} size={12} />
        {title}
      </h3>
      {children}
    </section>
  );
}

export function InfoPanel({
  entry,
  onClose,
  onNavigate,
  onRecenter,
  starlight,
  pinnedLocation,
  onLocateMe,
  onSelectCity,
  onFocusPin,
  onEnterSkyView,
  skyView,
  onTravel,
  canTravel,
}: {
  onTravel: (id: string) => void;
  canTravel: boolean;
  entry: Entry;
  onClose: () => void;
  onNavigate: (id: string) => void;
  onRecenter: () => void;
  starlight: boolean;
  pinnedLocation: PinnedLocation | null;
  onLocateMe: () => void;
  onSelectCity: (city: EarthCity) => void;
  onFocusPin: () => void;
  onEnterSkyView: () => void;
  skyView: boolean;
}) {
  const thumb = thumbOf(entry);
  const index = allBodies.findIndex((b) => b.id === entry.id);
  const prev = allBodies[(index - 1 + allBodies.length) % allBodies.length];
  const next = allBodies[(index + 1) % allBodies.length];

  const [live, setLive] = useState<{ au: number } | null>(null);
  const [skyReport, setSkyReport] = useState<LocalSkyReport | null>(null);

  useEffect(() => {
    const el = "elements" in entry ? entry.elements : undefined;
    if (!el) {
      setLive(null);
      return;
    }
    const compute = () => {
      setLive({ au: bodyDistanceAu(entry.id, el, sim.days) });
    };
    compute();
    const id = window.setInterval(compute, 250);
    return () => window.clearInterval(id);
  }, [entry]);

  useEffect(() => {
    if (entry.id !== "earth" || !pinnedLocation) {
      setSkyReport(null);
      return;
    }
    const update = () => {
      setSkyReport(
        computeLocalSkyReport(
          pinnedLocation.lat,
          pinnedLocation.lon,
          sim.days,
          namedStars,
        ),
      );
    };
    update();
    const id = window.setInterval(update, 500);
    return () => window.clearInterval(id);
  }, [entry.id, pinnedLocation]);

  const gradient = useMemo(
    () => `linear-gradient(140deg, ${entry.accent}dd, ${entry.accent}88 55%, #ffffff22)`,
    [entry.accent],
  );

  return (
    <div
      key={entry.id}
      className={cn(
        "animate-panel thin-scroll flex max-h-[calc(100vh-262px)] flex-col overflow-y-auto overscroll-contain rounded-2xl border shadow-[0_20px_60px_-24px_rgba(15,23,42,0.45)] backdrop-blur-xl",
        starlight
          ? "border-white/15 bg-slate-900/90 text-slate-100"
          : "border-slate-200/90 bg-white/95 text-slate-900",
      )}
    >
      {/* header */}
      <div
        className={cn(
          "relative shrink-0 border-b p-4",
          starlight ? "border-white/10" : "border-slate-100",
        )}
      >
        <div className="absolute right-3 top-3 flex items-center gap-1">
          <button
            onClick={onClose}
            className={cn(
              "rounded-full p-1.5 transition",
              starlight
                ? "text-slate-400 hover:bg-white/10 hover:text-white"
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-700",
            )}
            aria-label="Close"
          >
            <Icon name="close" size={15} />
          </button>
        </div>
        <div className="flex items-start gap-3.5 pr-8">
          <div
            className="h-14 w-14 shrink-0 rounded-full ring-1 ring-slate-900/10"
            style={{
              backgroundImage: thumb ? `url(${thumb})` : gradient,
              backgroundSize: "200% 200%",
              backgroundPosition: "30% 35%",
              boxShadow: "inset -8px -6px 14px rgba(15,23,42,.38)",
            }}
          />
          <div className="min-w-0 pt-0.5">
            <h2 className="truncate text-[20px] font-bold leading-tight tracking-tight">
              {entry.name}
            </h2>
            <p className="mt-0.5 text-[11.5px] font-medium" style={{ color: entry.accent }}>
              {entry.kindLabel}
            </p>
          </div>
        </div>
        <p
          className={cn(
            "mt-2.5 text-[13px] leading-relaxed",
            starlight ? "text-slate-300" : "text-slate-600",
          )}
        >
          {entry.tagline}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {"moons" in entry && entry.moons && entry.moons.length > 0 && (
            <span
              className={cn(
                "rounded-full px-2 py-1 text-[10px] font-semibold",
                starlight ? "bg-white/10 text-slate-300" : "bg-slate-100 text-slate-600",
              )}
            >
              {entry.moons.length} notable moon{entry.moons.length > 1 ? "s" : ""}
            </span>
          )}
          {live && (
            <span
              className={cn(
                "rounded-full px-2 py-1 text-[10px] font-semibold",
                starlight ? "bg-sky-500/20 text-sky-300" : "bg-sky-50 text-sky-700",
              )}
            >
              {live.au.toFixed(3)} AU away now
            </span>
          )}
          {!skyView && (
            <button
              onClick={onRecenter}
              className={cn(
                "flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition",
                starlight
                  ? "bg-white text-slate-900 hover:bg-slate-200"
                  : "bg-slate-900 text-white hover:bg-slate-700",
              )}
            >
              <Icon name="crosshair" size={11} /> Recenter view
            </button>
          )}
          {canTravel && entry.id !== "earth" && (
            <button
              onClick={() => onTravel(entry.id)}
              className="flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-1 text-[10px] font-semibold text-white transition hover:bg-indigo-500"
            >
              <Icon name="route" size={11} /> Fly from {pinnedLocation ? pinnedLocation.name : "Earth"}
            </button>
          )}
        </div>
      </div>

      <div className="px-4 pb-4">
        {/* Earth interactive GPS / Location / Local Sky Widget */}
        {entry.id === "earth" && (
          <div
            className={cn(
              "mt-4 rounded-2xl border p-3.5",
              starlight
                ? "border-sky-400/25 bg-sky-950/35"
                : "border-sky-200/80 bg-sky-50/70",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                <Icon name="pin" size={13} className="text-rose-500" />
                <span>Locate Yourself on Earth</span>
              </div>
              <button
                onClick={onLocateMe}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition",
                  starlight
                    ? "bg-sky-500/25 text-sky-200 hover:bg-sky-500/40"
                    : "bg-white text-sky-700 shadow-sm hover:bg-sky-100",
                )}
              >
                Use GPS
              </button>
            </div>

            {pinnedLocation && skyReport ? (
              <div className="mt-2.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[14px] font-bold">{pinnedLocation.name}</div>
                    <div
                      className={cn(
                        "text-[11px]",
                        starlight ? "text-slate-400" : "text-slate-500",
                      )}
                    >
                      {pinnedLocation.subtitle}
                    </div>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      skyReport.skyPhase === "Night"
                        ? "bg-indigo-500/20 text-indigo-400"
                        : skyReport.skyPhase === "Daylight"
                          ? "bg-amber-400/25 text-amber-600 dark:text-amber-300"
                          : "bg-orange-400/25 text-orange-600 dark:text-orange-300",
                    )}
                  >
                    {skyReport.skyPhase}
                  </span>
                </div>

                <div
                  className={cn(
                    "grid grid-cols-3 gap-1.5 rounded-xl p-2 text-center",
                    starlight ? "bg-slate-900/60" : "bg-white/90",
                  )}
                >
                  <div>
                    <div className="text-[9px] font-bold uppercase text-slate-400">Solar Time</div>
                    <div className="text-[12px] font-bold tabular-nums">
                      {skyReport.localSolarTime}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] font-bold uppercase text-slate-400">Sun Alt</div>
                    <div className="text-[12px] font-bold tabular-nums">
                      {skyReport.sunAlt.toFixed(0)}°
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] font-bold uppercase text-slate-400">Moon</div>
                    <div className="text-[12px] font-bold tabular-nums">
                      {skyReport.moonIllumPct}%
                    </div>
                  </div>
                </div>

                {skyReport.visiblePlanets.length > 0 && (
                  <div>
                    <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Planets above your horizon now
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {skyReport.visiblePlanets.slice(0, 5).map((p) => (
                        <button
                          key={p.id}
                          onClick={() => onNavigate(p.id)}
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] font-medium transition",
                            starlight
                              ? "border-white/15 bg-white/5 text-slate-200 hover:bg-white/15"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                          )}
                        >
                          {p.name} · {Math.round(p.alt)}° {p.dir}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {skyReport.visibleStars.length > 0 && (
                  <div>
                    <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Bright stars overhead
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {skyReport.visibleStars.slice(0, 4).map((s) => (
                        <button
                          key={s.id}
                          onClick={() => onNavigate(s.id)}
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] font-medium transition",
                            starlight
                              ? "border-white/15 bg-white/5 text-slate-200 hover:bg-white/15"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                          )}
                        >
                          ✦ {s.name} · {Math.round(s.alt)}° {s.dir}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-0.5">
                  <button
                    onClick={onEnterSkyView}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3 py-2 text-[11.5px] font-semibold text-white shadow-sm transition hover:bg-sky-500"
                  >
                    <Icon name="eye" size={14} />
                    Look Up From Here (Sky View)
                  </button>
                  <button
                    onClick={onFocusPin}
                    className={cn(
                      "rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition",
                      starlight
                        ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                    )}
                    title="Rotate Earth to face your pin"
                  >
                    <Icon name="crosshair" size={13} />
                  </button>
                </div>
              </div>
            ) : (
              <p
                className={cn(
                  "mt-2 text-[11.5px] leading-relaxed",
                  starlight ? "text-slate-300" : "text-slate-600",
                )}
              >
                Click anywhere on the 3D Earth globe, search a city above, or pick one below to
                pin your location and inspect your real sky!
              </p>
            )}

            <div className="mt-2.5 flex flex-wrap gap-1">
              {QUICK_CITIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onSelectCity(c)}
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-medium transition",
                    pinnedLocation?.cityId === c.id
                      ? "bg-rose-500 text-white"
                      : starlight
                        ? "bg-white/10 text-slate-300 hover:bg-white/20"
                        : "bg-white text-slate-600 hover:bg-slate-100",
                  )}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {entry.id === "earth" && pinnedLocation && canTravel && (
          <section
            className={cn(
              "mt-4 rounded-2xl border p-3.5",
              starlight
                ? "border-indigo-400/25 bg-indigo-950/35 text-slate-100"
                : "border-indigo-200/80 bg-indigo-50/70 text-slate-800",
            )}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-500 dark:text-indigo-300">
              <Icon name="route" size={13} />
              Fly into space from {pinnedLocation.name}
            </div>
            <p
              className={cn(
                "mt-1 text-[11.5px] leading-relaxed",
                starlight ? "text-slate-300" : "text-slate-600",
              )}
            >
              Launch from this spot and follow a live trajectory through space to any planet or star:
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_DESTS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => onTravel(d.id)}
                  className="rounded-full bg-indigo-600 px-2.5 py-1 text-[10.5px] font-semibold text-white transition hover:bg-indigo-500"
                >
                  {d.name}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* stats */}
        <Section title="Vital statistics" icon="info" starlight={starlight}>
          <dl
            className={cn(
              "grid grid-cols-2 gap-px overflow-hidden rounded-xl border",
              starlight ? "border-white/10 bg-white/10" : "border-slate-200 bg-slate-200",
            )}
          >
            {entry.stats.map((s) => (
              <div
                key={s.label}
                className={cn("px-3 py-2.5", starlight ? "bg-slate-900/90" : "bg-white")}
              >
                <dt className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
                  {s.label}
                </dt>
                <dd
                  className={cn(
                    "mt-0.5 text-[12.5px] font-semibold leading-snug",
                    starlight ? "text-slate-100" : "text-slate-800",
                  )}
                >
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
          {live && (
            <p className="mt-2 text-[11px] text-slate-400">
              Right now it is{" "}
              <strong className={cn("font-semibold", starlight ? "text-slate-200" : "text-slate-700")}>
                {(live.au * MILLION_KM_PER_AU).toFixed(1)} million km
              </strong>{" "}
              from the Sun — {live.au.toFixed(3)} AU. Light takes{" "}
              {(live.au * 8.317).toFixed(1)} minutes to arrive.
            </p>
          )}
        </Section>

        {/* overview */}
        <Section title="Overview" icon="book" starlight={starlight}>
          <p
            className={cn(
              "text-[13px] leading-[1.65]",
              starlight ? "text-slate-300" : "text-slate-700",
            )}
          >
            {entry.overview}
          </p>
        </Section>

        {/* facts */}
        <Section title="Key facts" icon="star" starlight={starlight}>
          <ul className="space-y-2">
            {entry.facts.map((f, i) => (
              <li key={i} className="flex gap-2.5">
                <span
                  className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ background: entry.accent }}
                />
                <span
                  className={cn(
                    "text-[12.5px] leading-relaxed",
                    starlight ? "text-slate-300" : "text-slate-700",
                  )}
                >
                  {f}
                </span>
              </li>
            ))}
          </ul>
        </Section>

        {/* deep dive */}
        {entry.deepDive.length > 0 && (
          <Section title="Go deeper" icon="layers" starlight={starlight}>
            <div className="space-y-1.5">
              {entry.deepDive.map((d, i) => (
                <details
                  key={i}
                  className={cn(
                    "group rounded-xl border",
                    starlight
                      ? "border-white/10 bg-white/5 open:bg-white/10"
                      : "border-slate-200 bg-slate-50/60 open:bg-white",
                  )}
                >
                  <summary
                    className={cn(
                      "flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-[12.5px] font-semibold marker:hidden",
                      starlight ? "text-slate-100" : "text-slate-800",
                    )}
                  >
                    <Icon
                      name="next"
                      size={13}
                      className="shrink-0 text-slate-400 transition-transform group-open:rotate-90"
                    />
                    {d.title}
                  </summary>
                  <p
                    className={cn(
                      "px-3.5 pb-3 text-[12.5px] leading-relaxed",
                      starlight ? "text-slate-300" : "text-slate-600",
                    )}
                  >
                    {d.text}
                  </p>
                </details>
              ))}
            </div>
          </Section>
        )}

        {"moons" in entry && entry.moons && entry.moons.length > 0 && (
          <Section title="Notable moons" icon="globe" starlight={starlight}>
            <div className="flex flex-wrap gap-1.5">
              {entry.moons.map((m) => (
                <span
                  key={m}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] font-medium",
                    starlight
                      ? "border-white/15 bg-white/5 text-slate-300"
                      : "border-slate-200 bg-white text-slate-600",
                  )}
                >
                  {m}
                </span>
              ))}
            </div>
          </Section>
        )}
      </div>

      {/* footer nav */}
      <div
        className={cn(
          "mt-auto flex shrink-0 items-center gap-2 border-t p-2.5",
          starlight
            ? "border-white/10 bg-slate-950/60"
            : "border-slate-100 bg-slate-50/70",
        )}
      >
        <button
          onClick={() => onNavigate(prev.id)}
          className={cn(
            "flex min-w-0 flex-1 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11.5px] font-semibold transition",
            starlight
              ? "text-slate-300 hover:bg-white/10 hover:text-white"
              : "text-slate-600 hover:bg-white hover:shadow-sm",
          )}
        >
          <Icon name="prev" size={13} className="shrink-0" />
          <span className="truncate">{prev.name}</span>
        </button>
        <div className={cn("h-5 w-px shrink-0", starlight ? "bg-white/10" : "bg-slate-200")} />
        <button
          onClick={() => onNavigate(next.id)}
          className={cn(
            "flex min-w-0 flex-1 items-center justify-end gap-1.5 rounded-xl px-2.5 py-2 text-[11.5px] font-semibold transition",
            starlight
              ? "text-slate-300 hover:bg-white/10 hover:text-white"
              : "text-slate-600 hover:bg-white hover:shadow-sm",
          )}
        >
          <span className="truncate">{next.name}</span>
          <Icon name="next" size={13} className="shrink-0" />
        </button>
      </div>
    </div>
  );
}
