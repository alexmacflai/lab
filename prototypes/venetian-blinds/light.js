// Turns time, place, sky and blinds into the light values the shader draws.

import { sunPosition, moonPosition, sunKelvin, sunStrength, kelvin, smoothstep } from './sun.js';
import { CONDITIONS, cloudShade, lightning } from './weather.js';

export const ROOM = {
  winX: -0.35,          // the side wall with the window, just out of view
  winBottom: 0.95,
  winTop: 2.55,
  winNear: 0.35,        // window edges, measured from the corner along the side wall
  winFar: 2.9,
  slatPitch: 0.058,     // 63 mm wooden slats
  slatWidth: 0.063,
  stack: 0.13,          // height of the slats folded at the top when the blinds are fully up
  sunSoftness: 2.6,     // the sun's disc, widened by the sky around it and the slats' curve
  sunCeiling: 36,       // high suns are eased below this height, so the light stays on the wall
  lamp: [-8, 3.6, 6.5],  // a street light across the road and along a little, just above the window
  lampSoftness: 0.004,
  lampOn: [-1, -3.5],   // sun heights over which the street lights come on, after sunset
  lampLevel: 0.085,
  moonLevel: 0.015,     // a full moon high in a clear sky
};

const RAD = Math.PI / 180;
const scale = (v, k) => v.map((c) => c * k);
const luma = (v) => 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];

// The room is imagined with its window facing the equator, so the sun crosses it during the day.
// Its direction is bent gently into the room, and its height eased: winter suns stay low and
// summer suns climb, but never so high that the light leaves the wall.
function roomDirection(elevation, azimuth, lat) {
  const facing = lat >= 0 ? 180 : 0;
  let delta = ((azimuth - facing + 540) % 360) - 180;
  if (lat < 0) delta = -delta;
  const behind = smoothstep(105, 85, Math.abs(delta));
  const across = Math.min(Math.max(30 - delta * 0.15, 18), 46) * RAD;
  const eased = ROOM.sunCeiling * (1 - Math.exp(-Math.max(elevation, 0) / (ROOM.sunCeiling * 0.78)));
  const el = Math.max(eased, 1.5) * RAD;
  const h = Math.cos(el);
  return { dir: [-h * Math.cos(across), Math.sin(el), h * Math.sin(across)], behind };
}

// Tilt the slats so their shadows cover a share of each gap for the light that matters most.
// open is 0 for shut and 1 for slats edge-on to the light.
function slatTilt(dir, open) {
  const m = Math.abs(dir[1] / dir[0]);
  const c = (ROOM.slatPitch * (1 - open)) / ROOM.slatWidth;
  const r = Math.hypot(1, m);
  const tilt = Math.asin(Math.min(c / r, 1)) - Math.atan(m);
  return Math.min(Math.max(tilt, -1.45), 1.45);
}

function blindsUniform(raised) {
  const stack = ROOM.stack * raised;
  const bottom = ROOM.winBottom + raised * (ROOM.winTop - ROOM.winBottom - ROOM.stack);
  return [bottom, ROOM.winTop - stack, raised];
}

export function computeLight({ date, place, condition, t, blinds }) {
  const sky = CONDITIONS[condition] || CONDITIONS.clear;
  const shade = cloudShade(t, sky.flicker);

  const sun = sunPosition(date, place.lat, place.lon);
  const sunRoom = roomDirection(sun.elevation, sun.azimuth, place.lat);
  const k = sunKelvin(sun.elevation);
  const direct = sunStrength(sun.elevation) * sky.sun * shade * sunRoom.behind;
  const sunCol = scale(kelvin(k), direct * 3.2);

  // Moonlight is sunlight, so warm-white, but eyes adapted to the dark see it as cool.
  const moon = moonPosition(date, place.lat, place.lon);
  const moonRoom = roomDirection(moon.elevation, moon.azimuth, place.lat);
  const dark = 1 - smoothstep(-8, -3, sun.elevation);
  const moonDirect = Math.pow(moon.fraction, 1.5) * sunStrength(moon.elevation) * Math.min(sky.sun * 1.2, 1)
    * moonRoom.behind * dark;
  const moonCol = [0.78, 0.88, 1].map((c) => c * moonDirect * ROOM.moonLevel);
  const useMoon = direct < 1e-3 && moonDirect > 1e-3;
  const key = useMoon ? { dir: moonRoom.dir, col: moonCol, soft: 0.00465 * 2 } : { dir: sunRoom.dir, col: sunCol };

  // Daylight from the sky, then twilight blues, then a dim night.
  const el = sun.elevation;
  const day = smoothstep(-6, 8, el);
  const dusk = smoothstep(-12, -2, el) * (1 - smoothstep(2, 14, el));
  const skyLevel = 0.012 + 0.5 * day * Math.pow(smoothstep(-6, 50, el), 0.6) + 0.05 * dusk;
  const skyTint = [0.62 + 0.4 * day, 0.64 + 0.34 * day, 0.95 + 0.02 * day];
  const ambient = skyTint.map((c, i) => c * skyLevel * sky.ambient * sky.tint[i]);
  const bounce = scale([1, 0.85, 0.7], direct * 0.08 * kelvin(k)[2] + direct * 0.04);

  // Street lights switch on a little after sunset. Their output is fixed: they only seem to
  // grow as the sky darkens and eyes adapt.
  const lampOn = smoothstep(ROOM.lampOn[0], ROOM.lampOn[1], el);
  const lampCol = scale(kelvin(3000), lampOn * ROOM.lampLevel);

  // Exposure brings the shaded wall towards a target that falls with the daylight,
  // so the day reads as a bright room and the night stays dark. Lightning is too quick to adapt to.
  const target = 0.05 + 0.56 * day + 0.08 * dusk;
  const adapted = luma(ambient) / Math.sqrt(sky.ambient);
  const exposure = Math.min(Math.max(target / (adapted * 0.75 + 1e-4), 0.3), 40);

  const bolt = condition === 'storm' && t > 0 ? lightning(t) : { direct: 0, diffuse: 0, dir: [-0.7, 0.5, 0.5] };
  const flashCol = scale([0.86, 0.92, 1], bolt.direct * 1.4 / exposure * 40);
  const flashSky = scale([0.86, 0.92, 1], bolt.diffuse * 0.12 / exposure * 40);

  const keySoft = key.soft ?? 0.00465 * ROOM.sunSoftness * (sky.haze + 0.6 * (1 - shade) * sky.flicker * 6);
  const toLamp = [ROOM.lamp[0] - ROOM.winX, ROOM.lamp[1] - 1.75, ROOM.lamp[2] - 1.6];
  const lampDir = scale(toLamp, 1 / Math.hypot(...toLamp));
  const tiltFor = direct > 1e-3 || useMoon ? key.dir : lampDir;
  const brightness = Math.min(target + luma(sunCol) * exposure * sunRoom.dir[2] * 0.15, 1);

  return {
    sun, moon, kelvin: k, direct, brightness, lampOn,
    uniforms: {
      uWin: [ROOM.winX, ROOM.winBottom, ROOM.winTop, (ROOM.winNear + ROOM.winFar) / 2],
      uWinZ: [ROOM.winNear, ROOM.winFar],
      uSlat: [ROOM.slatPitch, ROOM.slatWidth, slatTilt(tiltFor, blinds.open)],
      uBlind: blindsUniform(blinds.raised),
      uKeyDir: key.dir,
      uKeyCol: key.col,
      uKeySoft: keySoft,
      uLampPos: ROOM.lamp,
      uLampCol: lampCol,
      uLampSoft: ROOM.lampSoftness,
      uFlashDir: bolt.dir,
      uFlashCol: flashCol,
      uAmbient: ambient.map((c, i) => c + flashSky[i] * 0.4),
      uSkyCol: scale(ambient, 1.6 + 1.4 * (1 - sky.sun)).map((c, i) => c + flashSky[i]),
      uBounce: bounce,
      uExposure: exposure,
    },
    animated: sky.flicker > 0 || condition === 'storm',
  };
}

// Which part of the wall is on screen, in metres.
export function viewFor(width, height) {
  const aspect = width / height;
  const w = Math.max(2.3 * aspect, 1.9);
  const h = w / aspect;
  return [ROOM.winX + 0.12, 2.75 - h - 0.05, w, h];
}
