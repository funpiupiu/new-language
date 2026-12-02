import type { ToneNumber } from '@core/domain/types';
import { cn } from '@shared/cn';

interface ToneContourSvgProps {
  tone: ToneNumber;
  active?: boolean;
  className?: string;
}

const TONE_PATHS: Record<ToneNumber, { path: string; dotStart: [number, number]; dotEnd: [number, number]; chao: string }> = {
  1: { path: 'M 18 16 L 102 16', dotStart: [18, 16], dotEnd: [102, 16], chao: '55' },
  2: { path: 'M 18 46 C 48 44, 72 28, 102 16', dotStart: [18, 46], dotEnd: [102, 16], chao: '35' },
  3: { path: 'M 18 54 C 42 66, 56 76, 68 74 C 82 70, 92 50, 102 36', dotStart: [18, 54], dotEnd: [102, 36], chao: '214' },
  4: { path: 'M 18 16 C 46 28, 76 54, 102 74', dotStart: [18, 16], dotEnd: [102, 74], chao: '51' },
  5: { path: 'M 54 46 L 66 46', dotStart: [60, 46], dotEnd: [60, 46], chao: '·' },
};

const TONE_COLOR_VARS: Record<ToneNumber, string> = {
  1: 'var(--tone-1)',
  2: 'var(--tone-2)',
  3: 'var(--tone-3)',
  4: 'var(--tone-4)',
  5: 'var(--tone-5)',
};

export function ToneContourSvg({ tone, active = false, className }: ToneContourSvgProps) {
  const spec = TONE_PATHS[tone];
  const strokeColor = TONE_COLOR_VARS[tone];
  const levels = [16, 31, 46, 61, 76];

  return (
    <svg
      viewBox="0 0 120 90"
      aria-label={`Đường cao độ Thanh ${tone === 5 ? 'nhẹ' : tone} (${spec.chao})`}
      className={cn('w-full h-auto overflow-visible', className)}
    >
      {/* 5 Chao Pitch Reference Lines */}
      {levels.map((y, idx) => (
        <g key={y}>
          <line
            x1="14"
            y1={y}
            x2="108"
            y2={y}
            stroke="var(--border-subtle)"
            strokeWidth={idx === 0 || idx === 4 ? '1' : '0.75'}
            strokeDasharray={idx === 0 || idx === 4 ? undefined : '2 3'}
          />
          <text
            x="4"
            y={y + 3}
            fill="var(--text-tertiary)"
            fontSize="8"
            fontFamily="var(--font-mono-meta)"
          >
            {5 - idx}
          </text>
        </g>
      ))}

      {/* Pitch Contour Path */}
      {tone === 5 ? (
        <circle cx={60} cy={46} r={active ? 5 : 4} fill={strokeColor} />
      ) : (
        <>
          <path
            d={spec.path}
            fill="none"
            stroke={strokeColor}
            strokeWidth={active ? '3' : '2.25'}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={spec.dotStart[0]} cy={spec.dotStart[1]} r="2.5" fill={strokeColor} />
          <circle cx={spec.dotEnd[0]} cy={spec.dotEnd[1]} r="3" fill={strokeColor} />
        </>
      )}
    </svg>
  );
}
