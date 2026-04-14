import { TrendingUp, RefreshCw } from 'lucide-react';
import { useMood } from '../hooks/useMood';
import { MoodLineChart } from '../components/mood/MoodLineChart';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { EmptyState } from '../components/ui/EmptyState';

interface MoodViewProps {
  conversationId: string;
  refreshKey?: number;
}

function MoodStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-1 px-4 py-3 bg-white/50 rounded-2xl">
      <span className="text-xs text-stone-400">{label}</span>
      <span className="text-sm font-semibold text-stone-600">{value}</span>
    </div>
  );
}

function toPercent(score: number): string {
  return `${Math.round(((score + 1) / 2) * 100)}%`;
}

function moodDescription(avg: number): string {
  if (avg >= 0.6) return 'Feeling wonderful';
  if (avg >= 0.2) return 'Generally positive';
  if (avg >= -0.2) return 'Balanced & steady';
  if (avg >= -0.6) return 'Going through a tough time';
  return 'Needs extra care';
}

export function MoodView({ conversationId, refreshKey = 0 }: MoodViewProps) {
  const { moodPoints, loading, error, reload } = useMood(conversationId, refreshKey);

  const avg =
    moodPoints.length > 0
      ? moodPoints.reduce((sum, p) => sum + p.score, 0) / moodPoints.length
      : null;

  const latest = moodPoints.length > 0 ? moodPoints[moodPoints.length - 1] : null;

  return (
    <div className="flex flex-col gap-5 p-5 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-stone-700">Emotional Journey</h2>
          <p className="text-xs text-stone-400 mt-0.5">How your mood has shifted over time</p>
        </div>
        <button
          onClick={reload}
          disabled={loading}
          className="w-8 h-8 rounded-xl bg-white/60 flex items-center justify-center text-stone-400 hover:text-rose-400 hover:bg-white/80 transition-all duration-200 disabled:opacity-40"
          aria-label="Refresh mood data"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {!loading && error && (
        <ErrorMessage message={error} onRetry={reload} />
      )}

      {!loading && !error && moodPoints.length === 0 && (
        <EmptyState
          icon={<TrendingUp className="w-6 h-6 text-rose-300" />}
          title="No mood data yet"
          description="As you chat, your emotional patterns will appear here as a gentle wave."
        />
      )}

      {!loading && !error && moodPoints.length > 0 && (
        <>
          {avg !== null && (
            <div className="grid grid-cols-3 gap-2">
              <MoodStat label="Average" value={toPercent(avg)} />
              <MoodStat
                label="Latest"
                value={latest ? toPercent(latest.score) : '—'}
              />
              <MoodStat label="Readings" value={String(moodPoints.length)} />
            </div>
          )}

          {avg !== null && (
            <div className="bg-gradient-to-r from-rose-50 to-orange-50 rounded-2xl px-4 py-3 border border-rose-100/60">
              <p className="text-xs text-rose-400 font-medium">{moodDescription(avg)}</p>
            </div>
          )}

          <div className="bg-white/50 rounded-2xl p-4 border border-white/60 shadow-sm">
            <MoodLineChart points={moodPoints} />
          </div>

          <div className="flex justify-between text-[10px] text-stone-300 px-1">
            <span>-1 = Distressed</span>
            <span>0 = Neutral</span>
            <span>+1 = Joyful</span>
          </div>
        </>
      )}
    </div>
  );
}
