import { allBodies } from "@/data/bodies";
import { Icon } from "@/components/Icons";
import { cn } from "@/utils/cn";

export function ChipRail({
  selectedId,
  onSelect,
  starlight,
}: {
  selectedId: string | null;
  onSelect: (id: string) => void;
  starlight: boolean;
}) {
  return (
    <div
      className={cn(
        "pointer-events-auto flex max-w-[min(66vw,880px)] items-center gap-1 overflow-x-auto rounded-full border px-2 py-1.5 shadow-[0_12px_40px_-22px_rgba(15,23,42,0.5)] backdrop-blur-xl no-scrollbar transition",
        starlight
          ? "border-white/15 bg-slate-900/85"
          : "border-slate-200/90 bg-white/95",
      )}
    >
      <span className="flex shrink-0 items-center gap-1.5 pl-1 pr-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        <Icon name="layers" size={12} />
        Jump
      </span>
      {allBodies.map((b) => {
        const selected = selectedId === b.id;
        return (
          <button
            key={b.id}
            onClick={() => onSelect(b.id)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition",
              selected
                ? starlight
                  ? "bg-white text-slate-900 shadow-sm"
                  : "bg-slate-900 text-white shadow-sm"
                : starlight
                  ? "text-slate-300 hover:bg-white/10 hover:text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            )}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{
                background: b.accent,
                boxShadow: selected ? `0 0 0 2px ${b.accent}55` : undefined,
              }}
            />
            {b.name}
          </button>
        );
      })}
    </div>
  );
}
