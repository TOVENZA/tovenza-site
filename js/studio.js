// P0+P1 Performance-Hardened Unified Engine (Single RAF Loop, Offscreen Star Sprite, Crisp High-Contrast Chapters)
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
const pageType = document.body.dataset.page || "home";
const rootStyle = document.documentElement.style;

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const mixRgb = (c1, c2, t) => `rgb(${(lerp(c1[0], c2[0], t)) | 0}, ${(lerp(c1[1], c2[1], t)) | 0}, ${(lerp(c1[2], c2[2], t)) | 0})`;
const mixRgba = (c1, c2, t, a1, a2) => `rgba(${(lerp(c1[0], c2[0], t)) | 0}, ${(lerp(c1[1], c2[1], t)) | 0}, ${(lerp(c1[2], c2[2], t)) | 0}, ${lerp(a1, a2, t).toFixed(3)})`;

// Decisive High-Contrast Chapters — NO washed-out muddy middle grey!
const chapterStops = {
  home: [
    [0.0,  [5, 7, 13],      0.0],   // Hero: Midnight Obsidian
    [0.36, [10, 18, 36],    0.0],   // Four Foundations: Royal Sapphire
    [0.72, [12, 22, 46],    0.0],   // Three Horizons: Deep Indigo Velvet (crisp contrast for instruments!)
    [0.86, [24, 38, 66],    0.15],  // Rapid transition gate
    [1.0,  [240, 244, 249], 1.0]    // Closure: Pure Sunlit Alabaster
  ],
  foundations: [
    [0.0,  [5, 7, 13],      0.0],   // Hero: Midnight Obsidian
    [0.24, [13, 19, 32],    0.0],   // I Roots: Smoked Graphite
    [0.48, [12, 26, 52],    0.0],   // II Bearings: Deep Sapphire
    [0.74, [18, 32, 58],    0.0],   // III Becoming: Indigo Velvet
    [0.88, [238, 243, 249], 1.0],   // IV Legacy & Closure: Sunlit Alabaster
    [1.0,  [244, 247, 251], 1.0]
  ],
  login: [[0.0, [5, 7, 13], 0.0], [1.0, [13, 22, 40], 0.0]],
  info:  [[0.0, [5, 7, 13], 0.0], [1.0, [13, 22, 40], 0.0]]
};

let lastPaletteP = -1;
function applyChapterPalette(p) {
  if (Math.abs(p - lastPaletteP) < 0.006) return; // Avoid style thrash
  lastPaletteP = p;
  const stops = chapterStops[pageType] || chapterStops.home;
  let s0 = stops[0], s1 = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (p >= stops[i][0] && p <= stops[i + 1][0]) { s0 = stops[i]; s1 = stops[i + 1]; break; }
  }
  const t = clamp01((p - s0[0]) / Math.max(0.0001, s1[0] - s0[0]));
  const bg = [lerp(s0[1][0], s1[1][0], t), lerp(s0[1][1], s1[1][1], t), lerp(s0[1][2], s1[1][2], t)];
  const light = clamp01(lerp(s0[2], s1[2], t));
  // Steep S-curve ink flip so contrast NEVER lingers in washed-out grey!
  const inkT = clamp01((light - 0.42) / 0.18);

  rootStyle.setProperty("--bg-base", `rgb(${bg[0] | 0}, ${bg[1] | 0}, ${bg[2] | 0})`);
  rootStyle.setProperty("--topbar-fade", mixRgba([5, 7, 13], [244, 247, 251], inkT, 0.86, 0.90));
  rootStyle.setProperty("--topbar-solid", mixRgba([5, 7, 13], [244, 247, 251], inkT, 0.78, 0.84));
  rootStyle.setProperty("--ink", mixRgb([245, 247, 252], [15, 23, 38], inkT));
  rootStyle.setProperty("--ink-soft", mixRgba([226, 235, 248], [30, 44, 68], inkT, 0.86, 0.94));
  rootStyle.setProperty("--ink-muted", mixRgba([186, 206, 232], [60, 78, 108], inkT, 0.80, 0.94));
  rootStyle.setProperty("--em-color", mixRgb([214, 233, 255], [26, 48, 86], inkT));
  rootStyle.setProperty("--roman-color", mixRgb([166, 207, 251], [30, 58, 106], inkT));
  rootStyle.setProperty("--hairline", mixRgba([214, 232, 255], [24, 42, 70], inkT, 0.18, 0.22));
  rootStyle.setProperty("--glass-bg", mixRgba([13, 20, 36], [255, 255, 255], inkT, 0.78, 0.88));
  rootStyle.setProperty("--glass-bg-strong", mixRgba([18, 28, 48], [255, 255, 255], inkT, 0.90, 0.96));
  rootStyle.setProperty("--glass-border", mixRgba([210, 230, 255], [28, 52, 90], inkT, 0.26, 0.20));
  rootStyle.setProperty("--control-bg", mixRgba([13, 20, 36], [255, 255, 255], inkT, 0.84, 0.92));
  rootStyle.setProperty("--control-border", mixRgba([210, 230, 255], [28, 52, 90], inkT, 0.30, 0.24));
  rootStyle.setProperty("--control-shadow", inkT > 0.5 ? "0 10px 26px rgba(15, 23, 42, 0.12)" : "0 10px 26px rgba(0, 0, 0, 0.34)");
  rootStyle.setProperty("--deck-dot-bg", mixRgba([190, 214, 244], [28, 52, 90], inkT, 0.28, 0.24));
  rootStyle.setProperty("--card-mini-bg", mixRgba([255, 255, 255], [240, 245, 252], inkT, 0.06, 0.88));
  rootStyle.setProperty("--card-mini-border", mixRgba([214, 232, 255], [28, 52, 90], inkT, 0.18, 0.16));
  rootStyle.setProperty("--icon-filter", inkT > 0.5 ? "none" : "invert(1) brightness(1.06)");

  const flyMorph = clamp01((light - 0.35) / 0.35);
  rootStyle.setProperty("--dark-fly-op", (1 - flyMorph).toFixed(2));
  rootStyle.setProperty("--light-fly-op", flyMorph.toFixed(2));

  window.__tovenzaShaderState = window.__tovenzaShaderState || { light: 0, scroll: 0 };
  window.__tovenzaShaderState.light = light;
  window.__tovenzaShaderState.scroll = p;
}
applyChapterPalette(0);

// Pre-rendered offscreen crystal star sprite (eliminates 80+ createRadialGradient calls/frame!)
function createStarSprite() {
  const s = 48;
  const c = document.createElement("canvas");
  c.width = s; c.height = s;
  const g = c.getContext("2d");
  const mid = s / 2;
  const halo = g.createRadialGradient(mid, mid, 0, mid, mid, mid);
  halo.addColorStop(0, "rgba(255,255,255,1)");
  halo.addColorStop(0.25, "rgba(200,234,255,0.75)");
  halo.addColorStop(0.6, "rgba(120,180,245,0.22)");
  halo.addColorStop(1, "rgba(120,180,245,0)");
  g.fillStyle = halo;
  g.beginPath(); g.arc(mid, mid, mid, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#fff";
  g.beginPath();
  g.moveTo(mid, 4); g.quadraticCurveTo(mid + 2, mid - 2, s - 4, mid);
  g.quadraticCurveTo(mid + 2, mid + 2, mid, s - 4);
  g.quadraticCurveTo(mid - 2, mid + 2, 4, mid);
  g.quadraticCurveTo(mid - 2, mid - 2, mid, 4);
  g.fill();
  return c;
}
const starSprite = createStarSprite();

// Shared state
let vw = window.innerWidth, vh = window.innerHeight;
let mx = vw / 2, my = vh / 2, rx = mx, ry = my;
let pointerX = 0, pointerY = 0;
let scrollProgress = 0, scrollVelocity = 0;
let lastScrollY = window.scrollY, lastScrollTime = performance.now();

const dustCanvas = document.getElementById("dust-canvas");
const dustCtx = dustCanvas ? dustCanvas.getContext("2d") : null;
const curCanvas = document.getElementById("cursor-canvas");
const curCtx = curCanvas ? curCanvas.getContext("2d") : null;
const cursorDot = document.getElementById("cursorDot");
const cursorRing = document.getElementById("cursorRing");
const topbar = document.querySelector(".topbar");
const scrollBar = document.getElementById("scrollBar");
const chapterNum = document.getElementById("chapterNum");
const chapterName = document.getElementById("chapterName");
const mainFlap = document.getElementById("bflyMainFlap");
const accentFlaps = [
  { el: document.querySelector("#bflyFar1 .b-flap"), freq: 2.2, phase: 0.4, baseRot: -16, flip: -1 },
  { el: document.querySelector("#bflyFar2 .b-flap"), freq: 1.9, phase: 1.7, baseRot: -18, flip: 1 },
  { el: document.querySelector("#bflyFg1 .b-flap"), freq: 1.65, phase: 0.9, baseRot: 12, flip: 1 },
  { el: document.querySelector("#bflyFg2 .b-flap"), freq: 2.05, phase: 2.3, baseRot: -8, flip: -1 },
  { el: document.querySelector("#bflyFg3 .b-flap"), freq: 1.75, phase: 3.1, baseRot: 14, flip: -1 }
];

const ambientStars = Array.from({ length: 42 }, (_, i) => {
  const t = Math.random();
  return {
    bx: t,
    by: 0.92 - t * 0.78 + (Math.random() - 0.5) * 0.45,
    size: i % 5 === 0 ? 22 : 10 + Math.random() * 8,
    depth: 0.3 + Math.random() * 0.8,
    phase: Math.random() * Math.PI * 2,
    speed: 0.0007 + Math.random() * 0.0012
  };
});
const cursorStars = [];

let scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
const sections = Array.from(document.querySelectorAll("section[data-chapter]"));
let sectionTops = sections.map((s) => s.offsetTop);
let cursorDirty = false;
let scrollDirty = true;

function measureLayout() {
  vw = window.innerWidth;
  vh = window.innerHeight;
  scrollMax = Math.max(1, document.documentElement.scrollHeight - vh);
  sectionTops = sections.map((s) => s.offsetTop);
}

function resizeCanvases() {
  measureLayout();
  const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
  for (const c of [dustCanvas, curCanvas]) {
    if (!c) continue;
    c.width = (vw * dpr) | 0;
    c.height = (vh * dpr) | 0;
    const g = c.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
}
resizeCanvases();
window.addEventListener("resize", resizeCanvases, { passive: true });
window.addEventListener("load", measureLayout, { once: true, passive: true });

if (finePointer && !reducedMotion) {
  let cursorActive = false;
  window.addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
    pointerX = (mx / Math.max(1, vw) - 0.5) * 2;
    pointerY = (my / Math.max(1, vh) - 0.5) * 2;
    if (!cursorActive) { cursorActive = true; document.body.classList.add("cursor-active"); }
    if (cursorDot) cursorDot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;

    if (cursorStars.length < 28 && Math.random() < 0.55) {
      cursorStars.push({
        x: mx + (Math.random() - 0.5) * 16,
        y: my + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 0.55,
        vy: -0.35 - Math.random() * 0.65,
        size: 13 + Math.random() * 12,
        life: 1
      });
      cursorDirty = true;
    }
  }, { passive: true });

  document.addEventListener("mouseleave", () => {
    cursorActive = false;
    document.body.classList.remove("cursor-active");
  });

  document.querySelectorAll("a, button, input, .floating-card, .deck-btn, .deck-dot").forEach((el) => {
    el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
    el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
  });

  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate3d(${((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.22).toFixed(1)}px, 0)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
}

// Cached chapter indicator & scroll batching (ZERO forced layout inside scroll event!)
let lastActiveChapter = -1;
function updateChapter(sy) {
  const mid = sy + vh * 0.42;
  let activeIdx = 0;
  for (let i = 0; i < sectionTops.length; i++) {
    if (sectionTops[i] <= mid) activeIdx = i;
  }
  if (activeIdx !== lastActiveChapter && sections[activeIdx] && chapterNum && chapterName) {
    lastActiveChapter = activeIdx;
    chapterNum.textContent = sections[activeIdx].dataset.chapter || "00";
    chapterName.textContent = sections[activeIdx].dataset.label || "TOVENZA";
  }
}

window.addEventListener("scroll", () => {
  const now = performance.now();
  const sy = window.scrollY;
  const dt = Math.max(16, now - lastScrollTime);
  const dy = Math.abs(sy - lastScrollY);
  scrollVelocity = Math.min(4.0, Math.max(scrollVelocity, (dy / dt) * 1.3));
  lastScrollY = sy;
  lastScrollTime = now;
  scrollDirty = true;
}, { passive: true });

function flushScroll() {
  const sy = window.scrollY;
  scrollProgress = clamp01(sy / scrollMax);
  if (scrollBar) scrollBar.style.transform = `scaleX(${scrollProgress})`;
  if (topbar) topbar.classList.toggle("is-scrolled", sy > 36);
  applyChapterPalette(scrollProgress);
  updateChapter(sy);
  scrollDirty = false;
}
flushScroll();

// =========================================================
// SINGLE UNIFIED REQUESTANIMATIONFRAME LOOP (Zero Layout Thrash!)
// =========================================================
let wingPhase = 0;
let lastFrameT = performance.now();
let rafId = 0;

function tick(now) {
  const dt = Math.min(0.05, (now - lastFrameT) / 1000);
  lastFrameT = now;

  if (scrollDirty) flushScroll();

  // 1. WebGL Liquid-Glass Shader tick
  if (typeof window.__tovenzaShaderTick === "function") window.__tovenzaShaderTick(now);

  // 2. Smooth custom cursor ring (pure GPU translate3d — zero layout recalc!)
  if (finePointer && cursorRing) {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    cursorRing.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%)`;
  }

  // 3. Ambient starfield (BEHIND cards — zero stars covering body copy!)
  if (dustCtx) {
    dustCtx.clearRect(0, 0, vw, vh);
    for (const p of ambientStars) {
      const px = p.bx * vw + Math.sin(now * p.speed + p.phase) * 14 + pointerX * -14 * p.depth;
      let py = (p.by * vh + Math.cos(now * p.speed * 0.9 + p.phase) * 10 - scrollProgress * 160 * p.depth) % vh;
      if (py < 0) py += vh;
      dustCtx.globalAlpha = 0.35 + 0.55 * Math.sin(now * 0.002 + p.phase);
      const s = p.size;
      dustCtx.drawImage(starSprite, px - s / 2, py - s / 2, s, s);
    }
    dustCtx.globalAlpha = 1;
  }

  // 4. Cursor sparkle trail (clears cleanly when emptied!)
  if (curCtx && cursorDirty) {
    curCtx.clearRect(0, 0, vw, vh);
    for (let i = cursorStars.length - 1; i >= 0; i--) {
      const c = cursorStars[i];
      c.x += c.vx;
      c.y += c.vy;
      c.life -= 0.026;
      if (c.life <= 0) { cursorStars.splice(i, 1); continue; }
      curCtx.globalAlpha = c.life * 0.85;
      const s = c.size * (0.45 + c.life * 0.55);
      curCtx.drawImage(starSprite, c.x - s / 2, c.y - s / 2, s, s);
    }
    curCtx.globalAlpha = 1;
    if (cursorStars.length === 0) cursorDirty = false;
  }

  // 5. Velocity-reactive crystal wingbeats (pure GPU transforms — zero drop-shadow cost!)
  scrollVelocity *= Math.pow(0.08, dt);
  wingPhase += dt * (1 + scrollVelocity * 1.25);

  if (mainFlap) {
    const flap = Math.sin(wingPhase * 2.15);
    const lift = Math.cos(wingPhase * 2.15);
    mainFlap.style.transform = `translate3d(0, ${(lift * -14).toFixed(1)}px, 0) rotateX(${(5 + lift * 8).toFixed(1)}deg) rotateY(${(flap * 15).toFixed(1)}deg) rotateZ(${(Math.sin(wingPhase) * 2).toFixed(1)}deg) scaleX(${(1 - Math.abs(flap) * 0.13).toFixed(3)})`;
  }
  for (const a of accentFlaps) {
    if (!a.el) continue;
    const f = Math.sin(wingPhase * a.freq + a.phase);
    const l = Math.cos(wingPhase * a.freq * 0.85 + a.phase);
    a.el.style.transform = `translate3d(${(Math.sin(wingPhase * 0.7 + a.phase) * 8).toFixed(1)}px, ${(l * -13).toFixed(1)}px, 0) rotate(${(a.baseRot + l * 7).toFixed(1)}deg) rotateY(${(f * 20).toFixed(1)}deg) scaleX(${((0.78 + 0.22 * Math.abs(f)) * a.flip).toFixed(3)})`;
  }

  rafId = requestAnimationFrame(tick);
}

function startLoop() {
  if (!reducedMotion && !document.hidden && !rafId) {
    lastFrameT = performance.now();
    rafId = requestAnimationFrame(tick);
  }
}
function stopLoop() {
  if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopLoop();
  else startLoop();
});
startLoop();

// =========================================================
// GSAP ScrollTrigger Flight & Masked Headline Reveals
// =========================================================
if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  const isMobile = vw <= 860;
  const startPose = {
    home:        { x: "0vw",  y: "0vh",   scale: isMobile ? 0.92 : 0.94, rotation: 0 },
    foundations: { x: isMobile ? "22vw" : "34vw", y: isMobile ? "-26vh" : "-14vh", scale: isMobile ? 0.56 : 0.72, rotation: 12 },
    login:       { x: isMobile ? "22vw" : "32vw", y: isMobile ? "-28vh" : "-4vh",  scale: isMobile ? 0.58 : 0.86, rotation: 10 },
    info:        { x: isMobile ? "20vw" : "34vw", y: isMobile ? "-28vh" : "-10vh", scale: isMobile ? 0.54 : 0.76, rotation: 12 }
  }[pageType] || { x: "0vw", y: "0vh", scale: 0.94, rotation: 0 };

  gsap.set("#bflyMain", { xPercent: 0, yPercent: 0, ...startPose });

  if (!reducedMotion) {
    gsap.utils.toArray(".k-reveal > span").forEach((span) => {
      const inHero = Boolean(span.closest(".hero, .page-hero, .auth-stage, .info-section"));
      gsap.from(span, {
        yPercent: 112,
        opacity: 0,
        duration: inHero ? 0.95 : 0.82,
        ease: "power4.out",
        delay: inHero ? 0.08 : 0,
        ...(inHero ? {} : { scrollTrigger: { trigger: span.parentElement, start: "top 88%", once: true } })
      });
    });

    const flight = gsap.timeline({ scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 0.65 } });
    if (pageType === "home") {
      flight
        .to("#bflyMain", { x: isMobile ? "22vw" : "39vw",  y: isMobile ? "-28vh" : "-4vh",  scale: isMobile ? 0.5 : 0.64,  rotation: 14,  ease: "power2.inOut", duration: 0.34 })
        .to("#bflyMain", { x: isMobile ? "-22vw" : "-39vw", y: isMobile ? "14vh" : "2vh",   scale: isMobile ? 0.54 : 0.68, rotation: -18, ease: "power2.inOut", duration: 0.36 })
        .to("#bflyMain", { x: "0vw", y: isMobile ? "-28vh" : "-28vh", scale: isMobile ? 0.52 : 0.62, rotation: 0, ease: "power2.inOut", duration: 0.3 });
    } else if (pageType === "foundations") {
      flight
        .to("#bflyMain", { x: isMobile ? "24vw" : "30vw",   y: isMobile ? "-10vh" : "2vh",   scale: isMobile ? 0.54 : 0.74, rotation: 14,  ease: "power2.inOut", duration: 0.2 })
        .to("#bflyMain", { x: isMobile ? "-24vw" : "-30vw", y: isMobile ? "8vh" : "-2vh",    scale: isMobile ? 0.58 : 0.78, rotation: -16, ease: "power2.inOut", duration: 0.22 })
        .to("#bflyMain", { x: isMobile ? "24vw" : "30vw",   y: isMobile ? "-8vh" : "4vh",    scale: isMobile ? 0.56 : 0.76, rotation: 16,  ease: "power2.inOut", duration: 0.22 })
        .to("#bflyMain", { x: isMobile ? "-24vw" : "-30vw", y: isMobile ? "10vh" : "0vh",    scale: isMobile ? 0.58 : 0.78, rotation: -14, ease: "power2.inOut", duration: 0.2 })
        .to("#bflyMain", { x: "0vw", y: isMobile ? "-28vh" : "-26vh", scale: isMobile ? 0.54 : 0.64, rotation: 0, ease: "power2.inOut", duration: 0.16 });
    } else if (pageType === "login") {
      flight
        .to("#bflyMain", { x: isMobile ? "-22vw" : "-32vw", y: isMobile ? "14vh" : "-6vh",  scale: isMobile ? 0.54 : 0.74, rotation: -14, ease: "power2.inOut", duration: 0.55 })
        .to("#bflyMain", { x: "0vw", y: isMobile ? "-28vh" : "-24vh", scale: isMobile ? 0.56 : 0.66, rotation: 0, ease: "power2.inOut", duration: 0.45 });
    } else {
      flight.to("#bflyMain", { x: isMobile ? "-18vw" : "-30vw", y: "6vh", scale: isMobile ? 0.52 : 0.68, rotation: -12, ease: "power2.inOut", duration: 1 });
    }

    gsap.to(".glass-wave--tl", { yPercent: -20, xPercent: -8, rotation: -4, ease: "none", scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 0.9 } });
    gsap.to(".glass-wave--br", { yPercent: 16, xPercent: 8, rotation: 4, ease: "none", scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 0.9 } });
    gsap.to(".silk-ribbons", { yPercent: -12, scale: 1.06, ease: "none", scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 0.8 } });

    if (finePointer) {
      const tiltEl = document.getElementById("bflyMainTilt");
      if (tiltEl) {
        const setX = gsap.quickTo(tiltEl, "x", { duration: 0.65, ease: "power3.out" });
        const setY = gsap.quickTo(tiltEl, "y", { duration: 0.65, ease: "power3.out" });
        const setRY = gsap.quickTo(tiltEl, "rotationY", { duration: 0.65, ease: "power3.out" });
        const setRX = gsap.quickTo(tiltEl, "rotationX", { duration: 0.65, ease: "power3.out" });
        window.addEventListener("pointermove", (e) => {
          setX(pointerX * 20); setY(pointerY * 14); setRY(pointerX * 12); setRX(pointerY * -8);
        }, { passive: true });
      }
    }
  }
}

// =========================================================
// Fixed Floating 3D Spatial Card Decks (Zero Overlap, Full Width!)
// =========================================================
document.querySelectorAll(".specular-card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
    card.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
    card.style.setProperty("--spec-op", "1");
  });
  card.addEventListener("pointerleave", () => { card.style.setProperty("--spec-op", "0"); });
});

document.querySelectorAll(".floating-deck").forEach((deck) => {
  const id = deck.id;
  const items = Array.from(deck.querySelectorAll("[data-deck-item]"));
  const n = items.length;
  if (!n) return;

  const prevBtn = document.querySelector(`[data-deck-prev="${id}"]`);
  const nextBtn = document.querySelector(`[data-deck-next="${id}"]`);
  const dotsWrap = document.querySelector(`[data-deck-dots="${id}"]`);
  const live = document.createElement("span");
  live.className = "sr-only";
  live.setAttribute("aria-live", "polite");
  deck.appendChild(live);

  let active = 0;

  const dots = dotsWrap ? items.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "deck-dot" + (i === 0 ? " is-active" : "");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", `Slide ${i + 1} of ${n}`);
    b.setAttribute("aria-selected", String(i === 0));
    b.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(b);
    return b;
  }) : [];

  function shortestOffset(idx) {
    let diff = idx - active;
    if (diff > n / 2) diff -= n;
    if (diff < -n / 2) diff += n;
    return diff;
  }

  function layout() {
    const compact = window.innerWidth <= 860;
    const xPx = compact ? Math.round(window.innerWidth * 0.56) : Math.round(Math.min(390, window.innerWidth * 0.3));
    items.forEach((el, i) => {
      const d = shortestOffset(i);
      const absD = Math.abs(d);
      const isActive = d === 0;
      el.classList.toggle("is-active", isActive);
      el.setAttribute("aria-hidden", String(!isActive && absD > 1));

      if (isActive) {
        el.style.transform = `translate3d(0px, 0px, 0px) rotateY(0deg) scale(1)`;
        el.style.opacity = "1";
        el.style.zIndex = "6";
        el.style.pointerEvents = "auto";
      } else if (absD === 1) {
        const sign = d > 0 ? 1 : -1;
        el.style.transform = `translate3d(${sign * xPx}px, ${compact ? 14 : 18}px, -160px) rotateY(${-sign * 16}deg) scale(${compact ? 0.78 : 0.84})`;
        el.style.opacity = compact ? "0.36" : "0.58";
        el.style.zIndex = "3";
        el.style.pointerEvents = "auto";
      } else {
        const sign = d >= 0 ? 1 : -1;
        el.style.transform = `translate3d(${sign * Math.round(xPx * 1.45)}px, 32px, -300px) rotateY(${-sign * 24}deg) scale(0.7)`;
        el.style.opacity = "0.08";
        el.style.zIndex = "1";
        el.style.pointerEvents = "none";
      }
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === active);
      dot.setAttribute("aria-selected", String(i === active));
    });
  }

  function goTo(nextIdx, silent = false) {
    const wrapped = ((nextIdx % n) + n) % n;
    if (wrapped === active) return;
    active = wrapped;
    layout();
    const title = items[active].querySelector(".fc-title")?.textContent?.trim();
    if (title) live.textContent = `Showing ${title} (${active + 1} of ${n})`;
    if (!silent && typeof window.__tovenzaChime === "function") window.__tovenzaChime(active);
  }

  items.forEach((el, i) => {
    el.addEventListener("click", (e) => {
      if (i !== active && !e.target.closest("a, button, input")) {
        e.preventDefault();
        goTo(i);
      }
    });
  });

  if (prevBtn) prevBtn.addEventListener("click", () => goTo(active - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => goTo(active + 1));

  deck.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(active + 1); }
    if (e.key === "ArrowLeft")  { e.preventDefault(); goTo(active - 1); }
  });

  let down = false, startX = 0;
  deck.addEventListener("pointerdown", (e) => {
    if (e.target.closest("input, button, a")) return;
    down = true; startX = e.clientX;
  });
  window.addEventListener("pointerup", (e) => {
    if (!down) return;
    down = false;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 48) goTo(dx < 0 ? active + 1 : active - 1);
  });

  window.addEventListener("resize", layout, { passive: true });
  layout();
});

// Real Private Access & Contact Form Handlers (POST /api/submit with honest mailto fallback!)
function collectFormPayload(form) {
  const kind = form.dataset.kind || "contact";
  const name = (form.querySelector('input[autocomplete="name"]')?.value || "").trim();
  const email = (form.querySelector('input[type="email"]')?.value || "").trim();
  const topic = (form.querySelector("select")?.value || "").trim();
  const message = (form.querySelector("textarea")?.value || "").trim();
  const website = (form.querySelector('input[name="website"]')?.value || "").trim();
  return { kind, name, email, topic, message, website };
}

function composeFormBody(form) {
  const lines = [];
  form.querySelectorAll("input:not([name='website']), select, textarea").forEach((el) => {
    const val = (el.value || "").trim();
    if (!val) return;
    const label = form.querySelector(`label[for="${el.id}"]`)?.textContent?.replace("(optional)", "").trim() || el.id;
    lines.push(`${label}: ${val}`);
  });
  return lines.join("\n");
}

for (const cfg of [
  { formId: "accessForm", statusId: "accessStatus" },
  { formId: "contactForm", statusId: "contactStatus" }
]) {
  const form = document.getElementById(cfg.formId);
  const status = document.getElementById(cfg.statusId);
  if (!form || !status) continue;
  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const payload = collectFormPayload(form);
    if (submitBtn) submitBtn.disabled = true;
    status.textContent = "Sending your request…";

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        status.textContent = payload.kind === "access"
          ? "Request received. Our desk will reply to you personally."
          : "Message sent to our desk. Thank you for writing.";
        form.reset();
        return;
      }
      if (res.status === 503 && json.configured === false) {
        const subject = encodeURIComponent(form.dataset.mailtoSubject || "TOVENZA Enquiry");
        const body = encodeURIComponent(composeFormBody(form));
        status.textContent = "Direct inbox isn't enabled yet — opening your email app addressed to support@tovenza.in (or tap Copy Text).";
        window.location.href = `mailto:support@tovenza.in?subject=${subject}&body=${body}`;
        return;
      }
      status.textContent = json.error || "Unable to send right now. Please tap Copy Text or email support@tovenza.in.";
    } catch {
      const subject = encodeURIComponent(form.dataset.mailtoSubject || "TOVENZA Enquiry");
      const body = encodeURIComponent(composeFormBody(form));
      status.textContent = "Connection issue — opening your email app addressed to support@tovenza.in.";
      window.location.href = `mailto:support@tovenza.in?subject=${subject}&body=${body}`;
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  const copyBtn = form.querySelector(`[data-copy-form="${cfg.formId}"]`);
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const text = `To: support@tovenza.in\nSubject: ${form.dataset.mailtoSubject || "TOVENZA Enquiry"}\n\n${composeFormBody(form)}`;
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = "Copied! Paste it into any email to support@tovenza.in.";
      } catch {
        status.textContent = "Please select and email your details directly to support@tovenza.in.";
      }
    });
  }
}
