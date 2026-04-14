import type { MoodPoint } from '../../types';

interface MoodLineChartProps {
  points: MoodPoint[];
}

const WIDTH = 600;
const HEIGHT = 240;
const PAD = { top: 24, right: 24, bottom: 48, left: 48 };
const CHART_W = WIDTH - PAD.left - PAD.right;
const CHART_H = HEIGHT - PAD.top - PAD.bottom;

function scaleX(index: number, total: number): number {
  if (total <= 1) return PAD.left + CHART_W / 2;
  return PAD.left + (index / (total - 1)) * CHART_W;
}

function scaleY(score: number): number {
  return PAD.top + ((1 - score) / 2) * CHART_H;
}

function buildPath(points: MoodPoint[]): string {
  return points
    .map((p, i) => {
      const x = scaleX(i, points.length);
      const y = scaleY(p.score);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');
}

function buildArea(points: MoodPoint[]): string {
  const line = buildPath(points);
  const first = points[0];
  const baseline = scaleY(0);
  return (
    line +
    ` L ${scaleX(points.length - 1, points.length)} ${baseline}` +
    ` L ${scaleX(0, points.length)} ${baseline}` +
    ` L ${scaleX(0, points.length)} ${scaleY(first.score)} Z`
  );
}

function formatLabel(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function moodLabel(score: number): string {
  if (score >= 0.6) return 'Joyful';
  if (score >= 0.2) return 'Calm';
  if (score >= -0.2) return 'Neutral';
  if (score >= -0.6) return 'Low';
  return 'Struggling';
}

function dotColor(score: number): string {
  if (score >= 0.4) return '#fb7185';
  if (score >= 0) return '#fda4af';
  return '#fca5a5';
}

export function MoodLineChart({ points }: MoodLineChartProps) {
  const gridLines = [-1, -0.5, 0, 0.5, 1];

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full"
        style={{ minWidth: 320 }}
        aria-label="Mood over time"
      >
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fb7185" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#fb7185" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fda4af" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {gridLines.map((v) => {
          const y = scaleY(v);
          return (
            <g key={v}>
              <line
                x1={PAD.left}
                y1={y}
                x2={PAD.left + CHART_W}
                y2={y}
                stroke={v === 0 ? '#fda4af' : '#f5f0ee'}
                strokeWidth={v === 0 ? 1.5 : 1}
                strokeDasharray={v === 0 ? '0' : '4 4'}
              />
              <text
                x={PAD.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize={10}
                fill="#d6ccc8"
                fontFamily="system-ui"
              >
                {v > 0 ? `+${v}` : v}
              </text>
            </g>
          );
        })}

        {points.length > 1 && (
          <path d={buildArea(points)} fill="url(#areaGrad)" />
        )}

        {points.length > 1 && (
          <path
            d={buildPath(points)}
            fill="none"
            stroke="url(#lineGrad)"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#glow)"
          />
        )}

        {points.map((p, i) => {
          const x = scaleX(i, points.length);
          const y = scaleY(p.score);
          return (
            <g key={p.id ?? i}>
              <circle cx={x} cy={y} r={6} fill="white" />
              <circle cx={x} cy={y} r={4} fill={dotColor(p.score)} filter="url(#glow)" />
              {i === points.length - 1 && (
                <text
                  x={x}
                  y={y - 12}
                  textAnchor="middle"
                  fontSize={9}
                  fill="#f87171"
                  fontFamily="system-ui"
                  fontWeight="600"
                >
                  {moodLabel(p.score)}
                </text>
              )}
            </g>
          );
        })}

        {points.map((p, i) => {
          if (points.length > 8 && i % 2 !== 0) return null;
          const x = scaleX(i, points.length);
          return (
            <text
              key={`label-${i}`}
              x={x}
              y={HEIGHT - PAD.bottom + 16}
              textAnchor="middle"
              fontSize={9}
              fill="#d6ccc8"
              fontFamily="system-ui"
            >
              {formatLabel(p.created_at)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
