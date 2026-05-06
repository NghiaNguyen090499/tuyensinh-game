# CLAUDE.md — Frontend Conventions

Quy tắc làm việc cho AI coding agents (Claude Code, Cursor, ...) khi develop frontend.

## Ngôn ngữ giao tiếp

- Trao đổi/giải thích/comment bằng **tiếng Việt**
- Giữ nguyên **technical terms tiếng Anh**: component, hook, store, props, state, useEffect, ...
- Tên biến/function tiếng Anh

## Naming conventions

| Loại | Convention | Ví dụ |
|------|------------|-------|
| Directories | `kebab-case` | `wheel-of-fortune/`, `image-guess/` |
| Components | `PascalCase.tsx` | `WheelOfFortune.tsx`, `PhraseBoard.tsx` |
| Hooks | `camelCase.ts` (prefix `use`) | `useWebSocket.ts`, `useGameSync.ts` |
| Utils/Lib | `camelCase.ts` | `api.ts`, `formatScore.ts` |
| Types | `camelCase.ts`, named exports | `game.ts` exports `GameType`, `GameState` |
| Stores | `useXxxStore.ts` | `useGameStore.ts` |

## Styling rules

- ❌ **KHÔNG hard-code màu**: không `text-[#F5B544]`, không `style={{color: '#fff'}}`
- ✅ Dùng Tailwind theme tokens trong `tailwind.config.js`: `text-gold-500`, `bg-navy-900`, `text-ink-muted`
- ❌ **KHÔNG dùng emoji làm icon UI**. Emoji chỉ được dùng trong text content
- ✅ Icon component: ưu tiên `lucide-react`, fallback `react-icons` hoặc `phosphor-icons`
  - Reference: https://lucide.dev/icons
- Tailwind utility classes thay vì viết CSS module trừ khi animation phức tạp

## Component patterns

- Functional components + TypeScript only
- Props interface định nghĩa ngay đầu file: `interface XxxProps {...}`
- Export default cho main component, named export cho sub-components
- Không dùng `React.FC` (tránh implicit children)

```tsx
interface ButtonProps {
  variant?: "primary" | "secondary";
  children: React.ReactNode;
  onClick?: () => void;
}

export default function Button({ variant = "primary", children, onClick }: ButtonProps) {
  return <button onClick={onClick}>{children}</button>;
}
```

## State management

- Local state: `useState`, `useReducer`
- Cross-page/global: **Zustand stores** trong `src/stores/`
- Server state: fetch trực tiếp qua `lib/api.ts`, không dùng react-query để giữ stack tinh gọn

## File structure rule

- Mỗi game module nằm trong 1 folder kebab-case dưới `src/games/`
- Mỗi page nằm trong 1 folder dưới `src/pages/`
- Component dùng chung → `src/components/ui/` hoặc `src/components/layout/`

## Code quality

- Không dùng placeholder code (`// TODO: implement`) cho code submit
- Không leave commented-out code
- Conventional Commits cho git: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`
- `npm run type-check` phải pass trước khi commit

## Examples

**Đúng:**
```tsx
import { Sparkles } from "lucide-react";

export default function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center gap-2 text-ink-muted text-sm">
        <Sparkles className="h-4 w-4" />
        {label}
      </div>
      <div className="text-2xl font-display font-semibold text-ink mt-1">{value}</div>
    </div>
  );
}
```

**Sai:**
```tsx
// ❌ emoji trong UI, hardcode màu, không dùng token
export default function StatCard({ label, value }) {
  return (
    <div style={{ backgroundColor: '#fff', borderColor: '#ccc' }}>
      <div>✨ {label}</div>
      <div className="text-[#F5B544]">{value}</div>
    </div>
  );
}
```
