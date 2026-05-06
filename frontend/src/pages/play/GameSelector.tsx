import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Grid3x3, Brain, Image as ImageIcon, Puzzle } from "lucide-react";
import Card from "@/components/ui/Card";
import { GAMES, type GameType } from "@/types/game";

interface GameSelectorProps {
  onSelect: (gameType: GameType) => void;
}

const GAME_ICONS: Record<GameType, React.ReactNode> = {
  wheel: <Sparkles className="h-6 w-6" />,
  crossword: <Grid3x3 className="h-6 w-6" />,
  quiz: <Brain className="h-6 w-6" />,
  image_guess: <ImageIcon className="h-6 w-6" />,
  puzzle_flip: <Puzzle className="h-6 w-6" />,
};

export default function GameSelector({ onSelect }: GameSelectorProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {GAMES.map((g, idx) => {
        const disabled = g.status === "coming-soon";
        return (
          <motion.button
            key={g.type}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 * idx }}
            disabled={disabled}
            onClick={() => !disabled && onSelect(g.type)}
            className="text-left group disabled:cursor-not-allowed"
          >
            <Card
              className={`h-full transition-all ${
                disabled
                  ? "opacity-50"
                  : "group-hover:translate-y-[-2px] group-hover:border-accent/50 group-hover:shadow-glow"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-bg-elevated text-glow">
                  {GAME_ICONS[g.type]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-display text-lg font-semibold truncate">
                      {g.name}
                    </h3>
                    {!disabled && (
                      <ArrowRight className="h-4 w-4 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-glow" />
                    )}
                  </div>
                  <p className="text-sm text-ink-muted">{g.description}</p>
                  {disabled && (
                    <p className="mt-2 text-xs text-ink-subtle">Sắp ra mắt</p>
                  )}
                </div>
              </div>
            </Card>
          </motion.button>
        );
      })}
    </div>
  );
}
