// The wall and the light that reaches it through a window fitted with venetian blinds.
// World units are metres. The visible wall is the plane z = 0, facing +z. The window is in the
// side wall at x = winX, just out of view to the left, and light reaches the wall through it.

export const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAGMENT = `
precision highp float;

uniform vec2 uRes;
uniform vec4 uView;      // left, bottom, width, height of the visible wall
uniform vec4 uWin;       // window plane x, bottom, top, mullion z
uniform vec2 uWinZ;      // window near and far edge (distance from the corner)
uniform vec3 uSlat;      // pitch, width, tilt in radians
uniform vec3 uBlind;     // bottom rail height, bottom of the folded stack, share raised
uniform vec3 uKeyDir;    // the sun, or the moon at night
uniform vec3 uKeyCol;
uniform float uKeySoft;  // angular radius, widened by haze
uniform vec3 uLampPos;
uniform vec3 uLampCol;
uniform float uLampSoft;
uniform vec3 uFlashDir;
uniform vec3 uFlashCol;
uniform vec3 uAmbient;
uniform vec3 uSkyCol;   // the sky seen through the window, as a broad soft light
uniform vec3 uBounce;
uniform float uExposure;
uniform float uSeed;

float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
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
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + 7.1;
    a *= 0.5;
  }
  return v;
}

// Hand-trowelled plaster: broad undulation, trowel sweeps and fine sand grain.
float plaster(vec2 p) {
  float broad = fbm(p * 3.0) * 1.2;
  float sweep = fbm(vec2(p.x * 9.0 + p.y * 4.0, p.y * 22.0 - p.x * 6.0));
  float sweeps = smoothstep(0.45, 0.75, sweep) * 0.6;
  // Fine grain fades out where it would be smaller than a pixel and shimmer.
  float px = uView.z / uRes.x;
  float grain = noise(p * 340.0) * 0.22 * smoothstep(0.6, 0.25, px * 340.0) + noise(p * 120.0) * 0.15;
  return broad + sweeps + grain;
}

vec3 wallNormal(vec2 p) {
  float e = 0.0012;
  float h = plaster(p);
  float dx = plaster(p + vec2(e, 0.0)) - h;
  float dy = plaster(p + vec2(0.0, e)) - h;
  // Relief of about half a millimetre: enough to catch raking light.
  return normalize(vec3(-dx * 0.0005, -dy * 0.0005, e));
}

float band(float v, float a, float b, float r) {
  return smoothstep(a - r, a + r, v) - smoothstep(b - r, b + r, v);
}

// How much of a light, seen from wall point p in direction l, gets past the window, frame and slats.
// soft is the light's angular size, up and across: the further the occluder, the wider the penumbra.
// A lightning bolt is a tall line, so it blurs the slats' edges but keeps the window bar sharp.
float throughWindow(vec3 p, vec3 l, vec2 soft) {
  if (l.x > -0.01 || l.z < 0.01) return 0.0;
  float t = (uWin.x - p.x) / l.x;
  vec3 q = p + t * l;
  float r = 0.0015 + t * soft.x * 1.4;
  float rz = 0.0015 + t * soft.y * 1.4;

  float open = band(q.y, uWin.y, uWin.z, r) * band(q.z, uWinZ.x, uWinZ.y, rz);
  open *= 1.0 - 0.96 * band(q.z, uWin.w - 0.03, uWin.w + 0.03, rz);

  // Each slat is a tilted strip across the window. Project its two edges onto the window
  // plane along the light, and the slat hides the light in between.
  float m = l.y / l.x;
  vec2 e = 0.5 * uSlat.y * vec2(cos(uSlat.z), sin(uSlat.z));
  float d1 = e.y - e.x * m;
  float lo = min(d1, -d1);
  float hi = max(d1, -d1);
  float rel = q.y - uWin.y;
  float k = floor(rel / uSlat.x);
  float block = 0.0;
  for (int i = -2; i <= 2; i++) {
    float c = (k + float(i) + 0.5) * uSlat.x;
    block += band(rel, c + lo, c + hi, r * 0.8);
  }
  // Raised blinds leave the lower window clear, with a bottom rail and the slats folded above.
  float slatted = smoothstep(uBlind.x - r, uBlind.x + r, q.y);
  block = min(block, 1.0) * slatted;
  block = max(block, band(q.y, uBlind.x - 0.035, uBlind.x, r));
  block = max(block, smoothstep(uBlind.y - r, uBlind.y + r, q.y));

  // Ladder cords hang in front of the slats: faint vertical lines across the stripes.
  float span = uWinZ.y - uWinZ.x;
  float cords = 0.0;
  for (int i = 0; i < 2; i++) {
    float z = uWinZ.x + span * (0.2 + 0.6 * float(i));
    cords += band(q.z, z - 0.0035, z + 0.0035, rz * 0.7) * 0.5;
    cords += band(q.z, z + 0.022, z + 0.025, rz * 0.7) * 0.3;
  }
  // Slats pass a little light: some through the material, some bounced off the slat below.
  return open * (1.0 - 0.97 * block) * (1.0 - min(cords, 0.6) * slatted);
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec3 p = vec3(uView.x + uv.x * uView.z, uView.y + uv.y * uView.w, 0.0);
  vec3 n = wallNormal(p.xy);

  float tone = fbm(p.xy * 1.7 + 3.0);
  vec3 albedo = vec3(0.84, 0.78, 0.69) * (0.95 + 0.08 * tone);

  // Sky light enters by the window: brighter near it, darker in the corner and under the ceiling.
  float fromWindow = p.x - uWin.x;
  float corner = 1.0 - 0.45 * exp(-fromWindow / 0.28);
  float ceiling = 1.0 - 0.25 * exp(-(2.75 - p.y) / 0.35);
  float reach = 0.55 + 0.7 * exp(-fromWindow / 2.2);
  vec3 light = (uAmbient * reach + uBounce) * corner * ceiling * (0.9 + 0.1 * n.z);

  // The bright sky beyond the blinds lights the wall softly: average a few directions across it.
  float sky = 0.0;
  for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 2; j++) {
      float el = 0.14 + 0.3 * float(i);
      float az = 0.35 + 0.45 * float(j);
      vec3 d = vec3(-cos(el) * cos(az), sin(el), cos(el) * sin(az));
      sky += throughWindow(p, d, vec2(0.05)) * max(dot(n, d), 0.0);
    }
  }
  light += uSkyCol * sky / 6.0;

  float key = throughWindow(p, uKeyDir, vec2(uKeySoft));
  light += uKeyCol * key * max(dot(n, uKeyDir), 0.0);

  vec3 toLamp = uLampPos - p;
  float lampDist = length(toLamp);
  vec3 lampDir = toLamp / lampDist;
  float lamp = throughWindow(p, lampDir, vec2(uLampSoft));
  light += uLampCol * lamp * max(dot(n, lampDir), 0.0) * 60.0 / (lampDist * lampDist);

  light += uFlashCol * throughWindow(p, uFlashDir, vec2(0.03, 0.003)) * max(dot(n, uFlashDir), 0.0);

  vec3 col = aces(albedo * light * uExposure);
  col = pow(col, vec3(1.0 / 2.2));
  float vignette = 1.0 - 0.12 * pow(length(uv - 0.5) * 1.3, 2.5);
  col *= vignette;
  col += (hash(gl_FragCoord.xy + uSeed) - 0.5) / 255.0 * 1.5;
  gl_FragColor = vec4(col, 1.0);
}
`;
