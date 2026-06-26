// ===== COLOR PALETTE =====
const MORANDI = [
  '#f9e0b5', '#C3D4E0', '#c4efcd', '#fbb2b2',
  '#D4CBE0', '#C0DED4', '#E2C8D4', '#C8CFC0',
  '#E0D8C4', '#C0CCE0', '#D8C0D0', '#CAD8C4'
];

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ===== TEMPLATES =====
const TEMPLATES = {
  members: { label: '成员抽签', emoji: '👥', items: [] },
  truth: {
    label: '真心话大冒险', emoji: '💬',
    items: [
      '说出你喜欢的类型', '模仿在场一个人', '跳一段搞笑舞蹈',
      '唱一段歌曲', '做 10 个俯卧撑', '说出最近的囧事',
      '表演动物的叫声', '说出在场一个人的三个优点',
      '分享一个小秘密', '说一段绕口令', '背一首古诗', '摸鱼会做什么', '选在场一人去荒岛',
      '最近一次购物记录', '头像改成joy三天', '跟左边的人比心拍照', '给右边的人捏肩',
      '三种方言说口号', '找人合唱经典的歌', '说出你最喜欢的电影', '最近听的一首歌'
    ]
  },
  lucky: {
    label: '幸运抽奖', emoji: '🎁',
    items: [
      '🏆 一等奖', '🥈 二等奖', '🥉 三等奖',
      '🎁 神秘小礼物', '🔄 再抽一次', '💝 免单券',
      '😅 安慰奖', '✨ 幸运星'
    ]
  }
};

// Load custom templates from localStorage
const customTemplates = {};
try {
  const saved = localStorage.getItem('wheelCustomTemplates');
  if (saved) Object.assign(customTemplates, JSON.parse(saved));
} catch (e) {}

// ===== MESH BACKGROUND =====
class MeshBackground {
  constructor() {
    this.c = document.getElementById('bg-canvas');
    this.ctx = this.c.getContext('2d');
    this.mx = window.innerWidth / 2;
    this.my = window.innerHeight / 2;
    this.tx = this.mx; this.ty = this.my;
    this.t = 0;
    this.ripples = [];
    this.blobs = [
      { bx: 0.15, by: 0.22, c: [230, 200, 255], r: 0.44, ph: 0 },
      { bx: 0.82, by: 0.62, c: [190, 220, 255], r: 0.40, ph: 1.3 },
      { bx: 0.50, by: 0.88, c: [185, 245, 215], r: 0.36, ph: 2.5 },
      { bx: 0.22, by: 0.78, c: [255, 215, 215], r: 0.34, ph: 0.8 },
      { bx: 0.78, by: 0.12, c: [210, 200, 255], r: 0.30, ph: 2.0 },
    ];
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('mousemove', e => { this.tx = e.clientX; this.ty = e.clientY; });
    document.addEventListener('click', e => {
      this.ripples.push({ x: e.clientX, y: e.clientY, r: 0, alpha: 0.45, maxR: 180 });
    });
    this.resize();
    this.loop();
  }

  resize() { this.c.width = window.innerWidth; this.c.height = window.innerHeight; }

  loop() {
    this.t += 0.004;
    this.mx += (this.tx - this.mx) * 0.05;
    this.my += (this.ty - this.my) * 0.05;
    const { c, ctx, t } = this;
    const W = c.width, H = c.height;
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#faf8ff'); bg.addColorStop(0.5, '#f4f0fc'); bg.addColorStop(1, '#eef3ff');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    for (const b of this.blobs) {
      const bx = (b.bx + Math.sin(t * 0.28 + b.ph) * 0.11) * W;
      const by = (b.by + Math.cos(t * 0.20 + b.ph * 1.4) * 0.10) * H;
      const br = b.r * Math.min(W, H) * 0.72;
      const [r, g, bl] = b.c;
      const g1 = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      g1.addColorStop(0, `rgba(${r},${g},${bl},0.24)`);
      g1.addColorStop(0.5, `rgba(${r},${g},${bl},0.08)`);
      g1.addColorStop(1, `rgba(${r},${g},${bl},0)`);
      ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
    }
    const mr = 0.26 * Math.min(W, H);
    const mg = ctx.createRadialGradient(this.mx, this.my, 0, this.mx, this.my, mr);
    mg.addColorStop(0, 'rgba(205, 185, 255, 0.30)');
    mg.addColorStop(0.45, 'rgba(185, 205, 255, 0.12)');
    mg.addColorStop(1, 'rgba(205, 185, 255, 0)');
    ctx.fillStyle = mg; ctx.fillRect(0, 0, W, H);
    this.drawGrid(W, H);
    this.ripples = this.ripples.filter(rp => rp.alpha > 0);
    for (const rp of this.ripples) {
      rp.r += (rp.maxR - rp.r) * 0.06; rp.alpha -= 0.012;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(190, 170, 235, ${Math.max(0, rp.alpha)})`;
      ctx.lineWidth = 1.5; ctx.stroke();
    }
    requestAnimationFrame(() => this.loop());
  }

  drawGrid(W, H) {
    const { ctx, mx, my, t } = this;
    const spacing = 38;
    ctx.fillStyle = 'rgba(175, 162, 210, 0.22)';
    for (let x = spacing / 2; x < W; x += spacing) {
      for (let y = spacing / 2; y < H; y += spacing) {
        const dx = x - mx, dy = y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxD = 200;
        const wave = Math.sin(dist * 0.035 - t * 2.8) * Math.max(0, 1 - dist / maxD);
        const nx = dist > 0 ? x + (dx / dist) * wave * 5 : x;
        const ny = dist > 0 ? y + (dy / dist) * wave * 5 : y;
        const sz = 1.4 + Math.max(0, wave) * 1.2;
        ctx.beginPath(); ctx.arc(nx, ny, sz, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

// ===== WHEEL CLASS =====
class Wheel {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.items = [];
    this.weights = [];
    this.angle = 0;
    this.spinning = false;
    this.rafId = null;
    this.dragState = null;
    this.boundaryDragState = null;
    this.hoveredBoundary = null;
    this._initSize();
    this.draw();
    this._setupDrag();
  }

  _initSize() {
    const w = this.canvas.offsetWidth || 360;
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = w * dpr;
    this.canvas.height = w * dpr;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(dpr, dpr);
    this.sz = w; this.cx = w / 2; this.cy = w / 2; this.r = w / 2 - 6;
  }

  setItems(items, weights) {
    this.items = [...items];
    this.weights = (weights && weights.length === items.length)
      ? [...weights]
      : items.map(() => 1);
    this.angle = 0;
    this.dragState = null;
    this.boundaryDragState = null;
    this.hoveredBoundary = null;
    this.draw();
    updateCountBadge();
  }

  getTotalWeight() {
    return this.weights.reduce((a, b) => a + b, 0) || 1;
  }

  // Returns [{sa, ea, mid, frac}] — sector angles computed from weights
  getSectorAngles() {
    const n = this.items.length;
    if (!n) return [];
    const total = this.getTotalWeight();
    const base = this.angle - Math.PI / 2;
    let cum = 0;
    return this.items.map((_, i) => {
      const sf = cum / total;
      cum += this.weights[i];
      const ef = cum / total;
      const sa = base + sf * 2 * Math.PI;
      const ea = base + ef * 2 * Math.PI;
      return { sa, ea, mid: (sa + ea) / 2, frac: ef - sf };
    });
  }

  // Returns sector index at canvas point (px, py), or null
  getSectorAt(px, py) {
    const dx = px - this.cx, dy = py - this.cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < this.r * 0.15 || dist > this.r) return null;
    const n = this.items.length;
    if (!n) return null;
    const total = this.getTotalWeight();
    const rawAngle = Math.atan2(dy, dx);
    const base = this.angle - Math.PI / 2;
    const rel = ((rawAngle - base) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    const frac = rel / (2 * Math.PI);
    let cum = 0;
    for (let i = 0; i < n; i++) {
      cum += this.weights[i] / total;
      if (frac <= cum) return i;
    }
    return n - 1;
  }

  // Returns the boundary index between sector i and (i+1)%n, or null
  getBoundaryAt(px, py) {
    const n = this.items.length;
    if (n < 2) return null;
    const dx = px - this.cx, dy = py - this.cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < this.r * 0.12 || dist > this.r * 1.08) return null;
    const total = this.getTotalWeight();
    const rawAngle = Math.atan2(dy, dx);
    const base = this.angle - Math.PI / 2;
    const rel = ((rawAngle - base) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    const frac = rel / (2 * Math.PI);
    const THRESH = Math.max(0.018, 10 / (2 * Math.PI * this.r));
    let cum = 0;
    for (let i = 0; i < n; i++) {
      cum += this.weights[i] / total;
      const bf = cum >= 1 ? 0 : cum;
      let diff = Math.abs(frac - bf);
      if (diff > 0.5) diff = 1 - diff;
      if (diff < THRESH) return i;
    }
    return null;
  }

  getWinner() {
    const n = this.items.length;
    if (!n) return null;
    const total = this.getTotalWeight();
    const θ = ((-this.angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const frac = θ / (2 * Math.PI);
    let cum = 0;
    for (let i = 0; i < n; i++) {
      cum += this.weights[i] / total;
      if (frac < cum) return { item: this.items[i], index: i };
    }
    return { item: this.items[n - 1], index: n - 1 };
  }

  draw() {
    const { ctx, cx, cy, r, sz, items } = this;
    ctx.clearRect(0, 0, sz, sz);
    const n = items.length;
    if (n === 0) { this._drawEmpty(); return; }

    const angles = this.getSectorAngles();
    const skipIdx = this.dragState ? this.dragState.sectorIdx : -1;

    // Wheel shadow base
    ctx.save();
    ctx.shadowColor = 'rgba(130, 100, 175, 0.22)'; ctx.shadowBlur = 32;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.restore();

    // Segments
    for (let i = 0; i < n; i++) {
      if (i === skipIdx) continue;
      const { sa, ea, mid, frac } = angles[i];
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, sa, ea); ctx.closePath();
      ctx.fillStyle = MORANDI[i % MORANDI.length]; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 2.5; ctx.stroke();

      if (frac >= 0.04) {
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate(mid);
        const raw = items[i];
        const label = raw.length > 9 ? raw.slice(0, 8) + '…' : raw;
        const fs = n > 14 ? 9 : n > 10 ? 11 : n > 6 ? 13 : 15;
        ctx.font = `600 ${fs}px 'Plus Jakarta Sans', -apple-system, 'PingFang SC', sans-serif`;
        ctx.fillStyle = 'rgba(72, 62, 88, 0.88)';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(label, r * 0.63, 0);
        ctx.restore();
      }
    }

    // Boundary hover highlight
    if (this.hoveredBoundary !== null && !this.spinning && !this.dragState && !this.boundaryDragState) {
      const bAngle = angles[this.hoveredBoundary].ea;
      ctx.save();
      ctx.strokeStyle = 'rgba(150, 120, 210, 0.8)';
      ctx.lineWidth = 3.5; ctx.setLineDash([5, 4]); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.18 * Math.cos(bAngle), cy + r * 0.18 * Math.sin(bAngle));
      ctx.lineTo(cx + r * 1.0 * Math.cos(bAngle), cy + r * 1.0 * Math.sin(bAngle));
      ctx.stroke();
      ctx.restore();
    }

    // Active boundary drag indicator
    if (this.boundaryDragState) {
      const bAngle = angles[this.boundaryDragState.b]?.ea;
      if (bAngle !== undefined) {
        ctx.save();
        ctx.strokeStyle = 'rgba(120, 90, 190, 0.9)';
        ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + r * 0.18 * Math.cos(bAngle), cy + r * 0.18 * Math.sin(bAngle));
        ctx.lineTo(cx + r * Math.cos(bAngle), cy + r * Math.sin(bAngle));
        ctx.stroke();
        // Handle dot at edge
        ctx.beginPath(); ctx.arc(cx + r * Math.cos(bAngle), cy + r * Math.sin(bAngle), 5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(140, 100, 210, 0.9)'; ctx.fill();
        ctx.restore();
      }
    }

    // Outer ring
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 5; ctx.stroke();

    // Center hub
    ctx.save();
    ctx.shadowColor = 'rgba(140, 110, 185, 0.22)'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2);
    ctx.fillStyle = 'white'; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(200, 180, 230, 0.4)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.04, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(175, 155, 205, 0.5)'; ctx.fill();

    if (this.dragState) this._drawDragOverlay();
  }

  _drawOneSector(idx, centerX, centerY, alpha) {
    const { ctx, r, items } = this;
    const angles = this.getSectorAngles();
    if (!angles[idx]) return;
    const { sa, ea, mid } = angles[idx];

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = 'rgba(80, 60, 120, 0.3)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    ctx.beginPath(); ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, r, sa, ea); ctx.closePath();
    ctx.fillStyle = MORANDI[idx % MORANDI.length]; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.5; ctx.stroke();

    ctx.save();
    ctx.translate(centerX, centerY); ctx.rotate(mid);
    const raw = items[idx] || '';
    const label = raw.length > 9 ? raw.slice(0, 8) + '…' : raw;
    const n = items.length;
    const fs = n > 14 ? 9 : n > 10 ? 11 : n > 6 ? 13 : 15;
    ctx.font = `600 ${fs}px 'Plus Jakarta Sans', -apple-system, 'PingFang SC', sans-serif`;
    ctx.fillStyle = 'rgba(72, 62, 88, 0.9)';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, r * 0.63, 0);
    ctx.restore();
    ctx.restore();
  }

  _drawDragOverlay() {
    const ds = this.dragState;
    const { cx, cy, r, ctx } = this;
    const dist = Math.sqrt(ds.ox * ds.ox + ds.oy * ds.oy);
    const threshold = r * 0.65;
    const past = dist > threshold;

    if (ds.phase === 'dragging' || ds.phase === 'snapping') {
      if (dist > threshold * 0.45 && ds.phase === 'dragging') {
        const prog = Math.min(1, (dist - threshold * 0.45) / (threshold * 0.55));
        ctx.save();
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = past
          ? `rgba(240, 120, 140, ${0.55 * prog})`
          : `rgba(190, 155, 220, ${0.4 * prog})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      this._drawOneSector(ds.sectorIdx, cx + ds.ox, cy + ds.oy, past ? 0.65 : 0.94);
      if (past) {
        ctx.save();
        ctx.shadowColor = 'rgba(255, 80, 100, 0.5)'; ctx.shadowBlur = 30;
        ctx.beginPath(); ctx.arc(cx + ds.ox, cy + ds.oy, 6, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 120, 140, 0.2)'; ctx.fill();
        ctx.restore();
      }
    } else if (ds.phase === 'dissolving') {
      if (ds.sectorAlpha > 0) this._drawOneSector(ds.sectorIdx, cx + ds.ox, cy + ds.oy, ds.sectorAlpha);
      this._renderFragments(ds.fragments);
    }
  }

  _renderFragments(frags) {
    const ctx = this.ctx;
    for (const f of frags) {
      if (f.alpha <= 0) continue;
      ctx.save();
      ctx.globalAlpha = f.alpha;
      if (f.type === 'arc') {
        ctx.translate(f.cx + f.ox, f.cy + f.oy); ctx.rotate(f.rot);
        ctx.shadowColor = f.color; ctx.shadowBlur = 8;
        ctx.beginPath();
        if (f.r1 > 0) {
          ctx.arc(0, 0, f.r1, f.sa, f.ea);
          ctx.arc(0, 0, f.r2, f.ea, f.sa, true);
        } else {
          ctx.moveTo(0, 0); ctx.arc(0, 0, f.r2, f.sa, f.ea);
        }
        ctx.closePath(); ctx.fillStyle = f.color; ctx.fill();
      } else {
        ctx.translate(f.x, f.y); ctx.rotate(f.rot);
        ctx.shadowColor = f.color; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(0, 0, f.size, 0, Math.PI * 2);
        ctx.fillStyle = f.color; ctx.fill();
      }
      ctx.restore();
    }
  }

  _spawnFragments() {
    const ds = this.dragState;
    const angles = this.getSectorAngles();
    if (!angles[ds.sectorIdx]) return;
    const { sa, ea } = angles[ds.sectorIdx];
    const seg = ea - sa;
    const color = MORANDI[ds.sectorIdx % MORANDI.length];
    const baseCx = this.cx + ds.ox, baseCy = this.cy + ds.oy;
    ds.fragments = [];
    const aDivs = 4, rDivs = 3;
    const aStep = seg / aDivs, rStep = this.r / rDivs;
    for (let ai = 0; ai < aDivs; ai++) {
      for (let ri = 0; ri < rDivs; ri++) {
        const fSa = sa + ai * aStep, fEa = fSa + aStep;
        const fR1 = ri * rStep, fR2 = (ri + 1) * rStep;
        const midA = (fSa + fEa) / 2;
        const speed = 2.5 + Math.random() * 7;
        ds.fragments.push({
          type: 'arc', cx: baseCx, cy: baseCy,
          sa: fSa, ea: fEa, r1: fR1, r2: fR2, ox: 0, oy: 0,
          vx: Math.cos(midA) * speed + (Math.random() - 0.5) * 2.5,
          vy: Math.sin(midA) * speed + (Math.random() - 0.5) * 2.5 - 1.2,
          rot: 0, va: (Math.random() - 0.5) * 0.18, alpha: 1, color,
        });
      }
    }
    const midA = sa + seg / 2;
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2, spd = 5 + Math.random() * 10;
      const d = Math.random() * this.r;
      ds.fragments.push({
        type: 'dot',
        x: baseCx + Math.cos(midA) * d + (Math.random() - 0.5) * 20,
        y: baseCy + Math.sin(midA) * d + (Math.random() - 0.5) * 20,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 2.5,
        size: 2 + Math.random() * 5.5, rot: 0,
        rotSpeed: (Math.random() - 0.5) * 0.3,
        alpha: 1, color,
      });
    }
  }

  _setupDrag() {
    const canvas = this.canvas;

    // Hover: detect boundary first, then sector
    canvas.addEventListener('mousemove', e => {
      if (this.dragState || this.spinning || this.boundaryDragState) return;
      const b = this.getBoundaryAt(e.offsetX, e.offsetY);
      if (b !== null) {
        canvas.style.cursor = 'col-resize';
        if (this.hoveredBoundary !== b) { this.hoveredBoundary = b; this.draw(); }
      } else {
        if (this.hoveredBoundary !== null) { this.hoveredBoundary = null; this.draw(); }
        const s = this.getSectorAt(e.offsetX, e.offsetY);
        canvas.style.cursor = s !== null ? 'grab' : 'default';
      }
    });

    canvas.addEventListener('mouseleave', () => {
      if (!this.dragState && !this.boundaryDragState) {
        canvas.style.cursor = 'default';
        if (this.hoveredBoundary !== null) { this.hoveredBoundary = null; this.draw(); }
      }
    });

    // Mousedown: boundary drag takes priority over sector drag
    const startDrag = (clientX, clientY, px, py) => {
      if (this.spinning || !this.items.length) return;

      const b = this.getBoundaryAt(px, py);
      if (b !== null) {
        const dx = px - this.cx, dy = py - this.cy;
        this.boundaryDragState = {
          b,
          startAngle: Math.atan2(dy, dx),
          startWeightA: this.weights[b],
          startWeightB: this.weights[(b + 1) % this.items.length],
          totalWeight: this.getTotalWeight(),
        };
        canvas.style.cursor = 'col-resize';
        return;
      }

      const s = this.getSectorAt(px, py);
      if (s !== null) {
        this.dragState = {
          sectorIdx: s, ox: 0, oy: 0, vx: 0, vy: 0, tx: 0, ty: 0,
          startX: clientX, startY: clientY,
          phase: 'dragging', sectorAlpha: 1, fragments: [],
        };
        canvas.style.cursor = 'grabbing';
        this._dragLoop();
      }
    };

    canvas.addEventListener('mousedown', e => {
      if (e.button !== 0) return;
      e.preventDefault();
      startDrag(e.clientX, e.clientY, e.offsetX, e.offsetY);
    });
    canvas.addEventListener('touchstart', e => {
      const t = e.touches[0];
      const rect = canvas.getBoundingClientRect();
      startDrag(t.clientX, t.clientY, t.clientX - rect.left, t.clientY - rect.top);
    }, { passive: true });

    // Document move: handles both sector drag and boundary drag
    const onMove = (clientX, clientY) => {
      if (this.dragState && this.dragState.phase === 'dragging') {
        this.dragState.tx = clientX - this.dragState.startX;
        this.dragState.ty = clientY - this.dragState.startY;
      }
      if (this.boundaryDragState) {
        const rect = canvas.getBoundingClientRect();
        const dx = (clientX - rect.left) - this.cx;
        const dy = (clientY - rect.top) - this.cy;
        this._updateBoundaryDrag(Math.atan2(dy, dx));
      }
    };
    document.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
    document.addEventListener('touchmove', e => onMove(e.touches[0].clientX, e.touches[0].clientY));

    // Document up
    const onEnd = () => {
      if (this.dragState && this.dragState.phase === 'dragging') {
        const { ox, oy } = this.dragState;
        const dist = Math.sqrt(ox * ox + oy * oy);
        if (dist > this.r * 0.65) {
          this.dragState.phase = 'dissolving';
          this._spawnFragments();
        } else {
          this.dragState.phase = 'snapping';
        }
        canvas.style.cursor = '';
      }
      if (this.boundaryDragState) {
        this.boundaryDragState = null;
        canvas.style.cursor = '';
        // Final sync after drag ends
        if (this === wheels.single) renderWeightPanel();
      }
    };
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchend', onEnd);
  }

  _updateBoundaryDrag(currentAngle) {
    const bds = this.boundaryDragState;
    if (!bds) return;
    const { b, startAngle, startWeightA, startWeightB, totalWeight } = bds;
    const n = this.items.length;

    // Angle delta normalized to [-π, π] to handle wrap-around
    let delta = currentAngle - startAngle;
    if (delta > Math.PI) delta -= 2 * Math.PI;
    if (delta < -Math.PI) delta += 2 * Math.PI;

    const deltaWeight = (delta / (2 * Math.PI)) * totalWeight;
    const totalAB = startWeightA + startWeightB;
    const minW = Math.max(0.05, totalAB * 0.05);
    const newA = Math.max(minW, Math.min(totalAB - minW, startWeightA + deltaWeight));

    this.weights[b] = newA;
    this.weights[(b + 1) % n] = totalAB - newA;
    this.draw();
    if (this === wheels.single) updateWeightPanelValues();
  }

  _dragLoop() {
    if (!this.dragState) return;
    const ds = this.dragState;

    if (ds.phase === 'dragging') {
      const k = 0.17, d = 0.70;
      ds.vx = ds.vx * d + (ds.tx - ds.ox) * k;
      ds.vy = ds.vy * d + (ds.ty - ds.oy) * k;
      ds.ox += ds.vx; ds.oy += ds.vy;
      this.draw();
      requestAnimationFrame(() => this._dragLoop());

    } else if (ds.phase === 'snapping') {
      const k = 0.24, d = 0.62;
      ds.vx = ds.vx * d - ds.ox * k;
      ds.vy = ds.vy * d - ds.oy * k;
      ds.ox += ds.vx; ds.oy += ds.vy;
      this.draw();
      if (Math.abs(ds.ox) < 0.4 && Math.abs(ds.oy) < 0.4 && Math.abs(ds.vx) < 0.3) {
        this.dragState = null; this.draw();
      } else {
        requestAnimationFrame(() => this._dragLoop());
      }

    } else if (ds.phase === 'dissolving') {
      ds.sectorAlpha = Math.max(0, ds.sectorAlpha - 0.09);
      let allDone = true;
      for (const f of ds.fragments) {
        if (f.type === 'arc') {
          f.ox += f.vx; f.oy += f.vy;
          f.vy += 0.38; f.vx *= 0.97; f.vy *= 0.97;
          f.rot += f.va; f.alpha = Math.max(0, f.alpha - 0.021);
        } else {
          f.x += f.vx; f.y += f.vy;
          f.vy += 0.4; f.vx *= 0.96; f.vy *= 0.96;
          f.rot += f.rotSpeed; f.alpha = Math.max(0, f.alpha - 0.028);
        }
        if (f.alpha > 0) allDone = false;
      }
      this.draw();
      if (allDone && ds.sectorAlpha <= 0) {
        this.items.splice(ds.sectorIdx, 1);
        this.weights.splice(ds.sectorIdx, 1);
        this.dragState = null; this.angle = 0;
        this.draw();
        updateCountBadge();
        syncInputFromWheel(this);
        if (this === wheels.single) renderWeightPanel();
      } else {
        requestAnimationFrame(() => this._dragLoop());
      }
    }
  }

  _drawEmpty() {
    const { ctx, cx, cy, r } = this;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, '#faf8ff'); g.addColorStop(1, '#eee8f8');
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(200, 185, 225, 0.3)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = `14px 'Plus Jakarta Sans', -apple-system, 'PingFang SC', sans-serif`;
    ctx.fillStyle = '#c4b4d8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('输入选项 · 点击生成转盘', cx, cy);
  }

  spin(onComplete, forceDuration) {
    if (this.spinning || !this.items.length) return;
    const delta = (6 + Math.random() * 6) * Math.PI * 2 + Math.random() * Math.PI * 2;
    const duration = forceDuration || (3500 + Math.random() * 1500);
    const start = this.angle, t0 = performance.now();
    this.spinning = true;
    const tick = now => {
      const p = Math.min((now - t0) / duration, 1);
      this.angle = start + delta * (1 - Math.pow(1 - p, 4));
      this.draw();
      if (p < 1) { this.rafId = requestAnimationFrame(tick); }
      else {
        this.angle = start + delta; this.draw();
        this.spinning = false;
        if (onComplete) onComplete(this.getWinner());
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  resize() { this._initSize(); this.draw(); }
}

// ===== APP STATE =====
let currentMode = 'single';
let currentTemplate = 'members';
let removeWinnerEnabled = false;
const wheels = {};

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  new MeshBackground();
  wheels.single = new Wheel('canvas-single');
  wheels.left   = new Wheel('canvas-left');
  wheels.right  = new Wheel('canvas-right');

  const rightItems = TEMPLATES.truth.items;
  wheels.right.setItems(rightItems);
  document.getElementById('input-right').value = rightItems.join('\n');

  renderTemplateBtns();
  renderHistoryPanel();
  bindEvents();
  window.addEventListener('resize', () => Object.values(wheels).forEach(w => w.resize()));
});

// ===== EVENTS =====
function bindEvents() {
  ['chk-remove', 'chk-remove-dual'].forEach(id => {
    document.getElementById(id).addEventListener('change', e => {
      removeWinnerEnabled = e.target.checked;
      document.getElementById('chk-remove').checked = removeWinnerEnabled;
      document.getElementById('chk-remove-dual').checked = removeWinnerEnabled;
    });
  });

  setupDrop('drop-single', items => { document.getElementById('input-single').value = items.join('\n'); generateSingle(); });
  setupDrop('drop-left',   items => { document.getElementById('input-left').value   = items.join('\n'); generateDual('left'); });
  setupDrop('drop-right',  items => { document.getElementById('input-right').value  = items.join('\n'); generateDual('right'); });

  document.getElementById('modal').addEventListener('click', e => {
    if (e.target === document.getElementById('modal')) closeModal();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeModal();
      closeCreateModal();
    }
    if ((e.key === ' ' || e.key === 'Enter') && !document.getElementById('modal').classList.contains('flex')) {
      if (!document.getElementById('create-modal').classList.contains('flex')) {
        currentMode === 'single' ? spinSingle() : spinDual();
      }
    }
  });
}

// ===== MODE SWITCH =====
function setMode(mode) {
  if (currentMode === mode) return;
  const prev = currentMode;
  currentMode = mode;
  const prevEl = document.getElementById(`${prev}-mode`);
  const nextEl = document.getElementById(`${mode}-mode`);

  prevEl.classList.add('mode-exit');
  setTimeout(() => {
    prevEl.classList.add('hidden'); prevEl.classList.remove('mode-exit', 'flex');
    nextEl.classList.remove('hidden'); nextEl.classList.add('flex', 'mode-enter');
    setTimeout(() => nextEl.classList.remove('mode-enter'), 500);
    if (mode === 'dual') setTimeout(() => { wheels.left.resize(); wheels.right.resize(); }, 60);
    else setTimeout(() => { wheels.single.resize(); renderWeightPanel(); }, 60);
  }, 260);

  document.getElementById('btn-single').classList.toggle('active', mode === 'single');
  document.getElementById('btn-dual').classList.toggle('active', mode === 'dual');

  if (mode !== 'single') {
    document.getElementById('weight-panel').classList.add('hidden');
  }
}

// ===== TEMPLATE BUTTONS =====
function renderTemplateBtns() {
  const container = document.getElementById('template-btn-container');
  const icons = { members: '👥', truth: '💬', lucky: '🎁' };
  const parts = [];

  // Built-in templates
  for (const [key, tpl] of Object.entries(TEMPLATES)) {
    const active = currentTemplate === key ? ' active' : '';
    parts.push(`<button class="template-btn${active}" data-template="${key}" onclick="switchTemplate('${key}')">${icons[key]} ${esc(tpl.label)}</button>`);
  }

  // Custom templates
  for (const [key, tpl] of Object.entries(customTemplates)) {
    const active = currentTemplate === key ? ' active' : '';
    parts.push(`<button class="template-btn template-custom${active}" data-template="${key}" onclick="switchTemplate('${key}')">
      ✨ ${esc(tpl.label)}<span class="tpl-del" onclick="event.stopPropagation();deleteCustomTemplate('${key}')">✕</span>
    </button>`);
  }

  // Add new button
  parts.push(`<button class="template-btn template-add-btn" onclick="openCreateModal()">＋ 新建</button>`);
  container.innerHTML = parts.join('');
}

function switchTemplate(key) {
  currentTemplate = key;
  renderTemplateBtns();
  loadTemplate(key);
}

function loadTemplate(key) {
  const tpl = TEMPLATES[key] || customTemplates[key];
  if (!tpl) return;
  document.getElementById('input-single').value = tpl.items.join('\n');
  wheels.single.setItems(tpl.items, tpl.weights);
  renderWeightPanel();
}

function deleteCustomTemplate(key) {
  delete customTemplates[key];
  try { localStorage.setItem('wheelCustomTemplates', JSON.stringify(customTemplates)); } catch (e) {}
  if (currentTemplate === key) {
    currentTemplate = 'members';
    loadTemplate('members');
  }
  renderTemplateBtns();
}

// ===== PARSE & GENERATE =====
function parseItems(text) {
  return text.split(/[\n,，\r]+/).map(s => s.trim()).filter(Boolean);
}

function generateSingle() {
  const items = parseItems(document.getElementById('input-single').value);
  wheels.single.setItems(items);
  if (!items.length) flash('input-single');
  else renderWeightPanel();
}

function generateDual(side) {
  const items = parseItems(document.getElementById(`input-${side}`).value);
  wheels[side].setItems(items);
  if (!items.length) flash(`input-${side}`);
}

function flash(id) {
  const el = document.getElementById(id);
  el.style.outline = '1.5px solid #f0a0b0';
  setTimeout(() => el.style.outline = '', 1000);
}

function updateCountBadge() {
  const n = wheels.single ? wheels.single.items.length : 0;
  const badge = document.getElementById('single-count');
  document.getElementById('single-count-num').textContent = n;
  badge.classList.toggle('hidden', n === 0);
}

function syncInputFromWheel(wheel) {
  if (wheel === wheels.single) {
    document.getElementById('input-single').value = wheel.items.join('\n');
    updateCountBadge();
  } else if (wheel === wheels.left) {
    document.getElementById('input-left').value = wheel.items.join('\n');
  } else if (wheel === wheels.right) {
    document.getElementById('input-right').value = wheel.items.join('\n');
  }
}

// ===== WEIGHT PANEL =====
function renderWeightPanel() {
  const wheel = wheels.single;
  const panel = document.getElementById('weight-panel');
  if (!panel) return;
  if (!wheel || !wheel.items.length || currentMode !== 'single') {
    panel.classList.add('hidden'); return;
  }
  panel.classList.remove('hidden');
  const total = wheel.getTotalWeight();
  const rows = wheel.items.map((item, i) => {
    const w = wheel.weights[i] || 1;
    const p = total > 0 ? w / total * 100 : 0;
    const color = MORANDI[i % MORANDI.length];
    const label = item.length > 14 ? item.slice(0, 13) + '…' : item;
    return `<div class="weight-row">
      <span class="weight-dot" style="background:${color};border-color:${color}88"></span>
      <span class="weight-label" title="${esc(item)}">${esc(label)}</span>
      <div class="weight-bar-track">
        <div class="weight-bar-fill" style="width:${p.toFixed(1)}%;background:${color}"></div>
      </div>
      <input type="number" class="weight-input" value="${w.toFixed(2)}" min="0.05" step="0.1"
        onchange="updateWeight(${i}, this.value)">
      <span class="weight-pct">${p.toFixed(1)}%</span>
    </div>`;
  }).join('');
  const rowsEl = document.getElementById('weight-rows');
  rowsEl.innerHTML = rows;
  rowsEl.classList.toggle('hidden', weightPanelCollapsed);
}

let weightPanelCollapsed = false;

function toggleWeightPanel() {
  weightPanelCollapsed = !weightPanelCollapsed;
  const rows = document.getElementById('weight-rows');
  const chevron = document.getElementById('weight-chevron');
  const hint = document.getElementById('weight-hint-text');
  if (rows) rows.classList.toggle('hidden', weightPanelCollapsed);
  if (chevron) chevron.textContent = weightPanelCollapsed ? '▸' : '▾';
  if (hint) hint.classList.toggle('hidden', weightPanelCollapsed);
}

// Update only values (no DOM rebuild) — used during boundary drag for smooth sync
function updateWeightPanelValues() {
  const wheel = wheels.single;
  if (!wheel || !wheel.items.length) return;
  const total = wheel.getTotalWeight();
  document.querySelectorAll('.weight-row').forEach((row, i) => {
    if (i >= wheel.weights.length) return;
    const w = wheel.weights[i];
    const p = total > 0 ? w / total * 100 : 0;
    const bar = row.querySelector('.weight-bar-fill');
    const pct = row.querySelector('.weight-pct');
    const inp = row.querySelector('.weight-input');
    if (bar) bar.style.width = p.toFixed(1) + '%';
    if (pct) pct.textContent = p.toFixed(1) + '%';
    if (inp && document.activeElement !== inp) inp.value = w.toFixed(2);
  });
}

function updateWeight(idx, value) {
  const v = parseFloat(value);
  if (isNaN(v) || v < 0.05) return;
  if (wheels.single && idx < wheels.single.weights.length) {
    wheels.single.weights[idx] = Math.max(0.05, v);
    wheels.single.draw();
    updateWeightPanelValues();
  }
}

function equalizeWeights() {
  if (!wheels.single || !wheels.single.items.length) return;
  wheels.single.weights = wheels.single.items.map(() => 1);
  wheels.single.draw();
  renderWeightPanel();
}

// ===== CREATE CUSTOM WHEEL MODAL =====
let _createItems = [];

function openCreateModal() {
  _createItems = ['', '', ''];
  _renderCreateItems();
  document.getElementById('create-tpl-name').value = '';
  const modal = document.getElementById('create-modal');
  const card = document.getElementById('create-modal-card');
  modal.classList.remove('hidden'); modal.classList.add('flex');
  void card.offsetWidth;
  card.classList.add('modal-card-enter');
  setTimeout(() => document.getElementById('create-tpl-name').focus(), 120);
}

function closeCreateModal() {
  const modal = document.getElementById('create-modal');
  const card = document.getElementById('create-modal-card');
  card.classList.remove('modal-card-enter'); card.classList.add('modal-card-exit');
  setTimeout(() => {
    modal.classList.add('hidden'); modal.classList.remove('flex');
    card.classList.remove('modal-card-exit');
  }, 240);
}

function addCreateItem() {
  // Read current DOM values before re-rendering
  _syncCreateItemsFromDOM();
  _createItems.push('');
  _renderCreateItems();
  const inputs = document.querySelectorAll('#create-items-list .create-item-input');
  if (inputs.length) inputs[inputs.length - 1].focus();
}

function removeCreateItem(idx) {
  _syncCreateItemsFromDOM();
  _createItems.splice(idx, 1);
  if (!_createItems.length) _createItems.push('');
  _renderCreateItems();
}

function _syncCreateItemsFromDOM() {
  const inputs = document.querySelectorAll('#create-items-list .create-item-input');
  _createItems = [...inputs].map(el => el.value);
}

function _renderCreateItems() {
  const html = _createItems.map((val, i) => `
    <div class="create-item-row">
      <input type="text" class="create-item-input" placeholder="选项 ${i + 1}" value="${esc(val)}">
      <button class="create-item-del" onclick="removeCreateItem(${i})">✕</button>
    </div>`).join('');
  document.getElementById('create-items-list').innerHTML = html;
}

function createCustomWheel() {
  const name = document.getElementById('create-tpl-name').value.trim();
  _syncCreateItemsFromDOM();
  const items = _createItems.map(s => s.trim()).filter(Boolean);

  if (!name) {
    const inp = document.getElementById('create-tpl-name');
    inp.style.outline = '1.5px solid #f0a0b0';
    setTimeout(() => inp.style.outline = '', 1000);
    inp.focus(); return;
  }
  if (!items.length) {
    const list = document.getElementById('create-items-list');
    list.style.outline = '1.5px solid #f0a0b0';
    setTimeout(() => list.style.outline = '', 1000); return;
  }

  const key = 'custom_' + Date.now();
  customTemplates[key] = { label: name, emoji: '✨', items };
  try { localStorage.setItem('wheelCustomTemplates', JSON.stringify(customTemplates)); } catch (e) {}

  closeCreateModal();
  setTimeout(() => {
    currentTemplate = key;
    renderTemplateBtns();
    loadTemplate(key);
  }, 260);
}

// ===== SPIN SINGLE =====
function spinSingle() {
  if (!wheels.single || wheels.single.spinning || wheels.single.dragState || wheels.single.boundaryDragState) return;
  if (!wheels.single.items.length) { flash('input-single'); return; }

  const btn = document.getElementById('btn-spin-single');
  btn.querySelector('.spin-btn-inner').textContent = '旋转中…';
  btn.disabled = true;

  wheels.single.spin(winner => {
    btn.querySelector('.spin-btn-inner').textContent = '开始旋转';
    btn.disabled = false;
    if (!winner) return;
    triggerConfetti();
    saveHistory({
      ts: Date.now(),
      time: new Date().toLocaleString('zh-CN', { hour12: false }),
      mode: 'single',
      winner: winner.item,
      task: null,
    });

    const total = wheels.single.items.length;
    if (removeWinnerEnabled) {
      wheels.single.items.splice(winner.index, 1);
      wheels.single.weights.splice(winner.index, 1);
    }

    showModal({
      emoji: '🎉', title: '恭喜获奖',
      winner: winner.item,
      subtitle: `从 ${total} 个选项中脱颖而出`,
      afterClose: () => {
        if (removeWinnerEnabled) {
          wheels.single.draw();
          document.getElementById('input-single').value = wheels.single.items.join('\n');
          updateCountBadge();
          renderWeightPanel();
        }
      }
    });
  });
}

// ===== SPIN DUAL =====
function spinDual() {
  if (!wheels.left || !wheels.right) return;
  if (wheels.left.spinning || wheels.right.spinning) return;
  if (!wheels.left.items.length)  { flash('input-left');  return; }
  if (!wheels.right.items.length) { flash('input-right'); return; }

  const btn = document.getElementById('btn-spin-dual');
  btn.querySelector('.spin-btn-inner').textContent = '旋转中…';
  btn.disabled = true;

  let leftWinner = null;
  const leftDur  = 3000 + Math.random() * 1000;
  const rightDur = leftDur + 1500;

  wheels.left.spin(w => {
    leftWinner = w;
    const hint = document.getElementById('left-winner-hint');
    if (hint) { hint.textContent = `✓ ${w.item}`; hint.classList.remove('hidden'); }
    document.getElementById('panel-left').classList.add('revealed');
  }, leftDur);

  wheels.right.spin(w => {
    document.getElementById('panel-right').classList.add('revealed');
    btn.querySelector('.spin-btn-inner').textContent = '同时旋转';
    btn.disabled = false;
    triggerConfetti();
    saveHistory({
      ts: Date.now(),
      time: new Date().toLocaleString('zh-CN', { hour12: false }),
      mode: 'dual',
      winner: leftWinner ? leftWinner.item : '—',
      task: w.item,
    });

    const lt = wheels.left.items.length, rt = wheels.right.items.length;
    if (removeWinnerEnabled && leftWinner) {
      wheels.left.items.splice(leftWinner.index, 1);
      wheels.left.weights.splice(leftWinner.index, 1);
    }
    if (removeWinnerEnabled) {
      wheels.right.items.splice(w.index, 1);
      wheels.right.weights.splice(w.index, 1);
    }

    showModal({
      emoji: '✨', title: '命运已定',
      winner: leftWinner ? leftWinner.item : '—',
      subtitle: `将要 → ${w.item}`,
      afterClose: () => {
        document.getElementById('panel-left').classList.remove('revealed');
        document.getElementById('panel-right').classList.remove('revealed');
        const hint = document.getElementById('left-winner-hint');
        if (hint) hint.classList.add('hidden');
        if (removeWinnerEnabled) {
          wheels.left.draw(); wheels.right.draw();
          document.getElementById('input-left').value  = wheels.left.items.join('\n');
          document.getElementById('input-right').value = wheels.right.items.join('\n');
        }
      }
    });
  }, rightDur);
}

// ===== MODAL =====
function showModal({ emoji, title, winner, subtitle, afterClose }) {
  const modal = document.getElementById('modal');
  const card  = document.getElementById('modal-card');
  document.getElementById('modal-emoji').textContent    = emoji;
  document.getElementById('modal-title').textContent    = title;
  document.getElementById('modal-winner').textContent   = winner;
  document.getElementById('modal-subtitle').textContent = subtitle;
  modal._afterClose = afterClose;
  modal.classList.remove('hidden'); modal.classList.add('flex');
  card.classList.remove('modal-card-exit');
  void card.offsetWidth;
  card.classList.add('modal-card-enter');
}

function closeModal() {
  const modal = document.getElementById('modal');
  const card  = document.getElementById('modal-card');
  card.classList.remove('modal-card-enter'); card.classList.add('modal-card-exit');
  setTimeout(() => {
    modal.classList.add('hidden'); modal.classList.remove('flex');
    card.classList.remove('modal-card-exit');
    if (modal._afterClose) { modal._afterClose(); modal._afterClose = null; }
  }, 240);
}

// ===== HISTORY =====
const HISTORY_KEY = 'wheelHistory';

function _loadHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { return []; }
}

function saveHistory(entry) {
  const hist = _loadHistory();
  hist.unshift(entry);
  if (hist.length > 100) hist.length = 100;
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(hist)); } catch (e) {}
  renderHistoryPanel();
}

function clearHistory() {
  try { localStorage.removeItem(HISTORY_KEY); } catch (e) {}
  renderHistoryPanel();
}

function toggleHistory() {
  const body = document.getElementById('history-body');
  const chevron = document.getElementById('history-chevron');
  if (!body) return;
  const opening = body.classList.contains('hidden');
  body.classList.toggle('hidden', !opening);
  if (chevron) chevron.textContent = opening ? '▴' : '▾';
  if (opening) renderHistoryPanel();
}

function renderHistoryPanel() {
  const hist = _loadHistory();
  const countEl = document.getElementById('history-count');
  if (countEl) countEl.textContent = hist.length;

  const body = document.getElementById('history-body');
  if (!body || body.classList.contains('hidden')) return;

  const list = document.getElementById('history-list');
  if (!list) return;

  if (!hist.length) {
    list.innerHTML = '<p class="history-empty">暂无历史记录</p>';
    return;
  }

  list.innerHTML = hist.map((e, i) => {
    const modeIcon = e.mode === 'dual' ? '⚡' : '🎯';
    const result = e.mode === 'dual'
      ? `${esc(e.winner)} <span class="history-arrow">→</span> ${esc(e.task || '')}`
      : esc(e.winner);
    return `<div class="history-row">
      <span class="history-index">${i + 1}</span>
      <span class="history-mode">${modeIcon}</span>
      <span class="history-result">${result}</span>
      <span class="history-time">${esc(e.time)}</span>
    </div>`;
  }).join('');
}

// ===== CONFETTI =====
function triggerConfetti() {
  const colors = ['#f9e0b5', '#C3D4E0', '#c4efcd', '#fbb2b2', '#D4CBE0', '#ffe066'];
  const end = Date.now() + 2600;
  (function frame() {
    confetti({ particleCount: 5, angle: 58,  spread: 65, origin: { x: 0,   y: 0.7 }, colors, gravity: 0.9 });
    confetti({ particleCount: 5, angle: 122, spread: 65, origin: { x: 1,   y: 0.7 }, colors, gravity: 0.9 });
    confetti({ particleCount: 3, angle: 90,  spread: 44, origin: { x: 0.5, y: 0.5 }, colors, gravity: 0.8 });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

// ===== FILE DROP =====
function setupDrop(zoneId, onItems) {
  const zone = document.getElementById(zoneId);
  if (!zone) return;
  const overlayId = 'drop-overlay-' + zoneId.replace('drop-', '');
  const overlay = document.getElementById(overlayId);
  zone.addEventListener('dragenter', e => { e.preventDefault(); zone.classList.add('drag-over'); overlay?.classList.add('active'); });
  zone.addEventListener('dragover',  e => { e.preventDefault(); zone.classList.add('drag-over'); overlay?.classList.add('active'); });
  zone.addEventListener('dragleave', e => {
    if (!zone.contains(e.relatedTarget)) { zone.classList.remove('drag-over'); overlay?.classList.remove('active'); }
  });
  zone.addEventListener('drop', e => {
    e.preventDefault(); zone.classList.remove('drag-over'); overlay?.classList.remove('active');
    const file = e.dataTransfer.files[0];
    if (file) importFile(file, onItems);
  });
}

function importFile(file, cb) {
  const name = file.name.toLowerCase();
  if (name.endsWith('.txt') || name.endsWith('.csv')) {
    const r = new FileReader();
    r.onload = e => cb(parseItems(e.target.result));
    r.readAsText(file, 'UTF-8');
  } else if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
    const r = new FileReader();
    r.onload = e => {
      try {
        const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        cb(XLSX.utils.sheet_to_json(ws, { header: 1 }).flat().filter(Boolean).map(String).map(s => s.trim()).filter(Boolean));
      } catch { alert('文件解析失败'); }
    };
    r.readAsArrayBuffer(file);
  } else {
    alert('请拖入 .txt、.csv 或 .xlsx 文件');
  }
}
