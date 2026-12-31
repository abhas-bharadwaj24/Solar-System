import { Icon } from "@/components/Icons";
import { cn } from "@/utils/cn";

const toSlider = (speed: number) =>
  Math.round(
    Math.max(0, Math.min(1000, (Math.log(Math.max(speed, 0.05) / 0.05) / Math.log(6000)) * 1000)),
  );
const fromSlider = (t: number) => 0.05 * Math.pow(6000, t / 1000);

const speedLabel = (speed: number, live: boolean) => {
  if (live) return "1× real time";
  if (speed >= 365) return `${(speed / 365.25).toFixed(1)} yr / sec`;
  if (speed >= 1) return `${speed < 10 ? speed.toFixed(1) : speed.toFixed(0)} days / sec`;
  return `${(speed * 24).toFixed(1)} hours / sec`;
};

export function TimeBar({
  paused,
  setPaused,
  live,
  setLive,
  speed,
  setSpeed,
  onNow,
  dateLabel,
  starlight,
}: {
  paused: boolean;
  setPaused: (v: boolean) => void;
  live: boolean;
  setLive: (v: boolean) => void;
  speed: number;
  setSpeed: (v: number) => void;
  onNow: () => void;
  dateLabel: string;
  starlight: boolean;
}) {
  const sliderVal = live ? 0 : toSlider(speed);

  return (
    <div
      className={cn(
        "w-[min(88vw,328px)] rounded-2xl border p-2.5 shadow-[0_12px_40px_-20px_rgba(15,23,42,0.45)] backdrop-blur-xl transition",
        starlight
          ? "border-white/15 bg-slate-900/85 text-white"
          : "border-slate-200/90 bg-white/95 text-slate-900",
      )}
    >
      <div className="flex items-center gap-2">
        <button
          onClick={() => setPaused(!paused)}
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition",
            paused
              ? starlight
                ? "bg-white text-slate-900 hover:bg-slate-200"
                : "bg-slate-900 text-white hover:bg-slate-700"
              : starlight
                ? "bg-white/10 text-slate-200 hover:bg-white/20"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200",
          )}
          title={paused ? "Resume the solar system" : "Pause the solar system"}
        >
          <Icon name={paused ? "play" : "pause"} size={13} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <Icon name="clock" size={11} className="shrink-0 text-slate-400" />
            <span
              className={cn(
                "truncate text-[12px] font-semibold tabular-nums",
                starlight ? "text-slate-100" : "text-slate-800",
              )}
            >
              {dateLabel}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "h-1.5 w-1.5 shrink-0 rounded-full",
                paused ? "bg-slate-400" : "animate-pulse bg-emerald-500",
              )}
            />
            <span className="truncate text-[10px] font-medium uppercase tracking-wider text-slate-400">
              {paused ? "paused" : live ? "live" : "time-lapse"} · {speedLabel(speed, live)}
            </span>
          </div>
        </div>
        <button
          onClick={() => {
            setLive(true);
            setPaused(false);
            onNow();
          }}
          className={cn(
            "shrink-0 rounded-full px-2.5 py-1.5 text-[10.5px] font-bold uppercase tracking-wider transition",
            live && !paused
              ? "bg-emerald-500 text-white shadow-sm"
              : starlight
                ? "bg-white/10 text-slate-300 hover:bg-white/20"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200",
          )}
          title="Sync to exact real-time UTC clock (1×)"
        >
          Live
        </button>
      </div>

      <div className="mt-2.5 flex items-center gap-2.5">
        <span className="shrink-0 text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
          Slow
        </span>
        <input
          type="range"
          min={0}
          max={1000}
          value={sliderVal}
          onChange={(e) => {
            setLive(false);
            setSpeed(fromSlider(Number(e.target.value)));
          }}
          className={cn(
            "h-1.5 w-full cursor-pointer appearance-none rounded-full",
            starlight
              ? "[&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow"
              : "[&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-slate-900 [&::-webkit-slider-thumb]:shadow",
          )}
          style={{
            background: starlight
              ? `linear-gradient(to right, #38bdf8 ${(sliderVal / 1000) * 100}%, rgba(255,255,255,0.16) ${(sliderVal / 1000) * 100}%)`
              : `linear-gradient(to right, #0f172a ${(sliderVal / 1000) * 100}%, #e2e8f0 ${(sliderVal / 1000) * 100}%)`,
          }}
        />
        <span className="shrink-0 text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
          Fast
        </span>
      </div>
    </div>
  );
}
