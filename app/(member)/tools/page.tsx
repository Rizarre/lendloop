import type { Metadata } from "next";
import { ToolBrowser } from "@/components/tools/ToolBrowser";

export const metadata: Metadata = { title: "All tools" };

export default function Page() {
  return <ToolBrowser />;
}
