import { useState } from "react";
import { useParams } from "react-router-dom";
import { LogOut } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import PlayerRegistration from "./PlayerRegistration";
import GameSelector from "./GameSelector";
import { usePlayerStore } from "@/stores/usePlayerStore";
import type { GameType } from "@/types/game";

import WheelOfFortune from "@/games/wheel-of-fortune/WheelOfFortune";
import Crossword from "@/games/crossword/Crossword";
import Quiz from "@/games/quiz/Quiz";
import ImageGuess from "@/games/image-guess/ImageGuess";
import PuzzleFlip from "@/games/puzzle-flip/PuzzleFlip";

export default function PlayPage() {
  const { roomCode } = useParams();
  const player = usePlayerStore((s) => s.player);
  const clearPlayer = usePlayerStore((s) => s.clearPlayer);
  const [activeGame, setActiveGame] = useState<GameType | null>(null);

  // Chưa đăng ký → form
  if (!player) {
    return (
      <PageContainer maxWidth="md">
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h1 className="font-display text-3xl font-bold">Đăng ký thí sinh</h1>
            <p className="text-ink-muted">
              Nhập thông tin để bắt đầu chơi và lên bảng xếp hạng
              {roomCode && (
                <>
                  {" "}— phòng <span className="font-mono text-accent">{roomCode}</span>
                </>
              )}
            </p>
          </div>
          <Card>
            <PlayerRegistration />
          </Card>
        </div>
      </PageContainer>
    );
  }

  // Đã đăng ký nhưng chưa chọn game → game selector
  if (!activeGame) {
    return (
      <PageContainer maxWidth="lg">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-ink-muted">Xin chào,</p>
            <h1 className="font-display text-2xl font-bold">{player.full_name}</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={() => clearPlayer()}>
            <LogOut className="h-4 w-4" />
            Đổi thí sinh
          </Button>
        </div>

        <h2 className="font-display text-lg font-semibold mb-4">Chọn mini-game</h2>
        <GameSelector onSelect={setActiveGame} />
      </PageContainer>
    );
  }

  // Đang chơi
  return (
    <PageContainer maxWidth="xl">
      <div className="mb-4 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveGame(null)}>
          ← Đổi game
        </Button>
        <div className="text-sm text-ink-muted">
          Thí sinh: <span className="text-ink font-medium">{player.full_name}</span>
        </div>
      </div>

      {activeGame === "wheel" && <WheelOfFortune playerId={player.id} />}
      {activeGame === "crossword" && <Crossword playerId={player.id} />}
      {activeGame === "quiz" && <Quiz playerId={player.id} />}
      {activeGame === "image_guess" && <ImageGuess playerId={player.id} />}
      {activeGame === "puzzle_flip" && <PuzzleFlip playerId={player.id} />}
    </PageContainer>
  );
}
