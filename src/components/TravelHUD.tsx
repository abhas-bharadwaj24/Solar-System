import { useEffect, useState } from "react";
import { Icon } from "@/components/Icons";
import { fmtDist, fmtLight, travel, type TravelPlan } from "@/scene/travel";
import { cn } from "@/utils/cn";

export function TravelHUD({
  plan,
  starlight,
  onAbort,
  onDismiss,
  onReturn,
  onOpenGuide,
  onNextTrip,
}: {
  plan: TravelPlan;
  starlight: boolean;
  onAbort: () => void;
  onDismiss: () => void;
  onReturn: () => void;
  onOpenGuide: () => void;
  onNextTrip: () => void;
}) {
  const [, setTick] = useState(0);
  const [captionOpen, setCaptionOpen] = useState(true);

  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 100);
    return () => window.clearInterval(id);
  }, []);

  if (!travel.active && !travel.done) return null;

  const p = travel.progress;
  const done = travel.done;
  const paused = travel.paused;
  const remainingKm = done ? 0 : plan.trueKm * (1 - p);
  const current = plan.milestones.filter((m) => m.at <= p).pop() ?? plan.milestones[0];
  const phase = done
    ? "Arrived"
    : paused
      ? "Paused"
      : travel.phase === "launch"
        ? "Launch"
        : travel.phase === "transit"
          ? "Transit"
          : "Approach";

  const glass = starlight
    ? "border-white/15 bg-slate-900/78 text-slate-100"
    : "border-slate-200/90 bg-white/92 text-slate-900";

  return (
    <>
      {/* Slim Top Navigation Bar — never blocks the 3D scene center */}
      <div
        className={cn(
          "animate-rise pointer-events-auto absolute left-1/2 top-3 z-30 w-[min(94vw,490px)] -translate-x-1/2 overflow-hidden rounded-2xl border shadow-[0_14px_40px_-16px_rgba(15,23,42,0.38)] backdrop-blur-xl sm:top-4",
          glass,
        )}
      >
        <div className="flex items-center gap-2.5 px-3 py-2">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
            style={{ background: `${plan.accent}24`, color: plan.accent }}
          >
            <Icon name="route" size={14} />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-[13px] font-bold">
                {plan.fromName} → {plan.destName}
              </span>
              <span
                className={cn(
                  "flex shrink-0 items-center gap-1 rounded-full px-1.5 py-[1px] text-[9.5px] font-bold uppercase tracking-wider",
                  starlight ? "bg-white/10 text-slate-200" : "bg-slate-100 text-slate-700",
                )}
              >
                {!done && !paused && (
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                )}
                {phase}
              </span>
            </div>
            <div
              className={cn(
                "flex items-center gap-2 text-[10.5px] tabular-nums",
                starlight ? "text-slate-400" : "text-slate-500",
              )}
            >
              <span>{done ? "0 km left" : `${fmtDist(remainingKm)} left`}</span>
              <span>·</span>
              <span>{fmtLight(plan.lightMin)} light</span>
              <span>·</span>
              <span>{Math.round((done ? 1 : p) * 100)}%</span>
            </div>
          </div>

          {!done ? (
            <div className="flex shrink-0 items-center gap-1">
              <button
                onClick={() => {
                  travel.paused = !travel.paused;
                  setTick((n) => n + 1);
                }}
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full transition",
                  starlight
                    ? "bg-white/10 text-white hover:bg-white/20"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200",
                )}
                title={paused ? "Resume flight" : "Pause mid-flight & look around"}
              >
                <Icon name={paused ? "play" : "pause"} size={12} />
              </button>
              <button
                onClick={() => {
                  travel.speedMul = travel.speedMul > 1.5 ? 1 : 2.2;
                  setTick((n) => n + 1);
                }}
                className={cn(
                  "rounded-full px-2 py-1 text-[10.5px] font-bold transition",
                  travel.speedMul > 1.5
                    ? "bg-sky-500 text-white"
                    : starlight
                      ? "bg-white/10 text-slate-200 hover:bg-white/20"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200",
                )}
                title="Toggle flight speed"
              >
                {travel.speedMul > 1.5 ? "2×" : "1×"}
              </button>
              <button
                onClick={() => {
                  travel.showPath = !travel.showPath;
                  setTick((n) => n + 1);
                }}
                className={cn(
                  "flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-bold transition",
                  travel.showPath
                    ? "bg-indigo-600 text-white"
                    : starlight
                      ? "bg-white/10 text-slate-300 hover:bg-white/20"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                )}
                title={travel.showPath ? "Hide trace path" : "Show trace path"}
              >
                <Icon name="route" size={11} />
                <span className="hidden sm:inline">Path</span>
              </button>
              <button
                onClick={onAbort}
                className="rounded-full bg-rose-500/90 px-2.5 py-1 text-[10.5px] font-semibold text-white transition hover:bg-rose-500"
              >
                Stop
              </button>
            </div>
          ) : (
            <button
              onClick={onDismiss}
              className={cn(
                "rounded-full p-1.5 transition",
                starlight ? "text-slate-400 hover:bg-white/10" : "text-slate-400 hover:bg-slate-100",
              )}
              title="Close flight bar"
            >
              <Icon name="close" size={14} />
            </button>
          )}
        </div>

        <div className={cn("h-1 w-full", starlight ? "bg-white/10" : "bg-slate-100")}>
          <div
            className="h-full transition-[width] duration-150"
            style={{
              width: `${(done ? 1 : p) * 100}%`,
              background: `linear-gradient(90deg, #38bdf8, ${plan.accent})`,
            }}
          />
        </div>
      </div>

      {/* Compact Bottom Story Caption — unobstructed center canvas */}
      <div
        className={cn(
          "animate-rise pointer-events-auto absolute bottom-3 left-1/2 z-30 hidden w-[min(64vw,530px)] -translate-x-1/2 rounded-2xl border shadow-[0_16px_44px_-18px_rgba(15,23,42,0.4)] backdrop-blur-xl sm:bottom-4 md:block",
          glass,
        )}
      >
        <div className="flex items-start gap-3 px-4 py-2.5">
          <Icon
            name="book"
            size={14}
            className={cn("mt-0.5 shrink-0", starlight ? "text-sky-400" : "text-sky-600")}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[12.5px] font-bold">
                {paused ? "Mid-flight free camera — drag to look back at Earth!" : current.title}
              </span>
              <button
                onClick={() => setCaptionOpen((v) => !v)}
                className={cn(
                  "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold transition",
                  starlight ? "text-slate-400 hover:bg-white/10" : "text-slate-400 hover:bg-slate-100",
                )}
              >
                {captionOpen ? "Hide note" : "Show note"}
              </button>
            </div>
            {captionOpen && (
              <p
                className={cn(
                  "mt-0.5 text-[11.5px] leading-relaxed",
                  starlight ? "text-slate-300" : "text-slate-600",
                )}
              >
                {paused
                  ? "Paused in deep space. Drag anywhere to inspect the stars behind and ahead, then press Play to continue."
                  : current.text}
              </p>
            )}
            {done && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <button
                  onClick={onOpenGuide}
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-semibold transition",
                    starlight
                      ? "bg-white text-slate-900 hover:bg-slate-200"
                      : "bg-slate-900 text-white hover:bg-slate-700",
                  )}
                >
                  Open {plan.destName} Guide
                </button>
                <button
                  onClick={onNextTrip}
                  className="rounded-full bg-indigo-600 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-indigo-500"
                >
                  Fly Somewhere Else
                </button>
                <button
                  onClick={onReturn}
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-semibold transition",
                    starlight
                      ? "bg-white/10 text-slate-200 hover:bg-white/20"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200",
                  )}
                >
                  Return to {plan.fromName}
                </button>
                <button
                  onClick={onDismiss}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-semibold transition",
                    starlight
                      ? "text-slate-400 hover:bg-white/10"
                      : "text-slate-500 hover:bg-slate-100",
                  )}
                >
                  Stay Here
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
