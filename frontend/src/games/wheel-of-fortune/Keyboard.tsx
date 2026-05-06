import { VN_BASE_LETTERS, cn } from "@/lib/utils";

interface KeyboardProps {
  guessed: Record<string, "correct" | "wrong">;
  disabled: boolean;
  onGuess: (letter: string) => void;
}

export default function Keyboard({ guessed, disabled, onGuess }: KeyboardProps) {
  return (
    <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10">
      {VN_BASE_LETTERS.map((letter) => {
        const status = guessed[letter];
        const isUsed = !!status;
        return (
          <button
            key={letter}
            disabled={disabled || isUsed}
            onClick={() => onGuess(letter)}
            className={cn(
              "rounded-md border py-2 font-display text-sm font-semibold transition-all",
              "disabled:cursor-not-allowed",
              !isUsed && !disabled && "border-line/40 bg-bg-elevated/60 text-ink hover:border-glow/50 hover:bg-glow/10",
              !isUsed && disabled && "border-line/30 bg-bg-elevated/30 text-ink-subtle opacity-50",
              status === "correct" && "border-success/50 bg-success/15 text-success",
              status === "wrong" && "border-danger/50 bg-danger/15 text-danger opacity-60"
            )}
          >
            {letter}
          </button>
        );
      })}
    </div>
  );
}
