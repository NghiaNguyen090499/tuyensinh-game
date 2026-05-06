import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Grid3x3, Loader2, Trophy, Lightbulb, Send } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Stat from "@/components/ui/Stat";
import { questionsApi, gamesApi, type Question } from "@/lib/api";
import { normalizeVn, shuffle, formatNumber } from "@/lib/utils";

interface CrosswordProps {
  playerId: string;
  sessionId?: string | null;
}

/**
 * MVP đơn giản: 1 list các từ chuyên ngành kèm gợi ý.
 * Phiên bản full sẽ có grid 2D với ô giao nhau (xem ROADMAP).
 */
export default function Crossword({ playerId, sessionId }: CrosswordProps) {
  const [words, setWords] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [guess, setGuess] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [startTime] = useState(() => Date.now());

  useEffect(() => {
    questionsApi
      .list({ gameType: "crossword" })
      .then((qs) => setWords(shuffle(qs).slice(0, 8)))
      .finally(() => setLoading(false));
  }, []);

  function checkAnswer() {
    if (revealed) return;
    const correct = normalizeVn(guess.trim()) === normalizeVn(words[idx].answer);
    if (correct) {
      setFeedback("correct");
      setScore((s) => s + 200);
      setCorrectCount((c) => c + 1);
    } else {
      setFeedback("wrong");
      setScore((s) => Math.max(0, s - 50));
    }
    setRevealed(true);
  }

  function next() {
    if (idx + 1 >= words.length) {
      setFinished(true);
      return;
    }
    setIdx(idx + 1);
    setGuess("");
    setFeedback(null);
    setRevealed(false);
  }

  async function submitResult() {
    if (submitted) return;
    try {
      await gamesApi.submitResult({
        player_id: playerId,
        session_id: sessionId ?? null,
        game_type: "crossword",
        score,
        duration_seconds: Math.floor((Date.now() - startTime) / 1000),
        correct_answers: correctCount,
        total_questions: words.length,
      });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
    }
  }

  if (loading) {
    return (
      <Card className="text-center py-12">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-glow" />
        <p className="mt-3 text-ink-muted">Đang tải từ khóa...</p>
      </Card>
    );
  }

  if (words.length === 0) {
    return (
      <Card className="text-center py-12">
        <p className="text-ink-muted">Chưa có từ khóa nào.</p>
      </Card>
    );
  }

  if (finished) {
    return (
      <Card glow className="text-center py-12 space-y-4">
        <Trophy className="h-12 w-12 mx-auto text-accent" />
        <h2 className="font-display text-3xl font-bold">Xong rồi!</h2>
        <p className="text-ink-muted">
          Bạn đoán đúng <span className="text-accent font-semibold">{correctCount}/{words.length}</span> từ
        </p>
        <Stat label="Điểm" value={formatNumber(score)} highlight />
        {!submitted ? (
          <Button onClick={submitResult} size="lg">
            <Trophy className="h-4 w-4" /> Lưu vào BXH
          </Button>
        ) : (
          <p className="text-success">Đã lưu ✓</p>
        )}
      </Card>
    );
  }

  const w = words[idx];
  const len = w.answer.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <Stat label="Từ" value={`${idx + 1}/${words.length}`} icon={<Grid3x3 className="h-3 w-3" />} />
        <Stat label="Điểm" value={formatNumber(score)} icon={<Trophy className="h-3 w-3" />} highlight />
        <Stat label="Đúng" value={correctCount} />
      </div>

      <Card glow>
        <div className="text-xs uppercase tracking-wider text-ink-subtle">
          {w.category ?? "Từ khóa"}
        </div>
        <div className="mt-2 flex items-start gap-2 text-ink-muted">
          <Lightbulb className="h-4 w-4 shrink-0 mt-0.5 text-accent" />
          <p className="text-sm">{w.content}</p>
        </div>

        {/* Length indicator */}
        <div className="mt-6 flex flex-wrap justify-center gap-1.5">
          {Array.from({ length: len }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`flex h-10 w-8 items-center justify-center rounded-md border font-display text-lg font-semibold sm:h-12 sm:w-10 ${
                revealed && feedback === "correct"
                  ? "border-success/60 bg-success/15 text-success"
                  : revealed
                  ? "border-glow/40 bg-glow/10 text-glow"
                  : "border-line/40 bg-bg-elevated/60"
              }`}
            >
              {revealed ? w.answer[i].toUpperCase() : ""}
            </motion.div>
          ))}
        </div>

        <div className="mt-6 space-y-3">
          <Input
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder={`${len} ký tự...`}
            disabled={revealed}
            onKeyDown={(e) => e.key === "Enter" && checkAnswer()}
          />
          {feedback && (
            <p
              className={`text-sm ${
                feedback === "correct" ? "text-success" : "text-danger"
              }`}
            >
              {feedback === "correct"
                ? "Chính xác! +200 điểm"
                : `Sai rồi. Đáp án đúng là: ${w.answer.toUpperCase()}`}
            </p>
          )}
          <div className="flex gap-2 justify-end">
            {!revealed ? (
              <Button onClick={checkAnswer} disabled={!guess.trim()}>
                <Send className="h-4 w-4" /> Kiểm tra
              </Button>
            ) : (
              <Button onClick={next}>
                {idx + 1 >= words.length ? "Xem kết quả" : "Từ tiếp →"}
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
