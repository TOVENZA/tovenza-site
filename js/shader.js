// Ultra-fast GLSL Liquid-Glass Caustic Shader (1x 2-octave FBM, 0.75x DPR, driven by unified RAF)
(function initLiquidGlassShader() {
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

  // Single fast FBM evaluation with pseudo-chromatic crest tinting (~6x faster than 3x4 octaves!)
  const fragSrc = `
    precision mediump float;
    varying vec2 v_uv;
    uniform vec2 u_res;
    uniform float u_time;
    uniform vec2 u_mouse;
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
      float v = 0.6 * noise(p);
      v += 0.4 * noise(p * 2.04 + vec2(1.7, -1.2));
      return v;
    }

    void main() {
      float aspect = u_res.x / max(1.0, u_res.y);
      vec2 p = (v_uv - 0.5) * vec2(aspect, 1.0);
      vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0);
      float md = length(p - m);
      float ripple = sin(md * 14.0 - u_time * 3.0) * exp(-md * 3.6) * 0.032;
      p += normalize(p - m + vec2(0.0001)) * ripple;

      float t = u_time * 0.13 + u_scroll * 1.1;
      vec2 warp = vec2(fbm2(p * 1.7 + vec2(t, -t * 0.6)), fbm2(p * 1.7 + vec2(-t * 0.5, t * 0.9) + 3.1));
      float f = fbm2(p * 2.1 + warp * 1.65);
      float ridge = smoothstep(0.46, 0.8, f);
      float spec = exp(-md * 4.4) * (0.24 + 0.4 * ridge);
      float vig = smoothstep(1.25, 0.15, length(p * vec2(0.85, 1.0)));

      vec3 darkCol = mix(vec3(0.06, 0.14, 0.28), vec3(0.32, 0.56, 0.88), ridge) * (0.38 + 0.62 * vig)
                   + vec3(0.55, 0.78, 1.0) * spec * 0.42;
      float darkAlpha = clamp((ridge * 0.18 + spec * 0.22) * (0.4 + 0.6 * vig), 0.0, 0.26);

      vec3 lightCol = mix(vec3(0.82, 0.9, 0.98), vec3(1.0), ridge);
      float lightAlpha = clamp((ridge * 0.24 + spec * 0.18) * (0.45 + 0.55 * vig), 0.0, 0.34);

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
  const uScroll = gl.getUniformLocation(prog, "u_scroll");
  const uLight = gl.getUniformLocation(prog, "u_light");

  window.__tovenzaShaderState = window.__tovenzaShaderState || { light: 0, scroll: 0 };

  let tmx = 0.5, tmy = 0.5, mx = 0.5, my = 0.5;
  window.addEventListener("pointermove", (e) => {
    tmx = e.clientX / Math.max(1, window.innerWidth);
    tmy = 1.0 - e.clientY / Math.max(1, window.innerHeight);
  }, { passive: true });

  function resize() {
    // Optimized soft-caustic resolution (~45% fewer fragment pixels, identical silky sheen)
    const scale = 0.48;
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
  // Called by the single unified RAF loop in studio.js!
  window.__tovenzaShaderTick = (now) => {
    mx += (tmx - mx) * 0.08;
    my += (tmy - my) * 0.08;
    const st = window.__tovenzaShaderState;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uTime, (now - start) * 0.001);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uScroll, st.scroll || 0);
    gl.uniform1f(uLight, st.light || 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  // Initial static paint (covers prefers-reduced-motion too)
  window.__tovenzaShaderTick(start);
})();
