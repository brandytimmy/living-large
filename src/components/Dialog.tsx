"use client";

import { useEffect, useRef } from "react";
import { lockScroll } from "@/lib/scroll";

/** Thin wrapper over the native modal dialog: focus trapping and Escape come from the browser. */
export function Dialog({ open, onClose, label, className = "", children }: {
  open: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current!;
    if (!open) return;
    d.showModal();
    lockScroll(true);
    return () => {
      d.close();
      lockScroll(false);
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      data-lenis-prevent
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className={`max-h-none max-w-none opacity-100 transition-opacity duration-500 backdrop:bg-black/70 starting:open:opacity-0 ${className}`}
    >
      {open && children}
    </dialog>
  );
}
