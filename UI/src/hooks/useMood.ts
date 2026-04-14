import { useState, useEffect, useCallback } from 'react';
import { fetchMood } from '../api/mood';
import type { MoodPoint } from '../types';

interface RawMoodPoint {
  id: string | number;
  conversation_id?: string;
  created_at: string;
  score?: number | string | null;
  mood_score?: number | string | null;
  label?: string;
}

export function useMood(conversationId: string, refreshKey = 0) {
  const [moodPoints, setMoodPoints] = useState<MoodPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMood = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMood(conversationId);
      const normalized = (data.mood_points as RawMoodPoint[] | undefined ?? [])
        .map((point) => {
          const rawScore = point.score ?? point.mood_score;
          const parsedScore =
            typeof rawScore === 'number' ? rawScore : Number.parseFloat(String(rawScore));

          return {
            id: String(point.id),
            conversation_id: point.conversation_id ?? conversationId,
            created_at: point.created_at,
            score: parsedScore,
            label: point.label,
          } satisfies MoodPoint;
        })
        .filter((point) => Number.isFinite(point.score));

      setMoodPoints(normalized);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load mood data');
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    loadMood();
  }, [loadMood, refreshKey]);

  return { moodPoints, loading, error, reload: loadMood };
}
