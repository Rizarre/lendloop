"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorNotice } from "@/components/ui/StatusMessages";
import { userFacingMessage } from "@/lib/errors";

/** Catches a query that throws, for example a page opened after the user lost access to it. */
export default function MemberError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="flex flex-col items-start gap-3">
      <ErrorNotice message={userFacingMessage(error)} />
      <Button variant="secondary" onClick={retry}>
        Try again
      </Button>
    </div>
  );
}
