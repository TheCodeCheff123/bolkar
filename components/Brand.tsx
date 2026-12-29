import Link from "next/link";

// Heights for the small drawn sound waves.
const wave = [5, 9, 15, 22, 14, 26, 18, 9, 20, 28, 16, 10, 23, 13, 19, 8, 14, 6];

export const Wave = () => (
  <svg className="wave" viewBox={`0 0 ${wave.length * 6} 30`} aria-hidden>
    {wave.map((v, i) => <rect key={i} x={i * 6} y={15 - v / 2} width="3" height={v} rx="1.5" />)}
  </svg>
);

export const Brand = () => <Link href="/" className="brand"><Wave />Bolkar</Link>;
