import Link from "next/link";

// Heights for the small drawn sound waves.
const wave = [5, 9, 15, 22, 14, 26, 18, 9, 20, 28, 16, 10, 23, 13, 19, 8, 14, 6];

export const Wave = () => (
  <svg className="wave" viewBox={`0 0 ${wave.length * 6} 30`} aria-hidden>
    {wave.map((v, i) => <rect key={i} x={i * 6} y={15 - v / 2} width="3" height={v} rx="1.5" />)}
  </svg>
);

// Two halves wrapped around a voice. The second half is the first one turned around.
const Logo = () => (
  <svg className="logo" viewBox="30 180 644 506" aria-hidden>
    <defs><linearGradient id="bolkarA" gradientUnits="userSpaceOnUse" x1="125" y1="400" x2="400" y2="200"><stop stopColor="#4b86f7" /><stop offset=".55" stopColor="#dfe8fd" /><stop offset="1" stopColor="#fff" /></linearGradient><linearGradient id="bolkarB" gradientUnits="userSpaceOnUse" x1="70" y1="600" x2="290" y2="300"><stop stopColor="#4b86f7" /><stop offset="1" stopColor="#f4f7ff" /></linearGradient></defs>
    <path d="M119 402C112 285 205 188 330 188c62 0 125 25 125 53 0 17-30 19-85 27-80 14-170 62-251 134Z" fill="url(#bolkarA)" /><path d="M370 268C290 280 200 325 119 402c-49 48-81 103-81 150 0 45 37 58 100 58 32 0 67-6 92-12-32-30-46-70-46-111 0-107 81-195 186-219Z" fill="url(#bolkarB)" />
    <g transform="rotate(180 352 433)"><path d="M119 402C112 285 205 188 330 188c62 0 125 25 125 53 0 17-30 19-85 27-80 14-170 62-251 134Z" fill="url(#bolkarA)" /><path d="M370 268C290 280 200 325 119 402c-49 48-81 103-81 150 0 45 37 58 100 58 32 0 67-6 92-12-32-30-46-70-46-111 0-107 81-195 186-219Z" fill="url(#bolkarB)" /></g>
    <g fill="#fff"><rect x="262" y="388" width="38" height="90" rx="19" /><rect x="333" y="348" width="38" height="170" rx="19" /><rect x="404" y="388" width="38" height="90" rx="19" /></g>
  </svg>
);

export const Brand = () => <Link href="/" className="brand"><Logo />Bolkar</Link>;
