import type { CoreVariant, StatusLevel, VisualMode } from "../types";

const CORE_VARIANT_INDEX: Record<string, number> = {
  aegis: 0,
  singularity: 1,
  prism: 2,
  pulse: 3,
  hextech: 4,
  mechanicus: 5,
  ender: 6,
  void: 7,
  arc_reactor: 8,
  portal_ring: 9,
  tardis: 10,
  triforce: 11,
  sharingan: 12,
  at_field: 13,
  pokeball: 14,
  stargate: 15,
  cyberpunk: 16,
  matrix: 17,
};

const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uCpu;      // 0..1
uniform float uMem;      // 0..1
uniform float uNet;      // 0..1 normalized activity
uniform float uState;    // 0.0 nominal, 0.5 elevated, 1.0 critical
uniform float uPulse;    // 0..1 transient impulse
uniform float uMascot;   // 0.0 core mode, 1.0 mascot backdrop mode
uniform int uVariant;    // 0=aegis, 1=singularity, 2=prism, 3=pulse, 4=hextech, 5=mechanicus, 6=ender, 7=void
uniform vec2 uPointer;   // -1..1
uniform sampler2D uTex;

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
    p = rot * p * 2.04;
    a *= 0.5;
  }
  return v;
}

mat2 rot2(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

vec3 statusPalette(float st) {
  vec3 cyan  = vec3(0.22, 0.74, 0.97); // #38BDF8
  vec3 amber = vec3(0.96, 0.62, 0.04); // #F59E0B
  vec3 crit  = vec3(0.96, 0.25, 0.37); // #F43F5E
  if (st < 0.5) {
    return mix(cyan, amber, st * 2.0);
  }
  return mix(amber, crit, (st - 0.5) * 2.0);
}

float orbitalRing(vec2 p, float radius, float tilt, float rotAngle, float width, float dashFreq) {
  vec2 q = rot2(rotAngle) * p;
  q.y /= max(0.18, tilt);
  float r = length(q);
  float band = exp(-pow((r - radius) / width, 2.0));
  float ang = atan(q.y, q.x);
  float dash = smoothstep(-0.15, 0.35, sin(ang * dashFreq + uTime * (1.2 + uCpu * 2.2)));
  float sweep = pow(0.5 + 0.5 * cos(ang - uTime * (1.6 + uNet * 2.5)), 6.0);
  return band * (0.35 + 0.65 * dash + 0.85 * sweep);
}

// Hexagonal lattice distance for Prism variant
float hexEdge(vec2 p) {
  p *= 5.2;
  vec2 r = vec2(1.0, 1.7320508);
  vec2 h = r * 0.5;
  vec2 a = mod(p, r) - h;
  vec2 b = mod(p - h, r) - h;
  vec2 gv = dot(a, a) < dot(b, b) ? a : b;
  float edge = max(abs(gv.x), dot(abs(gv), normalize(r)));
  return smoothstep(0.42, 0.49, edge);
}

vec4 renderAegis(vec2 p, vec2 ptr, float t, float breath, vec3 accent, vec3 deepTint, float coreStrength) {
  vec3 col = vec3(0.0);
  float alpha = 0.0;

  float dist = length(p - ptr * 0.4);
  float halo = exp(-dist * dist * (2.25 - uPulse * 0.5)) * (0.48 + uCpu * 0.28 + uPulse * 0.35);
  col += accent * halo;
  alpha += halo * 0.65;

  float r1 = orbitalRing(p - ptr * 0.6, 0.82 * breath, 0.42, 0.35 + uTime * 0.14, 0.015, 18.0);
  float r2 = orbitalRing(p - ptr * 0.5, 0.92 * breath, 0.34, -0.72 - uTime * 0.18, 0.012, 30.0);
  float r3 = orbitalRing(p - ptr * 0.3, 0.68 * breath, 0.88, uTime * 0.08, 0.009, 6.0);
  float rings = (r1 * 0.85 + r2 * 0.65 + r3 * 0.45) * (1.0 - 0.32 * uMascot);
  col += mix(accent, vec3(0.82, 0.95, 1.0), 0.35) * rings * (0.85 + uPulse * 0.5);
  alpha += rings * 0.72;

  float dialDist = abs(length(p - ptr * 0.3) - 0.98);
  float ang = atan(p.y, p.x);
  float ticks = smoothstep(0.012, 0.002, dialDist) * smoothstep(0.65, 0.9, sin(ang * 48.0));
  col += accent * ticks * 0.38;
  alpha += ticks * 0.35;

  if (coreStrength > 0.01) {
    vec2 sp = p - ptr;
    float radius = 0.54 * breath;
    float r2s = dot(sp, sp);
    if (r2s < radius * radius) {
      float z = sqrt(max(0.0, radius * radius - r2s));
      vec3 n = normalize(vec3(sp, z));

      vec3 rn1 = n;
      rn1.xz = rot2(t * 0.48 + ptr.x * 2.2) * rn1.xz;
      rn1.yz = rot2(0.28 + ptr.y * 1.8) * rn1.yz;

      vec3 rn2 = n;
      rn2.xz = rot2(-t * 0.31) * rn2.xz;
      rn2.xy = rot2(t * 0.19) * rn2.xy;

      vec2 sphUv1 = vec2(atan(rn1.z, rn1.x) / 6.283185 + 0.5, asin(clamp(rn1.y, -1.0, 1.0)) / 3.14159 + 0.5);
      vec2 sphUv2 = vec2(atan(rn2.z, rn2.x) / 6.283185 + 0.5, asin(clamp(rn2.y, -1.0, 1.0)) / 3.14159 + 0.5);

      vec3 tex1 = texture(uTex, sphUv1 * 1.65 + vec2(t * 0.04, 0.0)).rgb;
      vec3 tex2 = texture(uTex, sphUv2 * 2.35 - vec2(0.0, t * 0.05)).rgb;

      float energyTex = max(tex1.g, tex1.b) * 0.85 + max(tex2.g, tex2.b) * 0.55;
      float plasma = fbm(sphUv1 * 5.0 + vec2(t * 0.35, -t * 0.25));

      float fresnel = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.4);
      vec3 lightDir = normalize(vec3(-0.45, 0.6, 0.72));
      float spec = pow(max(dot(n, normalize(lightDir + vec3(0.0, 0.0, 1.0))), 0.0), 28.0);
      float nucleus = exp(-r2s / (radius * radius * 0.24)) * (0.55 + 0.35 * plasma + uCpu * 0.35);
      float scan = 0.92 + 0.08 * sin(gl_FragCoord.y * 0.7 - uTime * 6.0);

      vec3 sphereCol = deepTint * (0.55 + 0.45 * plasma);
      sphereCol += accent * energyTex * (1.25 + uCpu * 0.7 + uPulse * 0.8);
      sphereCol += mix(accent, vec3(1.0), 0.55) * nucleus;
      sphereCol += mix(accent, vec3(0.88, 0.97, 1.0), 0.45) * fresnel * (1.35 + uPulse * 0.6);
      sphereCol += vec3(0.92, 0.98, 1.0) * spec * 0.42;
      sphereCol *= scan;

      float edge = smoothstep(radius, radius - 0.018, sqrt(r2s));
      col = mix(col, sphereCol, edge * coreStrength);
      alpha = max(alpha, edge * 0.96 * coreStrength);
    }
  }
  return vec4(col, alpha);
}

vec4 renderSingularity(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec3 col = vec3(0.0);
  float alpha = 0.0;
  vec2 sp = p - ptr * 0.8;
  float r = length(sp);

  // Gravitational lensing halo
  float horizon = 0.34 * breath;
  float photonRing = exp(-pow((r - horizon * 1.06) / 0.026, 2.0)) * (1.55 + uPulse * 0.7);
  float outerGlow = exp(-pow(max(0.0, r - horizon), 2.0) * 3.8) * (0.55 + uCpu * 0.35);

  // Tilted swirling accretion disk
  vec2 dp = rot2(-0.24 + ptr.x * 0.35) * sp;
  dp.y /= 0.31;
  float dr = length(dp);
  float dang = atan(dp.y, dp.x);
  float spiral = dang + 2.8 / (dr + 0.18) - t * (1.9 + uCpu * 1.4);
  vec2 diskUv = vec2(spiral / 6.283185, dr * 1.15 - t * 0.18);
  vec3 texSample = texture(uTex, diskUv).rgb;
  float swirlNoise = fbm(vec2(spiral * 1.6, dr * 4.5 - t * 0.8));
  float diskMask = smoothstep(0.32, 0.56, dr) * smoothstep(1.18, 0.68, dr);
  // Relativistic Doppler beaming (brighter on approaching side)
  float doppler = 0.65 + 0.55 * cos(dang + 0.6);
  float diskEnergy = diskMask * (0.45 + 0.85 * swirlNoise + max(texSample.g, texSample.b) * 0.9) * doppler;

  // Lensed upper & lower light arcs bending over the black hole
  float arcBand = exp(-pow((r - horizon * 1.24) / 0.075, 2.0)) * smoothstep(0.05, 0.65, abs(sp.y) / (r + 0.001));
  float arcSwirl = fbm(vec2(atan(sp.y, sp.x) * 3.0 - t, r * 6.0));

  vec3 warmCore = mix(accent, vec3(1.0, 0.82, 0.55), 0.35 + uState * 0.35);
  col += accent * outerGlow;
  col += warmCore * diskEnergy * (1.15 + uNet * 0.5 + uPulse * 0.6) * (1.0 - 0.25 * uMascot);
  col += mix(accent, vec3(1.0), 0.45) * arcBand * (0.55 + 0.7 * arcSwirl) * coreStrength;
  col += mix(accent, vec3(1.0), 0.72) * photonRing * coreStrength;

  alpha = clamp(outerGlow * 0.75 + diskEnergy * 0.9 + arcBand * 0.7 + photonRing, 0.0, 1.0);

  // Pitch-black event horizon disc in center (only in core mode)
  if (coreStrength > 0.01) {
    float holeMask = smoothstep(horizon + 0.015, horizon - 0.02, r);
    // Keep front half of accretion disk passing in front of the black hole
    float frontDisk = smoothstep(0.02, -0.08, sp.y) * diskMask * 0.78;
    float cut = holeMask * (1.0 - frontDisk) * coreStrength;
    col = mix(col, vec3(0.01, 0.015, 0.028), cut);
    alpha = max(alpha, holeMask * 0.98 * coreStrength);
  }
  return vec4(col, alpha);
}

vec4 renderPrism(vec2 p, vec2 ptr, float t, float breath, vec3 accent, vec3 deepTint, float coreStrength) {
  vec3 col = vec3(0.0);
  float alpha = 0.0;
  vec2 sp = p - ptr * 0.75;
  float r = length(sp);
  float ang = atan(sp.y, sp.x);

  // Concentric radar arcs
  float radar1 = exp(-pow((r - 0.86 * breath) / 0.014, 2.0)) * smoothstep(0.1, 0.7, sin(ang * 6.0 + t * 0.9));
  float radar2 = exp(-pow((r - 0.98 * breath) / 0.010, 2.0)) * smoothstep(0.3, 0.85, cos(ang * 12.0 - t * 1.2));
  col += accent * (radar1 * 0.85 + radar2 * 0.55);
  alpha += (radar1 + radar2) * 0.68;

  // Ambient glow
  float glow = exp(-r * r * 2.5) * (0.45 + uCpu * 0.3 + uPulse * 0.4);
  col += accent * glow;
  alpha += glow * 0.58;

  if (coreStrength > 0.01) {
    // Rotating faceted hexagonal crystal
    vec2 qp = rot2(t * 0.28 + ptr.x * 0.8) * sp;
    // Regular hexagon SDF
    vec2 k = abs(qp);
    float hexD = max(k.x * 0.866025 + k.y * 0.5, k.y) - 0.56 * breath;

    // Inner counter-rotating diamond facet
    vec2 q2 = rot2(-t * 0.42 + ptr.y * 0.7) * sp;
    float diaD = (abs(q2.x) + abs(q2.y)) * 0.7071 - 0.42 * breath;

    float crystalEdge = exp(-abs(hexD) * 58.0) * 1.45 + exp(-abs(diaD) * 65.0) * 1.1;
    float inside = smoothstep(0.012, -0.012, hexD);

    if (inside > 0.01) {
      float hexLat = hexEdge(qp + vec2(t * 0.06, -t * 0.04));
      vec3 tex = texture(uTex, qp * 0.95 + 0.5 + vec2(t * 0.05, 0.0)).rgb;
      float facet = 0.55 + 0.45 * sin(atan(qp.y, qp.x) * 3.0 + t * 1.1);
      float wave = 0.5 + 0.5 * sin(r * 18.0 - uTime * (3.5 + uCpu * 4.0));

      vec3 cCol = deepTint * (0.65 + 0.35 * facet);
      cCol += accent * hexLat * (0.85 + 0.55 * wave + uPulse * 0.7);
      cCol += accent * max(tex.g, tex.b) * 0.95;
      cCol += mix(accent, vec3(1.0), 0.6) * exp(-r * r * 8.0) * (0.65 + uCpu * 0.4);

      col = mix(col, cCol, inside * coreStrength);
      alpha = max(alpha, inside * 0.94 * coreStrength);
    }

    col += mix(accent, vec3(0.9, 0.98, 1.0), 0.5) * crystalEdge * coreStrength * (0.9 + uPulse * 0.6);
    alpha = max(alpha, clamp(crystalEdge * 0.85 * coreStrength, 0.0, 1.0));
  }

  return vec4(col, alpha);
}

vec4 renderPulse(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec3 col = vec3(0.0);
  float alpha = 0.0;
  vec2 sp = p - ptr * 0.7;
  float r = length(sp);
  float ang = atan(sp.y, sp.x);

  // Soft volumetric core bloom
  float bloom = exp(-r * r * (2.6 - uCpu * 0.7)) * (0.62 + uPulse * 0.45);
  col += accent * bloom;
  alpha += bloom * 0.65;

  // 5 harmonic waveform rings (Astra plasma ribbon style)
  float waveAccum = 0.0;
  float amp = 0.055 + uCpu * 0.095 + uNet * 0.06 + uPulse * 0.08;
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float baseR = (0.34 + fi * 0.13) * breath;
    float freq = 3.0 + fi * 2.0;
    float phase = t * (1.4 + fi * 0.45) * (mod(fi, 2.0) > 0.5 ? 1.0 : -1.0);
    float disp = sin(ang * freq + phase) * amp * (0.65 + 0.35 * cos(ang * 2.0 - t * 1.2 + fi));
    float d = abs(r - (baseR + disp));
    float ribbon = exp(-pow(d / (0.015 + 0.004 * fi), 2.0));
    float shimmer = 0.65 + 0.35 * sin(ang * 4.0 - t * 2.8 + fi * 1.3);
    waveAccum += ribbon * shimmer * (1.0 - fi * 0.12);
  }

  // Central plasma nucleus (suppressed in mascot mode)
  if (coreStrength > 0.01) {
    float n1 = fbm(sp * 4.5 + vec2(t * 0.6, -t * 0.4));
    float core = exp(-r * r * 11.5) * (0.95 + 0.5 * n1 + uPulse * 0.6);
    vec3 tex = texture(uTex, sp * 0.8 + 0.5 + vec2(t * 0.08, -t * 0.05)).rgb;
    col += mix(accent, vec3(1.0), 0.55) * core * coreStrength;
    col += accent * max(tex.g, tex.b) * exp(-r * r * 3.2) * 0.9 * coreStrength;
    alpha = max(alpha, clamp(core * 0.92 * coreStrength, 0.0, 1.0));
  }

  float ribbonScale = 1.0 - 0.25 * uMascot;
  col += mix(accent, vec3(0.85, 0.96, 1.0), 0.35) * waveAccum * 0.72 * ribbonScale;
  alpha = clamp(alpha + waveAccum * 0.68 * ribbonScale, 0.0, 1.0);

  return vec4(col, alpha);
}

// 4: League of Legends — Hextech Arcane Core (gold brass runic rings + volatile blue hex crystal)
vec4 renderHextech(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec3 col = vec3(0.0);
  float alpha = 0.0;
  vec2 sp = p - ptr * 0.75;
  float r = length(sp);
  float ang = atan(sp.y, sp.x);

  vec3 gold = vec3(0.89, 0.70, 0.28);
  vec3 hexBlue = mix(vec3(0.18, 0.80, 1.0), accent, uState * 0.7);

  // Outer brass runic rings
  float ring1 = exp(-pow((r - 0.84 * breath) / 0.018, 2.0));
  float runes = smoothstep(0.1, 0.75, sin(ang * 16.0 + t * 0.8) * cos(ang * 4.0 - t * 0.4));
  float ring2 = orbitalRing(sp, 0.72 * breath, 0.52, t * 0.35, 0.014, 12.0);
  float ring3 = orbitalRing(sp, 0.72 * breath, 0.52, -t * 0.35 + 1.05, 0.014, 12.0);
  float brass = (ring1 * (0.45 + 0.55 * runes) + (ring2 + ring3) * 0.65) * (1.0 - 0.25 * uMascot);

  // Arcane energy glow
  float glow = exp(-r * r * 2.4) * (0.55 + uCpu * 0.35 + uPulse * 0.45);
  col += hexBlue * glow + gold * brass * 0.95;
  alpha += glow * 0.65 + brass * 0.82;

  if (coreStrength > 0.01) {
    // Rotating arcane hex-gem octahedron
    vec2 qp = rot2(t * 0.45 + ptr.x * 0.9) * sp;
    float gemD = (abs(qp.x) * 1.15 + abs(qp.y) * 0.85) - 0.52 * breath;
    float inside = smoothstep(0.015, -0.015, gemD);
    float edge = exp(-abs(gemD) * 52.0) * (1.35 + uPulse * 0.7);

    // Volatile arcane lightning filaments
    float bolt = exp(-abs(sin(ang * 6.0 + fbm(sp * 5.0 + t * 1.4) * 5.0)) * 18.0) * smoothstep(0.85, 0.25, r);

    if (inside > 0.01) {
      vec3 tex = texture(uTex, qp * 1.25 + 0.5 + vec2(t * 0.07, -t * 0.05)).rgb;
      float facets = 0.5 + 0.5 * sin(qp.x * 12.0) * cos(qp.y * 12.0);
      vec3 gCol = vec3(0.04, 0.16, 0.32) + hexBlue * (0.65 + max(tex.g, tex.b) * 1.15 + facets * 0.3);
      gCol += vec3(0.85, 0.96, 1.0) * exp(-r * r * 12.0) * (0.85 + uCpu * 0.45);
      col = mix(col, gCol, inside * coreStrength);
      alpha = max(alpha, inside * 0.95 * coreStrength);
    }
    col += gold * edge * 0.85 * coreStrength + hexBlue * bolt * 0.75 * coreStrength;
    alpha = max(alpha, clamp((edge + bolt * 0.6) * coreStrength, 0.0, 1.0));
  }
  return vec4(col, alpha);
}

// 5: Warhammer 40k — Adeptus Mechanicus Cogitator Core (12-tooth iron cogwheel + crimson ocular core)
vec4 renderMechanicus(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec3 col = vec3(0.0);
  float alpha = 0.0;
  vec2 sp = p - ptr * 0.65;
  float r = length(sp);
  float ang = atan(sp.y, sp.x);

  vec3 mechRed = mix(vec3(0.92, 0.20, 0.16), vec3(1.0, 0.45, 0.12), 0.25 * (1.0 - uState));
  vec3 steel = vec3(0.56, 0.60, 0.66);

  // Rotating 12-tooth Mechanicus Cogwheel SDF
  float cogAng = ang + t * (0.28 + uCpu * 0.55);
  float teeth = smoothstep(-0.15, 0.15, cos(cogAng * 12.0));
  float outerR = (0.76 + 0.11 * teeth) * breath;
  float innerR = 0.58 * breath;
  float cogMask = smoothstep(outerR + 0.015, outerR - 0.015, r) * smoothstep(innerR - 0.015, innerR + 0.015, r);
  float cogEdge = (exp(-abs(r - outerR) * 55.0) + exp(-abs(r - innerR) * 55.0)) * 0.85;

  // Binary data ring outside cog
  float binRing = exp(-pow((r - 0.98 * breath) / 0.012, 2.0)) * smoothstep(0.1, 0.6, sin(ang * 36.0 - t * 2.2));
  float halo = exp(-r * r * 2.5) * (0.45 + uPulse * 0.4);

  col += mechRed * (halo + binRing * 0.65);
  col += steel * cogMask * (0.42 + 0.28 * sin(cogAng * 2.0 + 1.0)) * (1.0 - 0.28 * uMascot);
  col += mix(steel, mechRed, 0.45) * cogEdge * (1.0 - 0.28 * uMascot);
  alpha += clamp(halo * 0.6 + binRing * 0.6 + cogMask * 0.92 * (1.0 - 0.35 * uMascot) + cogEdge * 0.7, 0.0, 1.0);

  if (coreStrength > 0.01) {
    // Inner dark cogitator lens + glowing ocular aperture
    float disc = smoothstep(0.52 * breath, 0.49 * breath, r);
    if (disc > 0.01) {
      vec3 tex = texture(uTex, rot2(t * 0.15) * sp * 1.1 + 0.5).rgb;
      float scan = 0.86 + 0.14 * sin(gl_FragCoord.y * 1.1 - uTime * 8.0);
      float eyeRing = exp(-pow((r - 0.24 * breath) / 0.022, 2.0));
      float pupil = exp(-r * r * 28.0) * (1.2 + uCpu * 0.5 + uPulse * 0.8);
      vec3 dCol = vec3(0.05, 0.04, 0.05) + mechRed * (max(tex.g, tex.b) * 0.65 + eyeRing * 1.1 + pupil);
      dCol += vec3(1.0, 0.85, 0.65) * exp(-r * r * 65.0) * 0.8;
      dCol *= scan;
      col = mix(col, dCol, disc * coreStrength);
      alpha = max(alpha, disc * 0.96 * coreStrength);
    }
  }
  return vec4(col, alpha);
}

// 6: Minecraft — End Portal / Eye of Ender (voxelized cosmic void + emerald Ender Eye)
vec4 renderEnder(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec3 col = vec3(0.0);
  float alpha = 0.0;
  vec2 sp = p - ptr * 0.65;

  // Voxelized coordinate grid
  vec2 vox = floor(sp * 16.0) / 16.0;
  float r = length(sp);
  float vr = length(vox);

  vec3 enderPurple = vec3(0.68, 0.24, 0.98);
  vec3 emerald = mix(vec3(0.16, 0.88, 0.56), accent, uState * 0.6);

  // Pixelated End Portal square frame
  float boxD = max(abs(sp.x), abs(sp.y)) - 0.78 * breath;
  float frameBand = smoothstep(0.08, 0.0, abs(boxD));
  float voxStars = smoothstep(0.76, 0.92, hash(floor(vox * 16.0 + vec2(floor(t * 3.0), 0.0))));

  float glow = exp(-r * r * 2.2) * (0.48 + uPulse * 0.4);
  col += mix(enderPurple, emerald, 0.35) * glow;
  col += mix(vec3(0.18, 0.28, 0.26), emerald, 0.45) * frameBand * (0.55 + 0.45 * voxStars) * (1.0 - 0.3 * uMascot);
  alpha += glow * 0.6 + frameBand * 0.78 * (1.0 - 0.3 * uMascot);

  if (coreStrength > 0.01) {
    // Voxel Eye of Ender in center
    float eyeOuter = max(abs(sp.x), abs(sp.y)) - 0.52 * breath;
    float inside = smoothstep(0.015, -0.015, eyeOuter);
    if (inside > 0.01) {
      float n = fbm(vox * 4.5 + vec2(t * 0.4, -t * 0.3));
      vec2 ep = sp - ptr * 0.35;
      // Vertical slit Ender pupil (voxelized)
      float slit = smoothstep(0.09, 0.06, abs(ep.x)) * smoothstep(0.32, 0.28, abs(ep.y));
      float iris = smoothstep(0.38, 0.12, length(ep));
      vec3 eCol = vec3(0.02, 0.07, 0.08) + emerald * (0.35 + 0.85 * iris + 0.35 * n);
      eCol += enderPurple * voxStars * 0.85;
      eCol = mix(eCol, vec3(0.02, 0.03, 0.05), slit * 0.92);
      // Pixel highlight
      float hi = smoothstep(0.08, 0.05, length(ep - vec2(-0.14, 0.14)));
      eCol += vec3(0.85, 1.0, 0.92) * hi * 0.85;

      col = mix(col, eCol, inside * coreStrength);
      alpha = max(alpha, inside * 0.96 * coreStrength);
    }
  }
  return vec4(col, alpha);
}

// 7: Warframe — Orokin Ayatan / Void Relic Core (white-gold filigree petals + Void energy tendrils)
vec4 renderVoid(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec3 col = vec3(0.0);
  float alpha = 0.0;
  vec2 sp = p - ptr * 0.75;
  float r = length(sp);
  float ang = atan(sp.y, sp.x);

  vec3 orokinGold = vec3(0.94, 0.78, 0.34);
  vec3 orokinIvory = vec3(0.92, 0.95, 0.98);
  vec3 voidCyan = mix(vec3(0.24, 0.86, 0.96), accent, uState * 0.75);

  // Void energy swirling filaments
  float tendril = exp(-abs(sin(ang * 4.0 + r * 6.5 - t * (1.8 + uCpu * 1.4))) * 9.0) * smoothstep(1.05, 0.22, r);
  float halo = exp(-r * r * 2.1) * (0.55 + uPulse * 0.45);
  col += voidCyan * (halo + tendril * 0.72);
  alpha += clamp(halo * 0.65 + tendril * 0.65, 0.0, 1.0);

  // 6 sculpted Orokin Ayatan petals orbiting around core
  float petalAng = ang - t * 0.32;
  float petalWave = abs(cos(petalAng * 3.0));
  float petalR = (0.62 + 0.24 * petalWave) * breath;
  float petalBand = exp(-pow((r - petalR) / 0.022, 2.0));
  float innerFiligree = exp(-pow((r - 0.56 * breath) / 0.014, 2.0)) * (0.5 + 0.5 * sin(ang * 12.0 + t));

  col += mix(orokinGold, orokinIvory, 0.38) * (petalBand * 1.15 + innerFiligree * 0.85) * (1.0 - 0.25 * uMascot);
  alpha = max(alpha, clamp((petalBand + innerFiligree * 0.8) * (1.0 - 0.25 * uMascot), 0.0, 1.0));

  if (coreStrength > 0.01) {
    // Luminous Orokin Void heart
    float coreR = 0.38 * breath;
    float inside = smoothstep(coreR + 0.02, coreR - 0.02, r);
    if (inside > 0.01) {
      vec3 tex = texture(uTex, rot2(-t * 0.25) * sp * 1.3 + 0.5).rgb;
      float n = fbm(sp * 5.0 - vec2(0.0, t * 0.8));
      vec3 cCol = mix(vec3(0.08, 0.16, 0.24), voidCyan, 0.5 + 0.5 * n);
      cCol += orokinGold * max(tex.g, tex.b) * 0.95;
      cCol += orokinIvory * exp(-r * r * 18.0) * (1.1 + uPulse * 0.7);
      col = mix(col, cCol, inside * coreStrength);
      alpha = max(alpha, inside * 0.95 * coreStrength);
    }
  }
  return vec4(col, alpha);
}

// 8: Iron Man Arc Reactor (10-coil palladium ring + radiant triangular/circular core)
vec4 renderArcReactor(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec2 sp = p - ptr * 0.7;
  float r = length(sp);
  float ang = atan(sp.y, sp.x);
  vec3 ice = mix(vec3(0.32, 0.88, 1.0), accent, 0.25);
  vec3 col = vec3(0.0);
  float alpha = 0.0;

  float halo = exp(-r * r * 2.6) * (0.65 + uPulse * 0.5);
  col += ice * halo;
  alpha += halo * 0.65;

  if (coreStrength > 0.01) {
    float outerRing = exp(-pow((r - 0.74 * breath) / 0.055, 2.0));
    float coils = smoothstep(0.15, 0.85, cos(ang * 10.0 + t * 0.4));
    float innerRing = exp(-pow((r - 0.44 * breath) / 0.025, 2.0));
    float nucleus = exp(-r * r * 14.0) * (1.25 + 0.35 * sin(t * 5.0) + uPulse * 0.6);
    float seg = outerRing * (0.35 + 0.85 * coils) + innerRing * 1.1;
    col += mix(ice, vec3(0.92, 0.99, 1.0), 0.55) * (seg + nucleus) * coreStrength;
    alpha = max(alpha, clamp((seg * 0.85 + nucleus) * coreStrength, 0.0, 1.0));
  }
  return vec4(col, alpha);
}

// 9: Aperture Portal (dual blue & orange swirling event rings)
vec4 renderPortalRing(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec2 sp = p - ptr * 0.75;
  float r = length(sp);
  float ang = atan(sp.y, sp.x);
  vec3 pBlue = vec3(0.12, 0.68, 1.0);
  vec3 pOrange = vec3(1.0, 0.48, 0.08);
  float swirl = sin(ang * 4.0 - t * 3.2 + r * 6.0) * 0.035;
  float ring = exp(-pow((r - (0.68 * breath + swirl)) / 0.045, 2.0));
  float split = smoothstep(-0.25, 0.25, sin(ang + t * 0.85));
  vec3 ringCol = mix(pBlue, pOrange, split);
  float inner = smoothstep(0.66 * breath, 0.15, r) * (0.28 + 0.22 * fbm(sp * 4.5 + t * 0.7));
  vec3 col = ringCol * ring * (1.45 + uPulse * 0.7) + mix(accent, ringCol, 0.6) * inner * coreStrength;
  float alpha = clamp(ring * 0.95 + inner * 0.7 * coreStrength, 0.0, 1.0);
  return vec4(col, alpha);
}

// 10: Time Vortex (Doctor Who TARDIS spiral time tunnel)
vec4 renderTardis(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec2 sp = p - ptr * 0.8;
  float r = max(0.05, length(sp));
  float ang = atan(sp.y, sp.x);
  float tunnel = sin(6.0 / r - t * 3.8 + ang * 3.0) * 0.5 + 0.5;
  float mask = exp(-r * r * 1.45) * smoothstep(1.05 * breath, 0.2, r);
  vec3 vortexCol = mix(vec3(0.08, 0.32, 0.95), vec3(0.98, 0.65, 0.22), tunnel * (0.5 + 0.5 * uCpu));
  float core = exp(-r * r * 18.0) * (1.1 + uPulse * 0.6) * coreStrength;
  vec3 col = vortexCol * mask * (0.7 + 0.9 * tunnel) + mix(accent, vec3(1.0), 0.7) * core;
  float alpha = clamp(mask * 0.92 + core, 0.0, 1.0);
  return vec4(col, alpha);
}

// 11: Triforce (Zelda sacred golden triangles)
vec4 renderTriforce(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec2 sp = rot2(sin(t * 0.55) * 0.18 + ptr.x * 0.6) * (p - ptr * 0.65);
  float r = length(sp);
  vec3 gold = mix(vec3(1.0, 0.82, 0.22), accent, 0.18);
  float aura = exp(-r * r * 2.4) * (0.5 + uPulse * 0.45);
  vec3 col = gold * aura;
  float alpha = aura * 0.6;

  if (coreStrength > 0.01) {
    // Signed distance helper for 3 equilateral triangles
    vec2 q0 = sp - vec2(0.0, 0.28 * breath);
    vec2 q1 = sp - vec2(-0.30 * breath, -0.22 * breath);
    vec2 q2 = sp - vec2(0.30 * breath, -0.22 * breath);
    float s = 0.25 * breath;
    float d0 = max(abs(q0.x) * 0.866025 + q0.y * 0.5, -q0.y) - s * 0.5;
    float d1 = max(abs(q1.x) * 0.866025 + q1.y * 0.5, -q1.y) - s * 0.5;
    float d2 = max(abs(q2.x) * 0.866025 + q2.y * 0.5, -q2.y) - s * 0.5;
    float d = min(d0, min(d1, d2));
    float fill = smoothstep(0.015, -0.015, d);
    float edge = exp(-abs(d) * 55.0) * (1.2 + uPulse * 0.6);
    col += mix(gold, vec3(1.0, 0.97, 0.8), 0.35) * (fill * 0.85 + edge) * coreStrength;
    alpha = max(alpha, clamp((fill * 0.92 + edge * 0.8) * coreStrength, 0.0, 1.0));
  }
  return vec4(col, alpha);
}

// 12: Sharingan (Naruto crimson spinning 3-tomoe eye)
vec4 renderSharingan(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec2 sp = p - ptr * 0.7;
  float r = length(sp);
  float ang = atan(sp.y, sp.x) + t * (1.4 + uCpu * 2.0);
  vec3 crimson = vec3(0.92, 0.08, 0.14);
  float glow = exp(-r * r * 2.6) * (0.55 + uPulse * 0.45);
  vec3 col = crimson * glow;
  float alpha = glow * 0.62;

  if (coreStrength > 0.01) {
    float iris = smoothstep(0.68 * breath, 0.64 * breath, r);
    float outerRim = exp(-pow((r - 0.67 * breath) / 0.025, 2.0));
    float midRing = exp(-pow((r - 0.40 * breath) / 0.016, 2.0));
    float pupil = smoothstep(0.15 * breath, 0.12 * breath, r);
    float tomoe = 0.0;
    for (int i = 0; i < 3; i++) {
      float a = ang + float(i) * 2.094395;
      vec2 tp = vec2(cos(a), sin(a)) * 0.40 * breath;
      tomoe = max(tomoe, smoothstep(0.095, 0.06, length(sp - tp)));
    }
    vec3 eyeCol = crimson * (0.75 + 0.35 * cos(r * 10.0 - t * 2.0));
    eyeCol = mix(eyeCol, vec3(0.02), clamp(pupil + tomoe + midRing * 0.85 + outerRim * 0.9, 0.0, 1.0));
    col = mix(col, eyeCol, iris * coreStrength);
    col += mix(crimson, accent, 0.2) * outerRim * 0.9 * coreStrength;
    alpha = max(alpha, iris * 0.96 * coreStrength);
  }
  return vec4(col, alpha);
}

// 13: A.T. Field (Evangelion pulsing amber octagonal barrier rings)
vec4 renderAtField(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec2 sp = p - ptr * 0.7;
  vec3 amber = mix(vec3(1.0, 0.56, 0.08), accent, 0.15);
  vec2 k = abs(sp);
  float oct = max(max(k.x, k.y), (k.x + k.y) * 0.707106);
  float rings = 0.0;
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float rad = (0.18 + fi * 0.17) * breath + 0.02 * sin(t * 3.0 - fi);
    rings += exp(-pow((oct - rad) / 0.018, 2.0)) * (1.0 - fi * 0.12);
  }
  float shimmer = 0.75 + 0.25 * sin(oct * 28.0 - t * 5.0);
  vec3 col = amber * rings * shimmer * (1.25 + uPulse * 0.65);
  float core = exp(-oct * oct * 12.0) * 0.5 * coreStrength;
  col += vec3(1.0, 0.88, 0.55) * core;
  float alpha = clamp(rings * 0.88 + core, 0.0, 1.0);
  return vec4(col, alpha);
}

// 14: Cyber Pokeball (holographic red/white sphere with pulsing center button)
vec4 renderPokeball(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec2 sp = rot2(ptr.x * 0.35) * (p - ptr * 0.65);
  float r = length(sp);
  float glow = exp(-r * r * 2.5) * (0.48 + uPulse * 0.45);
  vec3 col = mix(vec3(1.0, 0.22, 0.22), accent, 0.35) * glow;
  float alpha = glow * 0.58;

  if (coreStrength > 0.01) {
    float sphere = smoothstep(0.68 * breath, 0.65 * breath, r);
    float topMask = smoothstep(-0.02, 0.02, sp.y);
    float band = smoothstep(0.065, 0.045, abs(sp.y));
    float btnOuter = smoothstep(0.20 * breath, 0.17 * breath, r);
    float btnInner = smoothstep(0.11 * breath, 0.08 * breath, r);
    float pulseBtn = 0.7 + 0.3 * sin(t * 4.0) + uPulse * 0.6;
    vec3 body = mix(vec3(0.92, 0.95, 0.99), vec3(0.94, 0.16, 0.20), topMask);
    body *= (0.72 + 0.28 * sqrt(max(0.0, 1.0 - (r / (0.68 * breath)) * (r / (0.68 * breath)))));
    body = mix(body, vec3(0.07, 0.09, 0.12), max(band, btnOuter));
    body = mix(body, mix(vec3(0.95), accent, 0.4) * pulseBtn, btnInner);
    col = mix(col, body, sphere * coreStrength);
    alpha = max(alpha, sphere * 0.96 * coreStrength);
  }
  return vec4(col, alpha);
}

// 15: Stargate (9-chevron spinning ring + watery blue event horizon)
vec4 renderStargate(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec2 sp = p - ptr * 0.7;
  float r = length(sp);
  float ang = atan(sp.y, sp.x);
  float ring = exp(-pow((r - 0.76 * breath) / 0.065, 2.0));
  float chevrons = smoothstep(0.75, 0.96, cos(ang * 9.0)) * exp(-pow((r - 0.79 * breath) / 0.055, 2.0));
  float horizonMask = smoothstep(0.70 * breath, 0.65 * breath, r);
  float ripple = 0.5 + 0.5 * sin(r * 22.0 - t * 4.0 + fbm(sp * 5.0 + t * 0.5) * 4.0);
  vec3 water = mix(vec3(0.06, 0.38, 0.85), vec3(0.45, 0.88, 1.0), ripple);
  vec3 col = vec3(0.32, 0.38, 0.46) * ring * 0.95;
  col += vec3(1.0, 0.52, 0.12) * chevrons * (1.2 + uPulse * 0.6);
  col += mix(water, accent, 0.2) * horizonMask * (0.65 + 0.45 * ripple) * coreStrength;
  float alpha = clamp(ring * 0.95 + chevrons + horizonMask * 0.88 * coreStrength, 0.0, 1.0);
  return vec4(col, alpha);
}

// 16: Cyberpunk Relic (glitching neon crimson/cyan biochip lattice)
vec4 renderCyberpunk(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec2 sp = p - ptr * 0.75;
  float glitch = step(0.86, fract(sin(floor(sp.y * 18.0 + t * 6.0) * 91.7) * 4375.5)) * 0.04;
  sp.x += glitch * sin(t * 24.0);
  float d = max(abs(sp.x), abs(sp.y)) - 0.58 * breath;
  float border = exp(-abs(d) * 52.0);
  float inside = smoothstep(0.01, -0.01, d);
  float grid = max(smoothstep(0.88, 0.98, abs(sin(sp.x * 24.0))), smoothstep(0.88, 0.98, abs(sin(sp.y * 24.0))));
  float scan = 0.7 + 0.3 * sin(sp.y * 60.0 - t * 8.0);
  vec3 cpRed = vec3(1.0, 0.14, 0.36);
  vec3 cpCyan = vec3(0.08, 0.95, 0.92);
  vec3 col = mix(cpRed, cpCyan, 0.5 + 0.5 * sin(t * 2.0 + sp.x * 4.0)) * border * (1.2 + uPulse * 0.6);
  col += mix(cpRed, accent, 0.35) * inside * grid * scan * 0.95 * coreStrength;
  float alpha = clamp(border * 0.95 + inside * (0.32 + 0.58 * grid) * coreStrength, 0.0, 1.0);
  return vec4(col, alpha);
}

// 17: Matrix Rain (emerald digital rain sphere)
vec4 renderMatrix(vec2 p, vec2 ptr, float t, float breath, vec3 accent, float coreStrength) {
  vec2 sp = p - ptr * 0.7;
  float r = length(sp);
  float mask = smoothstep(0.82 * breath, 0.62 * breath, r);
  float colId = floor((sp.x + 1.0) * 14.0);
  float speed = 1.6 + fract(sin(colId * 78.233) * 43758.5453) * 2.4;
  float rain = fract(sp.y * 1.4 + t * speed * 0.5 + fract(sin(colId * 12.989) * 43758.5453));
  float drop = smoothstep(0.72, 0.99, rain) * (0.4 + 0.6 * step(0.25, fract(sp.x * 14.0)));
  vec3 green = mix(vec3(0.06, 0.95, 0.38), accent, 0.18);
  float rim = exp(-pow((r - 0.74 * breath) / 0.025, 2.0));
  vec3 col = green * (drop * mask * 1.35 * coreStrength + rim * (0.85 + uPulse * 0.5));
  col += vec3(0.8, 1.0, 0.88) * smoothstep(0.96, 1.0, rain) * mask * coreStrength;
  float alpha = clamp((drop * mask * 0.92 + rim * 0.85) * max(coreStrength, 0.35), 0.0, 1.0);
  return vec4(col, alpha);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  vec2 p = uv * 2.15;

  vec2 ptr = uPointer * 0.09;
  float speed = 0.45 + uCpu * 1.15 + uNet * 0.4;
  float t = uTime * speed;

  vec3 accent = statusPalette(uState);
  vec3 deepTint = mix(vec3(0.03, 0.14, 0.24), vec3(0.24, 0.05, 0.08), uState);
  float breath = 1.0 + 0.045 * sin(uTime * (2.0 + uCpu * 3.0)) + uPulse * 0.14;
  float coreStrength = 1.0 - uMascot;

  vec4 res;
  if (uVariant == 1) {
    res = renderSingularity(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 2) {
    res = renderPrism(p, ptr, t, breath, accent, deepTint, coreStrength);
  } else if (uVariant == 3) {
    res = renderPulse(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 4) {
    res = renderHextech(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 5) {
    res = renderMechanicus(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 6) {
    res = renderEnder(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 7) {
    res = renderVoid(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 8) {
    res = renderArcReactor(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 9) {
    res = renderPortalRing(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 10) {
    res = renderTardis(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 11) {
    res = renderTriforce(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 12) {
    res = renderSharingan(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 13) {
    res = renderAtField(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 14) {
    res = renderPokeball(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 15) {
    res = renderStargate(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 16) {
    res = renderCyberpunk(p, ptr, t, breath, accent, coreStrength);
  } else if (uVariant == 17) {
    res = renderMatrix(p, ptr, t, breath, accent, coreStrength);
  } else {
    res = renderAegis(p, ptr, t, breath, accent, deepTint, coreStrength);
  }

  vec3 col = res.rgb;
  float alpha = res.a;

  // Shared floating telemetry particles
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float a = fi * 0.5236 + uTime * (0.28 + 0.06 * mod(fi, 4.0)) * (mod(fi, 2.0) > 0.5 ? 1.0 : -1.0);
    float rad = 0.64 + 0.34 * fract(sin(fi * 91.7) * 4375.5);
    vec2 mp = vec2(cos(a) * rad, sin(a) * rad * (0.55 + 0.35 * sin(fi + uTime * 0.4)));
    float d = length(p - ptr * 0.5 - mp);
    float glow = exp(-d * d * 2400.0) * (0.65 + 0.35 * sin(uTime * 3.0 + fi));
    col += mix(accent, vec3(1.0), 0.5) * glow;
    alpha += glow * 0.8;
  }

  col = col / (1.0 + col * 0.32);
  fragColor = vec4(col, clamp(alpha, 0.0, 1.0));
}
`;

export interface VisualMetrics {
  cpuPct: number;
  memPct: number;
  netKbps: number;
  status: StatusLevel;
}

export class CompanionRenderer {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private texture: WebGLTexture | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};

  private rafId = 0;
  private startTime = performance.now();
  private lastFrame = 0;
  private reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  private focused = true;

  private mode: VisualMode = "core";
  private variant: CoreVariant = "aegis";
  private mascotBlend = 0;
  private targetCpu = 0.1;
  private smoothCpu = 0.1;
  private targetMem = 0.3;
  private smoothMem = 0.3;
  private targetNet = 0.0;
  private smoothNet = 0.0;
  private targetState = 0.0;
  private smoothState = 0.0;
  private pulse = 0.0;
  private pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.initWebGL();
    this.bindEvents();
  }

  private initWebGL(): void {
    const gl = this.canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: "low-power",
    });
    if (!gl) return;
    this.gl = gl;

    const vs = this.compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error("WebGL2 link error:", gl.getProgramInfoLog(prog));
      return;
    }
    this.program = prog;
    gl.useProgram(prog);

    const names = [
      "uRes",
      "uTime",
      "uCpu",
      "uMem",
      "uNet",
      "uState",
      "uPulse",
      "uMascot",
      "uVariant",
      "uPointer",
      "uTex",
    ];
    for (const n of names) {
      this.uniforms[n] = gl.getUniformLocation(prog, n);
    }

    const tex = gl.createTexture();
    this.texture = tex;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([10, 40, 60, 255])
    );

    this.loadTexture("/assets/aegis-core-tex.png");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  private currentTexSrc = "";

  private loadTexture(src: string): void {
    if (!this.gl || !this.texture || this.currentTexSrc === src) return;
    this.currentTexSrc = src;
    const img = new Image();
    img.src = src;
    img.onload = () => {
      if (!this.gl || !this.texture || this.currentTexSrc !== src) return;
      this.gl.activeTexture(this.gl.TEXTURE0);
      this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
      this.gl.texImage2D(
        this.gl.TEXTURE_2D,
        0,
        this.gl.RGBA,
        this.gl.RGBA,
        this.gl.UNSIGNED_BYTE,
        img
      );
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.MIRRORED_REPEAT);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.MIRRORED_REPEAT);
      this.gl.texParameteri(
        this.gl.TEXTURE_2D,
        this.gl.TEXTURE_MIN_FILTER,
        this.gl.LINEAR_MIPMAP_LINEAR
      );
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
      this.gl.generateMipmap(this.gl.TEXTURE_2D);
    };
  }

  public setCoreTexture(src: string | null): void {
    this.loadTexture(src || "/assets/aegis-core-tex.png");
  }

  private compileShader(
    gl: WebGL2RenderingContext,
    type: number,
    src: string
  ): WebGLShader | null {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error("Shader compile error:", gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  private bindEvents(): void {
    window.addEventListener("blur", () => {
      this.focused = false;
    });
    window.addEventListener("focus", () => {
      this.focused = true;
    });
  }

  public setPointer(normX: number, normY: number): void {
    this.pointer.tx = Math.max(-1, Math.min(1, normX));
    this.pointer.ty = Math.max(-1, Math.min(1, normY));
  }

  public setMode(mode: VisualMode): void {
    this.mode = mode;
    this.triggerPulse(0.75);
  }

  public setVariant(variant: CoreVariant): void {
    this.variant = variant;
    this.triggerPulse(0.9);
  }

  public setMetrics(m: VisualMetrics): void {
    this.targetCpu = Math.max(0, Math.min(1, m.cpuPct / 100));
    this.targetMem = Math.max(0, Math.min(1, m.memPct / 100));
    this.targetNet = Math.max(0, Math.min(1, Math.log10(1 + m.netKbps) / 4));
    this.targetState = m.status === "critical" ? 1.0 : m.status === "elevated" ? 0.5 : 0.0;
  }

  public triggerPulse(strength = 0.85): void {
    this.pulse = Math.min(1.0, Math.max(this.pulse, strength));
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      if (this.gl) {
        this.gl.viewport(0, 0, w, h);
      }
    }
  }

  public start(): void {
    if (this.rafId) return;
    const loop = (now: number) => {
      this.rafId = requestAnimationFrame(loop);
      if (document.hidden) return;

      const minInterval = this.reducedMotion ? 100 : this.focused ? 16 : 66;
      if (now - this.lastFrame < minInterval) return;
      const dt = Math.min(0.1, (now - this.lastFrame) / 1000 || 0.016);
      this.lastFrame = now;

      this.resize();
      this.render(now, dt);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public stop(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  private render(now: number, dt: number): void {
    const gl = this.gl;
    if (!gl || !this.program) return;

    const lerp = 1 - Math.exp(-dt * 5.5);
    this.smoothCpu += (this.targetCpu - this.smoothCpu) * lerp;
    this.smoothMem += (this.targetMem - this.smoothMem) * lerp;
    this.smoothNet += (this.targetNet - this.smoothNet) * lerp;
    this.smoothState += (this.targetState - this.smoothState) * lerp;
    const targetMascot = this.mode === "mascot" ? 1.0 : 0.0;
    this.mascotBlend += (targetMascot - this.mascotBlend) * (1 - Math.exp(-dt * 7.5));
    this.pointer.x += (this.pointer.tx - this.pointer.x) * lerp;
    this.pointer.y += (this.pointer.ty - this.pointer.y) * lerp;
    this.pulse = Math.max(0, this.pulse - dt * 1.45);

    const elapsed = this.reducedMotion ? 1.2 : (now - this.startTime) / 1000;

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(this.program);
    gl.uniform2f(this.uniforms.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.uniforms.uTime, elapsed);
    gl.uniform1f(this.uniforms.uCpu, this.smoothCpu);
    gl.uniform1f(this.uniforms.uMem, this.smoothMem);
    gl.uniform1f(this.uniforms.uNet, this.smoothNet);
    gl.uniform1f(this.uniforms.uState, this.smoothState);
    gl.uniform1f(this.uniforms.uPulse, this.pulse);
    gl.uniform1f(this.uniforms.uMascot, this.mascotBlend);
    gl.uniform1i(this.uniforms.uVariant, CORE_VARIANT_INDEX[this.variant] ?? 0);
    gl.uniform2f(this.uniforms.uPointer, this.pointer.x, this.pointer.y);
    gl.uniform1i(this.uniforms.uTex, 0);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
