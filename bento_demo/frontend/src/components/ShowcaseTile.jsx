import { useState } from 'react';

const VIDEO_SRC = '/media/showcase.mp4';

/** Decorative looping video tile (muted, so autoplay is allowed). Falls back to a gradient. */
export default function ShowcaseTile() {
  const [failed, setFailed] = useState(false);
  return (
    <section className="tile relative min-h-[280px] overflow-hidden p-2 lg:h-full" aria-label="Showcase">
      <div className="relative h-full min-h-[264px] overflow-hidden rounded-[22px] bg-night">
        {!failed ? (
          <video
            className="absolute inset-0 h-full w-full object-cover"
            src={VIDEO_SRC} autoPlay muted loop playsInline preload="metadata"
            aria-label="Looping preview of a food-ordering app interface"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="grid h-full place-items-center bg-gradient-to-br from-[#2a2018] to-night text-6xl" aria-hidden>🍲</div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 pt-16 text-white">
          <p className="font-display text-lg font-bold leading-tight">Ordering should feel effortless</p>
          <p className="mt-0.5 text-sm text-white/85">The right add-on, one tap away.</p>
        </div>
      </div>
    </section>
  );
}
