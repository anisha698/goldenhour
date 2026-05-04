'use client';

import Link from 'next/link';
import { DayForecast } from '@/lib/types';

interface Props {
  week: DayForecast[];
}

function scoreColor(score: number): string {
  if (score >= 75) return 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400';
  if (score >= 50) return 'bg-amber-500/20 border-amber-500/40 text-amber-400';
  return 'bg-red-500/20 border-red-500/40 text-red-400';
}

export default function WeekStrip({ week }: Props) {
  return (
    <div className="grid grid-cols-7 gap-2">
      {week.map((day, i) => {
        const date = new Date(day.date + 'T12:00:00');
        const dayName = i === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
        const score = day.bestSpot?.score.total ?? 0;
        const color = scoreColor(score);
        const sunsetStr = day.sunsetTime
          ? new Date(day.sunsetTime).toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              timeZone: 'America/New_York',
              hour12: true,
            })
          : '--';

        return (
          <Link
            key={day.date}
            href={day.bestSpot ? `/spots/${day.bestSpot.spot.slug}` : '#'}
          >
            <div
              className={`border rounded-xl p-3 text-center transition-all hover:scale-105 cursor-pointer ${color}`}
            >
              <div className="text-xs font-medium opacity-70 mb-1">{dayName}</div>
              <div className="text-2xl font-bold font-mono">{score}</div>
              <div className="text-xs opacity-60 mt-1 truncate">
                {day.bestSpot?.spot.name.split(' ')[0] ?? '—'}
              </div>
              <div className="text-xs opacity-50 mt-0.5 font-mono">{sunsetStr}</div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
