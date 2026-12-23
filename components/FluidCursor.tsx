'use client';

import { useEffect, useRef } from 'react';

// A glowing smoke trail that follows the mouse: a small stable-fluids simulation on WebGL2
// (after Pavel Dobryakov's MIT-licensed WebGL-Fluid-Simulation). It only draws over the red hero;
// everywhere else SquareCursor takes over. Mouse-only; skipped for touch and reduced motion (SmokeTrail
// only loads this file when it can run). The render loop sleeps once the trail has faded, so an idle page costs nothing.

const config = {
  simResolution: 128,
  dyeResolution: 512,
  densityDissipation: 2.2, // lower = the trail lingers longer
  velocityDissipation: 1.8,
  pressure: 0.8,
  pressureIterations: 10, // 20 looked the same and doubled the per-frame draw calls
  curl: 1.2,
  splatRadius: 0.06, // percent of the shorter side
  splatForce: 1700,
  idleMs: 2200, // the trail is invisible (~1%) by then at this dissipation
};

const onRed = [0.86, 0.06, 0.1]; // drawn as ~#ff121e; SquareCursor uses the same colour off the hero
// The colour in use: --smoke of the current colour variant (globals.css), read once and again when
// ColorSwitch announces a change. It stays onRed if the token is missing.
let smoke = onRed;
const readSmoke = () => {
  const parts = getComputedStyle(document.documentElement).getPropertyValue('--smoke').trim().split(/\s+/).map(Number);
  smoke = parts.length === 3 && parts.every(Number.isFinite) ? parts : onRed;
};
const intensity = 0.35;

const vertexSource = `
precision highp float;
attribute vec2 aPosition;
varying vec2 vUv, vL, vR, vT, vB;
uniform vec2 texelSize;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const fragmentSources = {
  splat: `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTarget;
uniform float aspectRatio, radius;
uniform vec3 color;
uniform vec2 point;
void main () {
  vec2 p = vUv - point;
  p.x *= aspectRatio;
  gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + exp(-dot(p, p) / radius) * color, 1.0);
}`,
  advection: `
precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity, uSource;
uniform vec2 texelSize;
uniform float dt, dissipation;
void main () {
  vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
  gl_FragColor = texture2D(uSource, coord) / (1.0 + dissipation * dt);
}`,
  divergence: `
precision mediump float;
varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uVelocity, vL).x;
  float R = texture2D(uVelocity, vR).x;
  float T = texture2D(uVelocity, vT).y;
  float B = texture2D(uVelocity, vB).y;
  vec2 C = texture2D(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`,
  curl: `
precision mediump float;
varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uVelocity, vL).y;
  float R = texture2D(uVelocity, vR).y;
  float T = texture2D(uVelocity, vT).x;
  float B = texture2D(uVelocity, vB).x;
  gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`,
  vorticity: `
precision highp float;
varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uVelocity, uCurl;
uniform float curl, dt;
void main () {
  float L = texture2D(uCurl, vL).x;
  float R = texture2D(uCurl, vR).x;
  float T = texture2D(uCurl, vT).x;
  float B = texture2D(uCurl, vB).x;
  float C = texture2D(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 velocity = texture2D(uVelocity, vUv).xy + force * dt;
  gl_FragColor = vec4(clamp(velocity, -1000.0, 1000.0), 0.0, 1.0);
}`,
  pressure: `
precision mediump float;
varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uPressure, uDivergence;
void main () {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  float divergence = texture2D(uDivergence, vUv).x;
  gl_FragColor = vec4((L + R + B + T - divergence) * 0.25, 0.0, 0.0, 1.0);
}`,
  gradientSubtract: `
precision mediump float;
varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uPressure, uVelocity;
void main () {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  vec2 velocity = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}`,
  scale: `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTexture;
uniform float value;
void main () { gl_FragColor = value * texture2D(uTexture, vUv); }`,
  // Straight (non-premultiplied) output: the brightest channel sets opacity, so the trail keeps
  // its colour on both light and dark backgrounds instead of only glowing on black.
  display: `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTexture;
void main () {
  vec3 c = texture2D(uTexture, vUv).rgb;
  float m = max(c.r, max(c.g, c.b));
  gl_FragColor = vec4(c / max(m, 0.0001), clamp(m, 0.0, 0.7));
}`,
} as const;

type ProgramName = keyof typeof fragmentSources;
type Program = { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation | null> };
type Target = { fbo: WebGLFramebuffer; texture: WebGLTexture; width: number; height: number; texel: [number, number] };
type DoubleTarget = { read: Target; write: Target; swap: () => void };

export function FluidCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    readSmoke();
    window.addEventListener('sp-color', readSmoke);
    return () => window.removeEventListener('sp-color', readSmoke);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false, depth: false, stencil: false });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) return;

    // ---------- setup ----------
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const vertex = compile(gl.VERTEX_SHADER, vertexSource);
    const programs = {} as Record<ProgramName, Program>;
    for (const name of Object.keys(fragmentSources) as ProgramName[]) {
      const program = gl.createProgram()!;
      gl.attachShader(program, vertex);
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSources[name]));
      gl.bindAttribLocation(program, 0, 'aPosition');
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
      const uniforms: Program['uniforms'] = {};
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < count; i++) {
        const uniformName = gl.getActiveUniform(program, i)!.name;
        uniforms[uniformName] = gl.getUniformLocation(program, uniformName);
      }
      programs[name] = { program, uniforms };
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    const blit = (target: Target | null) => {
      if (target) {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      } else {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };

    const createTarget = (width: number, height: number): Target => {
      const texture = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { fbo, texture, width, height, texel: [1 / width, 1 / height] };
    };

    const createDouble = (width: number, height: number): DoubleTarget => {
      const pair = { read: createTarget(width, height), write: createTarget(width, height) } as DoubleTarget;
      pair.swap = () => ([pair.read, pair.write] = [pair.write, pair.read]);
      return pair;
    };

    const resolution = (base: number) => {
      const aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
      const min = Math.round(base);
      const max = Math.round(base * Math.max(aspect, 1 / aspect));
      return aspect > 1 ? { width: max, height: min } : { width: min, height: max };
    };

    let velocity: DoubleTarget, dye: DoubleTarget, pressure: DoubleTarget, divergence: Target, curl: Target;
    const allTargets: Target[] = [];
    const deleteTargets = () => {
      for (const t of allTargets.splice(0)) {
        gl.deleteTexture(t.texture);
        gl.deleteFramebuffer(t.fbo);
      }
    };
    const initTargets = () => {
      deleteTargets();
      const sim = resolution(config.simResolution);
      const dyeRes = resolution(config.dyeResolution);
      velocity = createDouble(sim.width, sim.height);
      pressure = createDouble(sim.width, sim.height);
      dye = createDouble(dyeRes.width, dyeRes.height);
      divergence = createTarget(sim.width, sim.height);
      curl = createTarget(sim.width, sim.height);
      allTargets.push(velocity.read, velocity.write, pressure.read, pressure.write, dye.read, dye.write, divergence, curl);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      // The canvas is fixed to the viewport; window size avoids a forced layout read.
      const width = Math.floor(window.innerWidth * dpr);
      const height = Math.floor(window.innerHeight * dpr);
      if (canvas.width === width && canvas.height === height) return false;
      canvas.width = width;
      canvas.height = height;
      return true;
    };
    resize();
    initTargets();

    // ---------- helpers ----------
    const use = (name: ProgramName) => {
      gl.useProgram(programs[name].program);
      return programs[name].uniforms;
    };
    let unit = 0;
    const bind = (location: WebGLUniformLocation | null, target: Target) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, target.texture);
      gl.uniform1i(location, unit++);
    };

    const splat = (x: number, y: number, dx: number, dy: number, color: number[]) => {
      const aspect = canvas.width / canvas.height;
      let radius = config.splatRadius / 100;
      if (aspect > 1) radius *= aspect;

      unit = 0;
      let u = use('splat');
      bind(u.uTarget, velocity.read);
      gl.uniform1f(u.aspectRatio, aspect);
      gl.uniform2f(u.point, x, y);
      gl.uniform3f(u.color, dx, dy, 0);
      gl.uniform1f(u.radius, radius);
      gl.uniform2f(u.texelSize, ...velocity.read.texel);
      blit(velocity.write);
      velocity.swap();

      unit = 0;
      u = use('splat');
      bind(u.uTarget, dye.read);
      gl.uniform3f(u.color, color[0] * intensity, color[1] * intensity, color[2] * intensity);
      blit(dye.write);
      dye.swap();
    };

    const step = (dt: number) => {
      const texel = velocity.read.texel;

      unit = 0;
      let u = use('curl');
      gl.uniform2f(u.texelSize, ...texel);
      bind(u.uVelocity, velocity.read);
      blit(curl);

      unit = 0;
      u = use('vorticity');
      gl.uniform2f(u.texelSize, ...texel);
      bind(u.uVelocity, velocity.read);
      bind(u.uCurl, curl);
      gl.uniform1f(u.curl, config.curl);
      gl.uniform1f(u.dt, dt);
      blit(velocity.write);
      velocity.swap();

      unit = 0;
      u = use('divergence');
      gl.uniform2f(u.texelSize, ...texel);
      bind(u.uVelocity, velocity.read);
      blit(divergence);

      unit = 0;
      u = use('scale');
      bind(u.uTexture, pressure.read);
      gl.uniform1f(u.value, config.pressure);
      blit(pressure.write);
      pressure.swap();

      u = use('pressure');
      gl.uniform2f(u.texelSize, ...texel);
      for (let i = 0; i < config.pressureIterations; i++) {
        unit = 0;
        bind(u.uDivergence, divergence);
        bind(u.uPressure, pressure.read);
        blit(pressure.write);
        pressure.swap();
      }

      unit = 0;
      u = use('gradientSubtract');
      gl.uniform2f(u.texelSize, ...texel);
      bind(u.uPressure, pressure.read);
      bind(u.uVelocity, velocity.read);
      blit(velocity.write);
      velocity.swap();

      unit = 0;
      u = use('advection');
      gl.uniform2f(u.texelSize, ...texel);
      gl.uniform1f(u.dt, dt);
      bind(u.uVelocity, velocity.read);
      bind(u.uSource, velocity.read);
      gl.uniform1f(u.dissipation, config.velocityDissipation);
      blit(velocity.write);
      velocity.swap();

      unit = 0;
      bind(u.uVelocity, velocity.read);
      bind(u.uSource, dye.read);
      gl.uniform1f(u.dissipation, config.densityDissipation);
      blit(dye.write);
      dye.swap();
    };

    const render = () => {
      unit = 0;
      const u = use('display');
      bind(u.uTexture, dye.read);
      blit(null);
    };

    // ---------- input + loop ----------
    const pointer = { x: 0, y: 0, dx: 0, dy: 0, moved: false, ready: false };
    let frame = 0;
    let lastTime = 0;
    let lastInput = 0;
    // Set by the window resize listener; checked once per frame instead of measuring every frame.
    let sizeDirty = false;
    const onResize = () => {
      sizeDirty = true;
    };

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 1 / 60);
      lastTime = now;
      if (sizeDirty) {
        sizeDirty = false;
        if (resize()) initTargets();
      }
      if (pointer.moved) {
        pointer.moved = false;
        splat(pointer.x, pointer.y, pointer.dx * config.splatForce, pointer.dy * config.splatForce, smoke);
      }
      step(dt);
      render();
      if (now - lastInput < config.idleMs) {
        frame = requestAnimationFrame(loop);
      } else {
        // Going to sleep: wipe the canvas so a slow machine never leaves a half-faded trail on screen.
        frame = 0;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
    };

    // The hero's top and bottom in page coordinates, re-measured only when the hero changes size.
    let heroEl: Element | null = null;
    let heroBand: { top: number; bottom: number } | null = null;
    const measureHero = () => {
      const rect = heroEl?.getBoundingClientRect();
      heroBand = rect ? { top: rect.top + window.scrollY, bottom: rect.bottom + window.scrollY } : null;
    };
    const heroObserver = new ResizeObserver(measureHero);
    // The layout (and this canvas) survive client-side navigation, so the hero can appear or be replaced
    // later. Re-query only when the cached element is gone; observing it fires measureHero right away.
    const trackHero = () => {
      if (heroEl?.isConnected) return;
      heroObserver.disconnect();
      heroEl = document.querySelector('#top .surface-red');
      heroBand = null;
      if (heroEl) heroObserver.observe(heroEl);
    };
    trackHero();

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      // Hero only. Its page position is cached (heroBand), so this check never forces a layout.
      trackHero();
      const pageY = event.clientY + window.scrollY;
      if (heroBand === null || pageY < heroBand.top || pageY > heroBand.bottom) {
        // Off the hero: add nothing and let the loop fade out. Re-entry starts a fresh stroke.
        pointer.ready = false;
        return;
      }
      // The canvas is fixed to the viewport, so innerWidth/innerHeight match it without forcing layout.
      const x = event.clientX / window.innerWidth;
      const y = 1 - event.clientY / window.innerHeight;
      const aspect = canvas.width / canvas.height;
      if (pointer.ready) {
        pointer.dx = (x - pointer.x) * (aspect < 1 ? aspect : 1);
        pointer.dy = (y - pointer.y) / (aspect > 1 ? aspect : 1);
        pointer.moved = Math.abs(pointer.dx) > 0 || Math.abs(pointer.dy) > 0;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.ready = true;

      lastInput = performance.now();
      if (!frame) {
        lastTime = lastInput;
        frame = requestAnimationFrame(loop);
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      heroObserver.disconnect();
      cancelAnimationFrame(frame);
      deleteTargets();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[45] h-full w-full" />;
}
