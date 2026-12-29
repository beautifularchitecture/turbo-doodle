"use client";

import { useEffect, useRef } from "react";

const vertex = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";

// Red velvet: soft folds from layered waves, lit from the upper left. The pointer presses into the cloth.
const fragment = `
precision highp float;
uniform vec2 size;
uniform vec2 pointer;
uniform float time;
uniform float press;
uniform float scroll;

float folds(vec2 p) {
  p.y += scroll;
  float t = time * 0.06;
  p += 0.42 * vec2(sin(p.y * 1.3 + t), cos(p.x * 1.1 - t));
  p += 0.24 * vec2(sin(p.y * 2.7 - t * 1.4 + 1.0), cos(p.x * 2.3 + t));
  float a = sin(p.x * 2.1 + p.y * 1.5 + 0.8 * sin(p.y * 1.2 + t));
  float b = sin(p.x * 4.4 - p.y * 2.4 + 1.4 * sin(p.x * 1.6 - t));
  float c = sin(p.x * 3.1 + p.y * 5.2 + 2.0 * a + t);
  // Rounded ridges, like cloth that has been gathered and let go.
  float ridge = 1.0 - sqrt(b * b + 0.06);
  float crease = 1.0 - sqrt(c * c + 0.1);
  return a * 0.13 + ridge * 0.1 + crease * 0.045 * (0.6 + 0.4 * a);
}

float height(vec2 p) {
  vec2 d = p - pointer;
  float r = length(d);
  float ripple = press * exp(-r * r * 5.0) * (0.13 - 0.025 * sin(r * 22.0 - time * 4.0));
  return folds(p) - ripple;
}

void main() {
  vec2 p = gl_FragCoord.xy / size.y;
  float e = 0.004;
  float h = height(p);
  vec3 n = normalize(vec3(h - height(p + vec2(e, 0.0)), h - height(p + vec2(0.0, e)), e * 1.7));
  vec3 light = normalize(vec3(-0.45, 0.65, 0.75));
  float diffuse = clamp(dot(n, light), 0.0, 1.0);
  float shine = pow(clamp(dot(n, normalize(light + vec3(0.0, 0.0, 1.0))), 0.0, 1.0), 26.0);
  vec3 shade = mix(vec3(0.17, 0.014, 0.04), vec3(0.5, 0.065, 0.13), smoothstep(0.1, 0.9, diffuse));
  gl_FragColor = vec4(min(shade + shine * 0.07, 1.0), 1.0);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

/** Moving red velvet behind the top of the homepage. A still photo of cloth, tinted red, shows underneath if WebGL is unavailable. */
export function SilkBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const u = {
      size: uniform("size"), pointer: uniform("pointer"), time: uniform("time"),
      press: uniform("press"), scroll: uniform("scroll"),
    };

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const target = { x: 0.8, y: 0.5, press: 0 };
    const now = { ...target };
    let frame = 0;
    let last = 0;

    const draw = (ms: number) => {
      gl.uniform2f(u.size, canvas.width, canvas.height);
      gl.uniform2f(u.pointer, now.x, now.y);
      gl.uniform1f(u.time, ms / 1000);
      gl.uniform1f(u.press, now.press);
      gl.uniform1f(u.scroll, reduced.matches ? 0 : -scrollY / innerHeight / 4);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (ms: number) => {
      frame = requestAnimationFrame(loop);
      // Silk moves slowly, so 30 frames a second is enough and saves battery.
      if (ms - last < 30) return;
      last = ms;
      now.x += (target.x - now.x) * 0.12;
      now.y += (target.y - now.y) * 0.12;
      now.press += (target.press - now.press) * 0.06;
      target.press *= 0.985;
      draw(ms);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (reduced.matches) draw(0);
      else if (!document.hidden) frame = requestAnimationFrame(loop);
    };
    const resize = () => {
      // Soft folds need few pixels: draw small and let the browser scale up.
      const scale = Math.min(1, 900 / Math.max(canvas.clientWidth, canvas.clientHeight));
      canvas.width = Math.max(1, canvas.clientWidth * scale);
      canvas.height = Math.max(1, canvas.clientHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw(last);
    };
    const move = (e: PointerEvent) => {
      target.x = e.clientX / canvas.clientHeight;
      target.y = 1 - e.clientY / canvas.clientHeight;
      target.press = 1;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", start);
    reduced.addEventListener("change", start);
    start();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", start);
      reduced.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={ref} className="silk" aria-hidden="true" />;
}
