"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { Star } from "lucide-react";

const still = "(prefers-reduced-motion: reduce)";

export function useStillMotion(): boolean {
  return useSyncExternalStore(
    (listener) => {
      const query = matchMedia(still);
      query.addEventListener("change", listener);
      return () => query.removeEventListener("change", listener);
    },
    () => matchMedia(still).matches,
    () => false
  );
}

/** Text with `names of drawers` in backticks. */
export function Rich({ text }: { text: string }) {
  return text.split("`").map((part, i) =>
    i % 2 ? (
      <code key={i} className="code">
        {part}
      </code>
    ) : (
      part
    )
  );
}

export function Dialog({
  open,
  onClose,
  label,
  className,
  children,
}: {
  open: boolean;
  /** Without it, the dialog only closes from its own buttons. */
  onClose?: () => void;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // Next keeps a page that was left in the document; an open modal there would freeze the new one.
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`sheet ${className ?? ""}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
      onClick={(event) => event.target === event.currentTarget && onClose?.()}
    >
      {children}
    </dialog>
  );
}

export function Stars({ earned, total = 3, size = 18 }: { earned: number; total?: number; size?: number }) {
  return (
    <span role="img" aria-label={`${earned} de ${total} estrelas`} className="inline-flex gap-0.5">
      {Array.from({ length: total }, (_, i) => (
        <Star key={i} size={size} strokeWidth={1.75} className={i < earned ? "fill-amber text-amber" : "text-muted/50"} />
      ))}
    </span>
  );
}
