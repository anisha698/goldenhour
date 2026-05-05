'use client';

interface Props {
  score: number;
  className?: string;
}

function gradientForScore(score: number): string {
  if (score >= 80) {
    // Radiant — scarlet, orange, lavender
    return 'radial-gradient(ellipse at 60% 40%, #f4845f 0%, #e8612a 30%, #c4739a 65%, #8b7ec8 100%)';
  }
  if (score >= 65) {
    // Good — gold, orange, warm pink
    return 'radial-gradient(ellipse at 55% 45%, #f5c842 0%, #f09a3e 35%, #e8612a 65%, #c45f8a 100%)';
  }
  if (score >= 45) {
    // Fair — teal, gold, blue
    return 'radial-gradient(ellipse at 50% 50%, #6ec6c0 0%, #a8c97a 30%, #f0c060 65%, #7eb8d4 100%)';
  }
  // Poor — soft blue, periwinkle, slate
  return 'radial-gradient(ellipse at 45% 40%, #a8c4e0 0%, #8499cc 35%, #b8a8d4 65%, #c8d4e8 100%)';
}

export default function SunsetGradient({ score, className = '' }: Props) {
  return (
    <div
      className={`grain rounded-3xl overflow-hidden ${className}`}
      style={{ background: gradientForScore(score) }}
    />
  );
}
