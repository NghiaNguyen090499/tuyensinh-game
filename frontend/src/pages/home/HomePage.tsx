import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Radio, Smartphone, Tv, Trophy, ArrowRight } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import Card from "@/components/ui/Card";
import { GAMES } from "@/types/game";

export default function HomePage() {
  return (
    <PageContainer maxWidth="lg">
      <section className="text-center space-y-4 mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-glow/30 bg-glow/5 px-4 py-1.5 text-xs uppercase tracking-wider text-glow">
            <Radio className="h-3.5 w-3.5" />
            Tuyển sinh 2026 · ĐT-VT · TDTU
          </div>
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-balance"
        >
          Game show <span className="text-accent">khám phá ngành</span>
          <br />
          <span className="glow-text">Điện tử – Viễn thông</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-ink-muted text-lg max-w-2xl mx-auto text-balance"
        >
          4 mini-game tương tác giúp bạn làm quen với IoT, vi mạch, AI,
          truyền thông không dây — chơi để hiểu, hiểu để chọn.
        </motion.p>
      </section>

      {/* Mode chooser */}
      <section className="grid gap-4 sm:grid-cols-3 mb-12">
        <ModeCard
          to="/play"
          icon={<Smartphone className="h-6 w-6" />}
          title="Tự chơi"
          desc="Chơi trên điện thoại, lưu điểm cá nhân"
          accent
        />
        <ModeCard
          to="/host"
          icon={<Tv className="h-6 w-6" />}
          title="Tổ chức (MC)"
          desc="Tạo phòng, chiếu màn hình lớn"
        />
        <ModeCard
          to="/leaderboard"
          icon={<Trophy className="h-6 w-6" />}
          title="Bảng xếp hạng"
          desc="Top thí sinh theo từng game"
        />
      </section>

      {/* Game grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-2xl font-semibold">4 mini-game</h2>
          <Link to="/play" className="text-sm text-glow hover:underline">
            Chơi ngay <ArrowRight className="inline h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {GAMES.map((g, idx) => (
            <motion.div
              key={g.type}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05 * idx }}
            >
              <Card className="h-full transition-colors hover:border-accent/40">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-display text-lg font-semibold">{g.name}</h3>
                  <StatusBadge status={g.status} />
                </div>
                <p className="text-sm text-ink-muted">{g.description}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>
    </PageContainer>
  );
}

interface ModeCardProps {
  to: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  accent?: boolean;
}

function ModeCard({ to, icon, title, desc, accent }: ModeCardProps) {
  return (
    <Link to={to}>
      <Card
        className={`h-full transition-all hover:translate-y-[-2px] ${
          accent ? "border-accent/50 shadow-glow" : "hover:border-glow/40"
        }`}
      >
        <div
          className={`mb-3 inline-flex h-11 w-11 items-center justify-center rounded-lg ${
            accent ? "bg-accent text-navy-900" : "bg-bg-elevated text-glow"
          }`}
        >
          {icon}
        </div>
        <h3 className="font-display text-lg font-semibold mb-1">{title}</h3>
        <p className="text-sm text-ink-muted">{desc}</p>
      </Card>
    </Link>
  );
}

function StatusBadge({ status }: { status: "ready" | "beta" | "coming-soon" }) {
  const map = {
    ready: { label: "Sẵn sàng", cls: "bg-success/15 text-success border-success/30" },
    beta: { label: "Beta", cls: "bg-warning/15 text-warning border-warning/30" },
    "coming-soon": {
      label: "Sắp có",
      cls: "bg-ink-subtle/15 text-ink-subtle border-ink-subtle/30",
    },
  } as const;
  const { label, cls } = map[status];
  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${cls}`}
    >
      {label}
    </span>
  );
}
