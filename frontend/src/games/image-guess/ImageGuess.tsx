import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Image as ImageIcon, Loader2, Trophy, CheckCircle2, XCircle } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Stat from "@/components/ui/Stat";
import { questionsApi, gamesApi, type Question } from "@/lib/api";
import { shuffle, formatNumber } from "@/lib/utils";

interface ImageGuessProps {
  playerId: string;
  sessionId?: string | null;
}

export default function ImageGuess({ playerId, sessionId }: ImageGuessProps) {
  const [items, setItems] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [startTime] = useState(() => Date.now());

  useEffect(() => {
    questionsApi
      .list({ gameType: "image_guess" })
      .then((qs) => setItems(shuffle(qs).slice(0, 5)))
      .finally(() => setLoading(false));
  }, []);

  // Build options: đáp án đúng + 3 đáp án sai từ items khác
  function buildOptions(correctAnswer: string, all: Question[]): string[] {
    const others = all
      .filter((x) => x.answer !== correctAnswer)
      .map((x) => x.answer);
    return shuffle([correctAnswer, ...shuffle(others).slice(0, 3)]);
  }

  function selectAnswer(opt: string) {
    if (revealed) return;
    setSelected(opt);
    if (opt === items[idx].answer) {
      setScore((s) => s + 150);
      setCorrectCount((c) => c + 1);
    }
    setRevealed(true);
  }

  function next() {
    if (idx + 1 >= items.length) {
      setFinished(true);
      return;
    }
    setIdx(idx + 1);
    setSelected(null);
    setRevealed(false);
  }

  async function submitResult() {
    if (submitted) return;
    try {
      await gamesApi.submitResult({
        player_id: playerId,
        session_id: sessionId ?? null,
        game_type: "image_guess",
        score,
        duration_seconds: Math.floor((Date.now() - startTime) / 1000),
        correct_answers: correctCount,
        total_questions: items.length,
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
      </Card>
    );
  }

  if (items.length < 4) {
    return (
      <Card className="text-center py-12">
        <p className="text-ink-muted">
          Cần tối thiểu 4 mục để chơi. Hiện có {items.length}.
        </p>
      </Card>
    );
  }

  if (finished) {
    return (
      <Card glow className="text-center py-12 space-y-4">
        <Trophy className="h-12 w-12 mx-auto text-accent" />
        <h2 className="font-display text-3xl font-bold">Hoàn thành!</h2>
        <p className="text-ink-muted">
          Đoán đúng {correctCount}/{items.length}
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

  const item = items[idx];
  const options = buildOptions(item.answer, items);

  return (
    <div className="space-y-6">
      <div className="flex justify-between gap-3">
        <Stat
          label="Câu"
          value={`${idx + 1}/${items.length}`}
          icon={<ImageIcon className="h-3 w-3" />}
        />
        <Stat label="Điểm" value={formatNumber(score)} icon={<Trophy className="h-3 w-3" />} highlight />
      </div>

      <Card glow>
        {item.image_url && (
          <div className="mb-6 overflow-hidden rounded-xl border border-line/30 bg-bg-elevated">
            <img
              src={item.image_url}
              alt="Đoán ngành"
              className="w-full max-h-80 object-contain"
            />
          </div>
        )}
        <p className="text-center text-ink-muted mb-4">{item.content}</p>

        <div className="grid gap-3 sm:grid-cols-2">
          {options.map((opt, i) => {
            const isCorrect = opt === item.answer;
            const isSelected = selected === opt;
            return (
              <motion.button
                key={opt}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                disabled={revealed}
                onClick={() => selectAnswer(opt)}
                className={`flex items-center justify-between rounded-lg border p-4 text-left transition-all ${
                  revealed && isCorrect
                    ? "border-success/60 bg-success/15 text-success"
                    : revealed && isSelected && !isCorrect
                    ? "border-danger/60 bg-danger/15 text-danger"
                    : isSelected
                    ? "border-glow/60 bg-glow/10"
                    : "border-line/40 bg-bg-elevated/50 hover:border-glow/40"
                }`}
              >
                <span className="font-medium">{opt}</span>
                {revealed && isCorrect && <CheckCircle2 className="h-5 w-5" />}
                {revealed && isSelected && !isCorrect && <XCircle className="h-5 w-5" />}
              </motion.button>
            );
          })}
        </div>

        {revealed && (
          <div className="mt-6 flex justify-end">
            <Button onClick={next} size="lg">
              {idx + 1 >= items.length ? "Xem kết quả" : "Câu tiếp →"}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
