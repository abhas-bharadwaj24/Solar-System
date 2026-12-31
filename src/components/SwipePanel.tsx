import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { Icon, type IconName } from "./Icons";

const EASE = "cubic-bezier(0.22,1,0.36,1)";

interface DragState {
  active: boolean;
  id: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  axis: null | "x" | "y";
  onTab: boolean;
  captured: boolean;
}

const freshDrag = (): DragState => ({
  active: false,
  id: -1,
  startX: 0,
  startY: 0,
  dx: 0,
  dy: 0,
  axis: null,
  onTab: false,
  captured: false,
});

/**
 * A left-docked panel with natural swipe gestures:
 *  - Swipe RIGHT on the panel  -> it follows your finger and slides off-screen.
 *  - Swipe LEFT on the edge tab -> it slides back in from the left.
 *  - Tap the edge tab or the little grip to toggle. Keyboard: "[" toggles.
 * Vertical scrolling inside the panel is untouched (touch-action: pan-y).
 */
export function SwipePanel({
  children,
  tabLabel,
  tabIcon = "info",
  starlight,
  className,
}: {
  children: React.ReactNode;
  tabLabel: string;
  tabIcon?: IconName;
  starlight: boolean;
  className?: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<DragState>(freshDrag());

  const applyStyle = (t: string, o: number, transition: string) => {
    const el = panelRef.current;
    if (!el) return;
    el.style.transition = transition;
    el.style.transform = t;
    el.style.opacity = String(o);
  };

  const dismiss = useCallback(() => {
    setCollapsed(true);
    setDragging(false);
    applyStyle("translateX(112%)", 0, `transform 0.45s ${EASE}, opacity 0.3s ease`);
  }, []);

  const restore = useCallback(() => {
    const el = panelRef.current;
    if (!el) return;
    // jump instantly to the off-left staging position (invisible), then glide in
    el.style.transition = "none";
    el.style.transform = "translateX(-112%)";
    el.style.opacity = "0";
    void el.offsetWidth; // force reflow so the browser registers the start pose
    setCollapsed(false);
    el.style.transition = `transform 0.55s ${EASE}, opacity 0.4s ease`;
    el.style.transform = "translateX(0)";
    el.style.opacity = "1";
  }, []);

  // Window-level pointer tracking keeps child buttons / scrolling fully intact.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = drag.current;
      if (!d.active || d.id !== e.pointerId) return;
      d.dx = e.clientX - d.startX;
      d.dy = e.clientY - d.startY;
      if (!d.axis) {
        if (Math.abs(d.dx) > 7 && Math.abs(d.dx) > Math.abs(d.dy)) d.axis = "x";
        else if (Math.abs(d.dy) > 9) d.axis = "y";
      }
      if (d.axis !== "x" || d.onTab) return;
      if (d.dx > 0 && !collapsed) {
        if (!d.captured) {
          d.captured = true;
          setDragging(true);
        }
        const el = panelRef.current;
        if (el) {
          el.style.transition = "none";
          el.style.transform = `translateX(${d.dx}px)`;
          el.style.opacity = String(Math.max(0.2, 1 - d.dx / 340));
        }
        e.preventDefault();
      }
    };
    const onUp = (e: PointerEvent) => {
      const d = drag.current;
      if (!d.active || d.id !== e.pointerId) return;
      d.active = false;
      d.captured = false;
      if (d.onTab) {
        // swipe left OR a simple tap restores the panel
        if (d.dx < -28 || (Math.abs(d.dx) < 7 && Math.abs(d.dy) < 7)) restore();
        return;
      }
      if (collapsed) return;
      if (d.axis === "x" && d.dx > 60) {
        dismiss();
      } else {
        setDragging(false);
        applyStyle("translateX(0)", 1, `transform 0.4s ${EASE}, opacity 0.3s ease`);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [collapsed, dismiss, restore]);

  const startPanel = (e: React.PointerEvent) => {
    if (collapsed) return;
    drag.current = {
      ...freshDrag(),
      active: true,
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
    };
  };
  const startTab = (e: React.PointerEvent) => {
    drag.current = {
      ...freshDrag(),
      active: true,
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      onTab: true,
    };
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "[") {
        if (collapsed) restore();
        else dismiss();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [collapsed, dismiss, restore]);

  return (
    <div className={cn("relative", className)}>
      {/* The sliding panel */}
      <div
        ref={panelRef}
        onPointerDown={startPanel}
        style={{ touchAction: "pan-y", willChange: "transform" }}
        className={cn("relative", dragging && "select-none")}
      >
        {children}

        {/* Grip: click to hide (discoverable affordance) */}
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={dismiss}
          title="Hide panel (or swipe right)"
          aria-label="Hide panel"
          className={cn(
            "absolute -left-3 top-7 z-10 flex h-7 w-7 items-center justify-center rounded-full border shadow-md transition",
            starlight
              ? "border-white/20 bg-slate-900/90 text-slate-300 hover:bg-slate-800"
              : "border-slate-200 bg-white/95 text-slate-500 hover:bg-white",
          )}
        >
          <Icon name="prev" size={13} />
        </button>
      </div>

      {/* Edge tab shown when collapsed */}
      {collapsed && (
        <div
          role="button"
          tabIndex={0}
          aria-label={`Show ${tabLabel} panel`}
          onPointerDown={startTab}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              restore();
            }
          }}
          style={{ touchAction: "none" }}
          title="Show panel (or swipe left)"
          className={cn(
            "absolute -left-1 top-7 z-10 flex cursor-pointer flex-col items-center gap-2 rounded-r-2xl border border-l-0 px-1.5 py-3 shadow-lg transition",
            starlight
              ? "border-white/20 bg-slate-900/90 text-slate-300 hover:bg-slate-800"
              : "border-slate-200 bg-white/95 text-slate-600 hover:bg-white",
          )}
        >
          <Icon name={tabIcon} size={15} />
          <span className="rotate-180 text-[10px] font-semibold uppercase tracking-wider [writing-mode:vertical-rl]">
            {tabLabel}
          </span>
          <Icon name="next" size={12} className="opacity-60" />
        </div>
      )}
    </div>
  );
}
