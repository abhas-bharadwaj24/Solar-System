import { Icon, type IconName } from "@/components/Icons";
import { cn } from "@/utils/cn";

function RoundButton({
  icon,
  label,
  onClick,
  active,
  starlight,
  accent,
}: {
  icon: IconName;
  label: string;
  onClick: () => void;
  active?: boolean;
  starlight: boolean;
  accent?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        "group relative flex h-9 w-9 items-center justify-center rounded-full transition",
        active
          ? accent
            ? "bg-indigo-500 text-white shadow-sm"
            : starlight
              ? "bg-white text-slate-900 shadow-sm"
              : "bg-slate-900 text-white shadow-sm"
          : starlight
            ? "bg-transparent text-slate-300 hover:bg-white/10 hover:text-white"
            : "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900",
      )}
    >
      <Icon name={icon} size={16} />
      <span className="pointer-events-none absolute right-11 hidden whitespace-nowrap rounded-lg bg-slate-900 px-2 py-1 text-[10.5px] font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100 md:block">
        {label}
      </span>
    </button>
  );
}

export function Controls({
  showOrbits,
  setShowOrbits,
  showLabels,
  setShowLabels,
  starlight,
  setStarlight,
  showConstellations,
  setShowConstellations,
  showEarthMap,
  setShowEarthMap,
  skyView,
  onToggleSkyView,
  canSkyView,
  onZoomIn,
  onZoomOut,
  onReset,
}: {
  showOrbits: boolean;
  setShowOrbits: (v: boolean) => void;
  showLabels: boolean;
  setShowLabels: (v: boolean) => void;
  starlight: boolean;
  setStarlight: (v: boolean) => void;
  showConstellations: boolean;
  setShowConstellations: (v: boolean) => void;
  showEarthMap: boolean;
  setShowEarthMap: (v: boolean) => void;
  skyView: boolean;
  onToggleSkyView: () => void;
  canSkyView: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-col items-end gap-2">
      <div
        className={cn(
          "flex flex-col gap-1 rounded-2xl border p-1.5 shadow-[0_12px_40px_-20px_rgba(15,23,42,0.45)] backdrop-blur-xl transition",
          starlight
            ? "border-white/15 bg-slate-900/85"
            : "border-slate-200/90 bg-white/95",
        )}
      >
        <RoundButton icon="plus" label={skyView ? "Zoom in (telescope)" : "Zoom in"} onClick={onZoomIn} starlight={starlight} />
        <RoundButton icon="minus" label={skyView ? "Zoom out" : "Zoom out"} onClick={onZoomOut} starlight={starlight} />
        <div className={cn("mx-2 h-px", starlight ? "bg-white/15" : "bg-slate-200")} />
        <RoundButton icon="compass" label={skyView ? "Look North" : "Reset to overview"} onClick={onReset} starlight={starlight} />
        {!skyView && (
          <RoundButton
            icon="sparkles"
            label={starlight ? "Atlas Light View" : "Shining Star View"}
            onClick={() => setStarlight(!starlight)}
            active={starlight}
            starlight={starlight}
            accent
          />
        )}
        <RoundButton
          icon="constellation"
          label={showConstellations ? "Hide constellations" : "Show constellations"}
          onClick={() => setShowConstellations(!showConstellations)}
          active={showConstellations}
          starlight={starlight}
        />
        {!skyView && (
          <>
            <RoundButton
              icon="map"
              label={showEarthMap ? "Hide Earth borders & grid" : "Show Earth borders & grid"}
              onClick={() => setShowEarthMap(!showEarthMap)}
              active={showEarthMap}
              starlight={starlight}
            />
            <RoundButton
              icon="orbit"
              label={showOrbits ? "Hide orbit paths" : "Show orbit paths"}
              onClick={() => setShowOrbits(!showOrbits)}
              active={showOrbits}
              starlight={starlight}
            />
          </>
        )}
        <RoundButton
          icon="tag"
          label={showLabels ? "Hide labels" : "Show labels"}
          onClick={() => setShowLabels(!showLabels)}
          active={showLabels}
          starlight={starlight}
        />
        {canSkyView && (
          <>
            <div className={cn("mx-2 h-px", starlight ? "bg-white/15" : "bg-slate-200")} />
            <RoundButton
              icon="eye"
              label={skyView ? "Exit Earth Sky View" : "Look Up From Pinned Location"}
              onClick={onToggleSkyView}
              active={skyView}
              starlight={starlight}
              accent
            />
          </>
        )}
      </div>
      <p
        className={cn(
          "hidden max-w-[175px] text-right text-[9.5px] leading-relaxed lg:block",
          starlight ? "text-slate-400" : "text-slate-400",
        )}
      >
        {skyView
          ? "Drag to look 360° around your sky · click any star or planet"
          : "Drag to orbit · scroll to zoom · click Earth to pin your location"}
      </p>
    </div>
  );
}
