import { useEffect, useRef, useState, type KeyboardEvent as ReactKey } from "react";
import type { Reel } from "./data";
import type { ReelStage } from "./reel-stage";

export function ReelCylinder({ reels }: { reels: readonly Reel[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<ReelStage | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [muted, setMuted] = useState(true);
  const [live, setLive] = useState(false);
  const openTime = useRef(0);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const current = reels[active] ?? reels[0];
  const opened = open == null ? null : reels[open];

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setLive(true);
      },
      { rootMargin: "240px" },
    );
    watch.observe(root);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!live || !canvas || !root) return;
    let dead = false;
    let stage: ReelStage | null = null;
    const view = new IntersectionObserver(
      ([entry]) => stage?.setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.2 },
    );
    view.observe(root);
    void import("./reel-stage").then(({ mountReelStage }) => {
      if (dead) return;
      stage = mountReelStage(canvas, {
        reels,
        onActive: setActive,
        onOpen: (index) => {
          openTime.current = stage?.getActiveTime() ?? 0;
          setMuted(true);
          setOpen(index);
        },
      });
      stageRef.current = stage;
      stage.setPaused(paused);
    });
    return () => {
      dead = true;
      view.disconnect();
      stage?.dispose();
      stageRef.current = null;
    };
    // Mount once — the reel list is static.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reels, live]);

  useEffect(() => {
    stageRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    stageRef.current?.setHolding(open != null);
    if (open != null) closeBtn.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const onStageKey = (event: ReactKey) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stageRef.current?.next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stageRef.current?.prev();
    }
  };

  return (
    <div className="reel-mount" ref={rootRef}>
      <div
        className="reel-stage"
        role="region"
        aria-roledescription="carousel"
        aria-label="Thank you for the support"
        tabIndex={0}
        onKeyDown={onStageKey}
      >
        {live ? <canvas ref={canvasRef} aria-hidden="true" /> : null}
      </div>
      <div className="reel-foot">
        <p className="reel-now">
          <span>{current.label}</span>
          {current.productId ? (
            <a href={`/product/${current.productId}`}>{current.shop}</a>
          ) : current.shop ? (
            <em>{current.shop}</em>
          ) : null}
        </p>
        <button
          type="button"
          className="reel-pause"
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? "Play" : "Pause"}
        </button>
      </div>
      {opened ? (
        <div className="reel-lightbox" role="dialog" aria-modal="true" aria-label={opened.label}>
          <button ref={closeBtn} type="button" className="reel-lightbox-x" onClick={() => setOpen(null)}>
            Close
          </button>
          {opened.src ? (
            <video
              key={opened.id}
              src={opened.src}
              poster={opened.poster}
              autoPlay
              loop
              playsInline
              muted={muted}
              onLoadedMetadata={(event) => {
                const node = event.currentTarget;
                if (openTime.current > 0) node.currentTime = openTime.current;
              }}
            />
          ) : (
            <img key={opened.id} src={opened.poster} alt={opened.label} />
          )}
          <div className="reel-lightbox-meta">
            <span>{opened.label}</span>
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
