import { WeatherData } from './types';

const BASE_URL = 'https://api.open-meteo.com/v1/forecast';

// In-memory cache: key → {data, expires}
const cache = new Map<string, { data: HourlyWeather[]; expires: number }>();

interface HourlyWeather {
  time: string;
  cloudcover: number;
  cloudcover_low: number;
  cloudcover_mid: number;
  cloudcover_high: number;
  visibility: number;
  relative_humidity_2m: number;
}

async function fetchHourlyWeather(lat: number, lng: number): Promise<HourlyWeather[]> {
  const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  const now = Date.now();
  const cached = cache.get(key);
  if (cached && cached.expires > now) return cached.data;

  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lng.toString(),
    hourly: 'cloudcover,cloudcover_low,cloudcover_mid,cloudcover_high,visibility,relative_humidity_2m',
    forecast_days: '7',
    timezone: 'America/New_York',
  });

  const res = await fetch(`${BASE_URL}?${params}`, { next: { revalidate: 1800 } });
  if (!res.ok) throw new Error(`Open-Meteo error: ${res.status}`);

  const json = await res.json();
  const times: string[] = json.hourly.time;
  const data: HourlyWeather[] = times.map((t: string, i: number) => ({
    time: t,
    cloudcover: json.hourly.cloudcover[i],
    cloudcover_low: json.hourly.cloudcover_low[i],
    cloudcover_mid: json.hourly.cloudcover_mid[i],
    cloudcover_high: json.hourly.cloudcover_high[i],
    visibility: json.hourly.visibility[i],
    relative_humidity_2m: json.hourly.relative_humidity_2m[i],
  }));

  cache.set(key, { data, expires: now + 30 * 60 * 1000 });
  return data;
}

export async function getWeatherAtSunset(
  lat: number,
  lng: number,
  sunsetTime: Date
): Promise<WeatherData | null> {
  try {
    const hourly = await fetchHourlyWeather(lat, lng);

    // Find the hour closest to sunset
    const sunsetMs = sunsetTime.getTime();
    let best: HourlyWeather | null = null;
    let bestDiff = Infinity;

    for (const h of hourly) {
      const hMs = new Date(h.time).getTime();
      const diff = Math.abs(hMs - sunsetMs);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = h;
      }
    }

    if (!best) return null;

    return {
      cloudcover: best.cloudcover,
      cloudcover_low: best.cloudcover_low,
      cloudcover_mid: best.cloudcover_mid,
      cloudcover_high: best.cloudcover_high,
      visibility: best.visibility,
      relative_humidity_2m: best.relative_humidity_2m,
    };
  } catch {
    return null;
  }
}

export async function getWeeklyWeatherAtSunsets(
  lat: number,
  lng: number,
  sunsetTimes: Date[]
): Promise<(WeatherData | null)[]> {
  return Promise.all(sunsetTimes.map((t) => getWeatherAtSunset(lat, lng, t)));
}
