import { Link } from "react-router-dom";
import { Radio, Trophy, Settings as SettingsIcon, Home as HomeIcon } from "lucide-react";

interface PageHeaderProps {
  showNav?: boolean;
}

export default function PageHeader({ showNav = true }: PageHeaderProps) {
  return (
    <header className="border-b border-line/20 bg-bg/60 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-navy-900">
            <Radio className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-display text-base font-semibold leading-tight">
              Tuyển sinh ĐT-VT
            </div>
            <div className="text-xs text-ink-subtle leading-tight">Game Show 2026</div>
          </div>
        </Link>

        {showNav && (
          <nav className="flex items-center gap-1">
            <Link
              to="/"
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-ink-muted hover:bg-bg-elevated/50 hover:text-ink"
            >
              <HomeIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Trang chủ</span>
            </Link>
            <Link
              to="/leaderboard"
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-ink-muted hover:bg-bg-elevated/50 hover:text-ink"
            >
              <Trophy className="h-4 w-4" />
              <span className="hidden sm:inline">Xếp hạng</span>
            </Link>
            <Link
              to="/admin"
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-ink-muted hover:bg-bg-elevated/50 hover:text-ink"
            >
              <SettingsIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
