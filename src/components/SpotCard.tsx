'use client';

import Link from 'next/link';
import { RankedSpot } from '@/lib/types';
import SunsetGradient from './SunsetGradient';
import { ScoreBar } from './ScoreBadge';

interface Props {
  ranked: RankedSpot;
  rank?: number;
  large?: boolean;
}

export default function SpotCard({ ranked, rank, large = false }: Props) {
  const { spot, score, sunInfo } = ranked;

  const sunset = new Date(sunInfo.sunsetTime).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
    hour12: true,
  });

  if (large) {
    return (
      <Link href={`/spots/${spot.slug}`}>
        <div className="group bg-white/60 rounded-3xl overflow-hidden border border-stone-200/60 hover:border-stone-300 transition-all hover:shadow-lg hover:shadow-stone-200/50">
          <SunsetGradient score={score.total} className="h-52 w-full rounded-none" />
          <div className="p-5">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <p className="text-xs text-stone-400 uppercase tracking-widest font-medium mb-1">{spot.borough}</p>
                <h3 className="font-serif text-xl text-stone-800 group-hover:text-stone-600 transition-colors leading-tight">
                  {spot.name}
                </h3>
              </div>
              {rank && (
                <span className="text-xs text-stone-400 bg-stone-100 px-2 py-1 rounded-full font-mono shrink-0">
                  #{rank}
                </span>
              )}
            </div>
            <p className="text-xs text-stone-400 mb-3 leading-relaxed">{score.reason}</p>
            <ScoreBar score={score.total} />
            <p className="text-xs text-stone-400 font-mono mt-2">Sunset {sunset}</p>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/spots/${spot.slug}`}>
      <div className="group bg-white/60 rounded-2xl border border-stone-200/60 hover:border-stone-300 transition-all hover:shadow-md hover:shadow-stone-200/50 flex gap-0 overflow-hidden">
        <SunsetGradient score={score.total} className="w-20 shrink-0 rounded-none rounded-l-2xl" />
        <div className="p-4 flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="min-w-0">
              <p className="text-xs text-stone-400 uppercase tracking-widest font-medium">{spot.borough}</p>
              <h3 className="font-serif text-base text-stone-800 group-hover:text-stone-600 transition-colors leading-tight truncate">
                {spot.name}
              </h3>
            </div>
            {rank && (
              <span className="text-xs text-stone-400 font-mono shrink-0">#{rank}</span>
            )}
          </div>
          <p className="text-xs text-stone-400 mb-2 line-clamp-1">{score.reason}</p>
          <ScoreBar score={score.total} />
        </div>
      </div>
    </Link>
  );
}
