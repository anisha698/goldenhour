import { WeatherData, ScoreBreakdown, Spot } from './types';

function cloudScore(weather: WeatherData): number {
  const { cloudcover_low, cloudcover_high } = weather;

  if (cloudcover_low > 70) return 30;

  if (cloudcover_high >= 20 && cloudcover_high <= 60) return 100;
  if (cloudcover_high >= 10 && cloudcover_high <= 80) return 75;
  if (cloudcover_high < 10 && weather.cloudcover < 10) return 60;

  return 50;
}

function visibilityScore(visibility: number): number {
  const km = visibility / 1000;
  if (km > 20) return 100;
  if (km >= 10) return 70;
  return 40;
}

function azimuthDiff(a: number, b: number): number {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

function inViewingArc(azimuth: number, arc: [number, number]): boolean {
  const [min, max] = arc;
  if (min <= max) {
    return azimuth >= min && azimuth <= max;
  }
  // Arc wraps around 0/360 (e.g. [310, 40])
  return azimuth >= min || azimuth <= max;
}

function azimuthScore(sunAzimuth: number, spot: Spot): number {
  if (!inViewingArc(sunAzimuth, spot.viewing_arc)) return 30;

  const diff = azimuthDiff(sunAzimuth, spot.ideal_azimuth);
  if (diff <= 5) return 100;
  if (diff <= 15) return 80;
  if (diff <= 30) return 60;
  return 30;
}

function buildReason(
  cs: number,
  vs: number,
  as_: number,
  weather: WeatherData,
  sunAzimuth: number,
  spot: Spot
): string {
  const parts: string[] = [];

  if (weather.cloudcover_high > 20) {
    parts.push(`${Math.round(weather.cloudcover_high)}% high cirrus`);
  } else if (weather.cloudcover < 10) {
    parts.push('clear skies');
  } else if (weather.cloudcover_low > 50) {
    parts.push('heavy low cloud cover');
  }

  if (weather.visibility > 20000) {
    parts.push('excellent visibility');
  } else if (weather.visibility < 10000) {
    parts.push('reduced visibility');
  }

  const diff = azimuthDiff(sunAzimuth, spot.ideal_azimuth);
  if (diff <= 5) {
    parts.push('perfect azimuth alignment');
  } else if (diff <= 15) {
    parts.push('good azimuth alignment');
  } else if (!inViewingArc(sunAzimuth, spot.viewing_arc)) {
    parts.push('sun outside sightline');
  }

  return parts.join(', ') || 'average conditions';
}

export function scoreSpot(
  spot: Spot,
  weather: WeatherData,
  sunAzimuth: number
): ScoreBreakdown {
  const cs = cloudScore(weather);
  const vs = visibilityScore(weather.visibility);
  const as_ = azimuthScore(sunAzimuth, spot);

  const total = Math.round(cs * 0.4 + vs * 0.2 + as_ * 0.4);

  return {
    cloud_score: cs,
    visibility_score: vs,
    azimuth_score: as_,
    total,
    reason: buildReason(cs, vs, as_, weather, sunAzimuth, spot),
  };
}

export function scoreSpotNoWeather(spot: Spot, sunAzimuth: number): ScoreBreakdown {
  const as_ = azimuthScore(sunAzimuth, spot);
  return {
    cloud_score: 0,
    visibility_score: 0,
    azimuth_score: as_,
    total: as_,
    reason: 'weather unavailable — azimuth only',
  };
}

export function getBestDatesThisYear(
  spot: Spot,
  year: number
): { date: string; azimuth: number }[] {
  const SunCalc = require('suncalc');
  const results: { date: string; azimuth: number }[] = [];

  for (let month = 0; month < 12; month++) {
    for (let day = 1; day <= 31; day++) {
      const date = new Date(year, month, day);
      if (date.getMonth() !== month) break;

      const times = SunCalc.getTimes(date, spot.lat, spot.lng);
      const sunsetDate = times.sunset;
      if (!isFinite(sunsetDate.getTime())) continue;

      const pos = SunCalc.getPosition(sunsetDate, spot.lat, spot.lng);
      const azimuth = ((pos.azimuth * 180) / Math.PI + 180) % 360;

      const diff = azimuthDiff(azimuth, spot.ideal_azimuth);
      if (diff <= 15 && inViewingArc(azimuth, spot.viewing_arc)) {
        results.push({
          date: date.toISOString().split('T')[0],
          azimuth: Math.round(azimuth),
        });
      }
    }
  }

  return results;
}
