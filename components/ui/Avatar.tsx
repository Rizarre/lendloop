const SIZE_CLASSES = {
  small: "size-6 text-[0.65rem]",
  medium: "size-9 text-sm",
} as const;

/** A neighbor shown by their initial. Clerk profile pictures are not copied into LendLoop. */
export function Avatar({ name, size = "small" }: { name: string; size?: keyof typeof SIZE_CLASSES }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full bg-forest-100 font-semibold uppercase text-forest-800 ${SIZE_CLASSES[size]}`}
    >
      {name.trim().charAt(0) || "?"}
    </span>
  );
}
