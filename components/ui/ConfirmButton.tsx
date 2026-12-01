"use client";

import { useState } from "react";
import { Button } from "./Button";

interface ConfirmButtonProps {
  label: string;
  confirmLabel: string;
  isPending: boolean;
  onConfirm: () => void;
}

/** A destructive action that needs a second, deliberate click instead of a browser dialog. */
export function ConfirmButton({ label, confirmLabel, isPending, onConfirm }: ConfirmButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  if (!isConfirming) {
    return (
      <Button variant="danger" onClick={() => setIsConfirming(true)}>
        {label}
      </Button>
    );
  }
  return (
    <span className="inline-flex gap-2">
      <Button variant="danger" isPending={isPending} onClick={onConfirm}>
        {confirmLabel}
      </Button>
      <Button variant="ghost" onClick={() => setIsConfirming(false)}>
        Keep it
      </Button>
    </span>
  );
}
