import React, { useEffect, useRef } from "react";

const COLORS = ["#0059ff", "#02a6fd", "#01edfa", "#16a34a", "#f59e0b", "#ec4899", "#8b5cf6"];

export default function ConfettiBurst({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const w = window.innerWidth;
    const h = window.innerHeight;
    const pieces = Array.from({ length: 95 }, (_, idx) => {
      const fromLeft = idx % 2 === 0;
      return {
        x: fromLeft ? w * 0.25 + (Math.random() - 0.5) * w * 0.25 : w * 0.75 + (Math.random() - 0.5) * w * 0.25,
        y: h * 0.36 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 9 + (fromLeft ? 1.8 : -1.8),
        vy: -Math.random() * 10 - 4,
        size: 6 + Math.random() * 6,
        tilt: Math.random() * Math.PI * 2,
        vTilt: (Math.random() - 0.5) * 0.22,
        color: COLORS[idx % COLORS.length],
        shape: idx % 3 === 0 ? "circle" : "rect",
        alpha: 1
      };
    });

    let rafId = null;
    const startAt = performance.now();
    const duration = 3600;

    const frame = (now) => {
      const elapsed = now - startAt;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      let anyAlive = false;
      for (const p of pieces) {
        p.vy += 0.26;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.tilt += p.vTilt;
        if (elapsed > 2200) {
          p.alpha = Math.max(0, 1 - (elapsed - 2200) / (duration - 2200));
        }
        if (p.alpha > 0.02 && p.y < window.innerHeight + 40) {
          anyAlive = true;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.tilt);
          ctx.fillStyle = p.color;
          if (p.shape === "circle") {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
          }
          ctx.restore();
        }
      }

      if (anyAlive && elapsed < duration) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    rafId = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [active]);

  if (!active) return null;
  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />;
}
