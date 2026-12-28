// Synthesized Crystalline Web Audio Soundscape (Zero MP3 files, A+ CSP safe, default MUTED)
(function initTovenzaAudio() {
  const toggleBtn = document.getElementById("soundToggle");
  if (!toggleBtn) return;

  let ctx = null;
  let master = null;
  let droneOscs = [];
  let filter = null;
  let enabled = false;

  const CHORD = [130.81, 196.0, 261.63, 329.63]; // Serene C major 7th crystalline harmonic base

  function ensureAudio() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0.0001;

    filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 520;
    filter.Q.value = 1.2;

    filter.connect(master);
    master.connect(ctx.destination);

    droneOscs = CHORD.map((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i % 2 === 0 ? "sine" : "triangle";
      osc.frequency.value = freq;
      g.gain.value = i === 0 ? 0.08 : 0.032;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return { osc, g, base: freq };
    });
  }

  function chime(freq = 783.99, dur = 0.85, vol = 0.032) {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.008, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function setEnabled(next) {
    enabled = next;
    toggleBtn.classList.toggle("is-on", enabled);
    toggleBtn.setAttribute("aria-pressed", String(enabled));
    const label = toggleBtn.querySelector(".sound-label");
    if (label) label.textContent = enabled ? "Sound On" : "Sound";
    try { localStorage.setItem("tovenza-sound", enabled ? "1" : "0"); } catch {}

    if (enabled) {
      ensureAudio();
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.exponentialRampToValueAtTime(0.18, now + 0.9);
      chime(659.25, 1.1, 0.036);
    } else if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    }
  }

  toggleBtn.addEventListener("click", () => setEnabled(!enabled));

  // Subtle crystalline harmonic breathing synced to scroll progress
  window.addEventListener("scroll", () => {
    if (!enabled || !filter || !ctx) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.max(0, Math.min(1, window.scrollY / max));
    const freq = 420 + p * 680;
    filter.frequency.setTargetAtTime(freq, ctx.currentTime, 0.2);
  }, { passive: true });

  // Delicate chime hook for floating deck & buttons
  window.__tovenzaChime = (idx = 0) => {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    chime(notes[Math.abs(idx) % notes.length], 0.72, 0.026);
  };

  document.addEventListener("click", (e) => {
    const target = e.target.closest(".deck-btn, .deck-dot, .jump-pill, .glass-pill");
    if (target && target !== toggleBtn) chime(587.33, 0.55, 0.022);
  });
})();
