import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

const PALETTES = [
  ['#ffe49c', '#ff9db8', '#ffffff'],
  ['#8be9fd', '#bd93f9', '#fff4d9'],
  ['#ff79c6', '#ffb86c', '#f1fa8c'],
  ['#a8ffdb', '#ffe49c', '#ff8eae'],
];

const FireworksCanvas = forwardRef(function FireworksCanvas(_, ref) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const snowRef = useRef([]);
  const dimsRef = useRef({ w: 0, h: 0 });

  const spawnBurst = (px, py, count = 72) => {
    const { w, h } = dimsRef.current;
    const x = typeof px === 'number' ? px : w * (0.18 + Math.random() * 0.64);
    const y = typeof py === 'number' ? py : h * (0.12 + Math.random() * 0.36);
    const colors = PALETTES[Math.floor(Math.random() * PALETTES.length)];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
      const speed = 1.2 + Math.random() * 3.4;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 52 + Math.random() * 34,
        maxLife: 86,
        size: Math.random() > 0.35 ? 2.5 : 3.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        spark: false,
      });
    }
  };

  const spawnHeartSparkles = (px, py) => {
    const colors = ['#ff8eae', '#ffe4a1', '#ffffff', '#ffb3c7'];
    for (let i = 0; i < 24; i++) {
      const angle = -Math.PI + Math.random() * Math.PI * 2;
      const speed = 1.1 + Math.random() * 2.8;
      particlesRef.current.push({
        x: px,
        y: py,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.1,
        life: 44 + Math.random() * 24,
        maxLife: 68,
        size: 3 + Math.random() * 1.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        spark: true,
      });
    }
  };

  useImperativeHandle(ref, () => ({
    burst: spawnBurst,
    sparkle: spawnHeartSparkles,
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      dimsRef.current = { w, h };
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const { w: initW, h: initH } = dimsRef.current;
    const snowCount = Math.min(110, Math.max(60, Math.floor((initW * initH) / 14000)));
    snowRef.current = Array.from({ length: snowCount }, () => ({
      x: Math.random() * initW,
      y: Math.random() * initH,
      r: 1.2 + Math.random() * 2.2,
      v: 0.35 + Math.random() * 0.95,
      sway: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.5,
    }));

    const introTimers = [0.18, 0.4, 0.62, 0.8].map((ratio, idx) =>
      window.setTimeout(() => {
        const { w, h } = dimsRef.current;
        spawnBurst(w * ratio, h * (idx % 2 === 0 ? 0.22 : 0.16), 68);
      }, 350 + idx * 520)
    );

    let rafId = 0;
    const tick = () => {
      const { w, h } = dimsRef.current;
      ctx.clearRect(0, 0, w, h);

      // Gentle falling snow
      const flakes = snowRef.current;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.v;
        f.sway += 0.015;
        f.x += Math.sin(f.sway) * 0.35;
        if (f.y > h + 6) {
          f.y = -6;
          f.x = Math.random() * w;
        }
        if (f.x < -6) f.x = w + 6;
        if (f.x > w + 6) f.x = -6;
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(f.x, f.y, f.r, f.r);
      }

      // Firework & sparkle particles
      const alive = [];
      const parts = particlesRef.current;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.life -= 1;
        if (p.life <= 0) continue;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.spark ? 0.032 : 0.028;
        p.vx *= 0.985;
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        alive.push(p);
      }
      particlesRef.current = alive;
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
      introTimers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return <canvas ref={canvasRef} className="fx-canvas" aria-hidden="true" />;
});

export default FireworksCanvas;
