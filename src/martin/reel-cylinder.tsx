import { useEffect, useState } from "react";
import type { Reel } from "./data";

export function ReelCylinder({ reels }: { reels: readonly Reel[] }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [muted, setMuted] = useState(true);
  const count = reels.length;
  const opened = open == null ? null : reels[open];

  useEffect(() => {
    if (open != null || count < 2) return;
    const id = window.setInterval(() => setActive((index) => (index + 1) % count), 5200);
    return () => window.clearInterval(id);
  }, [open, count, active]);

  useEffect(() => {
    if (open == null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const slots = [-2, -1, 0, 1, 2].map((offset) => {
    const index = (active + offset + count) % count;
    return { offset, index, reel: reels[index] };
  });

  return (
    <div className="reel-mount">
      <div className="reel-strip" role="region" aria-roledescription="carousel" aria-label="Customer videos">
        {slots.map(({ offset, index, reel }) => (
          <button
            key={`${reel.id}-${offset}`}
            type="button"
            className="reel-card"
            data-slot={offset}
            data-on={offset === 0}
            onClick={() => {
              if (offset === 0) setOpen(index);
              else setActive(index);
            }}
          >
            <img src={reel.poster} alt="" />
            <span className="reel-play" aria-hidden="true" />
            <span className="sr-only">{offset === 0 ? "Play video" : "Show this video"}</span>
          </button>
        ))}
      </div>
      {opened ? (
        <div className="reel-lightbox" role="dialog" aria-modal="true" aria-label="Video">
          <button type="button" className="reel-lightbox-x" onClick={() => setOpen(null)}>
            Close
          </button>
          {opened.src ? (
            <video key={opened.id} src={opened.src} poster={opened.poster} autoPlay loop playsInline muted={muted} />
          ) : (
            <img key={opened.id} src={opened.poster} alt="" />
          )}
          <div className="reel-lightbox-meta">
            {opened.src ? (
              <button type="button" onClick={() => setMuted((value) => !value)}>
                {muted ? "Sound on" : "Mute"}
              </button>
            ) : null}
            <a href={opened.href} target="_blank" rel="noreferrer">
              Instagram
            </a>
          </div>
          <button type="button" className="reel-lightbox-back" aria-label="Close video" onClick={() => setOpen(null)} />
        </div>
      ) : null}
    </div>
  );
}
