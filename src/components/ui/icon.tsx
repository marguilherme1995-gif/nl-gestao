const paths = {
  overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  truck: "M2 6h12v11H7m-4 0H2V6m12 4h4l4 5v2h-1m-4 0h-3 M7 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m14 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  operations: "M4 6h4l2-3h4l2 3h4v15H4z M8 11l1 1 2-2m3 1h2m-8 5 1 1 2-2m3 1h2",
  tool: "M21 5.5a6 6 0 0 1-7.8 7.7l-7.4 7.4a2 2 0 0 1-2.8-2.8l7.4-7.4A6 6 0 0 1 18 2.6l-4 4 3 3z",
  contract: "M14 3H5v18h14V8z M14 3v5h5M8 12h8m-8 4h5",
  wallet: "M20 8V5H5a2 2 0 0 0 0 4h16v11H5a2 2 0 0 1-2-2V7m18 6h-5v3h5",
  folder: "M2 5h8l2 3h10v12H2z",
  bars: "M3 3v18h18M8 16v-5m5 5V5m5 11V8",
  settings: "M9 4l1-2h4l1 2 2 1 2-.2 2 3.4-1 2V14l1 2-2 3.3-2-.3-2 1-1 2h-4l-1-2-2-1-2 .3L3 16l1-2v-4L3 8l2-3.3L7 5z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0",
  panel: "M3 4h18v16H3z M9 4v16",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M5 5l14 14M19 5 5 19",
  moon: "M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  calendar: "M3 5h18v16H3z M7 3v4m10-4v4M3 10h18",
  down: "M6 9l6 6 6-6",
  next: "M9 6l6 6-6 6",
  prev: "M15 6l-6 6 6 6",
  play: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M10 8l6 4-6 4z",
  check: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M8 12l3 3 5-6",
  up: "M5 19 19 5M6 5h13v13",
  expense: "M19 5 5 19m13 0H5V6",
  trend: "M2 17l7-7 4 4 9-10m-7 0h7v7",
  machine: "M4 17h10a2 2 0 0 1 0 4H4a2 2 0 0 1 0-4z M3 14V9h4V6h5l2 8H3zm4-5v5m6-5 5-6 4 10m-4-1-1 4h5v-3z",
};

export type IconName = keyof typeof paths;

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
