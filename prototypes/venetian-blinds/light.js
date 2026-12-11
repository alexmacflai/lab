// Turns time, place and sky into the light values the shader draws.

import { sunPosition, sunKelvin, sunStrength, kelvin, smoothstep } from './sun.js';
import { CONDITIONS, cloudShade, lightning } from './weather.js';

export const ROOM = {
  winX: -0.35,          // the side wall with the window, just out of view
  winBottom: 0.95,
  winTop: 2.55,
  winNear: 0.35,        // window edges, measured from the corner along the side wall
  winFar: 2.9,
  slatPitch: 0.058,     // 63 mm wooden slats
  slatWidth: 0.063,
  slatOpen: 0.5,        // the blinds are angled so about half the light gets through
  sunSoftness: 2.6,     // the sun's disc, widened by the sky around it and the slats' curve
  maxElevation: 40,     // keeps the patch on the wall when the sun is high
  lamp: [-8, 5, 3.2],   // a street light outside, for the night
  lampSoftness: 0.006,
};

const RAD = Math.PI / 180;

// The room is imagined with its window facing the equator, so the sun crosses it during the day.
// The sun's direction is then bent gently into the room, which keeps the light on the wall.
function sunDirection(elevation, azimuth, lat) {
  const facing = lat >= 0 ? 180 : 0;
  let delta = ((azimuth - facing + 540) % 360) - 180;
  if (lat < 0) delta = -delta;
  const behind = smoothstep(105, 85, Math.abs(delta));
  const across = Math.min(Math.max(30 - delta * 0.15, 18), 46) * RAD;
  const el = Math.min(Math.max(elevation, 1.5), ROOM.maxElevation) * RAD;
  const h = Math.cos(el);
  return { dir: [-h * Math.cos(across), Math.sin(el), h * Math.sin(across)], behind };
}

// Tilt the slats so their shadows cover a set share of each gap, whatever the light's angle,
// as someone adjusting the blinds through the day would.
function slatTilt(dir) {
  const m = Math.abs(dir[1] / dir[0]);
  const c = (ROOM.slatPitch * (1 - ROOM.slatOpen)) / ROOM.slatWidth;
  const r = Math.hypot(1, m);
  const tilt = Math.asin(Math.min(c / r, 1)) - Math.atan(m);
  return Math.min(Math.max(tilt, -1.3), 1.3);
}

const scale = (v, k) => v.map((c) => c * k);
const luma = (v) => 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];

export function computeLight({ date, place, condition, t }) {
  const sky = CONDITIONS[condition] || CONDITIONS.clear;
  const { elevation, azimuth } = sunPosition(date, place.lat, place.lon);
  const { dir, behind } = sunDirection(elevation, azimuth, place.lat);
  const k = sunKelvin(elevation);
  const shade = cloudShade(t, sky.flicker);
  const direct = sunStrength(elevation) * sky.sun * shade * behind;
  const sunCol = scale(kelvin(k), direct * 3.2);

  // Daylight from the sky, then twilight blues, then a dim night.
  const day = smoothstep(-6, 8, elevation);
  const dusk = smoothstep(-12, -2, elevation) * (1 - smoothstep(2, 14, elevation));
  const skyLevel = 0.012 + 0.5 * day * Math.pow(smoothstep(-6, 50, elevation), 0.6) + 0.05 * dusk;
  const skyTint = [0.62 + 0.4 * day, 0.64 + 0.34 * day, 0.95 + 0.02 * day];
  const ambient = skyTint.map((c, i) => c * skyLevel * sky.ambient * sky.tint[i]);
  const bounce = scale([1, 0.85, 0.7], direct * 0.08 * kelvin(k)[2] + direct * 0.04);

  const night = 1 - smoothstep(-7, -2, elevation);
  const lampCol = scale(kelvin(3000), night * 0.16);
  const flash = condition === 'storm' && t > 0 ? lightning(t) : 0;
  const flashCol = scale([0.85, 0.9, 1], flash * 4);

  // Exposure brings the shaded wall towards a target that falls with the daylight,
  // so the day reads as a bright room and the night stays dark.
  const target = 0.05 + 0.56 * day + 0.08 * dusk;
  const adapted = luma(ambient) / Math.sqrt(sky.ambient); // eyes adapt to a dull day, only partly
  const exposure = Math.min(Math.max(target / (adapted * 0.75 + 1e-4), 0.3), 40);

  const soft = 0.00465 * ROOM.sunSoftness * (sky.haze + 0.6 * (1 - shade) * sky.flicker * 6);
  const brightness = Math.min(target + luma(sunCol) * exposure * dir[2] * 0.15, 1);

  return {
    elevation, azimuth, kelvin: k, direct, brightness,
    uniforms: {
      uWin: [ROOM.winX, ROOM.winBottom, ROOM.winTop, (ROOM.winNear + ROOM.winFar) / 2],
      uWinZ: [ROOM.winNear, ROOM.winFar],
      uSlat: [ROOM.slatPitch, ROOM.slatWidth, slatTilt(dir)],
      uSunDir: dir,
      uSunCol: sunCol,
      uSunSoft: soft,
      uLampPos: ROOM.lamp,
      uLampCol: lampCol,
      uLampSoft: ROOM.lampSoftness,
      uFlashCol: flashCol,
      uAmbient: ambient,
      uSkyCol: scale(ambient, 1.6 + 1.4 * (1 - sky.sun)),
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
