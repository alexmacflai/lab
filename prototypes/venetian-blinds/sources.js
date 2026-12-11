// Where the visitor is and what the sky is doing, from sources that need no permission prompt.

const SOUTHERN = /^(Australia|Antarctica)\/|^Pacific\/(Auckland|Fiji|Tongatapu|Chatham|Noumea|Efate)|^America\/(Argentina|Santiago|Sao_Paulo|Montevideo|Asuncion|La_Paz|Lima|Punta_Arenas)|^Africa\/(Johannesburg|Maputo|Harare|Lusaka|Windhoek|Gaborone|Maseru|Mbabane)|^Indian\/(Mauritius|Reunion)/;

export function browserTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

// Minutes the time zone is ahead of UTC at a given instant.
export function zoneOffset(tz, date) {
  const parts = zoneParts(tz, date);
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return Math.round((asUtc - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}

export function zoneParts(tz, date) {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric',
  });
  const out = {};
  for (const p of fmt.formatToParts(date)) if (p.type !== 'literal') out[p.type] = Number(p.value);
  return out;
}

// The instant when it is `minutes` past midnight on a given day of the year, in a time zone.
export function zonedInstant(tz, year, dayOfYear, minutes) {
  const guess = Date.UTC(year, 0, dayOfYear, 0, minutes);
  const offset = zoneOffset(tz, new Date(guess));
  return new Date(guess - offset * 60000);
}

// A rough place from the time zone alone: longitude from the UTC offset, latitude from the region.
export function guessFromZone(tz) {
  const offset = zoneOffset(tz, new Date());
  const city = tz.split('/').pop().replace(/_/g, ' ');
  return { lat: SOUTHERN.test(tz) ? -33 : 45, lon: offset / 4, city, tz, source: 'time zone' };
}

async function getJson(url, ms = 6000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// IP geolocation is city-level at best, which is all the sun and the weather need.
export async function locate() {
  const tz = browserTimeZone();
  try {
    const geo = await getJson('https://get.geojs.io/v1/ip/geo.json');
    const lat = Number(geo.latitude);
    const lon = Number(geo.longitude);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      return { lat, lon, city: geo.city || geo.region || geo.country, tz, source: 'IP address' };
    }
  } catch { /* fall through to the time zone */ }
  return guessFromZone(tz);
}

export async function currentWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}`
    + '&current=weather_code,cloud_cover,visibility,wind_speed_10m&timezone=auto';
  try {
    const data = await getJson(url);
    const c = data.current;
    return { code: c.weather_code, cloud: c.cloud_cover, visibility: c.visibility, wind: c.wind_speed_10m };
  } catch {
    return null;
  }
}
