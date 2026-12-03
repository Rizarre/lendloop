"use client";

import { XIcon } from "@phosphor-icons/react/ssr";
import { type MouseEvent, type ReactNode, type SyntheticEvent, useEffect, useRef } from "react";

export type DialogSize = "form" | "detail";

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  /** The id of the heading inside, which names the dialog for screen readers. */
  labelledBy: string;
  size?: DialogSize;
  children: ReactNode;
}

const SIZE_CLASSES: Record<DialogSize, string> = {
  form: "sm:w-[min(100%-2rem,34rem)]",
  detail: "sm:w-[min(100%-2rem,60rem)]",
};

/**
 * The browser's own modal dialog: it traps focus, closes on Escape and returns
 * focus to what opened it. Open and closed is decided by the parent, so the
 * Escape key and a click on the backdrop only ask the parent to close.
 */
export function Dialog({ isOpen, onClose, labelledBy, size = "form", children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressStartedOnBackdrop = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  function askToClose(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    onClose();
  }

  // A drag that starts on a text field and ends on the backdrop is not a request to close.
  function closeOnBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget && pressStartedOnBackdrop.current) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      onCancel={askToClose}
      onPointerDown={(event) => (pressStartedOnBackdrop.current = event.target === event.currentTarget)}
      onClick={closeOnBackdropClick}
      className={`sheet ${SIZE_CLASSES[size]}`}
    >
      {isOpen && (
        <div className="relative max-h-[inherit] overflow-y-auto overscroll-contain">
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-surface/95 text-ink shadow-card transition-colors hover:bg-sunken"
          >
            <XIcon aria-hidden weight="bold" className="size-4" />
          </button>
          {children}
        </div>
      )}
    </dialog>
  );
}
