import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Tv, Copy, Loader2, Users, Plus, ExternalLink } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import PageContainer from "@/components/layout/PageContainer";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { sessionsApi } from "@/lib/api";
import { useSessionStore } from "@/stores/useSessionStore";
import { useWebSocket } from "@/hooks/useWebSocket";

export default function HostPage() {
  const { roomCode: paramCode } = useParams();
  const navigate = useNavigate();
  const session = useSessionStore((s) => s.session);
  const setSession = useSessionStore((s) => s.setSession);
  const [hostName, setHostName] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const roomCode = paramCode ?? session?.room_code ?? null;
  const playUrl = roomCode ? `${window.location.origin}/play/${roomCode}` : "";
  const displayUrl = roomCode ? `${window.location.origin}/display/${roomCode}` : "";

  // WebSocket connection (chỉ khi có roomCode)
  const [presenceCount, setPresenceCount] = useState(0);
  useWebSocket(
    roomCode ? { roomCode, role: "host", name: hostName || undefined } : null,
    (msg) => {
      if (msg.type === "presence") {
        const payload = msg.payload as { joined: boolean };
        setPresenceCount((n) => Math.max(0, n + (payload.joined ? 1 : -1)));
      }
    }
  );

  async function createRoom() {
    setCreating(true);
    setError(null);
    try {
      const s = await sessionsApi.create({
        mode: "host",
        host_name: hostName || undefined,
      });
      setSession(s);
      navigate(`/host/${s.room_code}`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tạo phòng");
    } finally {
      setCreating(false);
    }
  }

  function copyCode() {
    if (!roomCode) return;
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // Chưa có room → form tạo
  if (!roomCode) {
    return (
      <PageContainer maxWidth="md">
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <Tv className="h-10 w-10 mx-auto text-accent" />
            <h1 className="font-display text-3xl font-bold">Tổ chức (Host mode)</h1>
            <p className="text-ink-muted">
              Tạo phòng chơi để chiếu lên màn hình lớn, thí sinh quét QR để tham gia
            </p>
          </div>
          <Card>
            <div className="space-y-4">
              <Input
                label="Tên MC / Khoa / Đơn vị"
                placeholder="VD: Khoa ĐT-VT"
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
              />
              {error && (
                <div className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
                  {error}
                </div>
              )}
              <Button onClick={createRoom} disabled={creating} size="lg" className="w-full">
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Tạo phòng mới
              </Button>
            </div>
          </Card>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer maxWidth="lg">
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-2"
        >
          <p className="text-sm uppercase tracking-wider text-ink-subtle">Mã phòng</p>
          <h1 className="font-display text-6xl font-bold tracking-widest text-accent glow-text">
            {roomCode}
          </h1>
          <button
            onClick={copyCode}
            className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-glow"
          >
            <Copy className="h-3.5 w-3.5" />
            {copied ? "Đã copy!" : "Copy code"}
          </button>
        </motion.div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="font-display text-lg font-semibold mb-3">Cho thí sinh</h3>
            <div className="bg-white p-4 rounded-xl flex items-center justify-center mb-3">
              <QRCodeSVG value={playUrl} size={180} />
            </div>
            <p className="text-xs text-center text-ink-subtle break-all">{playUrl}</p>
          </Card>

          <Card>
            <h3 className="font-display text-lg font-semibold mb-3">Màn hình lớn</h3>
            <p className="text-sm text-ink-muted mb-4">
              Mở link sau trên TV/projector để chiếu game cho khán giả xem.
            </p>
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => window.open(displayUrl, "_blank")}
            >
              <ExternalLink className="h-4 w-4" />
              Mở /display/{roomCode}
            </Button>
            <div className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
              <Users className="h-4 w-4" />
              <span>{presenceCount} kết nối khác đang online</span>
            </div>
          </Card>
        </div>

        <Card>
          <h3 className="font-display text-lg font-semibold mb-2">Hướng dẫn</h3>
          <ol className="list-decimal list-inside space-y-1.5 text-sm text-ink-muted">
            <li>Bấm "Mở /display" để chiếu màn hình lớn lên TV</li>
            <li>Cho thí sinh quét QR hoặc gõ mã phòng vào /play</li>
            <li>MVP hiện tại: thí sinh tự chơi, BXH cập nhật real-time</li>
            <li>Phiên bản full: MC điều khiển game đồng bộ trên màn hình lớn</li>
          </ol>
        </Card>
      </div>
    </PageContainer>
  );
}
