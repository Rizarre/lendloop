import type { Icon } from "@phosphor-icons/react";
import {
  BroomIcon,
  CookingPotIcon,
  HammerIcon,
  LadderIcon,
  LightningIcon,
  PlantIcon,
  TentIcon,
  ToolboxIcon,
} from "@phosphor-icons/react/ssr";
import type { ToolCategory } from "@/convex/model/tools/types";

export const CATEGORY_ICONS: Record<ToolCategory, Icon> = {
  power_tools: LightningIcon,
  hand_tools: HammerIcon,
  garden: PlantIcon,
  kitchen: CookingPotIcon,
  camping: TentIcon,
  cleaning: BroomIcon,
  ladders_and_moving: LadderIcon,
  other: ToolboxIcon,
};

/** For a tool whose category is not known here, such as one in loan history. */
export const UNKNOWN_CATEGORY_ICON: Icon = ToolboxIcon;
