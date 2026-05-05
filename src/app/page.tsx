'use client';

import { useEffect, useState } from 'react';
import SpotCard from '@/components/SpotCard';
import WeekStrip from '@/components/WeekStrip';
import SunsetGradient from '@/components/SunsetGradient';
import { ScoreBar } from '@/components/ScoreBadge';
import { RankedSpot, DayForecast, SunInfo } from '@/lib/types';
import Link from 'next/link';

interface ForecastData {
  today: {
    sunInfo: SunInfo;
    top3: RankedSpot[];
    allSpots: RankedSpot[];
  };
  week: DayForecast[];
  weatherAvailable: boolean;
}

function formatTime(d: string | Date): string {
  return new Date(d).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
    hour12: true,
  });
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-stone-400 uppercase tracking-widest font-medium mb-0.5">{label}</p>
      <p className="font-serif text-2xl text-stone-800 leading-none">{value}</p>
    </div>
  );
}

export default function HomePage() {
  const [data, setData] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/forecast')
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const topScore = data?.today.top3[0]?.score.total ?? 0;
  const top1 = data?.today.top3[0];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">

      {/* Weather unavailable banner */}
      {data && !data.weatherAvailable && (
        <div className="mb-5 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-amber-700 text-sm">
          ⚠ Weather data unavailable — showing azimuth alignment only.
        </div>
      )}

      {/* Hero — gradient + today's stats */}
      <div className="mb-6">
        {loading ? (
          <div className="bg-stone-100 rounded-3xl h-72 animate-pulse" />
        ) : data ? (
          <div className="bg-white/60 rounded-3xl border border-stone-200/60 overflow-hidden">
            {/* Gradient top */}
            <SunsetGradient score={topScore} className="h-56 w-full rounded-none" />

            {/* Stats bar */}
            <div className="px-6 py-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs text-stone-400 uppercase tracking-widest font-medium mb-1">
                    Today&apos;s Sunset
                  </p>
                  <p className="font-serif text-4xl text-stone-800 leading-none">
                    {formatTime(data.today.sunInfo.sunsetTime)}
                  </p>
                </div>
                <Link
                  href="/map"
                  className="text-xs text-stone-400 hover:text-stone-600 border border-stone-200 hover:border-stone-300 px-3 py-1.5 rounded-full transition-colors"
                >
                  View map →
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4 pb-4 border-b border-stone-100">
                <Stat
                  label="Golden Hour"
                  value={formatTime(data.today.sunInfo.goldenHourStart)}
                />
                <Stat label="Azimuth" value={`${Math.round(Number(data.today.sunInfo.azimuth))}°`} />
                <Stat
                  label="Best Spot"
                  value={top1?.spot.name.split(' ').slice(0, 2).join(' ') ?? '—'}
                />
              </div>

              {/* Score bar */}
              <div>
                <p className="text-xs text-stone-400 uppercase tracking-widest font-medium mb-2">
                  % Full Visibility
                </p>
                <ScoreBar score={topScore} />
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-stone-100 rounded-3xl h-72 flex items-center justify-center text-stone-400 text-sm">
            Failed to load forecast. Please refresh.
          </div>
        )}
      </div>

      {/* Top 3 bento grid */}
      <section className="mb-8">
        <p className="text-xs text-stone-400 uppercase tracking-widest font-medium mb-3">Best Spots Tonight</p>

        {loading ? (
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-stone-100 rounded-3xl h-72 animate-pulse" />
            ))}
          </div>
        ) : data ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {data.today.top3.map((ranked, i) => (
              <SpotCard key={ranked.spot.slug} ranked={ranked} rank={i + 1} large />
            ))}
          </div>
        ) : null}
      </section>

      {/* 7-day forecast */}
      <section className="mb-8">
        <p className="text-xs text-stone-400 uppercase tracking-widest font-medium mb-3">7-Day Forecast</p>
        {loading ? (
          <div className="grid grid-cols-7 gap-2">
            {Array(7).fill(0).map((_, i) => (
              <div key={i} className="bg-stone-100 rounded-2xl h-24 animate-pulse" />
            ))}
          </div>
        ) : data ? (
          <WeekStrip week={data.week} />
        ) : null}
      </section>

      {/* All spots */}
      {data && (
        <section>
          <p className="text-xs text-stone-400 uppercase tracking-widest font-medium mb-3">All Spots Ranked</p>
          <div className="grid sm:grid-cols-2 gap-2">
            {data.today.allSpots.map((ranked) => (
              <SpotCard key={ranked.spot.slug} ranked={ranked} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
