export interface SelectedTool {
  /** The id in the address, or null when no dialog is open. It may name a tool that is no longer listed. */
  selectedId: string | null;
  hrefFor: (toolId: string) => string;
  open: (toolId: string) => void;
  close: () => void;
}
