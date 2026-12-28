const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// =========================================================
// 1. High-DPI Luminous Dust & Micro-Sparkle Canvas
// =========================================================
const canvas = document.getElementById("dust-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;

if (canvas && ctx) {
  let w = 0, h = 0, dpr = 1;
  let scrollProgress = 0;
  let pointerX = 0, pointerY = 0;

  const particles = Array.from({ length: 72 }, (_, i) => {
    const t = Math.random();
    return {
      // Cluster loosely along the diagonal ribbon trajectory
      baseX: t,
      baseY: 0.86 - t * 0.7 + (Math.random() - 0.5) * 0.38,
      r: 0.7 + Math.random() * 1.9,
      depth: 0.25 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0008 + Math.random() * 0.0014,
      sparkle: i % 11 === 0
    };
  });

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
  window.addEventListener("scroll", () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProgress = window.scrollY / max;
  }, { passive: true });
  window.addEventListener("pointermove", (e) => {
    pointerX = (e.clientX / Math.max(1, w) - 0.5) * 2;
    pointerY = (e.clientY / Math.max(1, h) - 0.5) * 2;
  }, { passive: true });

  function drawSparkle(x, y, s, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(0, -s * 2.2);
    ctx.quadraticCurveTo(s * 0.25, -s * 0.25, s * 2.2, 0);
    ctx.quadraticCurveTo(s * 0.25, s * 0.25, 0, s * 2.2);
    ctx.quadraticCurveTo(-s * 0.25, s * 0.25, -s * 2.2, 0);
    ctx.quadraticCurveTo(-s * 0.25, -s * 0.25, 0, -s * 2.2);
    ctx.fill();
    ctx.restore();
  }

  function renderDust(now) {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      const driftX = reducedMotion ? 0 : Math.sin(now * p.speed + p.phase) * 14 + pointerX * -18 * p.depth;
      const driftY = reducedMotion ? 0 : Math.cos(now * p.speed * 0.9 + p.phase) * 10 + pointerY * -12 * p.depth - scrollProgress * 120 * p.depth;
      const px = p.baseX * w + driftX;
      const py = p.baseY * h + driftY;
      const twinkle = 0.45 + 0.55 * Math.sin(now * 0.0018 + p.phase);

      if (p.sparkle) {
        drawSparkle(px, py, p.r * 1.4, twinkle * 0.85);
      } else {
        ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * 0.78})`;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (!reducedMotion) requestAnimationFrame(renderDust);
  }
  renderDust(performance.now());
}

// =========================================================
// 2. Multi-Layer GSAP Scroll Parallax & Staggered Reveals
// =========================================================
if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);

  if (!reducedMotion) {
    // Centerpiece butterfly glides gracefully and gains scale on scroll (stays balanced)
    gsap.fromTo(".butterfly-layer--main",
      { yPercent: -50, xPercent: -50, scale: 1, rotation: 0, opacity: 1 },
      {
        yPercent: -66,
        xPercent: -50,
        scale: 1.18,
        rotation: 4,
        opacity: 0.42,
        ease: "none",
        scrollTrigger: {
          trigger: "body",
          start: "top top",
          end: "bottom bottom",
          scrub: 1.1
        }
      }
    );

    // Accent butterflies move at independent depths for true 3D scroll parallax
    document.querySelectorAll(".butterfly-layer:not(.butterfly-layer--main)").forEach((el, idx) => {
      const depth = parseFloat(el.dataset.depth || "0.35");
      gsap.to(el, {
        y: -window.innerHeight * depth * 0.75,
        x: (idx % 2 === 0 ? -1 : 1) * 48 * depth,
        rotation: (idx % 2 === 0 ? -12 : 12) * depth,
        ease: "none",
        scrollTrigger: {
          trigger: "body",
          start: "top top",
          end: "bottom bottom",
          scrub: 1 + depth * 0.6
        }
      });
    });

    // Subtle pointer drift on desktop (never moves pinned header or CTAs!)
    if (window.matchMedia("(pointer: fine)").matches) {
      const mainImg = document.querySelector(".butterfly-layer--main img");
      const waveTL = document.querySelector(".glass-wave--tl");
      const waveBR = document.querySelector(".glass-wave--br");
      const ribbon = document.querySelector(".silk-ribbons");

      const setMainX = mainImg ? gsap.quickTo(mainImg, "x", { duration: 0.85, ease: "power3.out" }) : null;
      const setMainY = mainImg ? gsap.quickTo(mainImg, "y", { duration: 0.85, ease: "power3.out" }) : null;
      const setTLX = waveTL ? gsap.quickTo(waveTL, "x", { duration: 1.1, ease: "power3.out" }) : null;
      const setTLY = waveTL ? gsap.quickTo(waveTL, "y", { duration: 1.1, ease: "power3.out" }) : null;
      const setBRX = waveBR ? gsap.quickTo(waveBR, "x", { duration: 1.1, ease: "power3.out" }) : null;
      const setBRY = waveBR ? gsap.quickTo(waveBR, "y", { duration: 1.1, ease: "power3.out" }) : null;
      const setRibX = ribbon ? gsap.quickTo(ribbon, "x", { duration: 1.0, ease: "power3.out" }) : null;

      window.addEventListener("pointermove", (e) => {
        const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        if (setMainX && setMainY) { setMainX(nx * -18); setMainY(ny * -12); }
        if (setTLX && setTLY) { setTLX(nx * 10); setTLY(ny * 8); }
        if (setBRX && setBRY) { setBRX(nx * -12); setBRY(ny * -9); }
        if (setRibX) { setRibX(nx * -8); }
      }, { passive: true });
    }

    // Crisp editorial reveals below the fold
    gsap.utils.toArray(".reveal").forEach((el, idx) => {
      gsap.from(el, {
        y: 34,
        opacity: 0,
        duration: 0.9,
        delay: Math.min(idx % 3, 2) * 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true
        }
      });
    });
  }
}

// =========================================================
// 3. Accessible Member Login Modal
// =========================================================
const loginModal = document.getElementById("loginModal");
const openLogin = document.getElementById("openLogin");
const closeLogin = document.getElementById("closeLogin");
const loginForm = document.getElementById("loginForm");
const loginEmail = document.getElementById("loginEmail");
const loginStatus = document.getElementById("loginStatus");

function setModalOpen(open) {
  if (!loginModal) return;
  loginModal.hidden = !open;
  loginModal.setAttribute("aria-hidden", String(!open));
  if (open && loginEmail) {
    loginEmail.focus();
  } else if (!open && openLogin) {
    openLogin.focus();
  }
}

if (openLogin) openLogin.addEventListener("click", () => setModalOpen(true));
if (closeLogin) closeLogin.addEventListener("click", () => setModalOpen(false));
if (loginModal) {
  loginModal.addEventListener("click", (e) => {
    if (e.target === loginModal) setModalOpen(false);
  });
}
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && loginModal && !loginModal.hidden) setModalOpen(false);
});
if (loginForm && loginEmail && loginStatus) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = loginEmail.value.trim();
    loginStatus.textContent = `Access is invite-only right now. Please write to support@tovenza.in from ${email} to request entry.`;
    loginForm.reset();
  });
}
