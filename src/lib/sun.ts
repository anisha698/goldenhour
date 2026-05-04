import SunCalc from 'suncalc';
import { SunInfo } from './types';

const NYC_LAT = 40.7128;
const NYC_LNG = -74.006;

export function getSunInfo(date: Date = new Date(), lat = NYC_LAT, lng = NYC_LNG): SunInfo {
  const times = SunCalc.getTimes(date, lat, lng);
  const sunsetPos = SunCalc.getPosition(times.sunset, lat, lng);
  const azimuthRad = sunsetPos.azimuth;
  const azimuth = ((azimuthRad * 180) / Math.PI + 180) % 360;

  return {
    sunsetTime: times.sunset,
    goldenHourStart: times.goldenHour,
    goldenHourEnd: times.goldenHourEnd,
    azimuth: Math.round(azimuth * 10) / 10,
  };
}

export function formatTime(date: Date, timeZone = 'America/New_York'): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone,
    hour12: true,
  });
}

export function formatDate(date: Date, timeZone = 'America/New_York'): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone,
  });
}
