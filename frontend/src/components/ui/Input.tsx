import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...rest }, ref) => {
    const inputId = id ?? `input-${Math.random().toString(36).slice(2, 8)}`;
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-ink-muted">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "w-full rounded-lg border border-line/40 bg-bg-elevated/60 px-3 py-2",
            "text-ink placeholder:text-ink-subtle",
            "focus:border-glow focus:outline-none focus:ring-1 focus:ring-glow/50",
            "transition-colors",
            error && "border-danger/60 focus:border-danger focus:ring-danger/40",
            className
          )}
          {...rest}
        />
        {error && <p className="text-xs text-danger">{error}</p>}
        {!error && hint && <p className="text-xs text-ink-subtle">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
