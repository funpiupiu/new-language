import type { TimelineDiagramType } from '@core/domain/types';
import { cn } from '@shared/cn';

interface TimelineAspectSvgProps {
  type: TimelineDiagramType;
  captionVi?: string;
  className?: string;
}

export function TimelineAspectSvg({ type, captionVi, className }: TimelineAspectSvgProps) {
  const isSpecialDiagram = type === 'conditional_branch' || type === 'certainty_scale';

  return (
    <figure
      className={cn(
        'p-3 sm:p-4 rounded-[8px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] overflow-x-auto',
        className
      )}
    >
      {/* Branching Conditional Diagram (Unit 03) */}
      {type === 'conditional_branch' && (
        <svg
          viewBox="0 0 520 112"
          aria-label={`Sơ đồ rẽ nhánh điều kiện: ${captionVi ?? type}`}
          className="w-full max-w-[540px] h-auto overflow-visible"
        >
          {/* Origin node */}
          <rect
            x="8"
            y="43"
            width="62"
            height="26"
            rx="5"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.25"
          />
          <text
            x="39"
            y="60"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="11"
            fontWeight="600"
            fontFamily="var(--font-mono-meta)"
          >
            IF ...
          </text>

          {/* Upper Branch: Type 1 (Real) */}
          <path
            d="M 70 52 C 96 52, 98 28, 126 28 L 316 28"
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="1.75"
          />
          <circle cx="126" cy="28" r="3.5" fill="var(--accent-primary)" />
          <text
            x="138"
            y="20"
            fill="var(--accent-primary)"
            fontSize="10"
            fontWeight="600"
            fontFamily="var(--font-mono-meta)"
          >
            TYPE 1 · THỰC TẾ (Present)
          </text>
          <rect
            x="316"
            y="14"
            width="196"
            height="28"
            rx="6"
            fill="var(--accent-tint)"
            stroke="var(--accent-border)"
            strokeWidth="1.25"
          />
          <text
            x="414"
            y="32"
            textAnchor="middle"
            fill="var(--accent-primary)"
            fontSize="10.5"
            fontWeight="600"
            fontFamily="var(--font-mono-meta)"
          >
            will + Verb (khả năng cao)
          </text>

          {/* Lower Branch: Type 2 (Hypothetical) */}
          <path
            d="M 70 60 C 96 60, 98 84, 126 84 L 316 84"
            fill="none"
            stroke="var(--text-secondary)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <circle
            cx="126"
            cy="84"
            r="3.5"
            fill="var(--bg-surface)"
            stroke="var(--text-secondary)"
            strokeWidth="1.75"
          />
          <text
            x="138"
            y="76"
            fill="var(--text-secondary)"
            fontSize="10"
            fontWeight="600"
            fontFamily="var(--font-mono-meta)"
          >
            TYPE 2 · GIẢ ĐỊNH (Past)
          </text>
          <rect
            x="316"
            y="70"
            width="196"
            height="28"
            rx="6"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.25"
          />
          <text
            x="414"
            y="88"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="10.5"
            fontWeight="600"
            fontFamily="var(--font-mono-meta)"
          >
            would + Verb (mô phỏng)
          </text>
        </svg>
      )}

      {/* Hedging / Certainty Scale Diagram (Unit 04) */}
      {type === 'certainty_scale' && (
        <svg
          viewBox="0 0 380 78"
          aria-label={`Thang độ khẳng định: ${captionVi ?? type}`}
          className="w-full max-w-[460px] h-auto overflow-visible"
        >
          <line x1="28" y1="36" x2="352" y2="36" stroke="var(--border-strong)" strokeWidth="1.5" />
          {[
            { x: 28, label: 'might / could', sub: 'Gợi mở', solid: false },
            { x: 136, label: 'tend to', sub: 'Xu hướng', solid: false },
            { x: 244, label: 'arguably', sub: 'Có cơ sở', solid: true },
            { x: 352, label: 'clearly', sub: 'Chắc chắn', solid: true },
          ].map((node) => (
            <g key={node.label}>
              <circle
                cx={node.x}
                cy="36"
                r={node.solid ? 5 : 4}
                fill={node.solid ? 'var(--accent-primary)' : 'var(--bg-surface)'}
                stroke="var(--accent-primary)"
                strokeWidth="2"
              />
              <text
                x={node.x}
                y="20"
                textAnchor="middle"
                fill={node.solid ? 'var(--accent-primary)' : 'var(--text-primary)'}
                fontSize="10"
                fontWeight="600"
                fontFamily="var(--font-mono-meta)"
              >
                {node.label}
              </text>
              <text
                x={node.x}
                y="58"
                textAnchor="middle"
                fill="var(--text-tertiary)"
                fontSize="9.5"
                fontFamily="var(--font-sans-ui)"
              >
                {node.sub}
              </text>
            </g>
          ))}
        </svg>
      )}

      {/* Standard Temporal Aspect Axis */}
      {!isSpecialDiagram && (
        <svg
          viewBox="0 0 360 72"
          aria-label={`Biểu đồ trục thời gian: ${captionVi ?? type}`}
          className="w-full max-w-[420px] h-auto overflow-visible"
        >
          <line x1="16" y1="38" x2="344" y2="38" stroke="var(--border-strong)" strokeWidth="1.25" />
          <path
            d="M 338 34 L 345 38 L 338 42"
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="210"
            y1="14"
            x2="210"
            y2="54"
            stroke="var(--border-strong)"
            strokeWidth="1"
            strokeDasharray="2.5 2.5"
          />

          <text x="16" y="66" fill="var(--text-tertiary)" fontSize="9.5" fontFamily="var(--font-mono-meta)">
            QUÁ KHỨ (PAST)
          </text>
          <text
            x="210"
            y="66"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="9.5"
            fontWeight="600"
            fontFamily="var(--font-mono-meta)"
          >
            HIỆN TẠI (NOW)
          </text>
          <text
            x="344"
            y="66"
            textAnchor="end"
            fill="var(--text-tertiary)"
            fontSize="9.5"
            fontFamily="var(--font-mono-meta)"
          >
            TƯƠNG LAI
          </text>

          {type === 'present_simple' && (
            <g>
              {[74, 120, 166, 210, 256, 302].map((cx) => (
                <circle
                  key={cx}
                  cx={cx}
                  cy="38"
                  r={cx === 210 ? 4.5 : 3.5}
                  fill={cx === 210 ? 'var(--accent-primary)' : 'var(--bg-surface)'}
                  stroke="var(--accent-primary)"
                  strokeWidth="2"
                />
              ))}
            </g>
          )}

          {type === 'present_continuous' && (
            <g>
              <rect
                x="166"
                y="28"
                width="88"
                height="20"
                rx="4"
                fill="var(--accent-tint)"
                stroke="var(--accent-primary)"
                strokeWidth="1.5"
              />
              <line
                x1="176"
                y1="38"
                x2="244"
                y2="38"
                stroke="var(--accent-primary)"
                strokeWidth="2.25"
                strokeLinecap="round"
              />
              <circle cx="210" cy="38" r="4" fill="var(--accent-primary)" />
            </g>
          )}

          {type === 'past_simple' && (
            <g>
              <circle cx="112" cy="38" r="6" fill="var(--accent-primary)" />
              <line
                x1="158"
                y1="26"
                x2="158"
                y2="50"
                stroke="var(--accent-primary)"
                strokeWidth="1.25"
                opacity="0.45"
              />
              <text
                x="112"
                y="22"
                textAnchor="middle"
                fill="var(--accent-primary)"
                fontSize="9.5"
                fontWeight="600"
                fontFamily="var(--font-mono-meta)"
              >
                ĐÃ KHÉP LẠI
              </text>
            </g>
          )}

          {type === 'present_perfect' && (
            <g>
              <path
                d="M 102 38 C 128 18, 184 18, 210 38"
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="2.25"
                strokeLinecap="round"
              />
              <circle cx="102" cy="38" r="4" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="2" />
              <circle cx="210" cy="38" r="5.5" fill="var(--accent-primary)" />
              <text
                x="156"
                y="15"
                textAnchor="middle"
                fill="var(--accent-primary)"
                fontSize="9.5"
                fontWeight="600"
                fontFamily="var(--font-mono-meta)"
              >
                CẦU NỐI ĐẾN HIỆN TẠI
              </text>
            </g>
          )}

          {type === 'past_continuous' && (
            <g>
              <rect x="64" y="29" width="96" height="18" rx="4" fill="var(--accent-tint)" stroke="var(--accent-primary)" strokeWidth="1.5" />
              <circle cx="122" cy="38" r="4.5" fill="var(--accent-primary)" />
            </g>
          )}

          {type === 'past_perfect' && (
            <g>
              <circle cx="64" cy="38" r="5" fill="var(--accent-primary)" />
              <path d="M 69 38 L 136 38" stroke="var(--accent-primary)" strokeWidth="1.75" strokeDasharray="3 2" />
              <circle cx="142" cy="38" r="4.5" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="2" />
            </g>
          )}

          {type === 'present_perfect_continuous' && (
            <g>
              <rect x="102" y="29" width="108" height="18" rx="4" fill="var(--accent-tint)" stroke="var(--accent-primary)" strokeWidth="1.5" />
              <circle cx="210" cy="38" r="5" fill="var(--accent-primary)" />
            </g>
          )}
        </svg>
      )}

      {captionVi && (
        <figcaption className="mt-2 text-[12px] text-[var(--text-tertiary)]">{captionVi}</figcaption>
      )}
    </figure>
  );
}
