export const TIMESTAMP_HEADER = "X-LendLoop-Timestamp";
export const SIGNATURE_HEADER = "X-LendLoop-Signature";
export const SIGNATURE_PREFIX = "sha256=";

/** Requests older or newer than this are rejected, which bounds how long a captured request can be replayed. */
export const SIGNATURE_TOLERANCE_SECONDS = 300;

/** A shorter shared secret is treated as a configuration error rather than used. */
export const MIN_SECRET_LENGTH = 32;
