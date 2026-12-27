// Subtle Starfield + Soft Gold Ring Parallax
const canvas = document.getElementById("fx-canvas");
const ctx = canvas.getContext("2d");
let w = 0, h = 0, dpr = 1;
let pointerX = 0, pointerY = 0, smoothX = 0, smoothY = 0;

const stars = Array.from({ length: 85 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: 0.6 + Math.random() * 1.8,
  depth: 0.25 + Math.random() * 0.9,
  alpha: 0.25 + Math.random() * 0.7
}));

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  w = window.innerWidth;
  h = window.innerHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resize();
window.addEventListener("resize", resize, { passive: true });

window.addEventListener("pointermove", (e) => {
  pointerX = (e.clientX / w - 0.5) * 2;
  pointerY = (e.clientY / h - 0.5) * 2;
}, { passive: true });

function draw(t) {
  smoothX += (pointerX - smoothX) * 0.05;
  smoothY += (pointerY - smoothY) * 0.05;

  ctx.clearRect(0, 0, w, h);

  // Soft gold ring parallax
  const cx = w * 0.5 + smoothX * -26;
  const cy = h * 0.52 + smoothY * -18;
  const rx = Math.min(w * 0.44, 540);
  const ry = Math.min(h * 0.34, 280);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.18 + smoothX * 0.04);
  const grad = ctx.createLinearGradient(-rx, 0, rx, 0);
  grad.addColorStop(0, "rgba(214, 154, 62, 0.04)");
  grad.addColorStop(0.5, "rgba(240, 186, 98, 0.22)");
  grad.addColorStop(1, "rgba(180, 110, 32, 0.05)");
  ctx.strokeStyle = grad;
  ctx.lineWidth = 42;
  ctx.filter = "blur(18px)";
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Subtle starfield
  for (const s of stars) {
    const px = (s.x * w + smoothX * -22 * s.depth + w) % w;
    const py = (s.y * h + smoothY * -16 * s.depth + h) % h;
    const twinkle = 0.75 + 0.25 * Math.sin(t * 0.0015 + s.x * 40);
    ctx.fillStyle = `rgba(255, 248, 232, ${s.alpha * twinkle})`;
    ctx.beginPath();
    ctx.arc(px, py, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

// Waitlist feedback (connect to your API endpoint if needed)
const waitlistForm = document.getElementById("waitlistForm");
const waitlistStatus = document.getElementById("waitlistStatus");
waitlistForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("waitlistEmail").value.trim();
  waitlistStatus.textContent = `Added ${email} to the waitlist preview.`;
  waitlistForm.reset();
});

// Login modal controls
const loginModal = document.getElementById("loginModal");
const openLogin = document.getElementById("openLogin");
const closeLogin = document.getElementById("closeLogin");
const loginForm = document.getElementById("loginForm");
const loginStatus = document.getElementById("loginStatus");

function setModalOpen(open) {
  loginModal.classList.toggle("open", open);
  loginModal.setAttribute("aria-hidden", String(!open));
}

openLogin.addEventListener("click", () => setModalOpen(true));
closeLogin.addEventListener("click", () => setModalOpen(false));
loginModal.addEventListener("click", (e) => {
  if (e.target === loginModal) setModalOpen(false);
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setModalOpen(false);
});

if (new URLSearchParams(location.search).get("login") === "1") {
  setModalOpen(true);
}

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  loginStatus.textContent = `If ${email} is invited, an access link will be sent.`;
  loginForm.reset();
});
