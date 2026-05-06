import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, CheckCircle2, XCircle, Loader2, Trophy, Timer } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Stat from "@/components/ui/Stat";
import { questionsApi, gamesApi, type Question } from "@/lib/api";
import { shuffle, formatDuration, formatNumber } from "@/lib/utils";

interface QuizProps {
  playerId: string;
  sessionId?: string | null;
}

const TIME_PER_QUESTION = 20; // giây
const POINTS_PER_CORRECT = 100;

export default function Quiz({ playerId, sessionId }: QuizProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const [finished, setFinished] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [startTime] = useState(() => Date.now());

  // Load questions
  useEffect(() => {
    questionsApi
      .list({ gameType: "quiz" })
      .then((qs) => {
        setQuestions(shuffle(qs).slice(0, 8));
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Lỗi tải câu hỏi"))
      .finally(() => setLoading(false));
  }, []);

  // Timer
  useEffect(() => {
    if (finished || revealed || loading || questions.length === 0) return;
    if (timeLeft <= 0) {
      setRevealed(true);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, revealed, finished, loading, questions.length]);

  function selectAnswer(opt: string) {
    if (revealed) return;
    setSelected(opt);
    const isCorrect = opt === questions[idx].answer;
    if (isCorrect) {
      // Bonus theo thời gian còn lại
      const bonus = Math.floor((timeLeft / TIME_PER_QUESTION) * POINTS_PER_CORRECT);
      setScore((s) => s + POINTS_PER_CORRECT + bonus);
      setCorrectCount((c) => c + 1);
    }
    setRevealed(true);
  }

  function next() {
    if (idx + 1 >= questions.length) {
      setFinished(true);
      return;
    }
    setIdx(idx + 1);
    setSelected(null);
    setRevealed(false);
    setTimeLeft(TIME_PER_QUESTION);
  }

  async function submitResult() {
    if (submitted) return;
    try {
      await gamesApi.submitResult({
        player_id: playerId,
        session_id: sessionId ?? null,
        game_type: "quiz",
        score,
        duration_seconds: Math.floor((Date.now() - startTime) / 1000),
        correct_answers: correctCount,
        total_questions: questions.length,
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
        <p className="mt-3 text-ink-muted">Đang tải câu hỏi...</p>
      </Card>
    );
  }

  if (error || questions.length === 0) {
    return (
      <Card className="text-center py-12">
        <p className="text-danger">{error ?? "Chưa có câu hỏi nào, hãy seed dữ liệu mẫu."}</p>
      </Card>
    );
  }

  if (finished) {
    return (
      <Card glow className="text-center py-12 space-y-4">
        <Trophy className="h-12 w-12 mx-auto text-accent" />
        <h2 className="font-display text-3xl font-bold">Hoàn thành Quiz!</h2>
        <p className="text-ink-muted">
          Bạn trả lời đúng <span className="text-accent font-semibold">{correctCount}/{questions.length}</span> câu
        </p>
        <div className="flex justify-center gap-3">
          <Stat label="Điểm" value={formatNumber(score)} highlight />
          <Stat label="Đúng" value={`${correctCount}/${questions.length}`} />
        </div>
        {!submitted ? (
          <Button onClick={submitResult} size="lg">
            <Trophy className="h-4 w-4" /> Lưu vào BXH
          </Button>
        ) : (
          <p className="text-success">Đã lưu vào BXH ✓</p>
        )}
      </Card>
    );
  }

  const q = questions[idx];
  const options: string[] = q.options_json ? JSON.parse(q.options_json) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <Stat label="Câu" value={`${idx + 1}/${questions.length}`} icon={<Brain className="h-3 w-3" />} />
        <Stat label="Điểm" value={formatNumber(score)} icon={<Trophy className="h-3 w-3" />} highlight />
        <Stat
          label="Thời gian"
          value={formatDuration(timeLeft)}
          icon={<Timer className="h-3 w-3" />}
        />
      </div>

      <Card glow>
        <div className="mb-2 text-xs uppercase tracking-wider text-ink-subtle">
          {q.category ?? "Câu hỏi"}
        </div>
        {q.image_url && (
          <div className="mb-4 overflow-hidden rounded-xl border border-line/30 bg-bg-elevated">
            <img
              src={q.image_url}
              alt="Minh họa câu hỏi"
              className="w-full max-h-60 object-contain"
            />
          </div>
        )}
        <h3 className="font-display text-xl font-semibold mb-6 text-balance">
          {q.content}
        </h3>

        <div className="grid gap-3 sm:grid-cols-2">
          <AnimatePresence>
            {options.map((opt, i) => {
              const isCorrect = opt === q.answer;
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
                      : "border-line/40 bg-bg-elevated/50 hover:border-glow/40 hover:bg-glow/5"
                  }`}
                >
                  <span className="font-medium">{opt}</span>
                  {revealed && isCorrect && <CheckCircle2 className="h-5 w-5 shrink-0" />}
                  {revealed && isSelected && !isCorrect && (
                    <XCircle className="h-5 w-5 shrink-0" />
                  )}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>

        {revealed && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 flex justify-end"
          >
            <Button onClick={next} size="lg">
              {idx + 1 >= questions.length ? "Xem kết quả" : "Câu tiếp →"}
            </Button>
          </motion.div>
        )}
      </Card>
    </div>
  );
}
