gsap.registerPlugin(ScrollTrigger);
const vid = document.getElementById("butterflyVid");

// Page-scroll parallax
gsap.to(vid, {
  yPercent: -12,
  scale: 1.16,
  ease: "none",
  scrollTrigger: {
    trigger: "body",
    start: "top top",
    end: "bottom bottom",
    scrub: 1.2
  }
});

// Subtle desktop mouse-follow drift
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
  const setX = gsap.quickTo(vid, "x", { duration: 0.7, ease: "power3.out" });
  const setY = gsap.quickTo(vid, "y", { duration: 0.7, ease: "power3.out" });

  window.addEventListener("pointermove", (e) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setX(nx * -18);
    setY(ny * -12);
  }, { passive: true });
}
