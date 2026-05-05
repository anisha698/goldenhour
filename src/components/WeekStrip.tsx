'use client';

import Link from 'next/link';
import { DayForecast } from '@/lib/types';

interface Props {
  week: DayForecast[];
}

function gradientForScore(score: number): string {
  if (score >= 80) return 'from-[#f5c842] via-[#e8612a] to-[#c4739a]';
  if (score >= 65) return 'from-[#f5c842] via-[#f09a3e] to-[#e8612a]';
  if (score >= 45) return 'from-[#6ec6c0] via-[#a8c97a] to-[#f0c060]';
  return 'from-[#a8c4e0] via-[#8499cc] to-[#b8a8d4]';
}

export default function WeekStrip({ week }: Props) {
  return (
    <div className="grid grid-cols-7 gap-2">
      {week.map((day, i) => {
        const date = new Date(day.date + 'T12:00:00');
        const dayName = i === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
        const score = day.bestSpot?.score.total ?? 0;
        const gradient = gradientForScore(score);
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
            <div className="bg-white/60 border border-stone-200/60 hover:border-stone-300 rounded-2xl p-3 text-center transition-all hover:shadow-md hover:shadow-stone-200/50 cursor-pointer">
              <p className="text-xs text-stone-400 font-medium mb-2">{dayName}</p>
              {/* Mini gradient bar */}
              <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden mx-auto mb-2">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${gradient} transition-all`}
                  style={{ width: `${score}%` }}
                />
              </div>
              <p className="font-serif text-xl font-bold text-stone-700">{score}</p>
              <p className="text-xs text-stone-400 mt-1 truncate">
                {day.bestSpot?.spot.name.split(' ')[0] ?? '—'}
              </p>
              <p className="text-xs text-stone-300 font-mono mt-0.5">{sunsetStr}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
