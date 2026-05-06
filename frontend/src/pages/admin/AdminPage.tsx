import { useEffect, useState } from "react";
import { Settings, Loader2, Users, BookOpen, Download, Plus, Pencil, Trash2, X, Save } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import { playersApi, questionsApi } from "@/lib/api";
import type { Player } from "@/types/player";
import type { Question } from "@/lib/api";
import type { GameType } from "@/types/game";
import { gameLabel } from "@/types/game";

const GAME_TYPE_OPTIONS: { value: GameType; label: string }[] = [
  { value: "wheel", label: "Chiếc nón kỳ diệu" },
  { value: "crossword", label: "Lật ô chữ" },
  { value: "quiz", label: "Quiz Q&A" },
  { value: "image_guess", label: "Đoán ngành qua hình" },
];

interface QuestionFormData {
  game_type: GameType;
  content: string;
  answer: string;
  hint: string;
  options_json: string;
  category: string;
  difficulty: number;
  image_url: string;
}

const EMPTY_FORM: QuestionFormData = {
  game_type: "quiz",
  content: "",
  answer: "",
  hint: "",
  options_json: "",
  category: "",
  difficulty: 1,
  image_url: "",
};

export default function AdminPage() {
  const [tab, setTab] = useState<"players" | "questions">("players");
  const [players, setPlayers] = useState<Player[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  // CRUD states
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<QuestionFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [p, q] = await Promise.all([
        playersApi.list(0, 200),
        questionsApi.list(),
      ]);
      setPlayers(p);
      setQuestions(q);
    } finally {
      setLoading(false);
    }
  }

  function exportPlayersCsv() {
    const rows = [
      ["Họ tên", "SĐT", "Email", "Trường", "Lớp", "Đồng ý nhận TT", "Đăng ký"],
      ...players.map((p) => [
        p.full_name,
        p.phone ?? "",
        p.email ?? "",
        p.school ?? "",
        p.grade ?? "",
        p.consent_marketing ? "Có" : "Không",
        new Date(p.created_at).toLocaleString("vi-VN"),
      ]),
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tuyensinh-leads-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function openCreateForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
  }

  function openEditForm(q: Question) {
    setEditingId(q.id);
    setForm({
      game_type: q.game_type,
      content: q.content,
      answer: q.answer,
      hint: q.hint ?? "",
      options_json: q.options_json ?? "",
      category: q.category ?? "",
      difficulty: q.difficulty,
      image_url: q.image_url ?? "",
    });
    setFormError(null);
    setFormOpen(true);
  }

  async function handleSave() {
    if (!form.content.trim() || !form.answer.trim()) {
      setFormError("Nội dung và đáp án là bắt buộc");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        game_type: form.game_type,
        content: form.content.trim(),
        answer: form.answer.trim(),
        hint: form.hint.trim() || null,
        options_json: form.options_json.trim() || null,
        category: form.category.trim() || null,
        difficulty: form.difficulty,
        image_url: form.image_url.trim() || null,
      };

      if (editingId) {
        await questionsApi.update(editingId, payload);
      } else {
        await questionsApi.create(payload as Parameters<typeof questionsApi.create>[0]);
      }

      setFormOpen(false);
      // Reload danh sách
      const qs = await questionsApi.list();
      setQuestions(qs);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Lỗi lưu câu hỏi");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Xác nhận xóa câu hỏi này?")) return;
    setDeleting(id);
    try {
      await questionsApi.remove(id);
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      console.error("[AdminPage] Delete failed:", err);
    } finally {
      setDeleting(null);
    }
  }

  function updateField<K extends keyof QuestionFormData>(key: K, value: QuestionFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <PageContainer maxWidth="xl">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Settings className="h-7 w-7 text-accent" />
            <h1 className="font-display text-3xl font-bold">Admin</h1>
          </div>
        </div>

        <div className="flex gap-2 border-b border-line/30">
          <TabButton active={tab === "players"} onClick={() => setTab("players")}>
            <Users className="h-4 w-4" /> Thí sinh ({players.length})
          </TabButton>
          <TabButton active={tab === "questions"} onClick={() => setTab("questions")}>
            <BookOpen className="h-4 w-4" /> Ngân hàng câu hỏi ({questions.length})
          </TabButton>
        </div>

        {loading ? (
          <Card className="text-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-glow" />
          </Card>
        ) : tab === "players" ? (
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold">
                Danh sách thí sinh & lead
              </h2>
              <Button variant="secondary" size="sm" onClick={exportPlayersCsv}>
                <Download className="h-4 w-4" /> Xuất CSV
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-line/30 text-left text-xs uppercase tracking-wider text-ink-subtle">
                  <tr>
                    <th className="py-2 pr-4">Họ tên</th>
                    <th className="py-2 pr-4">SĐT</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Trường</th>
                    <th className="py-2 pr-4">Lớp</th>
                    <th className="py-2 pr-4">Marketing</th>
                    <th className="py-2 pr-4">Đăng ký</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/20">
                  {players.map((p) => (
                    <tr key={p.id} className="hover:bg-bg-elevated/30">
                      <td className="py-2 pr-4 font-medium">{p.full_name}</td>
                      <td className="py-2 pr-4 font-mono text-xs">{p.phone ?? "—"}</td>
                      <td className="py-2 pr-4">{p.email ?? "—"}</td>
                      <td className="py-2 pr-4">{p.school ?? "—"}</td>
                      <td className="py-2 pr-4">{p.grade ?? "—"}</td>
                      <td className="py-2 pr-4">
                        {p.consent_marketing ? (
                          <span className="text-success">✓</span>
                        ) : (
                          <span className="text-ink-subtle">—</span>
                        )}
                      </td>
                      <td className="py-2 pr-4 text-ink-subtle text-xs">
                        {new Date(p.created_at).toLocaleString("vi-VN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {players.length === 0 && (
                <p className="text-center py-8 text-ink-muted">Chưa có thí sinh</p>
              )}
            </div>
          </Card>
        ) : (
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold">
                Ngân hàng câu hỏi/từ khóa
              </h2>
              <Button size="sm" onClick={openCreateForm}>
                <Plus className="h-4 w-4" /> Thêm câu hỏi
              </Button>
            </div>
            <div className="space-y-2">
              {questions.map((q) => (
                <div
                  key={q.id}
                  className="rounded-lg border border-line/30 bg-bg-elevated/30 p-3 text-sm"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-glow/40 bg-glow/10 px-2 py-0.5 text-xs text-glow">
                        {gameLabel(q.game_type)}
                      </span>
                      {q.category && (
                        <span className="text-xs text-ink-subtle">{q.category}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditForm(q)}
                        className="p-1.5 rounded-md text-ink-muted hover:text-glow hover:bg-glow/10 transition-colors"
                        title="Sửa"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(q.id)}
                        disabled={deleting === q.id}
                        className="p-1.5 rounded-md text-ink-muted hover:text-danger hover:bg-danger/10 transition-colors disabled:opacity-50"
                        title="Xóa"
                      >
                        {deleting === q.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="text-ink-muted text-xs mb-1">{q.content}</div>
                  <div className="font-mono text-accent">{q.answer}</div>
                  {q.hint && (
                    <div className="text-xs text-ink-subtle mt-1 italic">Gợi ý: {q.hint}</div>
                  )}
                </div>
              ))}
              {questions.length === 0 && (
                <p className="text-center py-8 text-ink-muted">
                  Chưa có câu hỏi. Bấm "Thêm câu hỏi" hoặc chạy <code className="text-accent">python -m app.seed.seed_data</code>.
                </p>
              )}
            </div>
          </Card>
        )}
      </div>

      {/* Modal thêm/sửa câu hỏi */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? "Sửa câu hỏi" : "Thêm câu hỏi mới"}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink-muted mb-1">Loại game</label>
            <select
              value={form.game_type}
              onChange={(e) => updateField("game_type", e.target.value as GameType)}
              className="w-full rounded-lg border border-line/40 bg-bg-elevated px-3 py-2 text-sm text-ink outline-none focus:border-glow/60 transition-colors"
            >
              {GAME_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Nội dung câu hỏi / gợi ý"
            value={form.content}
            onChange={(e) => updateField("content", e.target.value)}
            placeholder="VD: Thiết bị nào dùng để truyền sóng vô tuyến?"
            required
          />

          <Input
            label="Đáp án"
            value={form.answer}
            onChange={(e) => updateField("answer", e.target.value)}
            placeholder="VD: ANTEN"
            required
          />

          <Input
            label="Gợi ý (hint)"
            value={form.hint}
            onChange={(e) => updateField("hint", e.target.value)}
            placeholder="VD: Thiết bị thu phát sóng"
          />

          {(form.game_type === "quiz" || form.game_type === "image_guess") && (
            <Input
              label="Các lựa chọn (JSON array)"
              value={form.options_json}
              onChange={(e) => updateField("options_json", e.target.value)}
              placeholder='["Lựa chọn A", "Lựa chọn B", "Lựa chọn C", "Lựa chọn D"]'
              hint="Dành cho quiz — 4 lựa chọn, 1 trong số đó trùng với đáp án"
            />
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Danh mục"
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
              placeholder="VD: wireless, hardware, iot"
            />
            <div>
              <label className="block text-sm font-medium text-ink-muted mb-1">Độ khó</label>
              <select
                value={form.difficulty}
                onChange={(e) => updateField("difficulty", Number(e.target.value))}
                className="w-full rounded-lg border border-line/40 bg-bg-elevated px-3 py-2 text-sm text-ink outline-none focus:border-glow/60 transition-colors"
              >
                <option value={1}>Dễ</option>
                <option value={2}>Trung bình</option>
                <option value={3}>Khó</option>
              </select>
            </div>
          </div>

          {(form.game_type === "image_guess" || form.game_type === "quiz") && (
            <Input
              label="URL hình ảnh"
              value={form.image_url}
              onChange={(e) => updateField("image_url", e.target.value)}
              placeholder="https://example.com/image.jpg"
              hint="URL hình ảnh minh họa (nếu có)"
            />
          )}

          {formError && (
            <div className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
              {formError}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setFormOpen(false)}>
              <X className="h-4 w-4" /> Hủy
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {editingId ? "Cập nhật" : "Tạo mới"}
            </Button>
          </div>
        </div>
      </Modal>
    </PageContainer>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? "border-accent text-accent"
          : "border-transparent text-ink-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
