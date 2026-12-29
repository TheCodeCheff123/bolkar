// The 3D objects, drawn for Bolkar and saved as small see-through pictures. They decorate, so they have no alt text.
const sizes = {
  letters: [720, 600],
  logo: [720, 641],
  mic: [479, 720],
} as const;

type ArtName = keyof typeof sizes;

/** `drift` is how far, in pixels, the object travels against the page as you scroll past it. */
export const Art = ({ name, drift }: { name: ArtName; drift: number }) => (
  <span className="art" style={{ "--drift": `${drift}px` } as React.CSSProperties} data-progress="start end, end start" aria-hidden>
    <img src={`/art/${name}.webp`} width={sizes[name][0]} height={sizes[name][1]} alt="" loading="lazy" decoding="async" />
  </span>
);
