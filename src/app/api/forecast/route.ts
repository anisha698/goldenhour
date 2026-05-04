import { NextResponse } from 'next/server';
import spots from '../../../../data/spots.json';
import { getSunInfo } from '@/lib/sun';
import { getWeatherAtSunset } from '@/lib/weather';
import { scoreSpot, scoreSpotNoWeather } from '@/lib/scoring';
import { RankedSpot, DayForecast, Spot } from '@/lib/types';

const NYC_LAT = 40.7128;
const NYC_LNG = -74.006;

export async function GET() {
  const today = new Date();

  // Build 7-day forecast
  const days: DayForecast[] = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const sunInfo = getSunInfo(date, NYC_LAT, NYC_LNG);

    // Rank all spots for this day
    const rankedSpots: RankedSpot[] = await Promise.all(
      (spots as Spot[]).map(async (spot) => {
        const spotSunInfo = getSunInfo(date, spot.lat, spot.lng);
        const weather = await getWeatherAtSunset(spot.lat, spot.lng, spotSunInfo.sunsetTime);

        const score = weather
          ? scoreSpot(spot, weather, spotSunInfo.azimuth)
          : scoreSpotNoWeather(spot, spotSunInfo.azimuth);

        return { spot, score, sunInfo: spotSunInfo, weather };
      })
    );

    rankedSpots.sort((a, b) => b.score.total - a.score.total);

    days.push({
      date: date.toISOString().split('T')[0],
      bestSpot: rankedSpots[0] ?? null,
      sunsetTime: sunInfo.sunsetTime,
      azimuth: sunInfo.azimuth,
    });
  }

  // Today's top 3
  const todaySunInfo = getSunInfo(today, NYC_LAT, NYC_LNG);
  const todayRanked: RankedSpot[] = await Promise.all(
    (spots as Spot[]).map(async (spot) => {
      const spotSunInfo = getSunInfo(today, spot.lat, spot.lng);
      const weather = await getWeatherAtSunset(spot.lat, spot.lng, spotSunInfo.sunsetTime);
      const score = weather
        ? scoreSpot(spot, weather, spotSunInfo.azimuth)
        : scoreSpotNoWeather(spot, spotSunInfo.azimuth);
      return { spot, score, sunInfo: spotSunInfo, weather };
    })
  );
  todayRanked.sort((a, b) => b.score.total - a.score.total);

  return NextResponse.json({
    today: {
      sunInfo: todaySunInfo,
      top3: todayRanked.slice(0, 3),
      allSpots: todayRanked,
    },
    week: days,
    weatherAvailable: todayRanked.some((r) => r.weather !== null),
  });
}
