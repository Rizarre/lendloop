/** The two headers that carry a request signature between Convex and n8n. */
export interface SignatureHeaders {
  timestamp: string;
  signature: string;
}

export interface VerifySignatureInput {
  secret: string;
  rawBody: string;
  timestampHeader: string | null;
  signatureHeader: string | null;
  nowMs: number;
  toleranceSeconds?: number;
}

export type SignatureRejection =
  | "missing_headers"
  | "malformed_timestamp"
  | "stale_timestamp"
  | "malformed_signature"
  | "signature_mismatch";

export type SignatureVerification = { valid: true } | { valid: false; reason: SignatureRejection };
