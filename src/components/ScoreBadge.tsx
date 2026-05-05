'use client';

interface Props {
  score: number;
  size?: 'sm' | 'md' | 'lg';
}

function gradientForScore(score: number): string {
  if (score >= 80) return 'from-[#f5c842] via-[#e8612a] to-[#c4739a]';
  if (score >= 65) return 'from-[#f5c842] via-[#f09a3e] to-[#e8612a]';
  if (score >= 45) return 'from-[#6ec6c0] via-[#a8c97a] to-[#f0c060]';
  return 'from-[#a8c4e0] via-[#8499cc] to-[#b8a8d4]';
}

export function ScoreBar({ score }: { score: number }) {
  const gradient = gradientForScore(score);
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-sm font-semibold text-stone-700 w-6 shrink-0">{score}</span>
      <div className="flex-1 h-3 bg-stone-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${gradient} transition-all duration-700`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

export default function ScoreBadge({ score, size = 'md' }: Props) {
  const gradient = gradientForScore(score);
  const sizeClass = size === 'lg' ? 'text-5xl' : size === 'sm' ? 'text-lg' : 'text-3xl';

  return (
    <div className="flex flex-col items-end gap-1">
      <span
        className={`font-serif font-bold ${sizeClass} bg-gradient-to-br ${gradient} bg-clip-text text-transparent leading-none`}
      >
        {score}
      </span>
      <div className="w-16 h-1.5 bg-stone-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}
