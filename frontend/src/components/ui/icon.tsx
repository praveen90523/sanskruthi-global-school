import type { SVGProps } from "react";

const paths = {
  book: ["M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2Z", "M12 6v15"],
  laurel: ["M18 22C10 21 5 15 6 5", "M6 9C3 7 3 4 4 2c3 1 4 4 2 7Zm1 5C3 14 1 12 1 9c4 0 6 2 6 5Zm4 5c-4 2-7 0-8-3 4-1 7 0 8 3Zm4 2c-2-3-1-6 1-8 2 3 2 6-1 8ZM9 16c-2-3-1-6 2-8 2 3 1 6-2 8Z"],
  trees: ["m8 2-5 7h2l-4 7h14l-4-7h2L8 2Zm0 14v5m8-10 3-5 4 7h-2l3 5h-8m3 0v3"],
  lotus: ["M12 20C7 15 7 9 12 3c5 6 5 12 0 17ZM9 19C4 19 2 15 2 9c3 0 5 1 7 3m6 7c5 0 7-4 7-10-3 0-5 1-7 3"],
  trophy: ["M7 3h10v6a5 5 0 0 1-10 0V3Zm0 2H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4m-5 3v5m-4 2h8"],
  graduation: ["m2 9 10-5 10 5-10 5L2 9Z", "M6 11v6c4 3 8 3 12 0v-6M22 9v8"],
  leaf: ["M20 3C8 2 2 8 5 16c8 4 15-2 15-13Z", "M3 22 16 9M8 17v-5m3 2h5"],
  backpack: ["M9 6V4a3 3 0 0 1 6 0v2M5 11a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8Zm3 3h8v4H8v-4Zm2-4h4"],
  info: ["M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10h.01"],
  person: ["M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2H4Z"],
  bed: ["M3 4v17m18-12v12M3 17h18M3 9h18v8M6 9V6h5v3M14 9V6h5v3"],
  users: ["M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM16 4a4 4 0 0 1 0 8M2 21v-3a6 6 0 0 1 12 0v3H2Zm14-6a6 6 0 0 1 6 6h-5"],
  calendar: ["M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2ZM7 2v5M17 2v5M3 10h18M7 14h1m3 0h1m3 0h1M7 17h1m3 0h1"],
  location: ["M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z", "M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"],
  external: ["M13 5h6v6m0-6-9 9", "M19 13v6H5V5h6"],
  phone: ["M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2Z"],
  mail: ["M3 5h18v14H3V5Zm0 1 9 7 9-7"],
  menu: ["M3 6h18M3 12h18M3 18h18"],
  close: ["m6 6 12 12M6 18 18 6"],
  search: ["M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z", "m14.5 14.5 5 5"],
  chevron: ["m6 9 6 6 6-6"],
  play: ["m9 5 11 7-11 7V5Z"],
  pause: ["M7 5v14M17 5v14"],
  building: ["M4 21V5l8-3 8 3v16H4Zm5 0v-5h6v5M8 7h1m6 0h1M8 11h1m6 0h1"],
  award: ["m8 14-3 8 7-3 7 3-3-8", "M19 8A7 7 0 1 1 5 8a7 7 0 0 1 14 0Z", "m12 4 1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z"],
  layers: ["m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5"],
  flask: ["M9 2h6m-5 0v7L3 20a1 1 0 0 0 1 2h16a1 1 0 0 0 1-2L14 9V2M7 14h10M9 18h1m4 1h1"],
  image: ["M3 3h18v18H3V3Zm0 14 6-6 4 4 3-3 5 5", "M16 7h.01"],
  film: ["M3 3h18v18H3V3ZM7 3v18M17 3v18M3 8h4m-4 8h4M17 8h4m-4 8h4"],
  compass: ["M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z", "m16 8-3 5-5 3 3-5 5-3Z"],
  arrowRight: ["M4 12h15m-6-6 6 6-6 6"],
  checkCircle: ["M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z", "m7 12 3 3 7-7"],
  check: ["m5 12 4 4L19 6"],
  shield: ["m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6l9-4Z", "m8 12 3 3 5-6"],
  globe: ["M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z", "M2 12h20M12 2c5 5 5 15 0 20-5-5-5-15 0-20Z"],
  chart: ["M3 3v18h18M7 16v-4m5 4V8m5 8V5"],
  monitor: ["M3 3h18v14H3V3ZM8 21h8m-4-4v4"],
  document: ["M5 2h9l5 5v15H5V2Zm9 0v6h5M8 12h8m-8 4h8"],
  bus: ["M4 17V6c0-3 16-3 16 0v11H4Zm0-8h16M8 3v6m8-6v6M7 14h.01M17 14h.01M6 17v4m12-4v4"],
  dining: ["M4 2v6a3 3 0 0 0 6 0V2M7 2v20M20 22V2c-5 3-5 11 0 11"],
  medical: ["M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z"],
  dairy: ["M9 2h6v5l3 4v11H6V11l3-4V2ZM9 5h6M6 15h12"],
  swimming: ["M2 17c3-3 4 3 7 0s4 3 7 0 4 3 6 0M2 22c3-3 4 3 7 0s4 3 7 0 4 3 6 0M4 12l5-6 5 6 5 2M12 3h.01"],
  ball: ["M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2v20M5 5c9 0 9 14 14 14M19 5C10 5 10 19 5 19"],
  target: ["M20 12a8 8 0 1 1-8-8M16 12a4 4 0 1 1-4-4M12 12 22 2m-5 0v5h5"],
  dance: ["M13 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM2 6l5 4 5-1 5-3 2-4M12 9l-2 5-3 4-5 2M10 14l6 3 5-5"],
  yoga: ["M14.5 4.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM2 15l4-1 3-5h6l3 5 4 1M9 12v3m6-3v3M12 18l-6-2a2.5 2.5 0 0 0-1 5h14a2.5 2.5 0 0 0-1-5l-9 4"],
  wushu: ["M13 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM2 9l5 3 4-4 4 2 7-1M11 8l-1 6-6 7H2m8-7 7 1 2 6h3"],
  cricket: ["M3 16 13 6l5 5L8 21a1.4 1.4 0 0 1-2 0l-3-3a1.4 1.4 0 0 1 0-2ZM15.5 8.5 22 2M21 18.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z"],
  pickleball: ["M4 4q4-4 8 0l3 3q2 2 0 4l-4 4q-2 2-4 0l-3-3q-4-4 0-8ZM13 13l8 8m-3 1 4-4M22 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM18 6h.01M20 8h.01"],
  badminton: ["M4 14 7 3l5 1 4 4 5 3-11 9-6-6ZM4 14a4.25 4.25 0 0 0 6 6M6 10l8 7M12 4 8 12m8-4-5 6"],
  chess: ["M5 22h14M6 18h12l-2-6 2-2-3-7h-5L6 9h6l-4 9M12 3V1m-2 0h4"],
  music: ["M9 18V4l12-2v14M9 8l12-2M9 18c0 4-7 4-7 1s7-4 7-1Zm12-2c0 4-7 4-7 1s7-4 7-1Z"],
  speaking: ["M5 3h14v12h-8l-6 5V3ZM9 7h6m-6 4h4"],
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
      {paths[name].map((d, index) => <path key={index} d={d} />)}
    </svg>
  );
}
