import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Trophy,
  RotateCw,
  Lightbulb,
  Send,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Stat from "@/components/ui/Stat";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Wheel from "./Wheel";
import PhraseBoard from "./PhraseBoard";
import Keyboard from "./Keyboard";
import { SEGMENTS, FALLBACK_PHRASES, type WheelPhrase } from "./data";
import { stripVnTone, normalizeVn, formatNumber } from "@/lib/utils";
import { questionsApi, gamesApi } from "@/lib/api";

const VN_BASE_SET = new Set("AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY".split(""));

interface WheelOfFortuneProps {
  playerId: string;
  sessionId?: string | null;
}

type GuessMap = Record<string, "correct" | "wrong">;
type Status = { msg: string; tone: "info" | "success" | "danger" | "neutral" };

export default function WheelOfFortune({ playerId, sessionId }: WheelOfFortuneProps) {
  // ─── Phrase pool ───
  const [phrases, setPhrases] = useState<WheelPhrase[]>(FALLBACK_PHRASES);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const phrase = phrases[phraseIndex];

  // Load từ backend nếu có
  useEffect(() => {
    questionsApi
      .list({ gameType: "wheel" })
      .then((qs) => {
        if (qs.length === 0) return;
        const mapped: WheelPhrase[] = qs.map((q) => ({
          phrase: q.answer,
          hint: q.hint ?? q.content,
          category: q.category ?? "general",
        }));
        setPhrases(mapped);
      })
      .catch(() => {
        // Fallback đã có
      });
  }, []);

  // ─── Game state ───
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [guessed, setGuessed] = useState<GuessMap>({});
  const [score, setScore] = useState(0);
  const [spins, setSpins] = useState(0);
  const [currentValue, setCurrentValue] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [canGuess, setCanGuess] = useState(false);
  const [finished, setFinished] = useState(false);
  const [status, setStatus] = useState<Status>({
    msg: "Bấm 'Quay' để bắt đầu",
    tone: "neutral",
  });
  const [solveOpen, setSolveOpen] = useState(false);
  const [solveValue, setSolveValue] = useState("");
  const [submittingResult, setSubmittingResult] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [startTime] = useState(() => Date.now());

  const resetForNextPhrase = useCallback(() => {
    setRevealed(new Set());
    setGuessed({});
    setScore(0);
    setSpins(0);
    setCurrentValue(0);
    setIsSpinning(false);
    setRotation(0);
    setCanGuess(false);
    setFinished(false);
    setSubmitted(false);
    setStatus({ msg: "Câu mới! Bấm 'Quay' để bắt đầu.", tone: "neutral" });
  }, []);

  // ─── Spin logic ───
  function spin() {
    if (isSpinning || canGuess || finished) return;
    setIsSpinning(true);
    setStatus({ msg: "Đang quay...", tone: "neutral" });

    const segIdx = Math.floor(Math.random() * SEGMENTS.length);
    const segAngle = 360 / SEGMENTS.length;
    const targetAngle = -(segIdx * segAngle + segAngle / 2);
    const currentMod = ((rotation % 360) + 360) % 360;
    const desiredMod = ((targetAngle % 360) + 360) % 360;
    let delta = desiredMod - currentMod;
    if (delta <= 0) delta += 360;
    const newRotation = rotation + 360 * 5 + delta;
    setRotation(newRotation);

    setTimeout(() => {
      const seg = SEGMENTS[segIdx];
      setIsSpinning(false);
      setSpins((n) => n + 1);
      setCurrentValue(seg.value);

      if (seg.lose) {
        setStatus({ msg: "Mất lượt! Bấm 'Quay' để thử lại.", tone: "danger" });
        setCanGuess(false);
        setCurrentValue(0);
      } else if (seg.lucky) {
        setScore((s) => s + 500);
        setStatus({ msg: "May mắn! Cộng 500 điểm. Quay tiếp nào.", tone: "success" });
        setCanGuess(false);
        setCurrentValue(0);
      } else {
        setStatus({
          msg: `Trúng ${seg.value} điểm/chữ. Hãy đoán một chữ cái!`,
          tone: "info",
        });
        setCanGuess(true);
      }
    }, 4100);
  }

  // ─── Guess letter ───
  function guess(letter: string) {
    if (!canGuess || guessed[letter] || finished) return;

    const baseChars = [...phrase.phrase].map(stripVnTone);
    const count = baseChars.filter((c) => c === letter).length;

    if (count > 0) {
      const newRevealed = new Set(revealed);
      newRevealed.add(letter);
      setRevealed(newRevealed);
      setGuessed({ ...guessed, [letter]: "correct" });
      const points = currentValue * count;
      setScore((s) => s + points);
      setStatus({
        msg: `Đúng ${count} chữ "${letter}"! Cộng ${formatNumber(points)} điểm. Quay tiếp!`,
        tone: "success",
      });

      const allRevealed = baseChars.every((c) => !VN_BASE_SET.has(c) || newRevealed.has(c));
      if (allRevealed) {
        setFinished(true);
        setCanGuess(false);
        setStatus({
          msg: `Hoàn thành! Tổng điểm câu này: ${formatNumber(score + points)}.`,
          tone: "success",
        });
      }
    } else {
      setGuessed({ ...guessed, [letter]: "wrong" });
      setStatus({ msg: `Không có chữ "${letter}". Mất lượt!`, tone: "danger" });
    }
    setCanGuess(false);
    setCurrentValue(0);
  }

  // ─── Solve ───
  function submitSolve() {
    const value = solveValue.trim().toUpperCase();
    if (!value) return;
    const inputNorm = normalizeVn(value);
    const targetNorm = normalizeVn(phrase.phrase);

    if (inputNorm === targetNorm) {
      const newRevealed = new Set(revealed);
      [...phrase.phrase].forEach((c) => {
        const b = stripVnTone(c);
        if (VN_BASE_SET.has(b)) newRevealed.add(b);
      });
      setRevealed(newRevealed);
      setScore((s) => s + 2000);
      setFinished(true);
      setCanGuess(false);
      setStatus({
        msg: `Chính xác! Cộng 2000 điểm thưởng. Tổng: ${formatNumber(score + 2000)}.`,
        tone: "success",
      });
    } else {
      setScore((s) => Math.max(0, s - 500));
      setStatus({ msg: "Sai rồi! Trừ 500 điểm. Tiếp tục đoán nào.", tone: "danger" });
    }
    setSolveValue("");
    setSolveOpen(false);
  }

  function nextPhrase() {
    resetForNextPhrase();
    setPhraseIndex((i) => (i + 1) % phrases.length);
  }

  // ─── Submit result to backend khi finished ───
  async function submitResult() {
    if (submittingResult || submitted) return;
    setSubmittingResult(true);
    try {
      await gamesApi.submitResult({
        player_id: playerId,
        session_id: sessionId ?? null,
        game_type: "wheel",
        score,
        duration_seconds: Math.floor((Date.now() - startTime) / 1000),
        correct_answers: 1,
        total_questions: 1,
        metadata_json: JSON.stringify({ phrase: phrase.phrase, spins }),
      });
      setSubmitted(true);
    } catch (err) {
      console.error("Lỗi submit result:", err);
    } finally {
      setSubmittingResult(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card glow>
        {/* Stats */}
        <div className="mb-6 flex flex-wrap justify-center gap-3">
          <Stat
            label="Điểm"
            value={formatNumber(score)}
            icon={<Trophy className="h-3 w-3" />}
            highlight
          />
          <Stat label="Lượt quay" value={spins} icon={<RotateCw className="h-3 w-3" />} />
          <Stat
            label="Giá trị/chữ"
            value={currentValue ? formatNumber(currentValue) : "—"}
            icon={<Sparkles className="h-3 w-3" />}
          />
        </div>

        {/* Wheel */}
        <Wheel rotation={rotation} isSpinning={isSpinning} />

        {/* Status */}
        <AnimatePresence mode="wait">
          <motion.div
            key={status.msg}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className={`mt-4 text-center text-sm font-medium ${
              status.tone === "success"
                ? "text-success"
                : status.tone === "danger"
                ? "text-danger"
                : status.tone === "info"
                ? "text-glow"
                : "text-ink-muted"
            }`}
          >
            {status.msg}
          </motion.div>
        </AnimatePresence>

        {/* Hint */}
        <div className="mt-2 flex items-center justify-center gap-1.5 text-xs italic text-ink-subtle">
          <Lightbulb className="h-3.5 w-3.5" />
          <span>{phrase.hint}</span>
        </div>

        {/* Phrase board */}
        <div className="mt-6">
          <PhraseBoard phrase={phrase.phrase} revealed={revealed} />
        </div>

        {/* Action buttons */}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            onClick={spin}
            disabled={isSpinning || canGuess || finished}
            size="lg"
          >
            <RotateCw className={`h-4 w-4 ${isSpinning ? "animate-spin" : ""}`} />
            Quay
          </Button>
          <Button
            variant="secondary"
            onClick={() => setSolveOpen(true)}
            disabled={isSpinning || finished}
            size="lg"
          >
            <Send className="h-4 w-4" />
            Giải đáp
          </Button>
          <Button variant="ghost" onClick={nextPhrase} disabled={isSpinning} size="lg">
            Câu khác →
          </Button>
        </div>

        {/* Submit result when finished */}
        {finished && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 flex flex-col items-center gap-2 rounded-lg border border-accent/40 bg-accent/5 p-4"
          >
            <div className="flex items-center gap-2 text-accent">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-semibold">
                Hoàn thành câu này — {formatNumber(score)} điểm
              </span>
            </div>
            {!submitted ? (
              <Button onClick={submitResult} disabled={submittingResult}>
                {submittingResult ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trophy className="h-4 w-4" />
                )}
                Lưu điểm vào BXH
              </Button>
            ) : (
              <span className="text-sm text-success">Đã lưu vào BXH ✓</span>
            )}
          </motion.div>
        )}
      </Card>

      {/* Keyboard */}
      <Card>
        <div className="mb-3 text-center text-sm text-ink-muted">
          {canGuess
            ? `Chọn 1 chữ cái — bạn được ${formatNumber(currentValue)} điểm/chữ trúng`
            : "Quay vòng để mở khóa bàn phím"}
        </div>
        <Keyboard guessed={guessed} disabled={!canGuess || finished} onGuess={guess} />
      </Card>

      {/* Solve modal */}
      <Modal
        open={solveOpen}
        onClose={() => setSolveOpen(false)}
        title="Giải đáp ô chữ"
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-muted">
            Đoán đúng <span className="text-accent font-semibold">+2.000 điểm</span>, sai{" "}
            <span className="text-danger font-semibold">−500 điểm</span>.
          </p>
          <Input
            value={solveValue}
            onChange={(e) => setSolveValue(e.target.value)}
            placeholder="Nhập đáp án đầy đủ..."
            autoFocus
            onKeyDown={(e) => e.key === "Enter" && submitSolve()}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setSolveOpen(false)}>
              Hủy
            </Button>
            <Button onClick={submitSolve}>
              <Send className="h-4 w-4" />
              Xác nhận
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
