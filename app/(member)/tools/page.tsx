import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolBrowser } from "@/components/tools/ToolBrowser";
import { ToolGridSkeleton } from "@/components/tools/ToolGridSkeleton";

export const metadata: Metadata = { title: "Browse tools" };

// The open tool is read from the address (`?tool=`), which Next.js only knows in the browser.
export default function Page() {
  return (
    <Suspense fallback={<ToolGridSkeleton />}>
      <ToolBrowser />
    </Suspense>
  );
}
