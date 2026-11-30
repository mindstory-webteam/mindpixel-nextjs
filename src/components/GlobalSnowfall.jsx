"use client";
import { useEffect, useRef } from "react";

const SNOWFLAKE_COUNT = 40;
const REPEL_RADIUS = 135;
const REPEL_FORCE = 0.85;

/**
 * Pre-renders a delicate 6-pointed crystalline snowflake sprite onto an offscreen canvas.
 */
function createCrystalSprite(size, variant = 0) {
  const canvas = document.createElement("canvas");
  const dpr = 2;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const c = size / 2;
  const r = size * 0.42;

  ctx.translate(c, c);

  // Subtle icy halo so it reads softly on both light and dark backgrounds
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.15);
  glow.addColorStop(0, "rgba(255, 255, 255, 0.55)");
  glow.addColorStop(0.55, "rgba(186, 214, 247, 0.22)");
  glow.addColorStop(1, "rgba(186, 214, 247, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(176, 208, 245, 0.95)";
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(0.8, size * 0.055);

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);

    // Main spoke
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.stroke();

    // Inner & outer dendritic side branches
    const branchLen1 = r * 0.34;
    const branchLen2 = r * 0.22;

    ctx.beginPath();
    ctx.moveTo(0, -r * 0.48);
    ctx.lineTo(-branchLen1 * 0.7, -r * 0.48 - branchLen1 * 0.7);
    ctx.moveTo(0, -r * 0.48);
    ctx.lineTo(branchLen1 * 0.7, -r * 0.48 - branchLen1 * 0.7);
    ctx.stroke();

    if (variant % 2 === 0) {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.76);
      ctx.lineTo(-branchLen2 * 0.7, -r * 0.76 - branchLen2 * 0.7);
      ctx.moveTo(0, -r * 0.76);
      ctx.lineTo(branchLen2 * 0.7, -r * 0.76 - branchLen2 * 0.7);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Crisp center highlight
  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(0.8, size * 0.05), 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

/**
 * Pre-renders a soft, feathered snow flurry wisp (no hard ball edges).
 */
function createSoftWispSprite(size) {
  const canvas = document.createElement("canvas");
  const dpr = 2;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0, "rgba(245, 250, 255, 0.95)");
  grad.addColorStop(0.35, "rgba(186, 214, 247, 0.65)");
  grad.addColorStop(0.7, "rgba(165, 200, 242, 0.2)");
  grad.addColorStop(1, "rgba(165, 200, 242, 0)");

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(c, c, c, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

function createFlake(width, height, sprites, randomY = false) {
  // ~55% detailed rotating crystalline snowflakes, ~45% soft feathered wisps for depth
  const isCrystal = Math.random() < 0.55;
  const size = isCrystal ? 9 + Math.random() * 10 : 5 + Math.random() * 7;
  const spriteIndex = isCrystal
    ? Math.floor(Math.random() * 2) // 0 or 1: crystal variants
    : 2; // 2: soft wisp

  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -20,
    size,
    sprite: sprites[spriteIndex],
    speedY: isCrystal ? 0.45 + Math.random() * 0.75 : 0.35 + Math.random() * 0.65,
    driftX: (Math.random() - 0.5) * 0.38,
    vx: 0,
    vy: 0,
    opacity: isCrystal ? 0.55 + Math.random() * 0.4 : 0.4 + Math.random() * 0.4,
    phase: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.018,
  };
}

export default function GlobalSnowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animId = null;

    const sprites = [
      createCrystalSprite(28, 0),
      createCrystalSprite(28, 1),
      createSoftWispSprite(18),
    ];

    const mouse = { x: -9999, y: -9999, active: false };

    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();

    const flakes = Array.from({ length: SNOWFLAKE_COUNT }, () =>
      createFlake(width, height, sprites, true)
    );

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    window.addEventListener("resize", updateSize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    let lastTime = performance.now();

    const render = (now) => {
      const dt = Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += 0.012 * dt;

        if (mouse.active) {
          const dx = f.x - mouse.x;
          const dy = f.y - mouse.y;
          const dist = Math.hypot(dx, dy);

          if (dist < REPEL_RADIUS && dist > 0.001) {
            const strength = (1 - dist / REPEL_RADIUS) * REPEL_FORCE * dt;
            f.vx += (dx / dist) * strength;
            f.vy += (dy / dist) * strength;
            f.rotation += strength * 0.06;
          }
        }

        // Gentle fluttering sway + velocity with smooth damping
        f.x += (f.driftX + Math.sin(f.phase) * 0.25 + f.vx) * dt;
        f.y += (f.speedY + f.vy) * dt;
        f.rotation += f.rotSpeed * dt;

        const damping = Math.pow(0.92, dt);
        f.vx *= damping;
        f.vy *= damping;

        // Wrap around screen edges
        if (f.y > height + 20) {
          f.y = -20;
          f.x = Math.random() * width;
          f.vx = 0;
          f.vy = 0;
        }
        if (f.x > width + 20) f.x = -20;
        if (f.x < -20) f.x = width + 20;

        ctx.save();
        ctx.globalAlpha = f.opacity;
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation);
        ctx.drawImage(f.sprite, -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener("resize", updateSize);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 9999,
      }}
    />
  );
}
