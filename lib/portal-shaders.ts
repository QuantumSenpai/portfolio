// Coordinates are normalized against portal.webp, with the origin at the upper left.
const wind = `
  vec2 drift(float time) {
    return vec2(-0.026 * time + 0.014 * sin(time * 0.71) + 0.004 * sin(time * 1.83),
                -0.0025 * time + 0.005 * sin(time * 0.53));
  }
`;

export const mistVertex = `
  attribute vec2 aPosition;
  void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
`;

export const mistFragment = `
  precision mediump float;
  uniform vec2 uResolution;
  uniform vec2 uViewport;
  uniform vec4 uImage;
  uniform float uTime;
  uniform float uDetail;
  uniform vec2 uPointer;
  ${wind}
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 2310.137);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
  }
  float square(float value) { return value * value; }
  void main() {
    vec2 screen = vec2(gl_FragCoord.x / uResolution.x, 1.0 - gl_FragCoord.y / uResolution.y) * uViewport;
    vec2 uv = (screen - uImage.xy) / uImage.zw;
    float floorBand = exp(-square((uv.y - 0.701) * 27.0));
    float localLight = exp(-square((uv.x - 0.795) * 5.8));
    vec2 p = (uv - drift(uTime)) * vec2(20.0, 51.0);
    float texture = noise(p + vec2(0.0, noise(p * 0.43) * 1.4));
    if (uDetail > 0.5) texture = mix(texture, noise(p * 2.15), 0.24);
    float bank = smoothstep(0.26, 0.85, texture) * floorBand * localLight;
    float bounce = exp(-square((uv.y - 0.735) * 38.0) - square((uv.x - 0.797) * 10.0));
    float shimmer = 0.83 + 0.11 * sin(uTime * 0.7) + uPointer.x * 0.035;
    float air = exp(-square((uv.x - 0.788) * 14.0) - square((uv.y - 0.61) * 8.0));
    gl_FragColor = vec4(0.45, 0.70, 0.89, bank * 0.18 + bounce * 0.054 * shimmer + air * 0.036 * shimmer);
  }
`;

export const dustVertex = `
  precision highp float;
  attribute float aSeed;
  uniform vec2 uViewport;
  uniform vec4 uImage;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  varying float vAlpha;
  ${wind}
  float rand(float n) { return fract(sin(n * 91.27) * 43758.5453); }
  void main() {
    float seed = aSeed + 1.0;
    float lifetime = mix(3.1, 8.0, rand(seed * 7.0));
    float clock = uTime / lifetime + rand(seed * 3.0);
    float age = fract(clock);
    float start = uTime - age * lifetime;
    float birth = seed + floor(clock) * 0.831;
    float depth = mix(0.48, 1.35, rand(birth * 5.0));
    float side = rand(birth * 0.93);
    float x = mix(0.719, 0.858, rand(birth * 2.0));
    if (side < 0.55) x = side < 0.31 ? 0.719 : 0.858;
    float y = mix(0.283, 0.705, pow(rand(birth * 4.4), 0.52));
    vec2 uv = vec2(x, y) + (drift(uTime) - drift(start)) * depth;
    uv.y += sin(uTime * 1.22 + seed) * age * 0.011 + uPointer.y * age * 0.003;
    uv.x += uPointer.x * age * 0.006;
    vec2 position = (uImage.xy + uv * uImage.zw) / uViewport;
    gl_Position = vec4(position.x * 2.0 - 1.0, 1.0 - position.y * 2.0, 0.0, 1.0);
    gl_PointSize = max(1.0, mix(1.0, 2.35, rand(seed * 2.0)) * uPixelRatio);
    vAlpha = smoothstep(0.0, 0.2, age) * (1.0 - smoothstep(0.49, 1.0, age)) * mix(0.15, 0.48, rand(seed * 4.0));
  }
`;

export const dustFragment = `
  precision mediump float;
  varying float vAlpha;
  void main() {
    float radial = 1.0 - smoothstep(0.06, 0.5, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(0.72, 0.86, 0.98, radial * vAlpha);
  }
`;
