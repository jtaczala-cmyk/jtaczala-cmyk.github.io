/* Dark lava backdrop for Lavakule. Depth stays charcoal/burgundy; bright colour
   is limited to thin crest and crack accents so the track stays readable. */
export function createLand(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 2, H = 2, dpr = 1, clock = 0;
  const fog = new Float32Array([0.102, 0.027, 0.020]); // #1A0705

  function rng(n) { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }

  function resize() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(2, r.width || innerWidth);
    H = Math.max(2, r.height || innerHeight);
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(dist, lateral, dt) {
    if (Math.abs((canvas.getBoundingClientRect().width || 0) - W) > 1) resize();
    clock += dt || 0;
    const t = reduced ? 0 : clock;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1A0705');
    g.addColorStop(0.45, '#4A120A');
    g.addColorStop(1, '#1A0705');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 7; i++) {
      const y = H * (0.18 + i * 0.11) + Math.sin(t * 0.4 + i) * 6;
      ctx.strokeStyle = i % 2 ? '#4A120A' : '#1A0705';
      ctx.lineWidth = 18 + (i % 3) * 8;
      ctx.beginPath();
      for (let x = -20; x <= W + 20; x += 16) {
        const yy = y + Math.sin((x + dist * 8 + lateral * 10) * 0.012 + i) * 10;
        if (x === -20) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.38;
    ctx.strokeStyle = '#E84A1B';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) {
      const y0 = ((i * 97 + dist * 12) % (H + 40)) - 20;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 18) {
        const yy = y0 + Math.sin(x * 0.02 + t * 0.8 + i) * 7;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = '#FF9E2C';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < 14; i++) {
      const x = ((rng(i + 3) * W) + t * (8 + i) + dist * 3) % (W + 20) - 10;
      const y = (rng(i + 11) * H + Math.sin(t + i) * 8);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 7, y - 3); ctx.stroke();
    }
    ctx.restore();
  }

  resize();
  return { draw, resize, fog };
}
