'use client';

import Link from 'next/link';
import ScoreBadge from './ScoreBadge';
import { RankedSpot } from '@/lib/types';

interface Props {
  ranked: RankedSpot;
  rank?: number;
}

export default function SpotCard({ ranked, rank }: Props) {
  const { spot, score, sunInfo } = ranked;

  const sunset = new Date(sunInfo.sunsetTime).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
    hour12: true,
  });

  return (
    <Link href={`/spots/${spot.slug}`}>
      <div className="group relative bg-stone-900/60 hover:bg-stone-800/80 border border-stone-700/50 hover:border-amber-500/30 rounded-2xl p-5 transition-all duration-200 cursor-pointer">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {rank && (
                <span className="text-xs font-mono text-stone-500 bg-stone-800 px-2 py-0.5 rounded">
                  #{rank}
                </span>
              )}
              <span className="text-xs text-amber-400/70 uppercase tracking-wider font-medium">
                {spot.borough}
              </span>
            </div>
            <h3 className="text-stone-100 font-semibold text-lg leading-tight group-hover:text-amber-300 transition-colors">
              {spot.name}
            </h3>
            <p className="text-stone-400 text-sm mt-1 line-clamp-2">{score.reason}</p>
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <ScoreBadge score={score.total} />
            <span className="text-xs text-stone-500 font-mono">↓ {sunset}</span>
          </div>
        </div>

        {score.total > 0 && (
          <div className="mt-3 flex gap-3">
            {[
              { label: 'Cloud', val: score.cloud_score },
              { label: 'Vis', val: score.visibility_score },
              { label: 'Align', val: score.azimuth_score },
            ].map(({ label, val }) => (
              val > 0 && (
                <div key={label} className="flex flex-col items-center">
                  <div className="w-16 h-1 bg-stone-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400/60 rounded-full transition-all"
                      style={{ width: `${val}%` }}
                    />
                  </div>
                  <span className="text-xs text-stone-600 mt-1">{label}</span>
                </div>
              )
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
