// Lightweight Raw WebGL GLSL Liquid-Glass / Mercury Caustic Shader
// Zero external dependencies, instant load, silky 60fps with graceful fallback.
(function initLiquidGlassShader() {
  const canvas = document.getElementById("gl-shader");
  if (!canvas) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) {
    canvas.remove();
    return;
  }

  const vertSrc = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const fragSrc = `
    precision mediump float;
    varying vec2 v_uv;
    uniform vec2 u_res;
    uniform float u_time;
    uniform vec2 u_mouse;
    uniform float u_scroll;
    uniform float u_light;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = rot * p * 2.02 + vec2(1.7, -1.2);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = v_uv;
      float aspect = u_res.x / max(1.0, u_res.y);
      vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

      // Cursor physical ripple displacement
      vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0);
      float md = length(p - m);
      float ripple = sin(md * 18.0 - u_time * 3.6) * exp(-md * 3.4) * 0.038;
      vec2 dir = normalize(p - m + vec2(0.0001));
      p += dir * ripple;

      // Liquid-glass domain warping driven by time + scroll
      float t = u_time * 0.14 + u_scroll * 1.4;
      vec2 q = vec2(
        fbm(p * 1.6 + vec2(t * 0.7, -t * 0.4)),
        fbm(p * 1.6 + vec2(-t * 0.5, t * 0.8) + 4.2)
      );
      float f = fbm(p * 2.0 + q * 1.85 + vec2(t * 0.25));

      // Chromatic dispersion / prismatic glass caustics along ridges
      float ridgeR = smoothstep(0.42, 0.78, fbm(p * 2.0 + q * 1.85 + vec2(t * 0.25 + 0.03)));
      float ridgeG = smoothstep(0.42, 0.78, f);
      float ridgeB = smoothstep(0.42, 0.78, fbm(p * 2.0 + q * 1.85 + vec2(t * 0.25 - 0.03)));
      vec3 caustic = vec3(ridgeR * 0.72, ridgeG * 0.88, ridgeB * 1.05);

      // Crisp metallic specular highlight where cursor shines across the mercury surface
      float spec = exp(-md * 4.2) * (0.28 + 0.45 * ridgeG);
      float vignette = smoothstep(1.25, 0.12, length(p * vec2(0.85, 1.05)));

      // Obsidian mode: deep luminous cyan/silver/violet glass filaments
      vec3 darkCol = caustic * vec3(0.24, 0.42, 0.68) * (0.42 + 0.58 * vignette)
                   + vec3(0.42, 0.66, 0.96) * spec * 0.55;
      float darkAlpha = clamp((ridgeG * 0.36 + spec * 0.34) * (0.45 + 0.55 * vignette), 0.0, 0.55);

      // Alabaster mode: silky pearlescent refractions
      vec3 lightCol = mix(vec3(0.82, 0.90, 0.98), vec3(1.0, 1.0, 1.0), ridgeG)
                    + vec3(0.76, 0.88, 1.0) * (ridgeR - ridgeB) * 0.4;
      float lightAlpha = clamp((ridgeG * 0.28 + spec * 0.22) * (0.4 + 0.6 * vignette), 0.0, 0.42);

      vec3 col = mix(darkCol, lightCol, u_light);
      float alpha = mix(darkAlpha, lightAlpha, u_light);

      gl_FragColor = vec4(col, alpha);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  const vs = compile(gl.VERTEX_SHADER, vertSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) { canvas.remove(); return; }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, "u_res");
  const uTime = gl.getUniformLocation(prog, "u_time");
  const uMouse = gl.getUniformLocation(prog, "u_mouse");
  const uScroll = gl.getUniformLocation(prog, "u_scroll");
  const uLight = gl.getUniformLocation(prog, "u_light");

  // Shared live state updated by studio.js
  window.__tovenzaShaderState = window.__tovenzaShaderState || { light: 0, scroll: 0 };

  let targetMx = 0.5, targetMy = 0.5, mx = 0.5, my = 0.5;
  window.addEventListener("pointermove", (e) => {
    targetMx = e.clientX / Math.max(1, window.innerWidth);
    targetMy = 1.0 - e.clientY / Math.max(1, window.innerHeight);
  }, { passive: true });

  function resize() {
    // Cap shader DPR at 1.25 for silky 60-120fps even on 5K displays (soft optical caustics don't need 3x!)
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uRes, w, h);
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  const start = performance.now();
  function frame(now) {
    mx += (targetMx - mx) * 0.08;
    my += (targetMy - my) * 0.08;
    const st = window.__tovenzaShaderState;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uTime, (now - start) * 0.001);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uScroll, st.scroll || 0);
    gl.uniform1f(uLight, st.light || 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!reducedMotion) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
