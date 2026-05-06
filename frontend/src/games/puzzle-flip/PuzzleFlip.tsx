import { useEffect, useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Puzzle,
  Loader2,
  Trophy,
  Sparkles,
  Timer,
  Star,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
  XCircle,
  HelpCircle,
} from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Stat from "@/components/ui/Stat";
import Modal from "@/components/ui/Modal";
import { gamesApi } from "@/lib/api";
import { formatNumber, shuffle } from "@/lib/utils";
import { MAJORS, type MajorData, type PuzzleQuestion } from "./puzzleData";

interface PuzzleFlipProps {
  playerId: string;
  sessionId?: string | null;
}

interface PuzzlePiece {
  id: number;
  flipped: boolean;
  keyword: string;
  question: PuzzleQuestion;
}

type GamePhase = "playing" | "revealed" | "result";

/** Shuffle đáp án nhưng track lại correctIndex mới */
function shuffleOptions(q: PuzzleQuestion): PuzzleQuestion {
  const correctAnswer = q.options[q.correctIndex];
  const shuffled = shuffle([...q.options]);
  return {
    ...q,
    options: shuffled,
    correctIndex: shuffled.indexOf(correctAnswer),
  };
}

export default function PuzzleFlip({ playerId, sessionId }: PuzzleFlipProps) {
  const [major, setMajor] = useState<MajorData | null>(null);
  const [pieces, setPieces] = useState<PuzzlePiece[]>([]);
  const [phase, setPhase] = useState<GamePhase>("playing");
  const [flippedCount, setFlippedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [score, setScore] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [startTime] = useState(() => Date.now());
  const [elapsed, setElapsed] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Question modal state
  const [activeQuestionPieceId, setActiveQuestionPieceId] = useState<number | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answerRevealed, setAnswerRevealed] = useState(false);
  const [answerCorrect, setAnswerCorrect] = useState(false);

  // Random chọn 1 ngành khi mount
  useEffect(() => {
    const randomMajor = MAJORS[Math.floor(Math.random() * MAJORS.length)];
    setMajor(randomMajor);
    setPieces(
      randomMajor.keywords.map((kw, i) => ({
        id: i,
        flipped: false,
        keyword: kw,
        question: shuffleOptions(randomMajor.questions[i]),
      }))
    );
  }, []);

  // Timer
  useEffect(() => {
    if (phase !== "playing") return;
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, startTime]);

  // Điểm
  const SCORE_CORRECT = 150;
  const SCORE_WRONG = 50;
  const timeBonus = useMemo(() => {
    if (elapsed <= 30) return 300;
    if (elapsed <= 60) return 200;
    if (elapsed <= 90) return 100;
    return 0;
  }, [elapsed]);

  // Click mảnh ghép → mở modal câu hỏi
  function handlePieceClick(pieceId: number) {
    if (phase !== "playing") return;
    const piece = pieces.find((p) => p.id === pieceId);
    if (!piece || piece.flipped) return;
    setActiveQuestionPieceId(pieceId);
    setSelectedAnswer(null);
    setAnswerRevealed(false);
    setAnswerCorrect(false);
  }

  // Chọn đáp án
  function handleSelectAnswer(optionIndex: number) {
    if (answerRevealed || activeQuestionPieceId === null) return;
    const piece = pieces.find((p) => p.id === activeQuestionPieceId);
    if (!piece) return;

    const isCorrect = optionIndex === piece.question.correctIndex;
    setSelectedAnswer(optionIndex);
    setAnswerRevealed(true);
    setAnswerCorrect(isCorrect);

    if (isCorrect) {
      setScore((s) => s + SCORE_CORRECT);
      setCorrectCount((c) => c + 1);
    } else {
      setScore((s) => s + SCORE_WRONG);
    }
  }

  // Đóng modal & lật mảnh ghép (cả đúng + sai đều lật)
  const handleCloseQuestion = useCallback(() => {
    if (activeQuestionPieceId === null) return;
    const pieceId = activeQuestionPieceId;
    setActiveQuestionPieceId(null);

    setPieces((prev) =>
      prev.map((p) => (p.id === pieceId ? { ...p, flipped: true } : p))
    );
    const newCount = flippedCount + 1;
    setFlippedCount(newCount);

    // Lật hết 6 mảnh → reveal
    if (newCount >= 6) {
      const totalBase = score + (answerCorrect ? 0 : 0); // score đã cộng trước đó
      setScore(totalBase + timeBonus);
      setTimeout(() => setPhase("revealed"), 800);
    }
  }, [activeQuestionPieceId, flippedCount, score, answerCorrect, timeBonus]);

  function handleRevealDone() {
    setPhase("result");
  }

  async function submitResult() {
    if (submitted) return;
    try {
      await gamesApi.submitResult({
        player_id: playerId,
        session_id: sessionId ?? null,
        game_type: "puzzle_flip",
        score,
        duration_seconds: Math.floor((Date.now() - startTime) / 1000),
        correct_answers: correctCount,
        total_questions: 6,
      });
      setSubmitted(true);
    } catch (err) {
      console.error("[PuzzleFlip] Submit failed:", err);
    }
  }

  function formatTime(s: number): string {
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  }

  // Active question data
  const activePiece =
    activeQuestionPieceId !== null
      ? pieces.find((p) => p.id === activeQuestionPieceId) ?? null
      : null;

  if (!major) {
    return (
      <Card className="text-center py-12">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-glow" />
      </Card>
    );
  }

  // ──── PHASE: RESULT ────
  if (phase === "result") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-6"
      >
        <Card glow className="text-center py-8 space-y-5">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
          >
            <Trophy className="h-14 w-14 mx-auto text-accent" />
          </motion.div>
          <h2 className="font-display text-3xl font-bold">Hoàn thành!</h2>

          <div className="flex flex-wrap justify-center gap-4">
            <Stat
              label="Điểm"
              value={formatNumber(score)}
              icon={<Star className="h-3 w-3" />}
              highlight
            />
            <Stat
              label="Đúng"
              value={`${correctCount}/6`}
              icon={<CheckCircle2 className="h-3 w-3" />}
            />
            <Stat
              label="Thời gian"
              value={formatTime(elapsed)}
              icon={<Timer className="h-3 w-3" />}
            />
          </div>

          {/* Hiển thị ngành */}
          <div className="mt-4 rounded-xl border border-glow/30 bg-glow/5 p-5">
            <div className="flex items-center justify-center gap-2 mb-3">
              <GraduationCap className="h-5 w-5 text-glow" />
              <p className="text-sm uppercase tracking-wider text-glow font-medium">
                Ngành bạn khám phá
              </p>
            </div>
            <h3 className="font-display text-2xl font-bold text-ink mb-2">
              {major.name}
            </h3>
            <p className="text-ink-muted text-sm max-w-md mx-auto">
              {major.description}
            </p>
          </div>

          {!submitted ? (
            <Button onClick={submitResult} size="lg">
              <Trophy className="h-4 w-4" /> Lưu vào BXH
            </Button>
          ) : (
            <p className="text-success font-medium">Đã lưu thành công!</p>
          )}
        </Card>
      </motion.div>
    );
  }

  // ──── PHASE: REVEALED (Ảnh hiện ra đầy đủ) ────
  if (phase === "revealed") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-6"
      >
        <Card glow className="text-center py-6 space-y-5">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 150 }}
          >
            <Sparkles className="h-10 w-10 mx-auto text-accent animate-pulse" />
          </motion.div>

          <h2 className="font-display text-2xl font-bold">
            Ngành đã được hé lộ!
          </h2>

          {/* Ảnh reveal animation */}
          <motion.div
            initial={{ clipPath: "circle(0% at 50% 50%)" }}
            animate={{ clipPath: "circle(75% at 50% 50%)" }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="relative mx-auto max-w-lg overflow-hidden rounded-2xl border-2 border-accent/50 shadow-glow-lg"
          >
            <img
              src={major.image}
              alt={major.name}
              className="w-full aspect-[4/3] object-cover"
              onLoad={() => setImageLoaded(true)}
            />
            {!imageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-surface">
                <Loader2 className="h-8 w-8 animate-spin text-glow" />
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
          >
            <h3 className="font-display text-3xl font-bold text-accent mb-2">
              {major.name}
            </h3>
            <p className="text-ink-muted max-w-md mx-auto">
              {major.description}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
          >
            <Button onClick={handleRevealDone} size="lg">
              Xem kết quả <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.div>
        </Card>
      </motion.div>
    );
  }

  // ──── PHASE: PLAYING ────
  return (
    <div className="space-y-6">
      {/* Stats bar */}
      <div className="flex justify-between gap-3">
        <Stat
          label="Mảnh ghép"
          value={`${flippedCount}/6`}
          icon={<Puzzle className="h-3 w-3" />}
        />
        <Stat
          label="Thời gian"
          value={formatTime(elapsed)}
          icon={<Timer className="h-3 w-3" />}
        />
        <Stat
          label="Điểm"
          value={formatNumber(score)}
          icon={<Star className="h-3 w-3" />}
          highlight
        />
      </div>

      {/* Instruction */}
      <Card className="text-center py-3">
        <p className="text-ink-muted text-sm">
          <HelpCircle className="h-4 w-4 inline mr-1 text-accent" />
          Chọn mảnh ghép, trả lời câu hỏi để lật mở! Đúng +{SCORE_CORRECT} điểm, sai +{SCORE_WRONG} điểm.
        </p>
      </Card>

      {/* Puzzle Grid */}
      <Card glow className="p-4 sm:p-6">
        <div className="relative">
          {/* Background image (hidden behind pieces) */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
            <img
              src={major.image}
              alt="Ảnh ngành bí ẩn"
              className="absolute inset-0 w-full h-full object-cover opacity-30 blur-sm"
            />

            {/* Puzzle grid overlay */}
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-2 gap-1.5 sm:gap-2 p-1.5 sm:p-2">
              <AnimatePresence>
                {pieces.map((piece, index) => (
                  <PuzzlePieceCard
                    key={piece.id}
                    piece={piece}
                    index={index}
                    onFlip={handlePieceClick}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </Card>

      {/* Keywords revealed */}
      {flippedCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="py-3 px-4">
            <p className="text-xs uppercase tracking-wider text-ink-subtle mb-2">
              Từ khoá đã mở
            </p>
            <div className="flex flex-wrap gap-2">
              {pieces
                .filter((p) => p.flipped)
                .map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="inline-flex items-center gap-1 rounded-full border border-glow/40 bg-glow/10 px-3 py-1 text-sm text-glow font-medium"
                  >
                    <Sparkles className="h-3 w-3" />
                    {p.keyword}
                  </motion.span>
                ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* ──── QUESTION MODAL ──── */}
      <Modal
        open={activePiece !== null}
        onClose={() => {
          if (answerRevealed) handleCloseQuestion();
        }}
        title={`Mảnh ghép #${(activeQuestionPieceId ?? 0) + 1}`}
        size="md"
      >
        {activePiece && (
          <div className="space-y-5">
            {/* Question */}
            <div className="rounded-xl border border-line/30 bg-surface/50 p-4">
              <div className="flex items-start gap-3">
                <div className="shrink-0 rounded-lg bg-accent/10 p-2">
                  <HelpCircle className="h-5 w-5 text-accent" />
                </div>
                <p className="text-ink font-medium leading-relaxed pt-1">
                  {activePiece.question.question}
                </p>
              </div>
            </div>

            {/* Options */}
            <div className="grid gap-3">
              {activePiece.question.options.map((opt, idx) => {
                const isCorrect = idx === activePiece.question.correctIndex;
                const isSelected = selectedAnswer === idx;

                let optionStyle =
                  "border-line/40 bg-bg-elevated/50 hover:border-glow/40 hover:bg-glow/5 cursor-pointer";
                if (answerRevealed) {
                  if (isCorrect) {
                    optionStyle = "border-success/60 bg-success/15 text-success";
                  } else if (isSelected && !isCorrect) {
                    optionStyle = "border-danger/60 bg-danger/15 text-danger";
                  } else {
                    optionStyle = "border-line/20 bg-bg-elevated/30 opacity-60";
                  }
                }

                const labels = ["A", "B", "C", "D"];

                return (
                  <motion.button
                    key={idx}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    disabled={answerRevealed}
                    onClick={() => handleSelectAnswer(idx)}
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${optionStyle}`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-display text-sm font-bold ${
                        answerRevealed && isCorrect
                          ? "bg-success/20 text-success"
                          : answerRevealed && isSelected && !isCorrect
                          ? "bg-danger/20 text-danger"
                          : "bg-surface/60 text-ink-muted"
                      }`}
                    >
                      {labels[idx]}
                    </span>
                    <span className="font-medium flex-1">{opt}</span>
                    {answerRevealed && isCorrect && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
                    )}
                    {answerRevealed && isSelected && !isCorrect && (
                      <XCircle className="h-5 w-5 shrink-0 text-danger" />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Feedback & continue */}
            <AnimatePresence>
              {answerRevealed && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div
                    className={`rounded-xl border p-4 text-center ${
                      answerCorrect
                        ? "border-success/40 bg-success/10"
                        : "border-danger/40 bg-danger/10"
                    }`}
                  >
                    {answerCorrect ? (
                      <div className="flex items-center justify-center gap-2 text-success font-semibold">
                        <CheckCircle2 className="h-5 w-5" />
                        Chính xác! +{SCORE_CORRECT} điểm
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center justify-center gap-2 text-danger font-semibold mb-1">
                          <XCircle className="h-5 w-5" />
                          Chưa đúng! +{SCORE_WRONG} điểm
                        </div>
                        <p className="text-sm text-ink-muted">
                          Đáp án đúng:{" "}
                          <span className="text-success font-medium">
                            {activePiece.question.options[activePiece.question.correctIndex]}
                          </span>
                        </p>
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={handleCloseQuestion}
                    size="lg"
                    className="w-full"
                  >
                    <Puzzle className="h-4 w-4" />
                    Lật mảnh ghép
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ──── Sub-component: Mảnh ghép ────
interface PuzzlePieceCardProps {
  piece: PuzzlePiece;
  index: number;
  onFlip: (id: number) => void;
}

function PuzzlePieceCard({ piece, index, onFlip }: PuzzlePieceCardProps) {
  if (piece.flipped) {
    return (
      <motion.div
        initial={{ rotateY: 90 }}
        animate={{ rotateY: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative rounded-lg overflow-hidden"
        style={{ perspective: 1000 }}
      >
        {/* Transparent overlay showing the image below */}
        <div className="absolute inset-0 bg-transparent" />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="rounded-full bg-success/20 p-2"
          >
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-success" />
          </motion.div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.08 }}
      whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(34,224,217,0.3)" }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onFlip(piece.id)}
      className="relative rounded-lg overflow-hidden cursor-pointer group"
      style={{ perspective: 1000 }}
    >
      {/* Mặt úp: gradient + icon */}
      <div className="absolute inset-0 bg-gradient-to-br from-navy-600 to-navy-800 border border-line/50 rounded-lg transition-all group-hover:border-glow/60">
        {/* Animated shimmer */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-glow/10 to-transparent animate-shimmer" />
        </div>
      </div>

      <div className="relative flex flex-col items-center justify-center h-full gap-1 sm:gap-2 p-2">
        <div className="rounded-full bg-glow/10 p-1.5 sm:p-2 group-hover:bg-glow/20 transition-colors">
          <HelpCircle className="h-4 w-4 sm:h-6 sm:w-6 text-glow/70 group-hover:text-glow transition-colors" />
        </div>
        <span className="text-[10px] sm:text-xs font-medium text-ink-subtle group-hover:text-ink-muted transition-colors">
          Trả lời
        </span>
      </div>
    </motion.button>
  );
}
