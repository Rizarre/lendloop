import type { Icon } from "@phosphor-icons/react";
import type { NavItem } from "@/lib/navigation/types";

/** A destination as the rail and the tab bar draw it. */
export interface NavEntry extends NavItem {
  icon: Icon;
  isCurrent: boolean;
  /** Things waiting for the neighbor there; zero shows no badge. */
  waitingCount: number;
}
