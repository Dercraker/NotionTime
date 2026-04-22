import { useState, useCallback } from "react";
import { fetchTQs } from "@/lib/notion";
import { computeAllStats } from "@/lib/stats";
import type { AllStats, DateRange } from "@/types";

interface NotionDataState {
  stats: AllStats | null;
  loading: boolean;
  error: string | null;
}

export function useNotionData(token: string, databaseId: string) {
  const [state, setState] = useState<NotionDataState>({
    stats: null,
    loading: false,
    error: null,
  });

  const load = useCallback(
    async (range: DateRange) => {
      setState({ stats: null, loading: true, error: null });
      try {
        const startDate = range.start.toISOString().slice(0, 10);
        const endDate = range.end.toISOString().slice(0, 10);
        const tqs = await fetchTQs(token, databaseId, startDate, endDate);
        const stats = computeAllStats(tqs);
        setState({ stats, loading: false, error: null });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Erreur inconnue";
        setState({ stats: null, loading: false, error: message });
      }
    },
    [token, databaseId]
  );

  return { ...state, load };
}
