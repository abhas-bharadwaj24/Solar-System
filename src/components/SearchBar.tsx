import { useEffect, useMemo, useRef, useState } from "react";
import { allBodies, type Entry } from "@/data/bodies";
import { WORLD_CITIES, type EarthCity } from "@/data/earthLocations";
import { Icon } from "@/components/Icons";
import { cn } from "@/utils/cn";

type SearchResult =
  | { kind: "body"; item: Entry }
  | { kind: "city"; item: EarthCity };

export function SearchBar({
  onSelect,
  onSelectCity,
  onLocateMe,
  onTour,
  touring,
  locating,
  starlight,
}: {
  onSelect: (id: string) => void;
  onSelectCity: (city: EarthCity) => void;
  onLocateMe: () => void;
  onTour: () => void;
  touring: boolean;
  locating: boolean;
  starlight: boolean;
}) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const results = useMemo<SearchResult[]>(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    const bodyMatches: SearchResult[] = allBodies
      .filter((b) =>
        [b.name, b.tagline, b.kindLabel].join(" ").toLowerCase().includes(term),
      )
      .slice(0, 6)
      .map((item) => ({ kind: "body", item }));
    const cityMatches: SearchResult[] = WORLD_CITIES.filter((c) =>
      [c.name, c.country, c.region].join(" ").toLowerCase().includes(term),
    )
      .slice(0, 6)
      .map((item) => ({ kind: "city", item }));
    return [...bodyMatches, ...cityMatches].slice(0, 8);
  }, [q]);

  useEffect(() => setActive(0), [q]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, []);

  const choose = (r: SearchResult) => {
    if (r.kind === "body") onSelect(r.item.id);
    else onSelectCity(r.item);
    setQ("");
    setOpen(false);
    input.current?.blur();
  };

  return (
    <div ref={box} className="w-[min(88vw,362px)]">
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.35)] backdrop-blur-xl transition",
          starlight
            ? "border-white/15 bg-slate-900/85 text-white"
            : "border-slate-200/90 bg-white/95 text-slate-900",
        )}
      >
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-amber-300 via-orange-400 to-sky-500 shadow-inner">
          <span className="absolute h-3.5 w-3.5 rounded-full bg-white/90 blur-[1px]" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[15px] font-semibold tracking-tight">
              Solar Atlas
            </span>
            <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-[1px] text-[9px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              real-time
            </span>
          </div>
          <div
            className={cn(
              "truncate text-[10.5px]",
              starlight ? "text-slate-400" : "text-slate-500",
            )}
          >
            2K NASA maps · 2,055 stars · Earth GPS
          </div>
        </div>
        <button
          onClick={onTour}
          className={cn(
            "ml-auto flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition",
            touring
              ? starlight
                ? "bg-white text-slate-900"
                : "bg-slate-900 text-white"
              : starlight
                ? "bg-white/10 text-slate-200 hover:bg-white/20"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200",
          )}
          title="Guided tour of the solar system"
        >
          <Icon name={touring ? "pause" : "route"} size={13} />
          <span className="hidden sm:inline">{touring ? "Stop" : "Tour"}</span>
        </button>
      </div>

      <div className="relative mt-2.5">
        <div
          className={cn(
            "flex items-center gap-2 rounded-2xl border px-3.5 py-2 shadow-[0_8px_30px_-16px_rgba(15,23,42,0.4)] backdrop-blur-xl transition",
            starlight
              ? open
                ? "border-white/30 bg-slate-900/90"
                : "border-white/15 bg-slate-900/85"
              : open
                ? "border-slate-300 bg-white/95"
                : "border-slate-200/90 bg-white/95",
          )}
        >
          <Icon name="search" size={16} className="shrink-0 text-slate-400" />
          <input
            ref={input}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((i) => Math.min(i + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((i) => Math.max(i - 1, 0));
              } else if (e.key === "Enter" && results[active]) {
                choose(results[active]);
              } else if (e.key === "Escape") {
                setOpen(false);
                setQ("");
              }
            }}
            placeholder="Search planets, stars, or Earth cities…"
            className={cn(
              "w-full bg-transparent text-[13px] outline-none placeholder:text-slate-400",
              starlight ? "text-slate-100" : "text-slate-800",
            )}
          />
          {q && (
            <button
              onClick={() => {
                setQ("");
                input.current?.focus();
              }}
              className="shrink-0 rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <Icon name="close" size={14} />
            </button>
          )}
          <div className={cn("h-4 w-px shrink-0", starlight ? "bg-white/15" : "bg-slate-200")} />
          <button
            onClick={onLocateMe}
            disabled={locating}
            title="Locate my position on Earth"
            className={cn(
              "flex shrink-0 items-center gap-1 rounded-xl px-2 py-1 text-[11px] font-semibold transition",
              starlight
                ? "bg-sky-500/20 text-sky-300 hover:bg-sky-500/30"
                : "bg-sky-50 text-sky-700 hover:bg-sky-100",
            )}
          >
            <Icon name="pin" size={13} className={locating ? "animate-bounce" : ""} />
            <span>{locating ? "…" : "Locate"}</span>
          </button>
        </div>

        {open && results.length > 0 && (
          <div
            className={cn(
              "absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-2xl border shadow-[0_20px_50px_-20px_rgba(15,23,42,0.45)] backdrop-blur-xl",
              starlight
                ? "border-white/15 bg-slate-900/95"
                : "border-slate-200 bg-white/97",
            )}
          >
            {results.map((r, i) => {
              const isBody = r.kind === "body";
              const title = isBody ? r.item.name : `${r.item.name}, ${r.item.country}`;
              const sub = isBody
                ? r.item.kindLabel
                : `Earth City · ${Math.abs(r.item.lat).toFixed(1)}°${r.item.lat >= 0 ? "N" : "S"}, ${Math.abs(r.item.lon).toFixed(1)}°${r.item.lon >= 0 ? "E" : "W"}`;
              const key = isBody ? r.item.id : r.item.id;
              return (
                <button
                  key={key}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(r)}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2.5 text-left transition",
                    starlight
                      ? i === active
                        ? "bg-white/10"
                        : "hover:bg-white/10"
                      : i === active
                        ? "bg-slate-50"
                        : "hover:bg-slate-50",
                  )}
                >
                  {isBody ? (
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        background: r.item.accent,
                        boxShadow: `0 0 0 3px ${r.item.accent}22`,
                      }}
                    />
                  ) : (
                    <Icon name="pin" size={14} className="shrink-0 text-rose-500" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block truncate text-[13px] font-semibold",
                        starlight ? "text-slate-100" : "text-slate-800",
                      )}
                    >
                      {title}
                    </span>
                    <span className="block truncate text-[11px] text-slate-400">{sub}</span>
                  </span>
                  <Icon name="next" size={14} className="shrink-0 text-slate-400" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
