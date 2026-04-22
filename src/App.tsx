import { useState, useEffect } from "react";
import { Toaster, toast } from "sonner";
import { TokenSetup } from "@/components/setup/TokenSetup";
import { AppShell } from "@/components/layout/AppShell";
import { PeriodSelector } from "@/components/filters/PeriodSelector";
import { CumulativeLineChart } from "@/components/charts/CumulativeLineChart";
import { BalancePieChart } from "@/components/charts/BalancePieChart";
import { StatsGrid } from "@/components/stats/StatsGrid";
import { LoadingSkeleton } from "@/components/stats/LoadingSkeleton";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useNotionData } from "@/hooks/useNotionData";
import { fetchCurrentUser } from "@/lib/notion";
import type { DateRange, NotionUser } from "@/types";

const ENV_DB_ID = import.meta.env.VITE_NOTION_DATABASE_ID as string | undefined;

export default function App() {
  const [token, setToken, removeToken] = useLocalStorage<string>("notion_token", "");
  const [databaseId, setDatabaseId, removeDatabaseId] = useLocalStorage<string>(
    "notion_database_id",
    ENV_DB_ID ?? ""
  );
  const [user, setUser] = useState<NotionUser | null>(null);
  const [initialized, setInitialized] = useState(false);

  const { stats, loading, error, load } = useNotionData(token, databaseId);

  // Restore session on mount
  useEffect(() => {
    if (!token) {
      setInitialized(true);
      return;
    }
    fetchCurrentUser(token)
      .then((u) => {
        setUser(u);
        setInitialized(true);
      })
      .catch(() => {
        removeToken();
        setInitialized(true);
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Show error toast
  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const handleConfirm = async (newToken: string, newDbId: string) => {
    try {
      const u = await fetchCurrentUser(newToken);
      setToken(newToken);
      setDatabaseId(newDbId);
      setUser(u);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Impossible de se connecter à Notion."
      );
    }
  };

  const handleLogout = () => {
    removeToken();
    if (!ENV_DB_ID) removeDatabaseId();
    setUser(null);
  };

  const handleLoad = (range: DateRange) => {
    load(range);
  };

  if (!initialized) return null;

  if (!token || !user) {
    return (
      <>
        <TokenSetup onConfirm={handleConfirm} envDatabaseId={ENV_DB_ID} />
        <Toaster theme="dark" position="top-right" richColors />
      </>
    );
  }

  return (
    <>
      <AppShell userName={user.name} onLogout={handleLogout}>
        <div className="space-y-6">
          <PeriodSelector onLoad={handleLoad} loading={loading} />

          {loading && <LoadingSkeleton />}

          {!loading && stats && stats.cumulativePoints.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <p className="text-lg font-medium">Aucune TQ trouvée sur cette période.</p>
              <p className="text-sm mt-1">Essayez une période plus large ou vérifiez votre database.</p>
            </div>
          )}

          {!loading && stats && stats.cumulativePoints.length > 0 && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2">
                  <CumulativeLineChart data={stats.cumulativePoints} />
                </div>
                <div>
                  <BalancePieChart
                    currentBalance={stats.currentBalance}
                    totalMinutes={stats.totalMinutes}
                  />
                </div>
              </div>
              <StatsGrid stats={stats} />
            </>
          )}
        </div>
      </AppShell>
      <Toaster theme="dark" position="top-right" richColors />
    </>
  );
}
