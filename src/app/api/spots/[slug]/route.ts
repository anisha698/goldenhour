import { NextResponse } from 'next/server';
import spotsData from '../../../../../data/spots.json';
import { getSunInfo } from '@/lib/sun';
import { getWeatherAtSunset } from '@/lib/weather';
import { scoreSpot, scoreSpotNoWeather, getBestDatesThisYear } from '@/lib/scoring';
import { Spot } from '@/lib/types';

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const spot = (spotsData as Spot[]).find((s) => s.slug === slug);
  if (!spot) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const today = new Date();
  const week = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const sunInfo = getSunInfo(date, spot.lat, spot.lng);
    const weather = await getWeatherAtSunset(spot.lat, spot.lng, sunInfo.sunsetTime);
    const score = weather
      ? scoreSpot(spot, weather, sunInfo.azimuth)
      : scoreSpotNoWeather(spot, sunInfo.azimuth);

    week.push({ date: date.toISOString().split('T')[0], sunInfo, weather, score });
  }

  const bestDates = getBestDatesThisYear(spot, today.getFullYear());

  return NextResponse.json({ spot, week, bestDates });
}
