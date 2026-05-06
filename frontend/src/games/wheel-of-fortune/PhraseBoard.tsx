import { stripVnTone } from "@/lib/utils";

interface PhraseBoardProps {
  phrase: string;
  revealed: Set<string>;
}

const VN_BASE_SET = new Set("AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY".split(""));

export default function PhraseBoard({ phrase, revealed }: PhraseBoardProps) {
  const words = phrase.split(" ");

  return (
    <div className="flex flex-wrap justify-center gap-3">
      {words.map((word, wi) => (
        <div key={wi} className="flex gap-1.5">
          {[...word].map((ch, ci) => {
            const base = stripVnTone(ch);
            const isLetter = VN_BASE_SET.has(base);
            const isRevealed = !isLetter || revealed.has(base);
            return (
              <div
                key={`${wi}-${ci}`}
                className={`flex h-10 w-8 items-center justify-center rounded-md border font-display text-lg font-semibold transition-all sm:h-12 sm:w-10 sm:text-xl ${
                  isRevealed
                    ? "border-glow/60 bg-glow/15 text-glow"
                    : "border-line/40 bg-bg-elevated/60 text-transparent"
                }`}
              >
                {isRevealed ? ch : "•"}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
