import { useEffect, useRef, useState } from "react";
import type { Reel } from "./data";

export function ReelCylinder({ reels }: { reels: readonly Reel[] }) {
  const count = reels.length;
  const loop = [...reels, ...reels, ...reels];
  const stripRef = useRef<HTMLDivElement>(null);
  const strideRef = useRef({ stride: 0, card: 0, width: 0, origin: 0 });
  const [pos, setPos] = useState(count);
  const [jump, setJump] = useState(false);
  const [layout, setLayout] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [muted, setMuted] = useState(true);
  const opened = open == null ? null : reels[open];
  const metrics = strideRef.current;
  const shift = layout >= 0 && metrics.width ? metrics.width / 2 - (metrics.origin + pos * metrics.stride + metrics.card / 2) : 0;

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const measure = () => {
      const cards = strip.querySelectorAll<HTMLElement>(".reel-card");
      const track = strip.querySelector<HTMLElement>(".reel-track");
      if (!track || cards.length < 2) return;
      const gap = Number.parseFloat(getComputedStyle(track).columnGap || "0") || 0;
      const stride = cards[1].offsetLeft - cards[0].offsetLeft || cards[0].offsetWidth + gap;
      strideRef.current = {
        stride,
        card: cards[0].offsetWidth,
        width: strip.clientWidth,
        origin: cards[0].offsetLeft,
      };
      setLayout((value) => value + 1);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(strip);
    return () => watch.disconnect();
  }, [count]);

  useEffect(() => {
    if (!jump) return;
    let frame = 0;
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setJump(false));
    });
    return () => cancelAnimationFrame(frame);
  }, [jump]);

  useEffect(() => {
    if (pos >= count && pos < count * 2) return;
    const id = window.setTimeout(() => {
      setJump(true);
      setPos((current) => (current < count ? current + count : current - count));
    }, 1200);
    return () => window.clearTimeout(id);
  }, [pos, count]);

  useEffect(() => {
    if (open != null || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setPos((current) => current + 1), 8500);
    return () => window.clearInterval(id);
  }, [open, count]);

  useEffect(() => {
    if (open == null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const goTo = (index: number) => {
    setJump(false);
    setPos((current) => {
      const base = Math.floor(current / count) * count;
      let next = base + index;
      if (next - current > count / 2) next -= count;
      if (current - next > count / 2) next += count;
      return next;
    });
  };

  return (
    <div className="reel-mount">
      <div ref={stripRef} className="reel-strip" role="region" aria-roledescription="carousel" aria-label="Customer videos">
        <div
          className="reel-track"
          data-jump={jump}
          style={{ transform: `translate3d(${shift}px, 0, 0)` }}
        >
          {loop.map((reel, index) => {
            const on = index === pos;
            return (
              <button
                key={`${reel.id}-${index}`}
                type="button"
                className="reel-card"
                data-on={on}
                onClick={() => {
                  if (on) setOpen(index % count);
                  else goTo(index % count);
                }}
              >
                {on && reel.src ? (
                  <video src={reel.src} poster={reel.poster} autoPlay muted loop playsInline />
                ) : (
                  <img src={reel.poster} alt="" />
                )}
                <span className="reel-play" aria-hidden="true" />
                <span className="sr-only">{on ? "Play video" : "Show this video"}</span>
              </button>
            );
          })}
        </div>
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
