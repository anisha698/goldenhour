'use client';

interface Props {
  score: number;
  size?: 'sm' | 'md' | 'lg';
}

function scoreColor(score: number): string {
  if (score >= 75) return 'text-emerald-400 border-emerald-400/40 bg-emerald-400/10';
  if (score >= 50) return 'text-amber-400 border-amber-400/40 bg-amber-400/10';
  return 'text-red-400 border-red-400/40 bg-red-400/10';
}

function scoreLabel(score: number): string {
  if (score >= 80) return 'Excellent';
  if (score >= 65) return 'Good';
  if (score >= 45) return 'Fair';
  return 'Poor';
}

export default function ScoreBadge({ score, size = 'md' }: Props) {
  const color = scoreColor(score);
  const sizeClass = size === 'lg' ? 'text-4xl px-4 py-2' : size === 'sm' ? 'text-sm px-2 py-0.5' : 'text-lg px-3 py-1';

  return (
    <div className={`inline-flex flex-col items-center border rounded-lg font-mono ${color} ${sizeClass}`}>
      <span className="font-bold leading-none">{score}</span>
      {size !== 'sm' && <span className="text-xs opacity-70 mt-0.5">{scoreLabel(score)}</span>}
    </div>
  );
}
