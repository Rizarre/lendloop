import type { ToolCategory } from "@/convex/model/tools/types";
import { CATEGORY_ICONS, UNKNOWN_CATEGORY_ICON } from "./categoryIcons";

interface ToolPhotoProps {
  photoUrl: string | null;
  /** Read aloud in place of the photo; the tool's name is usually right. */
  alt: string;
  /** Picks the stand-in icon when there is no photo. */
  category?: ToolCategory;
  className?: string;
}

/** A tool's photo, or its category's icon on a green tile when the lender added none. */
export function ToolPhoto({ photoUrl, alt, category, className = "" }: ToolPhotoProps) {
  if (!photoUrl) {
    const StandInIcon = category ? CATEGORY_ICONS[category] : UNKNOWN_CATEGORY_ICON;
    return (
      <div aria-hidden className={`grid place-items-center bg-forest-100 text-forest-600 ${className}`}>
        <StandInIcon weight="duotone" className="h-auto w-[28%] max-w-14" />
      </div>
    );
  }
  // A plain <img>: storage URLs differ per deployment and the photo was already sized in the
  // browser before upload, so the Next.js image optimizer would add an allow-list and no saving.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={photoUrl} alt={alt} loading="lazy" decoding="async" className={`object-cover ${className}`} />;
}
