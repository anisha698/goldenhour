'use client';

import { useEffect, useState } from 'react';
import SpotCard from '@/components/SpotCard';
import WeekStrip from '@/components/WeekStrip';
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

function formatTime(dateStr: string | Date): string {
  const d = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
    hour12: true,
  });
}

export default function HomePage() {
  const [data, setData] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch('/api/forecast')
      .then((r) => r.json())
      .then(setData)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {/* Hero */}
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 text-amber-400/70 text-sm font-medium mb-3">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          Live forecast — updates every 30 min
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-stone-100 mb-3">
          Golden Hour NYC
        </h1>
        <p className="text-stone-400 text-lg max-w-xl">
          The best sunset spots in Manhattan and Jersey City, ranked by tonight&apos;s weather, cloud cover, and sun alignment.
        </p>
      </div>

      {/* Weather unavailable banner */}
      {data && !data.weatherAvailable && (
        <div className="mb-6 bg-amber-900/30 border border-amber-700/40 rounded-xl px-4 py-3 text-amber-300 text-sm flex items-center gap-2">
          <span>⚠️</span>
          <span>Weather data unavailable — showing sunset times and azimuth alignment only.</span>
        </div>
      )}

      {/* Today's sunset info */}
      {loading ? (
        <div className="bg-stone-900/60 border border-stone-700/50 rounded-2xl p-6 mb-8 animate-pulse">
          <div className="h-8 w-48 bg-stone-700 rounded mb-3" />
          <div className="h-5 w-64 bg-stone-800 rounded" />
        </div>
      ) : data ? (
        <div className="bg-gradient-to-br from-amber-950/40 to-orange-950/20 border border-amber-800/30 rounded-2xl p-6 mb-8">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <div className="text-xs text-amber-400/60 uppercase tracking-wider font-medium mb-1">Sunset Tonight</div>
              <div className="text-4xl font-bold font-mono text-amber-300">
                {formatTime(data.today.sunInfo.sunsetTime)}
              </div>
            </div>
            <div>
              <div className="text-xs text-amber-400/60 uppercase tracking-wider font-medium mb-1">Golden Hour</div>
              <div className="text-xl font-mono text-stone-300">
                {formatTime(data.today.sunInfo.goldenHourStart)} — {formatTime(data.today.sunInfo.goldenHourEnd)}
              </div>
            </div>
            <div>
              <div className="text-xs text-amber-400/60 uppercase tracking-wider font-medium mb-1">Sun Azimuth</div>
              <div className="text-xl font-mono text-stone-300">{Math.round(Number(data.today.sunInfo.azimuth))}°</div>
            </div>
            <Link
              href="/map"
              className="ml-auto bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              View Map →
            </Link>
          </div>
        </div>
      ) : error ? (
        <div className="bg-red-900/30 border border-red-700/40 rounded-2xl p-6 mb-8 text-red-300">
          Failed to load forecast. Please refresh.
        </div>
      ) : null}

      {/* Top 3 tonight */}
      <section className="mb-10">
        <h2 className="text-xl font-semibold text-stone-200 mb-4 flex items-center gap-2">
          <span>🏆</span> Best Spots Tonight
        </h2>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-stone-900/60 border border-stone-700/50 rounded-2xl p-5 animate-pulse">
                <div className="h-5 w-48 bg-stone-700 rounded mb-2" />
                <div className="h-4 w-64 bg-stone-800 rounded" />
              </div>
            ))}
          </div>
        ) : data ? (
          <div className="space-y-3">
            {data.today.top3.map((ranked, i) => (
              <SpotCard key={ranked.spot.slug} ranked={ranked} rank={i + 1} />
            ))}
          </div>
        ) : null}
      </section>

      {/* 7-day strip */}
      <section className="mb-10">
        <h2 className="text-xl font-semibold text-stone-200 mb-4 flex items-center gap-2">
          <span>📅</span> 7-Day Forecast
        </h2>
        {loading ? (
          <div className="grid grid-cols-7 gap-2">
            {Array(7).fill(0).map((_, i) => (
              <div key={i} className="bg-stone-900/60 border border-stone-700/50 rounded-xl p-3 h-24 animate-pulse" />
            ))}
          </div>
        ) : data ? (
          <WeekStrip week={data.week} />
        ) : null}
      </section>

      {/* All spots tonight */}
      {data && (
        <section>
          <h2 className="text-xl font-semibold text-stone-200 mb-4 flex items-center gap-2">
            <span>📍</span> All Spots Ranked
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {data.today.allSpots.map((ranked) => (
              <SpotCard key={ranked.spot.slug} ranked={ranked} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
