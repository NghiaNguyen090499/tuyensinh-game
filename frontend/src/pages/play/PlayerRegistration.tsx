import { useState, type FormEvent } from "react";
import { Loader2, UserPlus } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { playersApi } from "@/lib/api";
import { usePlayerStore } from "@/stores/usePlayerStore";

interface PlayerRegistrationProps {
  onDone?: () => void;
}

export default function PlayerRegistration({ onDone }: PlayerRegistrationProps) {
  const setPlayer = usePlayerStore((s) => s.setPlayer);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const fd = new FormData(e.currentTarget);
    const phone = String(fd.get("phone") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();

    // Validate SĐT VN: 10 chữ số, bắt đầu bằng 0
    if (phone && !/^0\d{9}$/.test(phone.replace(/\s+/g, ""))) {
      setError("Số điện thoại phải có 10 chữ số, bắt đầu bằng 0 (VD: 0901234567)");
      return;
    }

    // Validate email cơ bản
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Email không hợp lệ");
      return;
    }

    setSubmitting(true);
    try {
      const player = await playersApi.create({
        full_name: String(fd.get("full_name") ?? "").trim(),
        phone: phone.replace(/\s+/g, "") || undefined,
        email: email || undefined,
        school: String(fd.get("school") ?? "").trim() || undefined,
        grade: String(fd.get("grade") ?? "").trim() || undefined,
        consent_marketing: fd.get("consent_marketing") === "on",
      });
      setPlayer(player);
      onDone?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi không xác định");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input name="full_name" label="Họ tên" placeholder="Nguyễn Văn A" required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="phone"
          type="tel"
          label="Số điện thoại"
          placeholder="0901 234 567"
          hint="Để nhận thông tin tuyển sinh"
        />
        <Input name="email" type="email" label="Email" placeholder="ban@email.com" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="school"
          label="Trường THPT"
          placeholder="THPT Nguyễn Du"
        />
        <Input name="grade" label="Lớp" placeholder="12A1" />
      </div>

      <label className="flex items-start gap-2 text-sm text-ink-muted cursor-pointer">
        <input
          type="checkbox"
          name="consent_marketing"
          defaultChecked
          className="mt-0.5 accent-accent"
        />
        <span>
          Tôi đồng ý nhận thông tin tuyển sinh từ khoa Điện tử – Viễn thông qua
          điện thoại/email.
        </span>
      </label>

      {error && (
        <div className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}

      <Button type="submit" size="lg" disabled={submitting} className="w-full">
        {submitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <UserPlus className="h-4 w-4" />
        )}
        {submitting ? "Đang đăng ký..." : "Bắt đầu chơi"}
      </Button>
    </form>
  );
}
