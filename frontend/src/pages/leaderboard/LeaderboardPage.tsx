import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Trophy, Loader2, RefreshCw } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { leaderboardApi } from "@/lib/api";
import { GAMES, type GameType, type LeaderboardEntry, gameLabel } from "@/types/game";
import { formatNumber } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default function LeaderboardPage() {
  const [filter, setFilter] = useState<GameType | "all">("all");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await leaderboardApi.top({
        gameType: filter === "all" ? undefined : filter,
        limit: 30,
      });
      setEntries(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <PageContainer maxWidth="lg">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <Trophy className="h-10 w-10 mx-auto text-accent" />
          <h1 className="font-display text-3xl font-bold">Bảng xếp hạng</h1>
          <p className="text-ink-muted">Top thí sinh điểm cao nhất</p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="mx-auto"
          >
            <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
            {refreshing ? "Đang tải..." : "Làm mới"}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 justify-center">
          <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>
            Tất cả
          </FilterChip>
          {GAMES.map((g) => (
            <FilterChip
              key={g.type}
              active={filter === g.type}
              onClick={() => setFilter(g.type)}
            >
              {g.name}
            </FilterChip>
          ))}
        </div>

        <Card>
          {loading ? (
            <div className="text-center py-12">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-glow" />
            </div>
          ) : entries.length === 0 ? (
            <div className="text-center py-12 text-ink-muted">
              Chưa có thí sinh nào trong bảng xếp hạng này
            </div>
          ) : (
            <div className="space-y-2">
              {entries.map((e, i) => (
                <motion.div
                  key={`${e.player_name}-${e.played_at}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.02 }}
                  className={cn(
                    "flex items-center gap-3 rounded-lg p-3",
                    e.rank <= 3
                      ? "border border-accent/30 bg-accent/5"
                      : "border border-line/20 bg-bg-elevated/30"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-lg font-display text-base font-bold",
                      e.rank === 1
                        ? "bg-accent text-navy-900"
                        : e.rank === 2
                        ? "bg-ink/80 text-navy-900"
                        : e.rank === 3
                        ? "bg-gold-700 text-navy-900"
                        : "bg-bg-elevated text-ink-muted"
                    )}
                  >
                    {e.rank}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{e.player_name}</p>
                    <p className="text-xs text-ink-subtle truncate">
                      {e.school ?? "—"} · {gameLabel(e.game_type)}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-display font-bold text-accent">
                      {formatNumber(e.score)}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </PageContainer>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-accent/50 bg-accent/15 text-accent"
          : "border-line/40 bg-bg-elevated/40 text-ink-muted hover:bg-bg-elevated hover:text-ink"
      )}
    >
      {children}
    </button>
  );
}

