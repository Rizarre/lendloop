export const USER_ROLES = ["admin", "user"] as const;

export const DEFAULT_ROLE = "user";

/** Used when the identity provider gives us neither a name nor an email. */
export const FALLBACK_DISPLAY_NAME = "Neighbor";

export const MAX_DISPLAY_NAME_LENGTH = 60;
