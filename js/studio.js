const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
const pageType = document.body.dataset.page || "home";
const rootStyle = document.documentElement.style;

// =========================================================
// 1. Obsidian → Graphite → Sapphire → Mercury → Alabaster Engine
// =========================================================
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const mixRgb = (c1, c2, t) =>
  `rgb(${Math.round(lerp(c1[0], c2[0], t))}, ${Math.round(lerp(c1[1], c2[1], t))}, ${Math.round(lerp(c1[2], c2[2], t))})`;
const mixRgba = (c1, c2, t, a1, a2) =>
  `rgba(${Math.round(lerp(c1[0], c2[0], t))}, ${Math.round(lerp(c1[1], c2[1], t))}, ${Math.round(lerp(c1[2], c2[2], t))}, ${lerp(a1, a2, t).toFixed(3)})`;

// Stops: [progress, baseRGB, lightFactor (0 = obsidian, 1 = alabaster)]
const chapterStops = {
  home: [
    [0.0,  [5, 7, 13],     0.0],   // Hero: Midnight Obsidian
    [0.34, [13, 21, 37],   0.0],   // Four Foundations: Smoked Sapphire
    [0.7,  [62, 82, 112],  0.42],  // Three Horizons: Liquid Mercury
    [1.0,  [237, 242, 248], 1.0]   // Closure: Sunlit Alabaster
  ],
  foundations: [
    [0.0,  [5, 7, 13],     0.0],   // Hero: Midnight Obsidian
    [0.2,  [15, 20, 30],   0.0],   // I Roots: Smoked Graphite
    [0.44, [17, 32, 56],   0.0],   // II Bearings: Deep Sapphire
    [0.72, [96, 116, 142], 0.55],  // III Becoming: Liquid Mercury
    [0.94, [242, 245, 250], 1.0]   // IV Legacy & Closure: Sunlit Alabaster
  ],
  login: [
    [0.0, [5, 7, 13],   0.0],
    [1.0, [14, 22, 38], 0.0]
  ],
  info: [
    [0.0, [5, 7, 13],   0.0],
    [1.0, [14, 24, 42], 0.0]
  ]
};

function applyChapterPalette(p) {
  const stops = chapterStops[pageType] || chapterStops.home;
  let s0 = stops[0], s1 = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (p >= stops[i][0] && p <= stops[i + 1][0]) {
      s0 = stops[i];
      s1 = stops[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, s1[0] - s0[0]);
  const t = clamp01((p - s0[0]) / span);
  const bg = [lerp(s0[1][0], s1[1][0], t), lerp(s0[1][1], s1[1][1], t), lerp(s0[1][2], s1[1][2], t)];
  const light = clamp01(lerp(s0[2], s1[2], t));

  rootStyle.setProperty("--bg-base", `rgb(${Math.round(bg[0])}, ${Math.round(bg[1])}, ${Math.round(bg[2])})`);
  // High-contrast ink switch smoothly across the mercury threshold
  const inkT = clamp01((light - 0.38) / 0.34);
  rootStyle.setProperty("--ink", mixRgb([244, 246, 251], [25, 36, 53], inkT));
  rootStyle.setProperty("--ink-soft", mixRgba([226, 234, 246], [56, 70, 92], inkT, 0.8, 0.92));
  rootStyle.setProperty("--ink-muted", mixRgba([182, 198, 222], [96, 114, 138], inkT, 0.72, 0.92));
  rootStyle.setProperty("--em-color", mixRgb([214, 231, 255], [47, 67, 104], inkT));
  rootStyle.setProperty("--roman-color", mixRgb([158, 200, 245], [58, 79, 122], inkT));
  rootStyle.setProperty("--hairline", mixRgba([214, 232, 255], [36, 52, 78], inkT, 0.14, 0.13));
  rootStyle.setProperty("--glass-bg", mixRgba([14, 20, 34], [255, 255, 255], inkT, 0.56, 0.68));
  rootStyle.setProperty("--glass-bg-strong", mixRgba([22, 32, 52], [255, 255, 255], inkT, 0.76, 0.88));
  rootStyle.setProperty("--glass-border", mixRgba([216, 234, 255], [255, 255, 255], inkT, 0.2, 0.92));
  rootStyle.setProperty("--card-mini-bg", mixRgba([255, 255, 255], [255, 255, 255], inkT, 0.048, 0.6));
  rootStyle.setProperty("--card-mini-border", mixRgba([216, 234, 255], [255, 255, 255], inkT, 0.15, 0.9));
  rootStyle.setProperty("--spot-color", mixRgba([88, 138, 210], [200, 224, 248], light, 0.24, 0.42));
  rootStyle.setProperty("--spot-core", mixRgba([205, 232, 255], [255, 255, 255], light, 0.15, 0.86));
  rootStyle.setProperty("--icon-filter", inkT > 0.5 ? "none" : "invert(1) brightness(1.06)");

  // Seamless dark backlit diamond ↔ sunlit Venetian glass butterfly morph!
  const flyMorph = clamp01((light - 0.34) / 0.42);
  rootStyle.setProperty("--dark-fly-op", (1 - flyMorph).toFixed(3));
  rootStyle.setProperty("--light-fly-op", flyMorph.toFixed(3));

  // Feed live chapter lighting & scroll straight into the GLSL liquid-glass shader!
  window.__tovenzaShaderState = window.__tovenzaShaderState || { light: 0, scroll: 0 };
  window.__tovenzaShaderState.light = light;
  window.__tovenzaShaderState.scroll = p;
}
applyChapterPalette(0);

// =========================================================
// 2. Custom Morphing Crystal Cursor & Magnetic Pills
// =========================================================
const cursorDot = document.getElementById("cursorDot");
const cursorRing = document.getElementById("cursorRing");
let pointerX = 0, pointerY = 0;

if (finePointer && !reducedMotion && cursorDot && cursorRing) {
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;
  let active = false;

  window.addEventListener("pointermove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    if (!active) { active = true; document.body.classList.add("cursor-active"); }
    cursorDot.style.left = `${mx}px`;
    cursorDot.style.top = `${my}px`;
  }, { passive: true });

  document.addEventListener("mouseleave", () => {
    active = false;
    document.body.classList.remove("cursor-active");
  });

  document.querySelectorAll("a, button, input, .floating-card, .deck-btn, .deck-dot").forEach((el) => {
    el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
    el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
  });

  function stepRing() {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    cursorRing.style.left = `${rx}px`;
    cursorRing.style.top = `${ry}px`;
    requestAnimationFrame(stepRing);
  }
  requestAnimationFrame(stepRing);

  // Subtle magnetic pull on pill buttons
  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.26;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
}

// =========================================================
// 3. High-DPI Brightened Star Constellation Trail
// =========================================================
const canvas = document.getElementById("dust-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
let scrollProgress = 0;
let scrollVelocity = 0;
let lastScrollY = window.scrollY;
let lastScrollTime = performance.now();

if (canvas && ctx) {
  let w = 0, h = 0, dpr = 1;
  const particles = Array.from({ length: 88 }, (_, i) => {
    const t = Math.random();
    return {
      baseX: t,
      baseY: 0.9 - t * 0.72 + (Math.random() - 0.5) * 0.44,
      r: 0.9 + Math.random() * 2.1,
      depth: 0.25 + Math.random() * 1.0,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0009 + Math.random() * 0.0015,
      sparkle: i % 8 === 0
    };
  });
  const cursorStars = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  window.addEventListener("pointermove", (e) => {
    pointerX = (e.clientX / Math.max(1, w) - 0.5) * 2;
    pointerY = (e.clientY / Math.max(1, h) - 0.5) * 2;
    if (!reducedMotion && cursorStars.length < 56) {
      const count = Math.random() < 0.45 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        cursorStars.push({
          x: e.clientX + (Math.random() - 0.5) * 20,
          y: e.clientY + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 0.75,
          vy: -0.45 - Math.random() * 0.85,
          size: 2.2 + Math.random() * 3.1,
          rot: (Math.random() - 0.5) * 0.5,
          twinklePhase: Math.random() * Math.PI * 2,
          life: 1
        });
      }
    }
  }, { passive: true });

  function drawBrightStar(x, y, s, alpha, rot = 0, haloBoost = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 3.4 * haloBoost);
    grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha * 1.1)})`);
    grad.addColorStop(0.28, `rgba(196, 232, 255, ${alpha * 0.76})`);
    grad.addColorStop(0.62, `rgba(120, 180, 245, ${alpha * 0.3})`);
    grad.addColorStop(1, "rgba(120, 180, 245, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, s * 3.4 * haloBoost, 0, Math.PI * 2);
    ctx.fill();

    const arm = s * 2.9;
    const pinch = s * 0.26;
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 1.15)})`;
    ctx.beginPath();
    ctx.moveTo(0, -arm);
    ctx.quadraticCurveTo(pinch, -pinch, arm, 0);
    ctx.quadraticCurveTo(pinch, pinch, 0, arm);
    ctx.quadraticCurveTo(-pinch, pinch, -arm, 0);
    ctx.quadraticCurveTo(-pinch, -pinch, 0, -arm);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderDust(now) {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      const driftX = reducedMotion ? 0 : Math.sin(now * p.speed + p.phase) * 18 + pointerX * -20 * p.depth;
      const driftY = reducedMotion ? 0 : Math.cos(now * p.speed * 0.9 + p.phase) * 14 + pointerY * -14 * p.depth - scrollProgress * 220 * p.depth;
      const px = p.baseX * w + driftX;
      let py = (p.baseY * h + driftY) % h;
      if (py < 0) py += h;
      const twinkle = 0.4 + 0.6 * Math.sin(now * 0.0022 + p.phase);
      if (p.sparkle) drawBrightStar(px, py, p.r * 1.25, twinkle * 0.9, 0, 0.85);
      else {
        ctx.fillStyle = `rgba(235, 246, 255, ${twinkle * 0.72})`;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (let i = cursorStars.length - 1; i >= 0; i--) {
      const c = cursorStars[i];
      c.x += c.vx;
      c.y += c.vy;
      c.life -= 0.017;
      if (c.life <= 0) { cursorStars.splice(i, 1); continue; }
      const shimmer = 0.78 + 0.22 * Math.sin(now * 0.016 + c.twinklePhase);
      drawBrightStar(c.x, c.y, c.size * (0.45 + c.life * 0.65), c.life * shimmer, c.rot + (1 - c.life) * 0.4, 1.15);
    }
    if (!reducedMotion) requestAnimationFrame(renderDust);
  }
  renderDust(performance.now());
}

// =========================================================
// 4. Scroll Tracking, Chapter Indicator & Living Wingbeats
// =========================================================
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

const sections = Array.from(document.querySelectorAll("section[data-chapter]"));
function updateChapter() {
  const mid = window.scrollY + window.innerHeight * 0.45;
  let active = sections[0];
  for (const s of sections) {
    if (s.offsetTop <= mid) active = s;
  }
  if (active && chapterNum && chapterName) {
    chapterNum.textContent = active.dataset.chapter || "00";
    chapterName.textContent = active.dataset.label || "TOVENZA";
  }
}

window.addEventListener("scroll", () => {
  const now = performance.now();
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollProgress = clamp01(window.scrollY / max);
  if (scrollBar) scrollBar.style.transform = `scaleX(${scrollProgress})`;
  applyChapterPalette(scrollProgress);
  updateChapter();

  const dt = Math.max(16, now - lastScrollTime);
  const dy = Math.abs(window.scrollY - lastScrollY);
  scrollVelocity = Math.min(4.5, Math.max(scrollVelocity, (dy / dt) * 1.4));
  lastScrollY = window.scrollY;
  lastScrollTime = now;
}, { passive: true });
updateChapter();

if (!reducedMotion) {
  let wingPhase = 0;
  let lastT = performance.now();
  function animateWings(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    scrollVelocity *= Math.pow(0.08, dt);
    wingPhase += dt * (1 + scrollVelocity * 1.35);

    if (mainFlap) {
      const flap = Math.sin(wingPhase * 2.15);
      const lift = Math.cos(wingPhase * 2.15);
      const sx = 1 - Math.abs(flap) * 0.14;
      const ry = flap * 16;
      const rx = 6 + lift * 9;
      const hoverY = lift * -16;
      const rz = Math.sin(wingPhase * 1.05) * 2.2;
      mainFlap.style.transform = `translate3d(0, ${hoverY.toFixed(1)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scaleX(${sx.toFixed(3)})`;
    }
    for (const a of accentFlaps) {
      if (!a.el) continue;
      const f = Math.sin(wingPhase * a.freq + a.phase);
      const l = Math.cos(wingPhase * a.freq * 0.85 + a.phase);
      const sx = (0.76 + 0.24 * Math.abs(f)) * a.flip;
      const ry = f * 24;
      const rot = a.baseRot + l * 8;
      const ty = l * -16;
      const tx = Math.sin(wingPhase * 0.7 + a.phase) * 10;
      a.el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scaleX(${sx.toFixed(3)})`;
    }
    requestAnimationFrame(animateWings);
  }
  requestAnimationFrame(animateWings);
}

// =========================================================
// 5. GSAP ScrollTrigger Flight & Kinetic Masked Type Reveals
// =========================================================
if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  const isMobile = window.innerWidth <= 860;
  const startPose = {
    home:        { x: "0vw",  y: "2vh",  scale: 1,                      rotation: 0 },
    foundations: { x: isMobile ? "22vw" : "34vw", y: isMobile ? "-26vh" : "-14vh", scale: isMobile ? 0.54 : 0.66, rotation: 12 },
    login:       { x: isMobile ? "22vw" : "32vw", y: isMobile ? "-28vh" : "-4vh",  scale: isMobile ? 0.58 : 0.82, rotation: 10 },
    info:        { x: isMobile ? "20vw" : "34vw", y: isMobile ? "-28vh" : "-10vh", scale: isMobile ? 0.52 : 0.72, rotation: 12 }
  }[pageType] || { x: "0vw", y: "0vh", scale: 1, rotation: 0 };

  gsap.set("#bflyMain", { xPercent: -50, yPercent: -50, ...startPose });

  if (!reducedMotion) {
    // Kinetic line-wipe reveals on display headlines
    gsap.utils.toArray(".k-reveal > span").forEach((span) => {
      const inHero = Boolean(span.closest(".hero, .page-hero, .auth-stage, .info-section"));
      gsap.from(span, {
        yPercent: 112,
        opacity: 0,
        duration: inHero ? 1.05 : 0.9,
        ease: "power4.out",
        delay: inHero ? 0.12 : 0,
        ...(inHero ? {} : {
          scrollTrigger: { trigger: span.parentElement, start: "top 88%", once: true }
        })
      });
    });

    const flight = gsap.timeline({
      scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 0.75 }
    });

    if (pageType === "home") {
      flight
        .to("#bflyMain", { x: isMobile ? "22vw" : "39vw",  y: isMobile ? "-28vh" : "-6vh",  scale: isMobile ? 0.5 : 0.64,  rotation: 14,  ease: "power2.inOut", duration: 0.34 })
        .to("#bflyMain", { x: isMobile ? "-22vw" : "-39vw", y: isMobile ? "14vh" : "2vh",   scale: isMobile ? 0.54 : 0.7,  rotation: -18, ease: "power2.inOut", duration: 0.36 })
        .to("#bflyMain", { x: "0vw", y: isMobile ? "-28vh" : "-28vh", scale: isMobile ? 0.52 : 0.62, rotation: 0, ease: "power2.inOut", duration: 0.3 });
    } else if (pageType === "foundations") {
      flight
        .to("#bflyMain", { x: isMobile ? "24vw" : "30vw",   y: isMobile ? "-10vh" : "2vh",   scale: isMobile ? 0.56 : 0.76, rotation: 14,  ease: "power2.inOut", duration: 0.2 })
        .to("#bflyMain", { x: isMobile ? "-24vw" : "-30vw", y: isMobile ? "8vh" : "-2vh",    scale: isMobile ? 0.6 : 0.8,   rotation: -16, ease: "power2.inOut", duration: 0.22 })
        .to("#bflyMain", { x: isMobile ? "24vw" : "30vw",   y: isMobile ? "-8vh" : "4vh",    scale: isMobile ? 0.58 : 0.78, rotation: 16,  ease: "power2.inOut", duration: 0.22 })
        .to("#bflyMain", { x: isMobile ? "-24vw" : "-30vw", y: isMobile ? "10vh" : "0vh",    scale: isMobile ? 0.6 : 0.8,   rotation: -14, ease: "power2.inOut", duration: 0.2 })
        .to("#bflyMain", { x: "0vw", y: isMobile ? "-28vh" : "-26vh", scale: isMobile ? 0.54 : 0.66, rotation: 0, ease: "power2.inOut", duration: 0.16 });
    } else if (pageType === "login") {
      flight
        .to("#bflyMain", { x: isMobile ? "-22vw" : "-32vw", y: isMobile ? "14vh" : "-6vh",  scale: isMobile ? 0.54 : 0.76, rotation: -14, ease: "power2.inOut", duration: 0.55 })
        .to("#bflyMain", { x: "0vw", y: isMobile ? "-28vh" : "-24vh", scale: isMobile ? 0.56 : 0.66, rotation: 0, ease: "power2.inOut", duration: 0.45 });
    } else {
      flight.to("#bflyMain", { x: isMobile ? "-18vw" : "-30vw", y: "6vh", scale: isMobile ? 0.52 : 0.68, rotation: -12, ease: "power2.inOut", duration: 1 });
    }

    const paths = [
      { id: "#bflyFg1", x: ["0vw", "6vw", "12vw", "4vw"], y: ["0vh", "-26vh", "-14vh", "-34vh"], s: [1, 1.08, 0.9, 1.0] },
      { id: "#bflyFg2", x: ["0vw", "-4vw", "8vw", "2vw"], y: ["0vh", "-28vh", "-52vh", "-42vh"], s: [1, 1.04, 1.12, 0.92] },
      { id: "#bflyFg3", x: ["0vw", "-6vw", "-12vw", "-4vw"], y: ["0vh", "-18vh", "-42vh", "-30vh"], s: [1, 0.92, 1.08, 0.98] },
      { id: "#bflyFar1", x: ["0vw", "14vw", "6vw", "10vw"], y: ["0vh", "22vh", "-10vh", "6vh"], s: [1, 0.86, 1.06, 0.94] },
      { id: "#bflyFar2", x: ["0vw", "-10vw", "-16vw", "-6vw"], y: ["0vh", "28vh", "12vh", "-8vh"], s: [1, 1.04, 0.88, 0.94] }
    ];
    for (const p of paths) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 0.9 } });
      tl.to(p.id, { x: p.x[1], y: p.y[1], scale: p.s[1], ease: "sine.inOut", duration: 0.34 })
        .to(p.id, { x: p.x[2], y: p.y[2], scale: p.s[2], ease: "sine.inOut", duration: 0.36 })
        .to(p.id, { x: p.x[3], y: p.y[3], scale: p.s[3], ease: "sine.inOut", duration: 0.3 });
    }

    gsap.to(".glass-wave--tl", { yPercent: -24, xPercent: -10, rotation: -5, ease: "none", scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 1.0 } });
    gsap.to(".glass-wave--br", { yPercent: 18, xPercent: 10, rotation: 5, ease: "none", scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 1.0 } });
    gsap.to(".silk-ribbons", { yPercent: -14, scale: 1.08, rotation: -3, ease: "none", scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 0.85 } });

    if (finePointer) {
      const tiltEl = document.getElementById("bflyMainTilt");
      if (tiltEl) {
        const setTiltX = gsap.quickTo(tiltEl, "x", { duration: 0.65, ease: "power3.out" });
        const setTiltY = gsap.quickTo(tiltEl, "y", { duration: 0.65, ease: "power3.out" });
        const setRotY = gsap.quickTo(tiltEl, "rotationY", { duration: 0.65, ease: "power3.out" });
        const setRotX = gsap.quickTo(tiltEl, "rotationX", { duration: 0.65, ease: "power3.out" });
        window.addEventListener("pointermove", (e) => {
          const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
          const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
          setTiltX(nx * 24);
          setTiltY(ny * 16);
          setRotY(nx * 14);
          setRotX(ny * -10);
        }, { passive: true });
      }
    }
  }
}

// =========================================================
// 6. Phase 3: Floating 3D Spatial Card Decks & Specular Sheen
// =========================================================
document.querySelectorAll(".specular-card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(1)}px`);
    card.style.setProperty("--my", `${(e.clientY - r.top).toFixed(1)}px`);
    card.style.setProperty("--spec-op", "1");
  });
  card.addEventListener("pointerleave", () => {
    card.style.setProperty("--spec-op", "0");
  });
});

document.querySelectorAll(".floating-deck").forEach((deck) => {
  const id = deck.id;
  const items = Array.from(deck.querySelectorAll("[data-deck-item]"));
  const n = items.length;
  if (!n) return;

  const prevBtn = document.querySelector(`[data-deck-prev="${id}"]`);
  const nextBtn = document.querySelector(`[data-deck-next="${id}"]`);
  const dotsWrap = document.querySelector(`[data-deck-dots="${id}"]`);
  let active = 0;

  const dots = dotsWrap ? items.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "deck-dot" + (i === 0 ? " is-active" : "");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", `Slide ${i + 1}`);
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
    const xStep = compact ? 52 : 66;
    items.forEach((el, i) => {
      const d = shortestOffset(i);
      const absD = Math.abs(d);
      const isActive = d === 0;
      el.classList.toggle("is-active", isActive);
      el.setAttribute("aria-hidden", String(!isActive && absD > 1));

      if (isActive) {
        el.style.transform = `translate3d(0%, 0px, 0px) rotateY(0deg) scale(1)`;
        el.style.opacity = "1";
        el.style.filter = "none";
        el.style.zIndex = "6";
        el.style.pointerEvents = "auto";
      } else if (absD === 1) {
        const sign = d > 0 ? 1 : -1;
        el.style.transform = `translate3d(${sign * xStep}%, ${compact ? 18 : 22}px, -170px) rotateY(${-sign * 18}deg) rotateZ(${sign * 1.4}deg) scale(${compact ? 0.78 : 0.84})`;
        el.style.opacity = compact ? "0.34" : "0.56";
        el.style.filter = "blur(1.2px)";
        el.style.zIndex = "3";
        el.style.pointerEvents = "auto";
      } else {
        const sign = d >= 0 ? 1 : -1;
        el.style.transform = `translate3d(${sign * (xStep + 34)}%, 36px, -310px) rotateY(${-sign * 26}deg) scale(0.7)`;
        el.style.opacity = "0.14";
        el.style.filter = "blur(3px)";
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
    if (!silent && typeof window.__tovenzaChime === "function") {
      window.__tovenzaChime(active);
    }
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

  // Swipe / drag gesture (skip range inputs so interactive dials scrub cleanly!)
  let down = false, startX = 0;
  deck.addEventListener("pointerdown", (e) => {
    if (e.target.closest("input, button, a")) return;
    down = true;
    startX = e.clientX;
  });
  window.addEventListener("pointerup", (e) => {
    if (!down) return;
    down = false;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 48) {
      goTo(dx < 0 ? active + 1 : active - 1);
    }
  });

  window.addEventListener("resize", layout, { passive: true });
  layout();
});

// =========================================================
// 7. Dedicated Login Page Form Handler
// =========================================================
const loginForm = document.getElementById("loginForm");
const loginEmail = document.getElementById("loginEmail");
const loginStatus = document.getElementById("loginStatus");
if (loginForm && loginEmail && loginStatus) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = loginEmail.value.trim();
    loginStatus.textContent = `Access is invite-only right now. Please write to support@tovenza.in from ${email} to request entry.`;
    loginForm.reset();
  });
}
