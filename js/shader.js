// Museum-Grade Optical Obsidian & Alabaster Caustic Shader (fast 1x2-octave FBM + velocity ripple)
(function initOpticalShader() {
  const canvas = document.getElementById("gl-shader");
  if (!canvas) return;

  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
  if (!gl) { canvas.remove(); return; }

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
    uniform float u_vel;
    uniform float u_scroll;
    uniform float u_light;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }
    float fbm2(vec2 p) {
      float v = 0.62 * noise(p);
      v += 0.38 * noise(p * 2.06 + vec2(1.7, -1.2));
      return v;
    }

    void main() {
      float aspect = u_res.x / max(1.0, u_res.y);
      vec2 p = (v_uv - 0.5) * vec2(aspect, 1.0);
      vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0);
      float md = length(p - m);

      // Subtle velocity-weighted optical ripple wake (never neon screensaver!)
      float amp = 0.018 + min(0.032, u_vel * 0.045);
      float ripple = sin(md * 16.0 - u_time * 3.2) * exp(-md * 3.8) * amp;
      p += normalize(p - m + vec2(0.0001)) * ripple;

      float t = u_time * 0.095 + u_scroll * 0.9;
      vec2 warp = vec2(fbm2(p * 1.45 + vec2(t, -t * 0.55)), fbm2(p * 1.45 + vec2(-t * 0.45, t * 0.7) + 2.9));
      float f = fbm2(p * 1.85 + warp * 1.4);
      float caustic = smoothstep(0.56, 0.88, f);
      float spec = exp(-md * 4.8) * (0.16 + 0.28 * caustic);

      // Directional museum key-light sweep across scroll
      float beamPos = mix(-0.42, 0.38, u_scroll);
      float beam = exp(-pow((p.x * 0.85 - p.y * 0.55) - beamPos, 2.0) * 6.5) * 0.14;
      float vig = smoothstep(1.18, 0.12, length(p * vec2(0.82, 0.98)));

      // Smoked Obsidian + restrained silver-ivory metallic sheen (zero cobalt wash!)
      vec3 darkCol = mix(vec3(0.07, 0.08, 0.11), vec3(0.72, 0.76, 0.84), caustic) * (0.35 + 0.65 * vig)
                   + vec3(0.86, 0.89, 0.94) * (spec + beam) * 0.55;
      float darkAlpha = clamp((caustic * 0.13 + spec * 0.16 + beam * 0.35) * (0.35 + 0.65 * vig), 0.0, 0.21);

      // Warm Gallery Alabaster subtle paper sheen
      vec3 lightCol = mix(vec3(0.90, 0.89, 0.86), vec3(1.0, 0.99, 0.97), caustic);
      float lightAlpha = clamp((caustic * 0.18 + spec * 0.10 + beam * 0.25) * (0.45 + 0.55 * vig), 0.0, 0.24);

      gl_FragColor = vec4(mix(darkCol, lightCol, u_light), mix(darkAlpha, lightAlpha, u_light));
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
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
  const uVel = gl.getUniformLocation(prog, "u_vel");
  const uScroll = gl.getUniformLocation(prog, "u_scroll");
  const uLight = gl.getUniformLocation(prog, "u_light");

  window.__tovenzaShaderState = window.__tovenzaShaderState || { light: 0, scroll: 0 };

  let tmx = 0.5, tmy = 0.5, mx = 0.5, my = 0.5, vel = 0;
  window.addEventListener("pointermove", (e) => {
    const nx = e.clientX / Math.max(1, window.innerWidth);
    const ny = 1.0 - e.clientY / Math.max(1, window.innerHeight);
    vel = Math.min(1.0, vel + Math.hypot(nx - tmx, ny - tmy) * 3.8);
    tmx = nx;
    tmy = ny;
  }, { passive: true });

  function resize() {
    const scale = 0.65;
    const w = Math.max(1, Math.floor(window.innerWidth * scale));
    const h = Math.max(1, Math.floor(window.innerHeight * scale));
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uRes, w, h);
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  const start = performance.now();
  window.__tovenzaShaderTick = (now) => {
    mx += (tmx - mx) * 0.08;
    my += (tmy - my) * 0.08;
    vel *= 0.92;
    const st = window.__tovenzaShaderState;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uTime, (now - start) * 0.001);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uVel, vel);
    gl.uniform1f(uScroll, st.scroll || 0);
    gl.uniform1f(uLight, st.light || 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  window.__tovenzaShaderTick(start);
})();
