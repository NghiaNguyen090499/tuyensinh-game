import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Radio, Trophy, Sparkles } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import Card from "@/components/ui/Card";
import { leaderboardApi } from "@/lib/api";
import { useWebSocket } from "@/hooks/useWebSocket";
import { formatNumber } from "@/lib/utils";
import type { LeaderboardEntry } from "@/types/game";
import { gameLabel } from "@/types/game";

export default function DisplayPage() {
  const { roomCode } = useParams();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);

  // Poll leaderboard mỗi 5s + reload khi có WS event
  async function reload() {
    try {
      const data = await leaderboardApi.top({ limit: 10 });
      setEntries(data);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    reload();
    const t = setInterval(reload, 5000);
    return () => clearInterval(t);
  }, []);

  useWebSocket(
    roomCode ? { roomCode, role: "display" } : null,
    () => reload()
  );

  return (
    <PageContainer showNav={false} maxWidth="full" className="px-8">
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-glow/30 bg-glow/5 px-4 py-1.5 text-sm uppercase tracking-wider text-glow mb-4">
            <Radio className="h-4 w-4 animate-pulse" />
            Phòng {roomCode}
          </div>
          <h1 className="font-display text-6xl font-bold mb-2 glow-text">
            Tuyển sinh ĐT-VT
          </h1>
          <p className="text-2xl text-ink-muted">
            Quét QR trên thiết bị MC để tham gia
          </p>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card glow className="h-full">
              <div className="flex items-center gap-3 mb-6">
                <Trophy className="h-8 w-8 text-accent" />
                <h2 className="font-display text-3xl font-bold">Bảng xếp hạng</h2>
              </div>
              {entries.length === 0 ? (
                <div className="text-center py-16 text-ink-muted">
                  <Sparkles className="h-12 w-12 mx-auto mb-3 text-accent/40" />
                  <p className="text-xl">Chưa có thí sinh nào lên bảng</p>
                  <p className="text-sm mt-1">Hãy là người đầu tiên!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <AnimatePresence>
                    {entries.map((e) => (
                      <motion.div
                        key={`${e.player_name}-${e.played_at}`}
                        layout
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 16 }}
                        className={`flex items-center gap-4 rounded-xl p-4 ${
                          e.rank <= 3
                            ? "border border-accent/40 bg-accent/5"
                            : "bg-bg-elevated/40"
                        }`}
                      >
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-lg font-display text-xl font-bold ${
                            e.rank === 1
                              ? "bg-accent text-navy-900"
                              : e.rank === 2
                              ? "bg-ink/80 text-navy-900"
                              : e.rank === 3
                              ? "bg-gold-700 text-navy-900"
                              : "bg-bg-elevated text-ink-muted"
                          }`}
                        >
                          {e.rank}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-display text-xl font-semibold truncate">
                            {e.player_name}
                          </p>
                          <p className="text-sm text-ink-muted truncate">
                            {e.school ?? "—"} · {gameLabel(e.game_type)}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="font-display text-2xl font-bold text-accent">
                            {formatNumber(e.score)}
                          </div>
                          <div className="text-xs text-ink-subtle">điểm</div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </Card>
          </div>

          <Card className="text-center self-start">
            <h3 className="font-display text-xl font-semibold mb-3">Cách tham gia</h3>
            <ol className="text-left space-y-3 text-ink-muted">
              <li>
                <span className="text-accent font-bold mr-2">1.</span>
                Quét QR code trên thiết bị MC
              </li>
              <li>
                <span className="text-accent font-bold mr-2">2.</span>
                Hoặc truy cập đường dẫn{" "}
                <span className="text-glow font-mono">/play/{roomCode}</span>
              </li>
              <li>
                <span className="text-accent font-bold mr-2">3.</span>
                Đăng ký thông tin → chọn mini-game → chơi
              </li>
              <li>
                <span className="text-accent font-bold mr-2">4.</span>
                Hoàn thành game để lên BXH này
              </li>
            </ol>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}

