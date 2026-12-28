const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pageType = document.body.dataset.page || "home";

// =========================================================
// 1. Brightened High-DPI Dust & Luminous Star Cursor Trail
// =========================================================
const canvas = document.getElementById("dust-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
let scrollProgress = 0;
let scrollVelocity = 0;
let lastScrollY = window.scrollY;
let lastScrollTime = performance.now();
let pointerX = 0, pointerY = 0;

if (canvas && ctx) {
  let w = 0, h = 0, dpr = 1;

  const particles = Array.from({ length: 82 }, (_, i) => {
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

    if (!reducedMotion && cursorStars.length < 54) {
      // Spawn 1–2 bright luminous stars per move for a rich sparkling trail
      const count = Math.random() < 0.42 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        cursorStars.push({
          x: e.clientX + (Math.random() - 0.5) * 20,
          y: e.clientY + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 0.75,
          vy: -0.45 - Math.random() * 0.85,
          size: 2.2 + Math.random() * 3.2,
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

    // Soft icy-blue + white luminous halo so stars pop clearly on pale glass!
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 3.4 * haloBoost);
    grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha * 1.1)})`);
    grad.addColorStop(0.28, `rgba(210, 238, 255, ${alpha * 0.72})`);
    grad.addColorStop(0.62, `rgba(130, 185, 240, ${alpha * 0.28})`);
    grad.addColorStop(1, "rgba(130, 185, 240, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, s * 3.4 * haloBoost, 0, Math.PI * 2);
    ctx.fill();

    // Crisp elongated 4-point diamond star
    const arm = s * 2.9;
    const pinch = s * 0.28;
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 1.15)})`;
    ctx.shadowColor = "rgba(120, 182, 245, 0.9)";
    ctx.shadowBlur = s * 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -arm);
    ctx.quadraticCurveTo(pinch, -pinch, arm, 0);
    ctx.quadraticCurveTo(pinch, pinch, 0, arm);
    ctx.quadraticCurveTo(-pinch, pinch, -arm, 0);
    ctx.quadraticCurveTo(-pinch, -pinch, 0, -arm);
    ctx.fill();

    // Bright pinpoint core for crystalline pop
    ctx.shadowBlur = 0;
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 1.2)})`;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderDust(now) {
    ctx.clearRect(0, 0, w, h);

    // Ambient floating dust & sparkles (subtle so cursor stars shine brightest)
    for (const p of particles) {
      const driftX = reducedMotion ? 0 : Math.sin(now * p.speed + p.phase) * 18 + pointerX * -20 * p.depth;
      const driftY = reducedMotion ? 0 : Math.cos(now * p.speed * 0.9 + p.phase) * 14 + pointerY * -14 * p.depth - scrollProgress * 220 * p.depth;
      const px = p.baseX * w + driftX;
      let py = (p.baseY * h + driftY) % h;
      if (py < 0) py += h;
      const twinkle = 0.42 + 0.58 * Math.sin(now * 0.0022 + p.phase);

      if (p.sparkle) {
        drawBrightStar(px, py, p.r * 1.25, twinkle * 0.85, 0, 0.85);
      } else {
        ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * 0.72})`;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Brightened luminous cursor star trail
    for (let i = cursorStars.length - 1; i >= 0; i--) {
      const c = cursorStars[i];
      c.x += c.vx;
      c.y += c.vy;
      c.life -= 0.017;
      if (c.life <= 0) {
        cursorStars.splice(i, 1);
        continue;
      }
      const shimmer = 0.78 + 0.22 * Math.sin(now * 0.016 + c.twinklePhase);
      drawBrightStar(c.x, c.y, c.size * (0.45 + c.life * 0.65), c.life * shimmer, c.rot + (1 - c.life) * 0.4, 1.15);
    }

    if (!reducedMotion) requestAnimationFrame(renderDust);
  }
  renderDust(performance.now());
}

// =========================================================
// 2. Living Wingbeat Engine (Velocity-Reactive Across All Pages)
// =========================================================
const scrollBar = document.getElementById("scrollBar");
const mainFlap = document.getElementById("bflyMainFlap");
const mainImg = mainFlap ? mainFlap.querySelector(".b-hero-img") : null;
const accentFlaps = [
  { el: document.querySelector("#bflyFar1 .b-flap"), freq: 2.2, phase: 0.4, baseRot: -16, flip: -1 },
  { el: document.querySelector("#bflyFar2 .b-flap"), freq: 1.9, phase: 1.7, baseRot: -18, flip: 1 },
  { el: document.querySelector("#bflyFg1 .b-flap"), freq: 1.65, phase: 0.9, baseRot: 12, flip: 1 },
  { el: document.querySelector("#bflyFg2 .b-flap"), freq: 2.05, phase: 2.3, baseRot: -8, flip: -1 },
  { el: document.querySelector("#bflyFg3 .b-flap"), freq: 1.75, phase: 3.1, baseRot: 14, flip: -1 }
];

window.addEventListener("scroll", () => {
  const now = performance.now();
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollProgress = Math.max(0, Math.min(1, window.scrollY / max));
  if (scrollBar) scrollBar.style.transform = `scaleX(${scrollProgress})`;

  const dt = Math.max(16, now - lastScrollTime);
  const dy = Math.abs(window.scrollY - lastScrollY);
  scrollVelocity = Math.min(4.5, Math.max(scrollVelocity, (dy / dt) * 1.4));
  lastScrollY = window.scrollY;
  lastScrollTime = now;
}, { passive: true });

if (!reducedMotion) {
  let wingPhase = 0;
  let lastT = performance.now();

  function animateWings(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    scrollVelocity *= Math.pow(0.08, dt);
    const beatBoost = 1 + scrollVelocity * 1.35;
    wingPhase += dt * beatBoost;

    if (mainFlap) {
      const flap = Math.sin(wingPhase * 2.15);
      const lift = Math.cos(wingPhase * 2.15);
      const sx = 1 - Math.abs(flap) * 0.14;
      const ry = flap * 16;
      const rx = 6 + lift * 9;
      const hoverY = lift * -16;
      const rz = Math.sin(wingPhase * 1.05) * 2.2;
      mainFlap.style.transform = `translate3d(0, ${hoverY.toFixed(1)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scaleX(${sx.toFixed(3)})`;
      if (mainImg) {
        const bright = 1 + Math.max(0, -flap) * 0.08 + Math.min(0.08, scrollVelocity * 0.025);
        const shadowY = 24 + lift * 12;
        mainImg.style.filter = `brightness(${bright.toFixed(3)}) drop-shadow(0 ${shadowY.toFixed(1)}px 42px rgba(42, 72, 110, 0.24))`;
      }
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
// 3. Page-Specific GSAP ScrollTrigger Butterfly Flight Paths
// =========================================================
if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);

  const isMobile = window.innerWidth <= 860;
  const startPose = {
    home:        { x: "0vw",  y: "0vh",   scale: 1,                     rotation: 0 },
    foundations: { x: isMobile ? "22vw" : "30vw", y: isMobile ? "-26vh" : "-16vh", scale: isMobile ? 0.56 : 0.68, rotation: 12 },
    login:       { x: isMobile ? "22vw" : "32vw", y: isMobile ? "-28vh" : "-4vh",  scale: isMobile ? 0.58 : 0.82, rotation: 10 },
    info:        { x: isMobile ? "20vw" : "34vw", y: isMobile ? "-28vh" : "-10vh", scale: isMobile ? 0.52 : 0.72, rotation: 12 }
  }[pageType] || { x: "0vw", y: "0vh", scale: 1, rotation: 0 };

  gsap.set("#bflyMain", { xPercent: -50, yPercent: -50, ...startPose });

  if (!reducedMotion) {
    const flight = gsap.timeline({
      scrollTrigger: {
        trigger: "body",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.75
      }
    });

    if (pageType === "home") {
      flight
        .to("#bflyMain", { x: isMobile ? "22vw" : "31vw",  y: isMobile ? "-24vh" : "-2vh",  scale: isMobile ? 0.56 : 0.76, rotation: 14,  ease: "power2.inOut", duration: 0.34 })
        .to("#bflyMain", { x: isMobile ? "-20vw" : "-32vw", y: isMobile ? "14vh" : "4vh",   scale: isMobile ? 0.6 : 0.84,  rotation: -18, ease: "power2.inOut", duration: 0.36 })
        .to("#bflyMain", { x: "0vw", y: isMobile ? "-28vh" : "-24vh", scale: isMobile ? 0.58 : 0.68, rotation: 0, ease: "power2.inOut", duration: 0.3 });
    } else if (pageType === "foundations") {
      // Escorts you side-to-side past all 4 alternating Foundations: 01 Roots → 02 Bearings → 03 Becoming → 04 Legacy → Closure!
      flight
        .to("#bflyMain", { x: isMobile ? "24vw" : "29vw",   y: isMobile ? "-10vh" : "2vh",   scale: isMobile ? 0.56 : 0.78, rotation: 14,  ease: "power2.inOut", duration: 0.2 })
        .to("#bflyMain", { x: isMobile ? "-24vw" : "-29vw", y: isMobile ? "8vh" : "-2vh",    scale: isMobile ? 0.6 : 0.82,  rotation: -16, ease: "power2.inOut", duration: 0.22 })
        .to("#bflyMain", { x: isMobile ? "24vw" : "29vw",   y: isMobile ? "-8vh" : "4vh",    scale: isMobile ? 0.58 : 0.8,  rotation: 16,  ease: "power2.inOut", duration: 0.22 })
        .to("#bflyMain", { x: isMobile ? "-24vw" : "-29vw", y: isMobile ? "10vh" : "0vh",    scale: isMobile ? 0.6 : 0.82,  rotation: -14, ease: "power2.inOut", duration: 0.2 })
        .to("#bflyMain", { x: "0vw", y: isMobile ? "-28vh" : "-24vh", scale: isMobile ? 0.56 : 0.68, rotation: 0, ease: "power2.inOut", duration: 0.16 });
    } else if (pageType === "login") {
      flight
        .to("#bflyMain", { x: isMobile ? "-22vw" : "-32vw", y: isMobile ? "14vh" : "-6vh",  scale: isMobile ? 0.54 : 0.76, rotation: -14, ease: "power2.inOut", duration: 0.55 })
        .to("#bflyMain", { x: "0vw", y: isMobile ? "-28vh" : "-24vh", scale: isMobile ? 0.56 : 0.66, rotation: 0, ease: "power2.inOut", duration: 0.45 });
    } else {
      flight
        .to("#bflyMain", { x: isMobile ? "-18vw" : "-30vw", y: "6vh", scale: isMobile ? 0.52 : 0.68, rotation: -12, ease: "power2.inOut", duration: 1 });
    }

    const paths = [
      { id: "#bflyFg1", x: ["0vw", "26vw", "64vw", "18vw"], y: ["0vh", "-26vh", "-10vh", "-34vh"], s: [1, 1.18, 0.9, 1.05] },
      { id: "#bflyFg2", x: ["0vw", "-10vw", "42vw", "6vw"], y: ["0vh", "-30vh", "-56vh", "-46vh"], s: [1, 1.1, 1.24, 0.92] },
      { id: "#bflyFg3", x: ["0vw", "-24vw", "-58vw", "-12vw"], y: ["0vh", "-18vh", "-42vh", "-32vh"], s: [1, 0.92, 1.16, 1.0] },
      { id: "#bflyFar1", x: ["0vw", "34vw", "12vw", "28vw"], y: ["0vh", "22vh", "-12vh", "6vh"], s: [1, 0.85, 1.1, 0.95] },
      { id: "#bflyFar2", x: ["0vw", "-28vw", "-48vw", "-16vw"], y: ["0vh", "28vh", "12vh", "-8vh"], s: [1, 1.05, 0.88, 0.95] }
    ];

    for (const p of paths) {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 0.9 }
      });
      tl.to(p.id, { x: p.x[1], y: p.y[1], scale: p.s[1], ease: "sine.inOut", duration: 0.34 })
        .to(p.id, { x: p.x[2], y: p.y[2], scale: p.s[2], ease: "sine.inOut", duration: 0.36 })
        .to(p.id, { x: p.x[3], y: p.y[3], scale: p.s[3], ease: "sine.inOut", duration: 0.3 });
    }

    gsap.to(".glass-wave--tl", {
      yPercent: -24, xPercent: -10, rotation: -5, ease: "none",
      scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 1.0 }
    });
    gsap.to(".glass-wave--br", {
      yPercent: 18, xPercent: 10, rotation: 5, ease: "none",
      scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 1.0 }
    });
    gsap.to(".silk-ribbons", {
      yPercent: -14, scale: 1.08, rotation: -3, ease: "none",
      scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 0.85 }
    });

    if (window.matchMedia("(pointer: fine)").matches) {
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

    gsap.utils.toArray(".reveal").forEach((el, idx) => {
      gsap.from(el, {
        y: 42,
        opacity: 0,
        duration: 0.9,
        delay: Math.min(idx % 3, 2) * 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true }
      });
    });
  }
}

// =========================================================
// 4. Dedicated Login Page Form Handler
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
