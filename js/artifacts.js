// Phase 3: Interactive Horizon Micro-Artifacts (Career · Astrology · Learning & Business)
(function initHorizonArtifacts() {
  // 1. Career — Role Alignment Pulse
  const cSkill = document.getElementById("careerSkill");
  const cDemand = document.getElementById("careerDemand");
  const cLev = document.getElementById("careerLev");
  const cScore = document.getElementById("careerScore");
  const cPosture = document.getElementById("careerPosture");

  function updateCareer() {
    if (!cSkill || !cDemand || !cLev || !cScore || !cPosture) return;
    const s = Number(cSkill.value);
    const d = Number(cDemand.value);
    const l = Number(cLev.value);
    const score = Math.round(s * 0.4 + d * 0.3 + l * 0.3);
    cScore.textContent = `${score}`;
    if (score >= 78) cPosture.textContent = "High conviction — double down and compound authority.";
    else if (score >= 55) cPosture.textContent = "Promising alignment — sharpen the weakest lever next.";
    else cPosture.textContent = "Diagnostic phase — clarify roots before committing speed.";
  }
  [cSkill, cDemand, cLev].forEach((el) => el && el.addEventListener("input", updateCareer));
  updateCareer();

  // 2. Astrology — Live Sidereal Ephemeris Scrub Dial (Lahiri approx.)
  const astroInput = document.getElementById("astroDay");
  const astroHand = document.getElementById("astroHand");
  const astroReadout = document.getElementById("astroReadout");
  const astroSub = document.getElementById("astroSub");
  const RASHIS = [
    "Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya",
    "Tula", "Vrischika", "Dhanu", "Makara", "Kumbha", "Meena"
  ];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function updateAstro() {
    if (!astroInput || !astroHand || !astroReadout || !astroSub) return;
    const day = Number(astroInput.value); // 0..364
    // Approximate Tropical Sun longitude minus Lahiri ayanamsa (~24.2°)
    const trop = ((day - 79) / 365.25) * 360;
    const sid = ((trop - 24.2) % 360 + 360) % 360;
    const signIdx = Math.floor(sid / 30);
    const deg = sid % 30;
    const month = MONTHS[Math.min(11, Math.floor((day / 365) * 12))];
    const dom = Math.max(1, Math.min(28, Math.floor(((day / 365) * 12 % 1) * 28) + 1));

    astroHand.setAttribute("transform", `rotate(${sid.toFixed(1)} 100 100)`);
    astroReadout.textContent = `${RASHIS[signIdx]} · ${deg.toFixed(1)}°`;
    astroSub.textContent = `${month} ${dom} · Sidereal Sun (Lahiri approx.)`;
  }
  if (astroInput) astroInput.addEventListener("input", updateAstro);
  updateAstro();

  // 3. Learning & Business — Compounding Capability Curve
  const learnInput = document.getElementById("learnYears");
  const learnYearsLabel = document.getElementById("learnYearsLabel");
  const learnPath = document.getElementById("learnCurve");
  const learnFlat = document.getElementById("learnFlat");
  const learnMult = document.getElementById("learnMult");

  function updateLearn() {
    if (!learnInput || !learnYearsLabel || !learnPath || !learnMult) return;
    const yrs = Number(learnInput.value);
    learnYearsLabel.textContent = `${yrs} yr${yrs === 1 ? "" : "s"}`;
    const mult = Math.pow(1.28, yrs);
    learnMult.textContent = `${mult.toFixed(1)}×`;

    const w = 280, h = 92, pad = 8;
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = pad + t * (w - pad * 2);
      const val = (Math.pow(1.28, t * yrs) - 1) / (Math.pow(1.28, 10) - 1);
      const y = (h - pad) - Math.min(1, val) * (h - pad * 2);
      pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    learnPath.setAttribute("d", pts.join(" "));
    if (learnFlat) {
      const yEnd = (h - pad) - (yrs / 10) * 0.24 * (h - pad * 2);
      learnFlat.setAttribute("d", `M${pad},${h - pad} L${(pad + (w - pad * 2)).toFixed(1)},${yEnd.toFixed(1)}`);
    }
  }
  if (learnInput) learnInput.addEventListener("input", updateLearn);
  updateLearn();
})();
