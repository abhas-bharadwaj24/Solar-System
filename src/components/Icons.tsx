import type { SVGProps } from "react";

const paths: Record<string, string[]> = {
  search: ["M11 4a7 7 0 100 14 7 7 0 000-14z", "M16.5 16.5L21 21"],
  close: ["M6 6l12 12", "M18 6L6 18"],
  plus: ["M12 5v14", "M5 12h14"],
  minus: ["M5 12h14"],
  compass: [
    "M12 3a9 9 0 100 18 9 9 0 000-18z",
    "M15.5 8.5l-2 5-5 2 2-5 5-2z",
  ],
  orbit: [
    "M3 12c0 2.5 4 4.5 9 4.5s9-2 9-4.5-4-4.5-9-4.5-9 2-9 4.5z",
    "M12 9a3 3 0 100 6 3 3 0 000-6z",
  ],
  tag: [
    "M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L3 13V4h9l8.6 8.6a2 2 0 010 2z",
    "M7.5 7.5h.01",
  ],
  play: ["M8 5l11 7-11 7V5z"],
  pause: ["M9 5v14", "M15 5v14"],
  next: ["M9 6l6 6-6 6", "M14 6l6 6-6 6"],
  prev: ["M15 6l-6 6 6 6", "M10 6l-6 6 6 6"],
  star: [
    "M12 3.5l2.5 6 6.5.6-5 4.3 1.6 6.3L12 17.2 6.4 20.7 8 14.4 3 10.1l6.5-.6L12 3.5z",
  ],
  sparkles: [
    "M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z",
    "M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z",
    "M5 16l.7 1.8L7.5 18.5l-1.8.7L5 21l-.7-1.8L2.5 18.5l1.8-.7L5 16z",
  ],
  book: ["M4 5.5A2.5 2.5 0 016.5 3H20v18H6.5A2.5 2.5 0 014 18.5z", "M8 3v18"],
  globe: [
    "M12 3a9 9 0 100 18 9 9 0 000-18z",
    "M3 12h18",
    "M12 3c2.5 2.5 2.5 15 0 18",
    "M12 3c-2.5 2.5-2.5 15 0 18",
  ],
  clock: ["M12 4a8 8 0 100 16 8 8 0 000-16z", "M12 8v4.5l3 2"],
  crosshair: [
    "M12 4a8 8 0 100 16 8 8 0 000-16z",
    "M12 2v3",
    "M12 19v3",
    "M2 12h3",
    "M19 12h3",
  ],
  info: ["M12 4a8 8 0 100 16 8 8 0 000-16z", "M12 11v5", "M12 8h.01"],
  layers: ["M12 3l9 5-9 5-9-5 9-5z", "M3 13l9 5 9-5"],
  bolt: ["M13 2L4 14h6l-1 8 9-12h-6l1-8z"],
  route: [
    "M6 4a2 2 0 100 4 2 2 0 000-4z",
    "M18 16a2 2 0 100 4 2 2 0 000-4z",
    "M8 6h6a3 3 0 010 6h-4a3 3 0 000 6h6",
  ],
  pin: [
    "M12 21s-6-5.7-6-11a6 6 0 1112 0c0 5.3-6 11-6 11z",
    "M12 10a2 2 0 100-4 2 2 0 000 4z",
  ],
  eye: [
    "M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7z",
    "M12 9a3 3 0 100 6 3 3 0 000-6z",
  ],
  map: [
    "M3 6l6-2.5L15 6l6-2.5V18l-6 2.5L9 18l-6 2.5V6z",
    "M9 3.5V18",
    "M15 6v14.5",
  ],
  constellation: [
    "M5 17a1.5 1.5 0 100-3 1.5 1.5 0 000 3z",
    "M11 7a1.5 1.5 0 100-3 1.5 1.5 0 000 3z",
    "M19 10a1.5 1.5 0 100-3 1.5 1.5 0 000 3z",
    "M17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z",
    "M6.2 14.3L10 6.8",
    "M12.4 5.9l5.2 2",
    "M18.6 10l-1.3 6.1",
  ],
};

export type IconName = keyof typeof paths;

export function Icon({
  name,
  size = 18,
  ...rest
}: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...rest}
    >
      {paths[name].map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
