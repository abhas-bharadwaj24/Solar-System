import { useEffect, useState } from "react";
import { bodyById } from "@/data/bodies";
import { TOUR_STOPS, type TourActionKind } from "@/data/tour";
import { Icon } from "@/components/Icons";
import { cn } from "@/utils/cn";

export function TourPanel({
  index,
  autoPlay,
  setAutoPlay,
  onSelectIndex,
  onNext,
  onPrev,
  onExit,
  onAction,
  onOpenFieldGuide,
  onTravelHere,
  starlight,
}: {
  index: number;
  autoPlay: boolean;
  setAutoPlay: (v: boolean) => void;
  onSelectIndex: (i: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onExit: () => void;
  onAction: (kind: TourActionKind) => void;
  onOpenFieldGuide: () => void;
  onTravelHere: (id: string) => void;
  starlight: boolean;
}) {
  const stop = TOUR_STOPS[index];
  const entry = bodyById(stop.id);
  const accent = entry?.accent ?? "#38bdf8";

  const [cinema, setCinema] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [actionDone, setActionDone] = useState(false);

  // Reset quiz & action state when advancing to a new stop
  useEffect(() => {
    setPicked(null);
    setActionDone(false);
  }, [index]);

  const handleAction = () => {
    setActionDone(true);
    setAutoPlay(false);
    onAction(stop.actionKind);
  };

  const handleAnswer = (optIdx: number) => {
    setPicked(optIdx);
    setAutoPlay(false);
  };

  const glass = starlight
    ? "border-white/15 bg-slate-900/86 text-slate-100"
    : "border-slate-200/90 bg-white/94 text-slate-900";

  if (cinema) {
    return (
      <div
        className={cn(
          "animate-rise pointer-events-auto fixed bottom-4 left-1/2 z-30 w-[min(64vw,620px)] -translate-x-1/2 rounded-2xl border px-4 py-3 shadow-[0_20px_60px_-24px_rgba(15,23,42,0.45)] backdrop-blur-xl",
          glass,
        )}
      >
        <div className="mb-2 flex items-center gap-1">
          {TOUR_STOPS.map((s, i) => {
            const b = bodyById(s.id);
            const active = i === index;
            const passed = i < index;
            return (
              <button
                key={s.id}
                onClick={() => onSelectIndex(i)}
                title={`${i + 1}. ${b?.name ?? s.id}`}
                className={cn(
                  "h-1 flex-1 rounded-full transition-all",
                  active ? "scale-y-150" : "opacity-65 hover:opacity-100",
                )}
                style={{
                  background:
                    active || passed
                      ? (b?.accent ?? accent)
                      : starlight
                        ? "rgba(255,255,255,0.18)"
                        : "#e2e8f0",
                }}
              />
            );
          })}
        </div>
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: accent }} />
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
            {stop.chapter}
          </span>
          <span className="truncate text-[13px] font-bold">{stop.title}</span>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <button
              onClick={handleAction}
              className="rounded-full bg-sky-600 px-2.5 py-1 text-[10.5px] font-semibold text-white transition hover:bg-sky-500"
            >
              {stop.actionLabel}
            </button>
            <button
              onClick={() => setCinema(false)}
              className={cn(
                "rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition",
                starlight ? "bg-white/10 text-slate-200 hover:bg-white/20" : "bg-slate-100 text-slate-700 hover:bg-slate-200",
              )}
            >
              Expand
            </button>
            <button
              onClick={onPrev}
              className={cn(
                "rounded-full p-1.5 transition",
                starlight ? "hover:bg-white/10" : "hover:bg-slate-100",
              )}
              title="Previous stop"
            >
              <Icon name="prev" size={13} />
            </button>
            <button
              onClick={() => setAutoPlay(!autoPlay)}
              className={cn(
                "rounded-full p-1.5 transition",
                starlight ? "hover:bg-white/10" : "hover:bg-slate-100",
              )}
              title={autoPlay ? "Pause tour" : "Auto-advance tour"}
            >
              <Icon name={autoPlay ? "pause" : "play"} size={13} />
            </button>
            <button
              onClick={onNext}
              className={cn(
                "rounded-full p-1.5 transition",
                starlight ? "hover:bg-white/10" : "hover:bg-slate-100",
              )}
              title="Next stop"
            >
              <Icon name="next" size={13} />
            </button>
            <button
              onClick={onExit}
              className={cn(
                "rounded-full p-1.5 transition",
                starlight ? "hover:bg-white/10" : "hover:bg-slate-100",
              )}
              title="Exit tour"
            >
              <Icon name="close" size={13} />
            </button>
          </div>
        </div>
        <p
          className={cn(
            "mt-1.5 text-[12px] leading-relaxed",
            starlight ? "text-slate-300" : "text-slate-600",
          )}
        >
          {stop.story}
        </p>
      </div>
    );
  }

  return (
    <div
      key={stop.id}
      className={cn(
        "animate-panel thin-scroll flex max-h-[calc(100vh-272px)] flex-col overflow-y-auto overscroll-contain rounded-2xl border shadow-[0_20px_60px_-24px_rgba(15,23,42,0.45)] backdrop-blur-xl",
        glass,
      )}
    >
      {/* Header & Chapter Progress Track */}
      <div
        className={cn(
          "border-b p-3.5",
          starlight ? "border-white/10" : "border-slate-100",
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
            style={{ background: `${accent}20`, color: accent }}
          >
            {stop.chapter}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCinema(true)}
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-semibold transition",
                starlight
                  ? "bg-white/10 text-slate-300 hover:bg-white/20"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200",
              )}
              title="Collapse into widescreen cinema bar"
            >
              Cinema
            </button>
            <button
              onClick={onExit}
              className={cn(
                "rounded-full p-1 transition",
                starlight
                  ? "text-slate-400 hover:bg-white/10 hover:text-white"
                  : "text-slate-400 hover:bg-slate-100 hover:text-slate-700",
              )}
              aria-label="Exit tour"
            >
              <Icon name="close" size={14} />
            </button>
          </div>
        </div>

        {/* Clickable Chapter Dots */}
        <div className="mt-2.5 flex items-center gap-1">
          {TOUR_STOPS.map((s, i) => {
            const b = bodyById(s.id);
            const active = i === index;
            const passed = i < index;
            return (
              <button
                key={s.id}
                onClick={() => onSelectIndex(i)}
                title={`${i + 1}. ${b?.name ?? s.id}`}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-all",
                  active ? "scale-y-150" : "opacity-65 hover:opacity-100",
                )}
                style={{
                  background: active || passed ? (b?.accent ?? accent) : starlight ? "rgba(255,255,255,0.18)" : "#e2e8f0",
                }}
              />
            );
          })}
        </div>

        <h2 className="mt-2.5 text-[17px] font-bold leading-snug tracking-tight">
          {stop.title}
        </h2>
      </div>

      {/* Story + Interactive 3D Action + Quick Discovery */}
      <div className="space-y-3.5 p-3.5">
        <p
          className={cn(
            "text-[12.5px] leading-[1.65]",
            starlight ? "text-slate-300" : "text-slate-700",
          )}
        >
          {stop.story}
        </p>

        {/* Interactive 3D Experience Action */}
        <div
          className={cn(
            "rounded-xl border p-2.5",
            starlight
              ? "border-sky-400/25 bg-sky-950/35"
              : "border-sky-200/80 bg-sky-50/75",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              <Icon name="sparkles" size={12} />
              Try in 3D right now
            </span>
            {stop.id !== "earth" && (
              <button
                onClick={() => onTravelHere(stop.id)}
                className="text-[10.5px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Fly from Earth →
              </button>
            )}
          </div>
          <button
            onClick={handleAction}
            className={cn(
              "mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-semibold transition",
              actionDone
                ? "bg-emerald-600 text-white"
                : "bg-sky-600 text-white hover:bg-sky-500",
            )}
          >
            <Icon name="eye" size={13} />
            {actionDone ? `Active · ${stop.actionLabel}` : stop.actionLabel}
          </button>
          <p
            className={cn(
              "mt-1.5 text-[11px] leading-snug",
              starlight ? "text-slate-400" : "text-slate-500",
            )}
          >
            {stop.actionNote}
          </p>
        </div>

        {/* Interactive Discovery Check */}
        <div
          className={cn(
            "rounded-xl border p-2.5",
            starlight ? "border-white/10 bg-white/5" : "border-slate-200/80 bg-slate-50/80",
          )}
        >
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Quick discovery
          </div>
          <p className="mt-1 text-[12px] font-semibold leading-snug">{stop.question}</p>
          <div className="mt-2 space-y-1.5">
            {stop.options.map((opt, idx) => {
              const isPicked = picked === idx;
              const isCorrect = idx === stop.answerIndex;
              const showResult = picked !== null;
              return (
                <button
                  key={opt}
                  onClick={() => handleAnswer(idx)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11.5px] font-medium transition",
                    !showResult
                      ? starlight
                        ? "border-white/10 bg-white/5 text-slate-200 hover:bg-white/15"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                      : isCorrect
                        ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : isPicked
                          ? "border-rose-400/60 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                          : starlight
                            ? "border-white/5 bg-transparent text-slate-500"
                            : "border-slate-100 bg-transparent text-slate-400",
                  )}
                >
                  <span>{opt}</span>
                  {showResult && isCorrect && (
                    <span className="text-[10px] font-bold">✓</span>
                  )}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <p
              className={cn(
                "mt-2 text-[11px] leading-relaxed",
                starlight ? "text-slate-300" : "text-slate-600",
              )}
            >
              {stop.answerExplain}
            </p>
          )}
        </div>
      </div>

      {/* Footer Tour Navigation */}
      <div
        className={cn(
          "mt-auto flex items-center gap-1.5 border-t p-2.5",
          starlight
            ? "border-white/10 bg-slate-950/50"
            : "border-slate-100 bg-slate-50/75",
        )}
      >
        <button
          onClick={onPrev}
          className={cn(
            "flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11.5px] font-semibold transition",
            starlight
              ? "text-slate-300 hover:bg-white/10"
              : "text-slate-600 hover:bg-white hover:shadow-sm",
          )}
        >
          <Icon name="prev" size={13} /> Prev
        </button>

        <button
          onClick={() => setAutoPlay(!autoPlay)}
          className={cn(
            "flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition",
            autoPlay
              ? "bg-emerald-600 text-white"
              : starlight
                ? "bg-white/10 text-slate-200 hover:bg-white/20"
                : "bg-slate-200/70 text-slate-700 hover:bg-slate-200",
          )}
          title={autoPlay ? "Pause automatic advancing" : "Auto-advance every 16s"}
        >
          <Icon name={autoPlay ? "pause" : "play"} size={11} />
          {autoPlay ? "Auto" : "Paused"}
        </button>

        <button
          onClick={onOpenFieldGuide}
          className={cn(
            "ml-auto rounded-xl px-2 py-1.5 text-[11px] font-semibold transition",
            starlight ? "text-slate-300 hover:bg-white/10" : "text-slate-600 hover:bg-white",
          )}
          title="Open full encyclopedia stats"
        >
          Facts
        </button>

        <button
          onClick={onNext}
          className={cn(
            "flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11.5px] font-semibold transition",
            starlight
              ? "bg-white text-slate-900 hover:bg-slate-200"
              : "bg-slate-900 text-white hover:bg-slate-700",
          )}
        >
          Next <Icon name="next" size={13} />
        </button>
      </div>
    </div>
  );
}
