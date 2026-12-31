import { Icon, type IconName } from "@/components/Icons";

const features: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "globe",
    title: "Real-time 2K NASA solar system",
    text: "Every planet, moon and Earth's rotation uses live NASA/VSOP87 astronomy for the exact second you're viewing.",
  },
  {
    icon: "pin",
    title: "Locate yourself on Earth & look up",
    text: "Use GPS, search any city, or click the 3D Earth globe to drop your pin — then enter Sky View to see the real stars and planets above your home.",
  },
  {
    icon: "sparkles",
    title: "Shining Star View & 2,055 real stars",
    text: "Switch effortlessly between clean Google-Maps daylight Atlas and deep Starlight view with constellations and glowing Milky Way.",
  },
];

export function Welcome({
  onStart,
  onLocate,
  onTour,
}: {
  onStart: () => void;
  onLocate: () => void;
  onTour: () => void;
}) {
  return (
    <div className="animate-fade absolute inset-0 z-40 flex items-center justify-center bg-slate-900/15 p-4 backdrop-blur-[3px]">
      <div className="animate-rise w-[min(92vw,560px)] rounded-3xl border border-white/80 bg-white/94 p-6 shadow-[0_30px_80px_-30px_rgba(15,23,42,0.5)] backdrop-blur-2xl sm:p-8">
        <div className="flex items-center gap-3">
          <div className="relative h-11 w-11 overflow-hidden rounded-full bg-gradient-to-br from-amber-300 via-orange-400 to-sky-500 shadow-inner">
            <span className="absolute left-1.5 top-3 h-3.5 w-3.5 rounded-full bg-white/90 blur-[1px]" />
          </div>
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-slate-400">
              Solar Atlas · Live Real-Time
            </p>
            <h1 className="text-[21px] font-bold leading-tight tracking-tight text-slate-900">
              The solar system, as a living map
            </h1>
          </div>
        </div>

        <p className="mt-4 text-[13.5px] leading-relaxed text-slate-600">
          Fly around the Sun, zoom onto a 2K Earth with live city lights and clouds, pin
          your real location, and click any planet, moon or shining star to explore it.
        </p>

        <ul className="mt-5 space-y-3">
          {features.map((f) => (
            <li key={f.title} className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                <Icon name={f.icon} size={15} />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold text-slate-800">
                  {f.title}
                </span>
                <span className="block text-[12px] leading-relaxed text-slate-500">
                  {f.text}
                </span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <button
            onClick={onStart}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-[13px] font-semibold text-white transition hover:bg-slate-700"
          >
            <Icon name="globe" size={15} />
            Explore Atlas
          </button>
          <button
            onClick={onLocate}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-3 text-[13px] font-semibold text-white transition hover:bg-sky-500"
          >
            <Icon name="pin" size={15} />
            Locate Me on Earth
          </button>
          <button
            onClick={onTour}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Icon name="route" size={15} />
            Tour
          </button>
        </div>

        <p className="mt-4 text-center text-[10.5px] leading-relaxed text-slate-400">
          Real-time orbital positions via Astronomy Engine · 2K NASA imagery (Solar System Scope) · 2,055 Hipparcos stars
        </p>
      </div>
    </div>
  );
}
