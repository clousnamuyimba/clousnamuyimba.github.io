/**
 * GLSL for the Clous backdrop. WebGL 1 compatible (GLSL ES 1.00) so it runs on
 * older phones as well as desktop GPUs.
 */

/* ───────────────────────── Full-screen backdrop ───────────────────────── */

export const backdropVertex = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

export const backdropFragment = /* glsl */ `
precision highp float;

uniform float uTime;
uniform vec2  uRes;      // drawing-buffer size in pixels
uniform vec2  uMouse;    // pointer in aspect space: x in [-aspect, aspect], y in [-1, 1]
uniform vec2  uVelDir;   // normalised pointer direction of travel
uniform float uVel;      // smoothed pointer speed, 0..1
uniform float uScroll;   // carousel depth, 0..1 across all posts
uniform float uWarp;     // liquid transition pulse, 1 -> 0
uniform float uDim;      // reader mode dimming, 0..1
uniform vec3  uAccent;   // accent of the active post

varying vec2 vUv;

/* Hash + value noise + fractal Brownian motion */
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

/* Smooth loop through cyan -> violet -> emerald -> cyan */
vec3 iridescent(float t) {
  vec3 cyan    = vec3(0.08, 0.86, 1.00);
  vec3 violet  = vec3(0.58, 0.32, 1.00);
  vec3 emerald = vec3(0.10, 0.95, 0.62);
  t = fract(t) * 3.0;
  vec3 a = mix(cyan, violet, smoothstep(0.0, 1.0, t));
  vec3 b = mix(a, emerald, smoothstep(1.0, 2.0, t));
  return mix(b, cyan, smoothstep(2.0, 3.0, t));
}

/* Signed distance to the liquid orb: a circle whose radius is warped by
   noise. Pointer speed makes the surface more turbulent. */
float orb(vec2 p, vec2 c, float t) {
  vec2 q = p - c;
  float ang = atan(q.y, q.x);
  float wob = fbm(q * 2.2 + vec2(t * 0.15, -t * 0.11)) - 0.5;
  float r = 0.34
          + 0.035 * sin(ang * 3.0 + t * 0.7)
          + 0.02  * sin(ang * 5.0 - t * 1.1)
          + wob * (0.20 + uVel * 0.45);
  return length(q) - r;
}

void main() {
  float t = uTime;
  vec2 uv = vUv;

  /* Liquid transition: travelling ripples bend the whole frame */
  float ripple = sin(uv.y * 18.0 + t * 6.0) * 0.5 + sin(uv.x * 11.0 - t * 4.0) * 0.5;
  uv += vec2(0.035, 0.02) * ripple * uWarp;

  float aspect = uRes.x / uRes.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 2.0;

  /* The orb leans toward the pointer and sinks as you travel deeper */
  vec2 c = uMouse * 0.22 + vec2(0.0, 0.08 - uScroll * 0.18);
  float scale = 1.0 - 0.18 * smoothstep(1.0, 0.5, aspect);  // smaller on tall phones
  p /= scale;

  /* Chromatic aberration: sample the field three times, offset along the
     direction of pointer travel. Faster pointer = wider split. */
  vec2 off = uVelDir * (0.010 + uVel * 0.075 + uWarp * 0.05);
  float dR = orb(p + off, c, t);
  float dG = orb(p, c, t);
  float dB = orb(p - off, c, t);
  vec3 halo = vec3(exp(-max(dR, 0.0) * 5.5),
                   exp(-max(dG, 0.0) * 5.5),
                   exp(-max(dB, 0.0) * 5.5));

  /* Iridescent bands that swirl around the core */
  vec2 q = p - c;
  float bands = fbm(p * 1.5 + t * 0.05) * 1.3
              + atan(q.y, q.x) / 6.28318
              + t * 0.025
              + uScroll * 0.6;
  vec3 iri = iridescent(bands);
  vec3 tint = mix(iri, uAccent, 0.28);

  float inside = smoothstep(0.03, -0.06, dG);

  vec3 col = vec3(0.0196, 0.0196, 0.0314);                  /* #050508 */

  /* Faint nebula so the void is never flat */
  float neb = fbm(p * 0.7 + vec2(t * 0.015, -t * 0.01));
  col += iridescent(neb * 1.4 + 0.25) * pow(neb, 3.0) * 0.16;

  col += tint * halo * 0.42;                                 /* glow with RGB split */
  col += tint * inside * (0.22 + 0.30 * fbm(p * 3.5 - t * 0.2)); /* liquid body */
  col += vec3(0.9, 0.95, 1.0) * exp(-abs(dG) * 38.0) * 0.30; /* specular rim */
  col += uAccent * exp(-length(q) * 2.2) * 0.10;             /* accent bloom */

  /* Reader mode dims everything behind the text */
  col *= 1.0 - uDim * 0.8;

  /* Vignette + film grain */
  float vig = smoothstep(1.7, 0.35, length((vUv - 0.5) * vec2(aspect, 1.0) * 1.6));
  col *= mix(0.5, 1.0, vig);
  col += (hash(gl_FragCoord.xy + fract(t)) - 0.5) * 0.018;

  gl_FragColor = vec4(col, 1.0);
}
`;

/* ───────────────────────── Particle field ───────────────────────── */

export const particleVertex = /* glsl */ `
attribute vec3 position;   // xy: start position in [-1, 1], z: per-particle seed 0..1

uniform float uTime;
uniform float uAspect;
uniform vec2  uMouse;
uniform float uScroll;
uniform float uDim;
uniform float uDpr;
uniform float uWarp;

varying float vAlpha;
varying vec3  vColor;

void main() {
  float s = position.z;
  vec2 p = position.xy;
  p.x *= uAspect;

  /* Slow orbital drift, different for every particle */
  p += vec2(sin(uTime * 0.10 + s * 21.0), cos(uTime * 0.13 + s * 17.0)) * (0.05 + 0.06 * s);

  /* Depth parallax: near particles (large s) move more as you browse */
  p.x -= uScroll * 1.2 * (0.25 + s);
  p.x = mod(p.x + uAspect, 2.0 * uAspect) - uAspect;

  /* Pointer pushes particles away; transitions scatter them */
  vec2 d = p - uMouse;
  float dist = length(d) + 1e-4;
  p += (d / dist) * (0.16 * exp(-dist * 5.0) + uWarp * 0.05 * s);

  gl_Position = vec4(p.x / uAspect, p.y, 0.0, 1.0);
  gl_PointSize = (1.2 + s * s * 3.2) * uDpr;

  float twinkle = 0.6 + 0.4 * sin(uTime * 1.7 + s * 50.0);
  vAlpha = (0.18 + 0.62 * s) * twinkle * (1.0 - uDim * 0.75);
  vColor = mix(mix(vec3(0.08, 0.86, 1.0), vec3(0.58, 0.32, 1.0), fract(s * 3.1)),
               vec3(0.10, 0.95, 0.62), step(0.82, fract(s * 7.3)));
}
`;

export const particleFragment = /* glsl */ `
precision highp float;
varying float vAlpha;
varying vec3  vColor;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(vColor * a, a * vAlpha);
}
`;
