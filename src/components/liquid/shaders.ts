export const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

/** Capsules one pass can paint. */
export const MAX_SEGMENTS = 12

// Phones need highp for the clock and positions, where they have it. Samplers too:
// they default to lowp, which would crush the half-float simulation
const PRECISION = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
precision highp sampler2D;
#else
precision mediump float;
#endif
`

// A hash without sin(), which drifts at large inputs and shows as notches in the edges
const NOISE = `
float hash(vec2 p) {
  vec3 q = fract(mod(p, 256.0).xyx * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
`

// The new capsules of this step, shared by everything that paints
const SEGMENTS = `
uniform vec4 uSegment[${MAX_SEGMENTS}];  // from.xy, to.xy in CSS px
uniform vec4 uPaint[${MAX_SEGMENTS}];    // push.xy, radius, unused
float distanceTo(vec2 p, vec4 s) {
  vec2 a = s.xy, ab = s.zw - a;
  float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 0.001), 0.0, 1.0);
  return length(p - a - ab * h);
}
// 0.5, the edge of the liquid, lands exactly on the radius
float ink(vec2 p, float v) {
  for (int i = 0; i < ${MAX_SEGMENTS}; i++) {
    float r = uPaint[i].z;
    if (r > 0.0) v = max(v, 1.0 - smoothstep(0.0, r * 2.0, distanceTo(p, uSegment[i])));
  }
  return v;
}
`

/** Without half floats: one step of an 8-bit trail that drifts, fades and takes the new capsules. */
export const TRAIL = `
${PRECISION}
uniform sampler2D uPrev;
uniform vec2 uSize;     // trail texture, texels
uniform vec2 uRes;      // hero, CSS px
uniform float uFade;
uniform float uFlow;    // px of drift this step
uniform float uTime;
${NOISE}
${SEGMENTS}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 p = uv * uRes;
  vec2 q = p / 60.0 + uTime * 0.0004;
  vec2 drift = vec2(noise(q), noise(q + 17.0)) - 0.5;
  float v = max(texture2D(uPrev, uv - drift * uFlow / uRes).r - uFade, 0.0);
  gl_FragColor = vec4(ink(p, v), 0.0, 0.0, 1.0);
}
`

// The stable fluid, one shader per pass. Velocity is in CSS px per second
const GRID = `
${PRECISION}
uniform vec2 uSize;  // of the target, texels
uniform vec2 uRes;   // hero, CSS px
uniform vec2 uTexel; // one velocity texel in uv
uniform float uDt;   // seconds
`

const neighbours = (name: string) => `
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 x = vec2(uTexel.x, 0.0), y = vec2(0.0, uTexel.y);
  vec4 L = texture2D(${name}, uv - x), R = texture2D(${name}, uv + x);
  vec4 B = texture2D(${name}, uv - y), T = texture2D(${name}, uv + y);
`

export const ADVECT_VELOCITY = `
${GRID}
uniform sampler2D uVelocity;
${SEGMENTS}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 v = texture2D(uVelocity, uv - texture2D(uVelocity, uv).xy * uDt / uRes).xy;
  v *= exp(-3.0 * uDt);
  vec2 p = uv * uRes;
  for (int i = 0; i < ${MAX_SEGMENTS}; i++) {
    float r = uPaint[i].z;
    if (r > 0.0) {
      v = mix(v, uPaint[i].xy, 1.0 - smoothstep(0.0, r * 1.6, distanceTo(p, uSegment[i])));
    }
  }
  gl_FragColor = vec4(v, 0.0, 1.0);
}
`

export const CURL = `
${GRID}
uniform sampler2D uVelocity;
void main() {
  ${neighbours('uVelocity')}
  gl_FragColor = vec4(0.5 * (R.y - L.y - T.x + B.x), 0.0, 0.0, 1.0);
}
`

// Gives back the small swirls that the grid smooths away
export const VORTICITY = `
${GRID}
uniform sampler2D uVelocity, uCurl;
void main() {
  ${neighbours('uCurl')}
  float c = texture2D(uCurl, uv).x;
  vec2 f = vec2(abs(T.x) - abs(B.x), abs(L.x) - abs(R.x));
  f *= 5.0 * c / (length(f) + 0.001);
  vec2 v = texture2D(uVelocity, uv).xy + f * uDt;
  gl_FragColor = vec4(clamp(v, -1500.0, 1500.0), 0.0, 1.0);
}
`

export const DIVERGENCE = `
${GRID}
uniform sampler2D uVelocity;
void main() {
  ${neighbours('uVelocity')}
  gl_FragColor = vec4(0.5 * (R.x - L.x + T.y - B.y), 0.0, 0.0, 1.0);
}
`

export const PRESSURE = `
${GRID}
uniform sampler2D uPressure, uDivergence;
uniform float uKeep; // below 1 on the first iteration: last step's pressure, faded
void main() {
  ${neighbours('uPressure')}
  float p = (uKeep * (L.x + R.x + B.x + T.x) - texture2D(uDivergence, uv).x) * 0.25;
  gl_FragColor = vec4(p, 0.0, 0.0, 1.0);
}
`

export const GRADIENT = `
${GRID}
uniform sampler2D uPressure, uVelocity;
void main() {
  ${neighbours('uPressure')}
  vec2 v = texture2D(uVelocity, uv).xy - 0.5 * vec2(R.x - L.x, T.x - B.x);
  gl_FragColor = vec4(v, 0.0, 1.0);
}
`

/** The dye is the mask: carried by the flow, melting, and fed by the new capsules. */
export const ADVECT_DYE = `
${GRID}
uniform sampler2D uVelocity, uDye;
${SEGMENTS}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  float v = texture2D(uDye, uv - texture2D(uVelocity, uv).xy * uDt / uRes).r;
  // the linear part makes sure it really reaches zero
  v = max(v * exp(-0.24 * uDt) - 0.25 * uDt, 0.0);
  gl_FragColor = vec4(ink(uv * uRes, v), 0.0, 0.0, 1.0);
}
`

export const SCENE = `
${PRECISION}
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform sampler2D uTrail;
uniform vec2 uTrailSize;      // texels
uniform sampler2D uImgFormal, uImgFun, uRelief, uShadow, uWordFormal, uWordFun;
uniform vec4 uPortrait, uRectFormal, uRectFun;  // x, y, w, h in CSS px
uniform vec3 uGroundFormal, uGroundFun;
uniform vec2 uLook;
uniform float uSettle;        // 1: level and bare, pixel for pixel the plain picture
uniform float uBase;          // the side that shows: 0 formal, 1 fun
uniform vec4 uBlob;           // fixed drop: x, y, radius (0: none), unused
uniform vec4 uSweep[3];       // x, y, radius, target (0 or 1); unused: target < 0
${NOISE}
// Cubic B-spline from four linear reads: no facets where the small texture is blown up
float smoothRead(vec2 uv) {
  vec2 st = uv * uTrailSize - 0.5;
  vec2 i = floor(st), f = st - i;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0;
  vec2 w3 = f * f * f / 6.0;
  vec2 g0 = w0 + w1, g1 = 1.0 - g0;
  vec2 a = (i - 0.5 + w1 / g0) / uTrailSize;
  vec2 b = (i + 1.5 + w3 / g1) / uTrailSize;
  return g0.y * (g0.x * texture2D(uTrail, a).r + g1.x * texture2D(uTrail, vec2(b.x, a.y)).r)
       + g1.y * (g0.x * texture2D(uTrail, vec2(a.x, b.y)).r + g1.x * texture2D(uTrail, b).r);
}

const float SOFT = 2.0;

float liquidMask(vec2 p) {
  float m = 0.0;
  vec2 uv = p / uRes;
  if (texture2D(uTrail, uv).r > 0.2) {
    // a soft edge of SOFT px, whatever the slope of the dye here: the two sides melt together
    vec2 t = 1.0 / uTrailSize;
    vec2 slope = vec2(
      texture2D(uTrail, uv + vec2(t.x, 0.0)).r - texture2D(uTrail, uv - vec2(t.x, 0.0)).r,
      texture2D(uTrail, uv + vec2(0.0, t.y)).r - texture2D(uTrail, uv - vec2(0.0, t.y)).r
    ) / (2.0 * t * uRes);
    m = clamp((smoothRead(uv) - 0.5 - 0.7 * uSettle) / max(length(slope) * SOFT, 0.004) + 0.5, 0.0, 1.0);
  }
  if (uBlob.z > 0.0) {
    vec2 d = p - uBlob.xy;
    float a = atan(d.y, d.x);
    float r = uBlob.z * (1.0 + 0.07 * sin(2.0 * a) - 0.05 * sin(3.0 * a) + 0.03 * sin(5.0 * a));
    m = max(m, clamp((r - length(d)) * uDpr + 0.5, 0.0, 1.0));
  }
  return m;
}

vec4 inRect(sampler2D tex, vec2 uv) {
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  return texture2D(tex, uv) * inside.x * inside.y;
}

// Both portraits are one stiff relief that leans a few degrees towards the pointer. The light on
// it never moves: shading belongs to the photos
vec2 tilt(vec2 p) {
  vec2 uv = (p - uPortrait.xy) / uPortrait.zw;
  if (uv.x < -0.05 || uv.x > 1.05 || uv.y < -0.05) return uv;
  // the side that leans away gets smaller; the hips are the hinge, so the bottom edge stays put
  vec2 q = uv - vec2(0.5, 1.0);
  uv += q * (uLook.x * q.x * 0.045 + uLook.y * q.y * 0.03);
  uv -= (texture2D(uRelief, uv).r - 0.38) * uLook * vec2(0.03, 0.017);
  uv.y = min(uv.y, 0.998);
  return uv;
}

vec3 layer(vec2 p, vec2 uv, vec3 ground, sampler2D word, vec4 wr, sampler2D img, vec2 side) {
  // the word is on the wall behind: it moves a little against the portrait
  vec4 w = inRect(word, (p + uLook * vec2(8.0, 4.0) - wr.xy) / wr.zw);
  // a faint shadow on that wall; the texture has a 64 px margin around 512 x 648
  vec2 s = (p - uPortrait.xy) / uPortrait.zw - vec2(0.022, 0.03) + uLook * vec2(0.01, 0.005);
  w *= 1.0 - uSettle;
  float shade = (1.0 - uSettle) * dot(texture2D(uShadow, (s * vec2(512.0, 648.0) + 64.0) / vec2(640.0, 776.0)).rg, side);
  vec3 col = w.rgb + ground * (1.0 - w.a);
  col *= 1.0 - shade * vec3(0.2, 0.2, 0.16);
  vec4 c = inRect(img, uv);
  return c.rgb + col * (1.0 - c.a);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float m = mix(uBase, 1.0 - uBase, liquidMask(p));  // the liquid shows the other side
  // ... on a wall close to this side's own colour: its full colour comes with the sweep
  float veil = 0.65;
  for (int i = 0; i < 3; i++) {
    vec4 s = uSweep[i];
    if (s.w < 0.0) continue;
    vec2 d = p - s.xy;
    float a = atan(d.y, d.x);
    float wave = 16.0 * sin(a * 7.0 + uTime * 0.007)
      + 28.0 * (noise(p / 60.0 + uTime * 0.002) - 0.5);
    float swept = smoothstep(-1.0, 1.0, s.z - length(d) - wave);
    m = mix(m, s.w, swept);
    veil *= 1.0 - swept;
  }
  // Only the layer that shows is worked out; both only along the edge between them
  vec3 formal = vec3(0.0), fun = vec3(0.0);
  vec2 uv = tilt(p);
  vec3 wallFormal = mix(uGroundFormal, uGroundFun, veil * uBase);
  vec3 wallFun = mix(uGroundFun, uGroundFormal, veil * (1.0 - uBase));
  if (m < 1.0) formal = layer(p, uv, wallFormal, uWordFormal, uRectFormal, uImgFormal, vec2(1, 0));
  if (m > 0.0) fun = layer(p, uv, wallFun, uWordFun, uRectFun, uImgFun, vec2(0, 1));
  gl_FragColor = vec4(mix(formal, fun, m), 1.0);
}
`
